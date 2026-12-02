// 构建产物检查：三语 UInk 规范页的站内链接与锚点、镜像状态、canonical。
// 用法（仓库根目录）：node <本文件> [dist 目录，默认 docs/.vuepress/dist]  （先 pnpm docs:build）
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const dist = resolve(process.argv[2] ?? 'docs/.vuepress/dist')
const LOCALES = [{ prefix: '/', dir: 'standard' }, { prefix: '/zh-tw/', dir: 'zh-tw/standard' }, { prefix: '/en-us/', dir: 'en-us/standard' }]
const errors = []

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : name.endsWith('.html') ? [full] : []
  })
}

const idCache = new Map()
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8')
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])))
  }
  return idCache.get(file)
}

// 站内路径 → dist 中的文件
function fileOf(pathname) {
  let p = decodeURIComponent(pathname)
  if (p.endsWith('/')) p += 'index.html'
  const file = join(dist, p)
  if (existsSync(file) && statSync(file).isFile()) return file
  if (existsSync(`${file}.html`)) return `${file}.html`
  return null
}

let pages = 0
let links = 0
for (const { prefix, dir } of LOCALES) {
  for (const file of walk(join(dist, dir))) {
    pages++
    const rel = file.slice(dist.length).replaceAll('\\', '/')
    const html = readFileSync(file, 'utf8')
    // 只检查正文区域，避免把导航、页脚里的公共链接重复计算
    const body = html.slice(html.indexOf('<main'), html.lastIndexOf('</main>')) || html
    if (prefix !== '/') {
      if (/Not translated yet|本頁尚未翻譯/.test(html)) errors.push(`${rel}: 仍是镜像页`)
      const canonical = html.match(/<link rel="canonical" href="https:\/\/www\.inkeys\.top([^"]+)"/)?.[1]
      if (canonical !== rel && canonical !== rel.replace(/index\.html$/, '')) errors.push(`${rel}: canonical = ${canonical}`)
      if (/name="robots" content="noindex/.test(html)) errors.push(`${rel}: noindex`)
    }
    for (const [, raw] of body.matchAll(/href="([^"]+)"/g)) {
      const href = raw.replaceAll('&amp;', '&')
      if (/^(https?:|mailto:|javascript:)/.test(href) || href.startsWith('/assets/')) continue
      links++
      const url = new URL(href, `https://x${rel}`)
      const target = fileOf(url.pathname)
      if (!target) {
        errors.push(`${rel}: 目标不存在 ${href}`)
        continue
      }
      // 译文页的页面链接必须停留在同一语言（资源文件除外）
      if (prefix !== '/' && target.endsWith('.html') && !url.pathname.startsWith(prefix))
        errors.push(`${rel}: 跳出语言 ${href}`)
      if (url.hash && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1))
        if (!idsOf(target).has(id)) errors.push(`${rel}: 锚点不存在 ${href}`)
      }
    }
  }
}

console.log(`检查 ${pages} 个页面、${links} 个链接`)
if (errors.length) {
  console.log(errors.join('\n'))
  process.exitCode = 1
}
else {
  console.log('全部通过')
}
