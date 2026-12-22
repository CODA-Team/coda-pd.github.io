import { url, type Lang } from '../site';

// Dates are news months, not necessarily the publication or acceptance dates.
// Bracketed phrases correspond to the links in order, in both languages.
export function getNews(lang: Lang) {
  const paper = (id: string) => url(lang, 'publications', id);
  return [
    {
      date: '2026-12',
      en: 'Two papers are on the [ASP-DAC 2027] program in Tokyo: [3D-Syn] on heterogeneous 3D IC synthesis and [From Communities to Coordinates] on large-scale FPGA placement.',
      zh: '[ASP-DAC 2027] 公布东京会议日程。我们的两篇论文分别研究异构三维芯片综合（[3D-Syn]）与大规模 FPGA 布局（[From Communities to Coordinates]）。',
      links: ['https://www.aspdac.com/aspdac2027/', paper('yang2027threedsyn'), paper('li2027communities')],
    },
    {
      date: '2026-11',
      en: '[Zhiyu Zheng] presented our invited paper on [open-source platforms for 3D integration] at ICCAD 2026 in San Jose.',
      zh: '[郑志宇]在圣何塞举行的 ICCAD 2026 上报告了关于[三维集成开源实现平台]的特邀论文。',
      links: [url(lang, 'people', 'zhiyu-zheng'), paper('hammad2026unified3d')],
    },
    {
      date: '2026-09',
      en: 'Our [ReviewDSE] paper on improving placement algorithms through source-level exploration appeared at MLCAD 2026. The [reproduction package] is available on GitHub.',
      zh: '通过源码级探索改进布局算法的工作 [ReviewDSE] 入选 MLCAD 2026。[复现实验代码]已在 GitHub 上公开。',
      links: [paper('zheng2026reviewdse'), 'https://github.com/yuan-fd/ReviewDSE-Artifact-Evaluation'],
    },
    {
      date: '2026-03',
      en: 'Our invited paper at ISPD 2026 introduces [RosettaStone 2.0], a common framework for benchmarking 2D and face-to-face 3D physical design flows.',
      zh: '我们在 ISPD 2026 的特邀论文中介绍了 [RosettaStone 2.0]，用于统一评测二维与面对面键合三维芯片物理设计流程。',
      links: [paper('jiang2026benchmarking')],
    },
    {
      date: '2025-11',
      en: 'A new preprint, [Bridging the Initialization Gap], studies how macros and standard cells can be placed together in mixed-size designs.',
      zh: '新预印本 [Bridging the Initialization Gap] 探讨混合尺寸布局中宏单元与标准单元的协同优化。',
      links: [paper('ren2025bridging')],
    },
    {
      date: '2025-10',
      en: 'The [ISPD 2026 contest] on post-placement buffering and sizing is open. Zhiang Wang is a co-chair of the contest, organized by UC San Diego, Fudan and POSTECH.',
      zh: '由加州大学圣地亚哥分校、复旦大学与浦项科技大学联合举办的 [ISPD 2026 竞赛]开放，主题为布局后缓冲器插入与尺寸优化，王志昂担任竞赛联合主席。',
      links: ['https://github.com/ABKGroup/ISPD26-Contest'],
    },
    {
      date: '2025-08',
      en: 'Two papers co-authored by Zhiang Wang received MLCAD 2025 awards: Best Paper for [ORFS-agent] and Best Artifact for [recursive learning-based virtual buffering].',
      zh: '王志昂参与的两项工作在 MLCAD 2025 获奖：[ORFS-agent] 获最佳论文奖，[基于递归学习的虚拟缓冲方法]获最佳研究成果奖（Best Artifact Award）。',
      links: [paper('ghose2025orfs'), paper('kahng2025buffering')],
    },
  ];
}
