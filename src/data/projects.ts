export const projects = [
  {
    id: 'taiwei', name: 'TaiWei', repo: 'CODA-Team/TaiWei',
    en: 'A research platform for 3D IC implementation. TaiWei brings tier-specific technology libraries, physical design tools and automated flow optimization into a common environment.',
    zh: '太维是面向三维集成电路物理实现的研究平台，将各层芯片的工艺库、物理设计工具与自动化流程优化集成在同一环境中。',
  },
  {
    id: 'pin3d', name: 'TaiWei-Pin-3D', repo: 'CODA-Team/TaiWei-Pin-3D',
    en: 'An RTL-to-GDS evaluation flow for face-to-face bonded 3D ICs. Compare homogeneous and heterogeneous stacks using OpenROAD or Cadence tools.',
    zh: '面向面对面键合三维芯片的 RTL 到 GDS 评测流程，可使用 OpenROAD 或 Cadence 工具比较同构与异构堆叠方案。',
  },
  {
    id: 'agent', name: 'TaiWei-flow-Agent', repo: 'CODA-Team/TaiWei-flow-Agent',
    en: 'An agent that uses design reports, domain knowledge and numerical search to choose physical design flow parameters.',
    zh: '结合设计报告、领域知识和数值搜索，自动探索物理设计流程中的参数组合。',
  },
  {
    id: 'openroad', name: 'OpenROAD-Research', repo: 'ieee-ceda-datc/OpenROAD-Research',
    en: 'A shared research codebase for developing and testing physical design algorithms inside OpenROAD, from partitioning to detailed placement.',
    zh: '基于 OpenROAD 的共享研究代码库，用于开发和验证电路划分、详细布局等物理设计算法。',
  },
  {
    id: 'orfs', name: 'ORFS-Research', repo: 'ieee-ceda-datc/ORFS-Research',
    en: 'Reproducible RTL-to-GDS experiments with pinned tool versions, benchmark designs and stage-by-stage reporting.',
    zh: '通过固定工具版本、统一基准设计、记录各阶段结果，支持可复现的 RTL 到 GDS 全流程实验。',
  },
  {
    id: 'reviewdse', name: 'ReviewDSE', repo: 'yuan-fd/ReviewDSE-Artifact-Evaluation',
    en: 'The MLCAD 2026 artifact for reproducing source-level design space exploration experiments in OpenROAD detailed placement.',
    zh: 'MLCAD 2026 论文配套实验，提供复现 OpenROAD 详细布局算法源码级设计空间探索所需的代码和配置。',
  },
];

export const areas = [
  {
    id: 'placement', title: { en: 'Placement and partitioning', zh: '布局与划分' },
    en: 'Where should macros and standard cells go when a design has millions of connections? We study how circuit hierarchy and dataflow guide placement in ASICs and FPGAs. We evaluate the layouts after legalization, clock tree synthesis and routing to check whether early gains carry through to timing closure.',
    zh: '面对数百万条连线，宏单元和标准单元该摆在哪里？我们利用电路层次结构与数据流指导 ASIC 和 FPGA 布局，并在合法化、时钟树综合和布线之后检验早期的布局改进能否帮助时序收敛。',
    projects: ['openroad', 'orfs'], paper: 'li2027communities',
  },
  {
    id: '3d', title: { en: '3D integration and STCO', zh: '三维集成与系统工艺协同优化' },
    en: 'A gate placed on a different die may need a different cell library, a vertical connection and a new clock path. We study these decisions together, from logic synthesis through routing, and use the TaiWei platform to compare designs across technology stacks.',
    zh: '将一个逻辑门移到另一层芯片，可能要更换单元库、增加垂直互连，还会改变时钟路径。我们在逻辑综合到布线的完整流程中研究这些决策，并利用太维平台比较不同工艺堆叠方案。',
    projects: ['taiwei', 'pin3d'], paper: 'yang2027threedsyn',
  },
  {
    id: 'ai', title: { en: 'AI for EDA', zh: '智能电子设计自动化' },
    en: 'An agent can tune a placement tool’s parameters, but can it improve the algorithm itself? We compare these approaches using fixed evaluation scripts that check design quality, runtime and placement legality.',
    zh: '智能体可以调整布局工具的参数，能否进一步改进算法本身？我们通过统一的评测脚本比较两种方法，同时检查设计质量、运行时间和布局合法性。',
    projects: ['agent', 'reviewdse'], paper: 'zheng2026reviewdse',
  },
];
