// 图示三语化的无窗口验收：服务新旧两份 dist，用 headless Edge 检查规范页里的每个 .uink-fig。
// - zh-CN：新旧文字逐字一致（简体零变化），截图逐像素比较；
// - zh-TW / en-US：图示里不残留简体专用说法（en 不残留汉字），检测横向溢出，并截图供人工查看。
// 用法：node verify-diagrams.cjs <新 dist> <基线 dist> <截图输出目录>
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/alan-/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')

const [distNew, distBase, outDir] = process.argv.slice(2).map(p => path.resolve(p))
fs.mkdirSync(outDir, { recursive: true })

function serve(root) {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '')
    let file = path.resolve(root, rel || 'index.html')
    if (fs.existsSync(`${file}.html`)) file = `${file}.html`
    else if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
    if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404).end(); return }
    const ext = path.extname(file)
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' }[ext] || 'application/octet-stream'
    res.writeHead(200, { 'Content-Type': type })
    fs.createReadStream(file).pipe(res)
  })
  return new Promise(r => server.listen(0, () => r(server)))
}

// 规范页列表：从新 dist 的 standard/ 下找出含图示的页面
function specPages() {
  const list = []
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name)
      if (fs.statSync(full).isDirectory()) walk(full)
      else if (name.endsWith('.html') && fs.readFileSync(full, 'utf8').includes('uink-fig')) list.push(full.slice(path.join(distNew, 'standard').length).replaceAll('\\', '/'))
    }
  }
  walk(path.join(distNew, 'standard'))
  return list
}

async function figures(page, url) {
  // networkidle 偶尔被外部请求拖住超时；load 后等字体与水合完成即可
  await page.goto(url, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  return page.evaluate(() => [...document.querySelectorAll('.uink-fig')].map((fig, i) => {
    const box = fig.getBoundingClientRect()
    const overflow = []
    for (const el of fig.querySelectorAll('*')) {
      const r = el.getBoundingClientRect()
      if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) overflow.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') || ''}: ${(el.textContent || '').trim().slice(0, 40)}`)
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden') overflow.push(`clipped ${el.tagName.toLowerCase()}.${el.getAttribute('class') || ''}`)
    }
    // SVG 文字超出自身 viewBox
    for (const t of fig.querySelectorAll('svg text')) {
      const svg = t.ownerSVGElement
      const vb = svg.viewBox.baseVal
      if (!vb || !vb.width) continue
      const b = t.getBBox()
      if (b.x < vb.x - 1 || b.x + b.width > vb.x + vb.width + 1) overflow.push(`svg text: ${t.textContent.trim().slice(0, 40)}`)
    }
    const aria = [...fig.querySelectorAll('[aria-label],[title]')].map(e => `${e.getAttribute('aria-label') || ''}|${e.getAttribute('title') || ''}`).join('\n')
    return { i, text: fig.innerText, aria, overflow: [...new Set(overflow)] }
  }))
}

;(async () => {
  const sNew = await serve(distNew)
  const sBase = await serve(distBase)
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
  const problems = []
  const pages = specPages()
  for (const width of [1440, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', locale: 'zh-CN' }) // 浏览器语言设为简体：否则无前缀地址会被自动跳到 /en-us/
    const page = await ctx.newPage()
    for (const p of pages) {
      for (const [loc, prefix] of [['zh-CN', ''], ['zh-TW', '/zh-tw'], ['en-US', '/en-us']]) {
        const figs = await figures(page, `http://localhost:${sNew.address().port}${prefix}/standard${p}`)
        if (loc === 'zh-CN') {
          const figsNew = figs
          const shotsNew = await Promise.all([...Array(figsNew.length).keys()].map(i => page.locator('.uink-fig').nth(i).screenshot({ animations: 'disabled' })))
          const base = await figures(page, `http://localhost:${sBase.address().port}/standard${p}`)
          const shotsBase = await Promise.all([...Array(base.length).keys()].map(i => page.locator('.uink-fig').nth(i).screenshot({ animations: 'disabled' })))
          if (base.length !== figsNew.length) problems.push(`${p} zh-CN 图示数量 ${base.length} → ${figsNew.length}`)
          figsNew.forEach((f, i) => {
            if (!base[i]) return
            if (f.text !== base[i].text) problems.push(`${p} #${i} zh-CN 文字变化`)
            if (f.aria !== base[i].aria) problems.push(`${p} #${i} zh-CN aria/title 变化`)
            if (!shotsNew[i].equals(shotsBase[i])) problems.push(`${p} #${i} zh-CN 截图有像素差异 @${width}`)
          })
          continue
        }
        for (const f of figs) {
          const name = `${loc}-${width}-${p.replace(/[/.]/g, '_')}-${f.i}.png`
          await page.locator('.uink-fig').nth(f.i).screenshot({ path: path.join(outDir, name), animations: 'disabled' })
          if (loc === 'en-US' && /[\u4E00-\u9FFF]/.test(f.text + f.aria)) problems.push(`${p} #${f.i} en-US 残留汉字：${(f.text + f.aria).match(/[^\n]*[\u4E00-\u9FFF][^\n]*/)[0].slice(0, 60)}`)
          if (loc === 'zh-TW' && /[这说块页读写图档数据应对实现简兼]/.test(f.text + f.aria)) problems.push(`${p} #${f.i} zh-TW 疑似简体：${(f.text + f.aria).match(/[^\n]*[这说块页读写图档数据应对实现简兼][^\n]*/)[0].slice(0, 60)}`)
          for (const o of f.overflow) problems.push(`${p} #${f.i} ${loc} @${width} 溢出 ${o}`)
        }
      }
    }
    await ctx.close()
  }
  console.log(`检查 ${pages.length} 个页面`)
  console.log(problems.length ? problems.join('\n') : '全部通过')
  process.exit(problems.length ? 1 : 0)
})()
