import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import type { Locale } from '../../../i18n/locales'
import { useLocale } from '../../../i18n/useLocale'
import type { RoleKey } from './data'

/**
 * 链接页与社区页组件里的界面文字，按语言给出（见 i18n 规范：组件文字用 Record<Locale, …> 字典）。
 * 目前只有简体中文；繁中 / 英文页面还是镜像页，缺少的语言回退到简体中文，翻译时在这里补上即可。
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

const COPY: Partial<Record<Locale, CommunityCopy>> & { 'zh-CN': CommunityCopy } = {
  'zh-CN': zhCN,
}

/** 当前语言的文字；SSR 与客户端都由路由推出语言，输出一致。 */
export function useCommunityCopy(): ComputedRef<CommunityCopy> {
  const locale = useLocale()
  return computed(() => COPY[locale.value] ?? COPY['zh-CN'])
}
