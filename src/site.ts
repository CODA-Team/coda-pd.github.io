export const languages = ['en', 'zh'] as const;
export type Lang = typeof languages[number];
export type Localized = Record<Lang, string>;
export const pages = {
  home: { en: 'Home', zh: '首页' },
  news: { en: 'News', zh: '课题组动态' },
  people: { en: 'People', zh: '团队成员' },
  research: { en: 'Research', zh: '研究方向' },
  publications: { en: 'Publications', zh: '学术论文' },
  software: { en: 'Open Source', zh: '开源项目' },
  contact: { en: 'Contact', zh: '联系我们' },
};
export type Page = keyof typeof pages;
export const pageIds = Object.keys(pages) as Page[];
export const route = (lang: Lang, page: Page) =>
  (lang === 'zh' ? 'zh/' : '') + (page === 'home' ? '' : `${page}/`);
export const url = (lang: Lang, page: Page, anchor = '') =>
  import.meta.env.BASE_URL + route(lang, page) + (anchor ? `#${anchor}` : '');

export const links = {
  university: 'https://www.fudan.edu.cn/',
  college: 'https://icmne.fudan.edu.cn/',
  codaLab: 'https://krz.engineer/',
  github: 'https://github.com/CODA-Team',
};
export const college = {
  en: 'College of Integrated Circuits & Micro-Nano Electronics',
  zh: '集成电路与微纳电子创新学院',
};
export const coda = {
  en: 'Computing, Optimization, and Design Automation',
  zh: '计算、优化与设计自动化',
};
export const group = { en: 'Physical Design Group', zh: '物理设计课题组' };
export const university = { en: 'Fudan University', zh: '复旦大学' };
