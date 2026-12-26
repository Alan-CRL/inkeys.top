import type { IconName } from './icons'

/**
 * 链接页与社区页的数据（与语言无关，只存一份）。
 * 行标题、说明、角色名等界面文字在 copy.ts 里按语言给出；这里的名字、号码、金额原样显示，不翻译。
 * 新增赞助者或贡献者只改这个文件，三种语言的页面会同时更新。
 */

export type LinkGroup = 'contact' | 'channels' | 'thanks'

export interface LinkItem {
  /** copy.ts 中 links 的键 */
  key: string
  icon: IconName
  href: string
  /** 右侧显示的号码或域名；不显示完整网址，避免窄屏溢出 */
  value?: string
}

export type RoleKey = 'code' | 'ideas' | 'example' | 'blog' | 'doc' | 'translation' | 'design'

export interface Person {
  /** GitHub 账号，用于主页链接与头像 */
  login: string
  name: string
  roles: RoleKey[]
}

export interface Sponsor {
  name: string
  amount: string
}

export const LINKS: Record<LinkGroup, LinkItem[]> = {
  contact: [
    { key: 'qqGroup', icon: 'qq', href: 'https://qm.qq.com/q/wZnY4enpmw', value: '618720802' },
    { key: 'qqDev', icon: 'qq', href: 'https://tool.gljlw.com/qq/?qq=2685549821', value: '2685549821' },
    { key: 'email', icon: 'mail', href: 'mailto:alan-crl@foxmail.com', value: 'alan-crl@foxmail.com' },
    { key: 'feedback', icon: 'form', href: 'https://www.wjx.cn/vm/mqNTTRL.aspx#' },
  ],
  channels: [
    { key: 'github', icon: 'github', href: 'https://github.com/Alan-CRL/Inkeys', value: 'github.com' },
    { key: 'gitcode', icon: 'gitcode', href: 'https://gitcode.com/alan16356/Inkeys', value: 'gitcode.com' },
    { key: 'bilibili', icon: 'bilibili', href: 'https://space.bilibili.com/1330313497/lists/2210199', value: 'bilibili.com' },
    { key: 'forum', icon: 'forum', href: 'https://forum.smart-teach.cn/t/inkeys', value: 'smart-teach.cn' },
  ],
  // 特别感谢：名字原样显示（value），说明来自 copy.ts
  thanks: [
    { key: 'siteDesign', icon: 'palette', href: 'https://github.com/Jursin', value: 'Jursin' },
    { key: 'siteTutorial', icon: 'book', href: 'https://github.com/2-2-3-trimethylpentane', value: '2,2,3-三甲基戊烷' },
    { key: 'server', icon: 'server', href: 'https://forum.smart-teach.cn/', value: '智教联盟' },
  ],
}

export const AUTHOR = { login: 'Alan-CRL', name: 'AlanCRL' }

/** 顺序与改版前社区页一致：先三位卡片贡献者，再“还有他们”名单 */
export const CONTRIBUTORS: Person[] = [
  { login: 'FlysoftBeta', name: 'Flysoft', roles: ['code', 'ideas', 'example'] },
  { login: 'lh11117', name: 'lh11117', roles: ['code', 'ideas'] },
  { login: 'ALTaleX531', name: 'ALTaleX', roles: ['ideas', 'code', 'example'] },
  { login: 'Leafuke', name: 'Leafuke', roles: ['ideas'] },
  { login: 'DarionDong', name: 'Darion', roles: ['ideas'] },
  { login: 'LTbinglingfeng', name: 'Supra4E8C', roles: ['ideas'] },
  { login: '2-2-3-trimethylpentane', name: '2,2,3-三甲基戊烷', roles: ['ideas', 'blog', 'doc', 'translation'] },
  { login: 'Jursin', name: 'Jursin', roles: ['ideas', 'design'] },
]

/** 顺序与金额与改版前一致（按金额从高到低） */
export const SPONSORS: Sponsor[] = [
  { name: '郑子杰', amount: 'CNY 151.2' },
  { name: 'bin', amount: 'CNY 100' },
  { name: '路人甲', amount: 'CNY 100' },
  { name: 'Colorful_Clay', amount: 'CNY 100' },
  { name: '启幕', amount: 'CNY 66' },
  { name: 'B站游大伟', amount: 'CNY 20' },
  { name: 'HettyBig', amount: 'CNY 20' },
  { name: 'Eugene Du', amount: 'CNY 20' },
  { name: '建俊', amount: 'CNY 19.99' },
  { name: 'LEON - 小清新', amount: 'CNY 19.99' },
  { name: '2,2,3-三甲基戊烷', amount: 'CNY 10' },
  { name: '凌汛', amount: 'CNY 9.99' },
  { name: 'Krouis', amount: 'CNY 9.99' },
  { name: 'XT-XHM', amount: 'CNY 6.66' },
]
