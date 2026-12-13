import { defineThemeConfig } from 'vuepress-theme-plume'

import { enUSNavbar, zhCNNavbar, zhTWNavbar } from './navbar'

import { downloadSidebar } from './sidebar'
import { versionSidebar } from './sidebar'
import { tutorialSidebar } from './sidebar'
import { enUSDownloadSidebar, enUSStandardSidebar, enUSTutorialSidebar, enUSVersionSidebar, zhTWDownloadSidebar, zhTWStandardSidebar, zhTWTutorialSidebar, zhTWVersionSidebar } from './sidebar'
import { LOCALE_NAME } from './i18n/locales'

const year = new Date().getFullYear()
const license = '<a href="https://github.com/Alan-CRL/Inkeys/blob/main/LICENSE" target="_blank">GNU General Public License v3.0</a>'

export default defineThemeConfig({
  logo: '/Inkeys.svg',

  appearance: true,

  social: [
    { icon: 'github', link: 'https://github.com/Alan-CRL/Inkeys' },
    {
      icon: {
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"><path fill="currentColor" d="m15.585 4.586l.486-.274q.032.17.06.303c.032.158.06.289.072.418c.103 1.118.665 1.941 1.462 2.127c1.165.27 2.264-.177 2.856-1.164c.711-1.184.403-2.634-.808-3.507C16.346.061 12.647-.609 8.663.56C.072 3.095-2.867 13.65 3.23 20.122c2.608 2.769 5.92 3.964 9.68 3.873c4.817-.113 8.285-2.513 10.5-6.674c1.57-2.952-.137-6.178-3.405-6.849a21 21 0 0 0-5.675-.362a4.8 4.8 0 0 0-1.805.548c-.625.325-.805.998-.735 1.666c.065.608.531.972 1.086 1.064c1.118.175 2.25.277 3.378.37c.327.027.657.03.986.033c.473.005.944.01 1.405.086c1.314.217 1.766 1.284 1.09 2.425a4.7 4.7 0 0 1-.577.766a6.55 6.55 0 0 1-3.318 1.964c-2.333.57-4.669.603-6.99-.13c-2.645-.835-4.221-2.777-4.277-5.392A9.1 9.1 0 0 1 5.76 8.907c.36-.654.558-1.327.503-2.067a26 26 0 0 1-.05-.972l-.025-.565q.401.084.792.212c1.011.406 2.007.592 3.102.294a5.6 5.6 0 0 1 1.902-.122a4.76 4.76 0 0 0 2.921-.714c.218-.128.439-.251.681-.387"/></svg>',
        name: 'gitcode'
        },
      link: 'https://gitcode.com/alan16356/Inkeys'
    },
    {
      icon: {
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"><g fill="none"><path d="M12.593 23.258l-.011.002-.071.035-.02.004-.014-.004-.071-.035q-.016-.005-.024.005l-.004.01-.017.428.005.02.01.013.104.074.015.004.012-.004.104-.074.012-.016.004-.017-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002-.185.093-.01.01-.003.011.018.43.005.012.008.007.201.093q.019.005.029-.008l.004-.014-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014-.034.614q.001.018.017.024l.015-.002.201-.093.01-.008.004-.011.017-.43-.003-.012-.01-.01z"/><path fill="currentColor" d="M15.08 4.21s-.71-.4-1.4-.2L2.32 7.23 5.34 1.84s.44-.88 2.15-.84l9.49.02-1.82 3.24-.08-.05Zm3.76-2.18l-1.93 3.44s.48.45.62.97l1.69 6.6-6.52 2.02 2.35-3.83-.73-2.89s-.38-1.14-1.5-1.01c-.02 0-.04 0-.05 0-1.16.18-11.89 3.23-11.89 3.23 0 0-.84.24-.88 1.1 0 0-.02.93.53 1.78l4.76 8.35 1.75-3.12s-.55-.51-.61-.77l-1.92-7.01 6.45-1.88s.35-.18.49.13l-2.81 3.6.96 3.22s.42.71 1.4.71l12.39-3.47s.82-.16.59-1.43c0 0 .04-.47-.35-1.25l-4.77-8.51Z"/><path fill="var(--icon-secondary, currentColor)" d="M8.7 19.69s.66.29 1.09.27l11.97-3.36-2.75 4.9s-.67 1.37-2.26 1.37l-9.9.14 1.85-3.31Z"/></g></svg>',
        name: 'stcn'
        },
      link: 'https://forum.smart-teach.cn/t/inkeys'
    },
    { icon: 'bilibili', link: 'https://space.bilibili.com/1330313497/lists/2210199' },
    { icon: 'qq', link: 'https://qm.qq.com/q/wZnY4enpmw' },
  ],
  navbarSocialInclude: ['github', 'gitcode', 'stcn', 'bilibili', 'qq'],
  // aside: true, // 页内侧边栏， 默认显示在右侧
  // outline: [2, 3], // 页内大纲， 默认显示 h2, h3

  /**
   * 文章版权信息
   * @see https://theme-plume.vuejs.press/guide/features/copyright/
   */
  // copyright: false,

  // prevPage: true,   // 是否启用上一页链接
  // nextPage: true,   // 是否启用下一页链接
  // createTime: true, // 是否显示文章创建时间

  /**
   * 多语言：简体中文为根路径，繁中 / 英文带前缀（见 config.ts 的 locales 与 i18n/）。
   * 侧栏键相对于各自的语言前缀，例如 '/zh-tw/' 下的 '/download' 对应 /zh-tw/download。
   * 指向未翻译页面的条目链接写简体中文页面的绝对路径。
   */
  locales: {
    '/': {
      selectLanguageName: LOCALE_NAME['zh-CN'],
      footer: {
        message: `本项目基于 ${license} 获得许可 | <a href="/tos" target="_blank">智绘教Inkeys 使用条款</a>`,
        copyright: `Copyright © 2023-${year} AlanCRL(陈润林) 工作室`,
      },
      navbar: zhCNNavbar,
      sidebar: {
        '/download': downloadSidebar,
        '/tos': downloadSidebar,

        '/tutorial/': tutorialSidebar,

        '/win7': versionSidebar,
        '/version': versionSidebar,
        '/jabber': versionSidebar,
      },
      collections: [ 
        { 
          type: 'post', 
          dir: '/version/', 
          title: '更新日志',

          postList: true, // 启用文章列表页
          link: '/version/', // 列表页链接
          linkPrefix: '/version/', // 文章链接前缀
          exclude: ['introduction/**'], // 排除代码片段文件

          meta: {
            tags: true, // 是否显示标签
            createTime: false, // boolean | 'short' | 'long'
            readingTime: true, // 是否显示阅读时间估算
            wordCount: true, // 是否显示字数统计
          },
          autoFrontmatter: {
            title: false, // 自动生成标题
            createTime: false, // 自动生成创建时间
            permalink: false, // 自动生成永久链接
          },

          tags: false,
          archives: false,
          categories: false,
        },
        { 
          type: 'doc', 
          dir: '/standard/', 
          title: '规范',
          meta: {
            tags: true, // 是否显示标签
            readingTime: true, // 是否显示阅读时间估算
            wordCount: true, // 是否显示字数统计
          },
          autoFrontmatter: {
            title: true, // 自动生成标题
            createTime: false, // 自动生成创建时间
            permalink: false, // 自动生成永久链接
          },
          // UInk 1.1 文档结构；顺序需与 plugins/uinkSpecBundle.ts 的 UINK_V11_PAGES 一致。
          sidebar: [
            { text: '概览', link: '/standard/' },
            {
              text: '开始',
              items: [
                { text: '规范介绍', link: '/standard/intro', },
                { text: '快速开始', link: '/standard/quick-start', },
                { text: '分级与认证', link: '/standard/levels', },
                { text: '兼容与回退', link: '/standard/compatibility', },
              ],
            },
            {
              text: '文件',
              items: [
                { text: '墨迹主文件', link: '/standard/file/main' },
                { text: '保存、追加与恢复', link: '/standard/incremental' },
                { text: '资源包', link: '/standard/file/extra' },
              ],
            },
            {
              text: '块规范',
              items: [
                { text: 'Header 块', link: '/standard/blocks/header' },
                { text: 'Header Extension 块', link: '/standard/blocks/headerextension' },
                { text: 'Device 结构', link: '/standard/blocks/device' },
                { text: 'Canvas 块', link: '/standard/blocks/canvas' },
                { text: 'Ink 块', link: '/standard/blocks/ink' },
                { text: 'Shape 块', link: '/standard/blocks/shape' },
                { text: 'Media 块', link: '/standard/blocks/media' },
                { text: 'Clear 块', link: '/standard/blocks/clear' },
              ],
            },
            {
              text: '公共结构',
              items: [
                { text: 'Color Map', link: '/standard/common/color' },
                { text: '笔尖与端帽', link: '/standard/common/nib' },
              ],
            },
            {
              text: '附录',
              items: [
                { text: '块类型与编码', link: '/standard/type', },
                { text: '图形预设注册表', link: '/standard/appendix/shape-presets', },
                { text: '实现一致性与样例', link: '/standard/conformance', },
                { text: '版本与变更', link: '/standard/version', },
                { text: '术语表', link: '/standard/glossary', },
              ],
            },
          ],
          sidebarScrollbar: true, // 显示侧边栏滚动条
          sidebarCollapsed: true,
        },
        // 插件开发文档（Inkeys 插件 SDK 的使用说明），目前只有简体中文。
        // 繁中、英文以后照同样的结构加：页面放在 docs/zh-tw/plugin/、docs/en-us/plugin/，
        // 在对应语言的 collections 里加同样的 doc 集合（侧栏写成 sidebar.ts 里的 zhTWPluginSidebar 等），并在 navbar.ts 里加入口。
        // 在此之前，繁中、英文站不放“插件开发”的导航入口与集合；简体页面的镜像照常生成。
        {
          type: 'doc',
          dir: '/plugin/',
          title: '插件开发',
          meta: {
            tags: true, // 是否显示标签
            readingTime: true, // 是否显示阅读时间估算
            wordCount: true, // 是否显示字数统计
          },
          autoFrontmatter: {
            title: true, // 自动生成标题
            createTime: false, // 自动生成创建时间
            permalink: false, // 自动生成永久链接
          },
          sidebar: [
            { text: '概览', link: '/plugin/' },
            {
              text: '开始',
              items: [
                { text: '快速开始（C++）', link: '/plugin/quick-start' },
                { text: '快速开始（C#）', link: '/plugin/quick-start-csharp' },
                { text: 'C# SDK', link: '/plugin/csharp' },
                { text: '示例', link: '/plugin/samples' },
              ],
            },
            {
              text: '基础',
              items: [
                { text: '清单 plugin.json', link: '/plugin/manifest' },
                { text: '生命周期与线程', link: '/plugin/lifecycle' },
                { text: '二进制接口规则', link: '/plugin/abi' },
                { text: '安全与故障处理', link: '/plugin/safety' },
                { text: '版本与兼容', link: '/plugin/versioning' },
              ],
            },
            {
              text: '宿主服务',
              items: [
                { text: '主栏组件', link: '/plugin/bar' },
                { text: '设置项', link: '/plugin/settings' },
                { text: '策略开关', link: '/plugin/policy' },
              ],
            },
            {
              items: [
                { text: '给 AI 编程助手', link: '/plugin/ai' },
              ],
            },
          ],
          sidebarScrollbar: true,
          sidebarCollapsed: false,
        },
      ],
    },
    '/zh-tw/': {
      selectLanguageName: LOCALE_NAME['zh-TW'],
      footer: {
        message: `本專案依據 ${license} 授權 | <a href="/zh-tw/tos" target="_blank">Inkeys 使用條款</a>`,
        copyright: `Copyright © 2023-${year} AlanCRL(陳潤林) 工作室`,
      },
      navbar: zhTWNavbar,
      sidebar: {
        '/download': zhTWDownloadSidebar,
        '/tos': zhTWDownloadSidebar,
        '/tutorial/': zhTWTutorialSidebar,
        '/version': zhTWVersionSidebar,
        '/jabber': zhTWVersionSidebar,
      },
      // 规范全部页面都有译文；集合让 /zh-tw/standard/ 拿到翻译后的规范侧栏。
      collections: [
        // 版本列表：繁中 / 英文的 inkeys3 有译文，更新日志是镜像页（见 i18n/mirror.ts）。
        {
          type: 'post',
          dir: '/version/',
          title: '更新日誌',
          postList: true,
          link: '/version/',
          linkPrefix: '/version/',
          exclude: ['introduction/**'],
          meta: { tags: true, createTime: false, readingTime: true, wordCount: true },
          autoFrontmatter: { title: false, createTime: false, permalink: false },
          tags: false,
          archives: false,
          categories: false,
        },
        {
          type: 'doc',
          dir: '/standard/',
          title: '規範',
          meta: { tags: true, readingTime: true, wordCount: true },
          autoFrontmatter: { title: false, createTime: false, permalink: false },
          sidebar: zhTWStandardSidebar,
          sidebarScrollbar: true,
          sidebarCollapsed: true,
        },
        // 插件开发（/plugin/）暂无繁中译文，这里先不加集合；译文完成后照简体中文的集合结构加在这里。
      ],
    },
    '/en-us/': {
      selectLanguageName: LOCALE_NAME['en-US'],
      footer: {
        message: `Licensed under the ${license} | <a href="/en-us/tos" target="_blank">Inkeys Terms of Use</a>`,
        copyright: `Copyright © 2023-${year} AlanCRL (Chen Runlin / Chen Yunlam) Studio`,
      },
      navbar: enUSNavbar,
      sidebar: {
        '/download': enUSDownloadSidebar,
        '/tos': enUSDownloadSidebar,
        '/tutorial/': enUSTutorialSidebar,
        '/version': enUSVersionSidebar,
        '/jabber': enUSVersionSidebar,
      },
      collections: [
        // 版本列表：繁中 / 英文的 inkeys3 有译文，更新日志是镜像页（见 i18n/mirror.ts）。
        {
          type: 'post',
          dir: '/version/',
          title: 'Changelog',
          postList: true,
          link: '/version/',
          linkPrefix: '/version/',
          exclude: ['introduction/**'],
          meta: { tags: true, createTime: false, readingTime: true, wordCount: true },
          autoFrontmatter: { title: false, createTime: false, permalink: false },
          tags: false,
          archives: false,
          categories: false,
        },
        {
          type: 'doc',
          dir: '/standard/',
          title: 'Spec',
          meta: { tags: true, readingTime: true, wordCount: true },
          autoFrontmatter: { title: false, createTime: false, permalink: false },
          sidebar: enUSStandardSidebar,
          sidebarScrollbar: true,
          sidebarCollapsed: true,
        },
        // 插件开发（/plugin/）暂无英文译文，这里先不加集合；译文完成后照简体中文的集合结构加在这里。
      ],
    },
  },


  /**
   * 公告板
   * @see https://theme-plume.vuejs.press/guide/features/bulletin/
   */

  /*
  bulletin: {
    // 1. 必须提供唯一的 ID，用于在浏览器中记录“已关闭”状态
    id: '1000k-announcement', 

    // 2. 设置生命周期为 'once'，确保关闭后刷新或重新打开浏览器都不再显示
    lifetime: 'once',

    // 3. 通过函数判断当前页面是否为首页
    // 假设你的 Page 对象中有 path 或 name 属性
    enablePage: (page) => {
      // 根据你的实际路由逻辑判断，通常首页是 '/' 或名为 'Index'
      return page.path === '/' || page.path === '/index.html';
    },

    // 4. 其他内容配置
    contentType: 'markdown',

    title: '成功达成 1000 Stars！🎉',
    content: `\
![](/1000k.png)  

感谢各位的一路陪伴与支持！  
为 智绘教Inkeys [点亮 Stars](https://github.com/Alan-CRL/Inkeys)
`,

    layout: 'top-right',
    border: false
  }, */

  /* 过渡动画 @see https://theme-plume.vuejs.press/config/basic/#transition */
  transition: {
       page: true,        // 启用 页面间跳转过渡动画
       postList: true,    // 启用 博客文章列表过渡动画
    appearance: 'circle-clip',  // 启用 深色模式切换过渡动画, 或配置过渡动画类型
  },

})
