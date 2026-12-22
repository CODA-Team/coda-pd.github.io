export interface Paper {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  url: string;
  pdf?: string;
  slides?: string;
  code?: string;
  doi?: string;
  pages?: string;
  note?: string;
  featured?: boolean;
}

const ucsd = 'https://vlsicad.ucsd.edu/Publications/Conferences';
export const papers: Paper[] = [
  {
    id: 'yang2027threedsyn', venue: 'ASP-DAC', year: 2027, note: 'Accepted',
    title: '3D-Syn: 3D-aware Synthesis Flow for Heterogeneous LogicFolding 3D ICs',
    authors: ['Zehao Yang', 'Zhiyu Zheng', 'Chang Meng', 'Zhiang Wang', 'Weikang Qian'],
    url: 'https://easychair.org/smart-program/ASP-DAC2027/2027-01-28.html#talk:329788',
  },
  {
    id: 'li2027communities', venue: 'ASP-DAC', year: 2027, note: 'Accepted',
    title: 'From Communities to Coordinates: Hierarchical Clustering–Guided Placement for Large-Scale FPGAs',
    authors: ['Ke Li', 'Pengju Zhang', 'Zhiyu Zheng', 'Yuhao Ren', 'Keren Zhu', 'Zhiang Wang', 'Xuan Zeng'],
    url: 'https://easychair.org/smart-program/ASP-DAC2027/2027-01-27.html#talk:329749',
  },
  {
    id: 'hammad2026unified3d', venue: 'ICCAD', year: 2026, featured: true,
    title: 'Invited Paper: Toward Unified Open-source Implementation Platforms for 3D Integration Paradigms',
    authors: ['Osama Hammad', 'Junyeong Jang', 'Arthur Koucher', 'Jingzheng Li', 'Matt Liberty', 'Cho Moon', 'Ioannis Savidis', 'Deepashree Sengupta', 'Yu Shao', 'Zhiang Wang', 'Zehao Yang', 'Zhiyu Zheng'],
    url: `${ucsd}/435/c435.pdf`, pdf: `${ucsd}/435/c435.pdf`, slides: `${ucsd}/435/c435.pptx`,
  },
  {
    id: 'zheng2026reviewdse', venue: 'MLCAD', year: 2026, featured: true,
    title: 'From Tool Invocation to Source-Mechanism Exploration: Protected White-Box DSE for Open-Source EDA',
    authors: ['Zhiyu Zheng', 'Yiming Du', 'Ziyi Wang', 'Zhiang Wang'],
    url: 'https://arxiv.org/abs/2607.11294', pdf: 'https://arxiv.org/pdf/2607.11294',
    code: 'https://github.com/yuan-fd/ReviewDSE-Artifact-Evaluation',
  },
  {
    id: 'jiang2026benchmarking', venue: 'ISPD', year: 2026, featured: true,
    title: 'Invited: Toward Sustainable and Transparent Benchmarking for Academic Physical Design Research',
    authors: ['Liwen Jiang', 'Andrew B. Kahng', 'Zhiang Wang', 'Zhiyu Zheng'],
    doi: '10.1145/3764386.3779611', pages: '245--253',
    url: 'https://doi.org/10.1145/3764386.3779611', pdf: `${ucsd}/424/c424.pdf`, slides: `${ucsd}/424/c424.pptx`,
  },
  {
    id: 'ren2025bridging', venue: 'arXiv', year: 2025,
    title: 'Bridging the Initialization Gap: A Co-Optimization Framework for Mixed-Size Global Placement',
    authors: ['Yuhao Ren', 'Yiting Liu', 'Yanfei Zhou', 'Zhiyu Zheng', 'Li Shang', 'Fan Yang', 'Zhiang Wang'],
    url: 'https://arxiv.org/abs/2511.10073', pdf: 'https://arxiv.org/pdf/2511.10073', doi: '10.48550/arXiv.2511.10073',
  },
  {
    id: 'ghose2025orfs', venue: 'MLCAD', year: 2025, note: 'Best Paper Award',
    title: 'ORFS-agent: Tool-Using Agents for Chip Design Optimization',
    authors: ['Amur Ghose', 'Andrew B. Kahng', 'Sayak Kundu', 'Zhiang Wang'],
    url: `${ucsd}/417/c417.pdf`, pdf: `${ucsd}/417/c417.pdf`, slides: `${ucsd}/417/c417_slides.pdf`,
  },
  {
    id: 'kahng2025buffering', venue: 'MLCAD', year: 2025, note: 'Best Artifact Award',
    title: 'Recursive Learning-Based Virtual Buffering for Analytical Global Placement',
    authors: ['Andrew B. Kahng', 'Yiting Liu', 'Zhiang Wang'],
    url: `${ucsd}/416/c416.pdf`, pdf: `${ucsd}/416/c416.pdf`, slides: `${ucsd}/416/c416.pptx`,
  },
];

export function bibtex(paper: Paper) {
  const preprint = paper.venue === 'arXiv';
  const fields = {
    title: `{${paper.title}}`, author: paper.authors.join(' and '),
    [preprint ? 'journal' : 'booktitle']: preprint ? `arXiv preprint arXiv:${paper.url.split('/').pop()}` : paper.venue,
    year: paper.year, pages: paper.pages, doi: paper.doi, url: paper.url, note: paper.note,
  };
  return `@${preprint ? 'article' : 'inproceedings'}{${paper.id},\n` +
    Object.entries(fields).filter(([, value]) => value)
      .map(([key, value]) => `  ${key} = {${value}}`).join(',\n') + '\n}';
}
