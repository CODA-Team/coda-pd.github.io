import type { Localized } from '../site';

// The English key is also the original note exported in BibTeX.
export const paperNotes = {
  Accepted: '已录用',
  'Under review': '审稿中',
  'Best Paper Award': '最佳论文奖',
  'Best Artifact Award': '最佳研究成果奖',
  'Paper Highlight': '亮点论文',
  'Book chapter': '书籍章节',
};

export const labels = {
  lab: { en: 'CODA Lab', zh: 'CODA 实验室' },
  program: { en: 'Program', zh: '会议日程' },
  slides: { en: 'Slides', zh: '报告幻灯片' },
  code: { en: 'Code', zh: '代码' },
  copy: { en: 'Copy', zh: '复制' },
  copied: { en: 'Copied', zh: '已复制' },
  copyFailed: { en: 'Select and copy', zh: '请手动复制' },
} satisfies Record<string, Localized>;
