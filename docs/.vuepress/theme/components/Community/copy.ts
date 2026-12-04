import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import type { Locale } from '../../../i18n/locales'
import { useLocale } from '../../../i18n/useLocale'
import type { RoleKey } from './data'

/**
 * 链接页与社区页组件里的界面文字，按语言给出（见 i18n 规范：组件文字用 Record<Locale, …> 字典）。
 * 三种语言齐全；data.ts 中的名字、号码、金额、域名不翻译，原样显示。
 */
export interface CommunityCopy {
  /** 键对应 data.ts 中 LINKS 的 key；desc 为次行说明 */
  links: Record<string, { title: string, desc?: string }>
  roles: Record<RoleKey, string>
  /** 角色之间的分隔符 */
  roleSeparator: string
  author: { badge: string, desc: string }
  /** 头像的替代文字 */
  avatarAlt: (name: string) => string
  /** 外链在新标签页打开的读屏提示 */
  newTab: string
  sponsorImageAlt: string
}

const zhCN: CommunityCopy = {
  links: {
    qqGroup: { title: '用户交流群', desc: 'QQ 群' },
    qqDev: { title: '开发者 QQ', desc: '直接联系作者' },
    email: { title: '邮箱', desc: '给作者写邮件' },
    feedback: { title: '问题与建议反馈', desc: '填写一份简短的问卷' },
    github: { title: 'GitHub', desc: '主仓库，源代码与版本发布' },
    gitcode: { title: 'GitCode', desc: '备用仓库' },
    bilibili: { title: '哔哩哔哩', desc: '宣发频道' },
    forum: { title: '智教联盟论坛', desc: '智绘教Inkeys 板块' },
    // 网站已整体改版，这两项致谢针对的是旧版网站
    siteDesign: { title: '旧版网站的设计与维护' },
    siteTutorial: { title: '为旧版网站编写 Inkeys2 教程' },
    server: { title: '软件更新服务器（线路一）' },
  },
  roles: {
    code: '代码',
    ideas: '想法与反馈',
    example: '示例',
    blog: '文章',
    doc: '文档',
    translation: '翻译',
    design: '设计',
  },
  roleSeparator: ' · ',
  author: { badge: '作者', desc: '设计、开发并维护智绘教Inkeys' },
  avatarAlt: name => `${name} 的头像`,
  newTab: '（在新标签页打开）',
  sponsorImageAlt: '支付宝与微信收款码',
}

const zhTW: CommunityCopy = {
  links: {
    qqGroup: { title: '使用者交流群', desc: 'QQ 群組' },
    qqDev: { title: '開發者 QQ', desc: '直接聯絡作者' },
    email: { title: '電子郵件', desc: '寫信給作者' },
    feedback: { title: '問題與建議回饋', desc: '填寫一份簡短的問卷' },
    github: { title: 'GitHub', desc: '主儲存庫，原始碼與版本發布' },
    gitcode: { title: 'GitCode', desc: '備用儲存庫' },
    bilibili: { title: '嗶哩嗶哩', desc: '宣傳頻道' },
    forum: { title: '智教聯盟論壇', desc: 'Inkeys 版面' },
    siteDesign: { title: '舊版網站的設計與維護' },
    siteTutorial: { title: '為舊版網站撰寫 Inkeys2 教學' },
    server: { title: '軟體更新伺服器（線路一）' },
  },
  roles: {
    code: '程式碼',
    ideas: '想法與回饋',
    example: '範例',
    blog: '文章',
    doc: '文件',
    translation: '翻譯',
    design: '設計',
  },
  roleSeparator: ' · ',
  author: { badge: '作者', desc: '設計、開發並維護 Inkeys' },
  avatarAlt: name => `${name} 的頭像`,
  newTab: '（在新分頁開啟）',
  sponsorImageAlt: '支付寶與微信收款碼',
}

const enUS: CommunityCopy = {
  links: {
    qqGroup: { title: 'User group', desc: 'QQ group' },
    qqDev: { title: 'Developer on QQ', desc: 'Reach the author directly' },
    email: { title: 'Email', desc: 'Write to the author' },
    feedback: { title: 'Feedback and suggestions', desc: 'Fill in a short survey (in Chinese)' },
    github: { title: 'GitHub', desc: 'Main repository, source code and releases' },
    gitcode: { title: 'GitCode', desc: 'Mirror repository' },
    bilibili: { title: 'Bilibili', desc: 'Videos and announcements' },
    forum: { title: 'Smart Teach forum', desc: 'Inkeys board' },
    siteDesign: { title: 'Designed and maintained the previous website' },
    siteTutorial: { title: 'Wrote the Inkeys2 guides for the previous website' },
    server: { title: 'Software update server (route 1)' },
  },
  roles: {
    code: 'Code',
    ideas: 'Ideas and feedback',
    example: 'Examples',
    blog: 'Articles',
    doc: 'Docs',
    translation: 'Translation',
    design: 'Design',
  },
  roleSeparator: ' · ',
  author: { badge: 'Author', desc: 'Designs, develops and maintains Inkeys' },
  avatarAlt: name => `${name}'s avatar`,
  newTab: ' (opens in a new tab)',
  sponsorImageAlt: 'Alipay and WeChat Pay QR codes',
}

const COPY: Record<Locale, CommunityCopy> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  'en-US': enUS,
}

/** 当前语言的文字；SSR 与客户端都由路由推出语言，输出一致。 */
export function useCommunityCopy(): ComputedRef<CommunityCopy> {
  const locale = useLocale()
  return computed(() => COPY[locale.value] ?? COPY['zh-CN'])
}
