export const people = [
  {
    id: 'zhiang-wang', name: 'Zhiang Wang', chinese: '王志昂', category: 'faculty',
    role: { en: 'Assistant Professor', zh: '助理教授、博士生导师' },
    bio: {
      en: 'Zhiang Wang studies macro placement and partitioning for digital ICs, with a focus on system–technology co-optimization. Prof. Wang is the founder and a maintainer of OpenROAD-Research.',
      zh: '研究数字芯片电子设计自动化、系统工艺协同优化，关注宏单元布局、电路划分与开源物理设计工具。OpenROAD-Research 开源社区创始人及维护者。',
    },
    email: 'zhiangwang@fudan.edu.cn',
    website: 'https://icmne.fudan.edu.cn/97/b8/c48925a759736/page.htm',
  },
  {
    id: 'zhiyu-zheng', name: 'Zhiyu Zheng', chinese: '郑志宇', category: 'students',
    role: { en: 'Eng.D. Student', zh: '工程博士研究生' },
    bio: {
      en: 'Zhiyu Zheng works on 3D IC physical implementation, timing closure and machine learning for EDA, and contributes to the TaiWei platform and its face-to-face 3D evaluation flow.',
      zh: '研究三维集成电路物理实现、时序收敛和机器学习辅助电子设计自动化，参与太维平台及面对面键合三维芯片评测流程的开发。',
    },
    email: 'zyzheng24@m.fudan.edu.cn', website: 'https://zhiyuzheng.com/',
  },
] as const;
export const contact = people[0];
export const categories = {
  faculty: { en: 'Faculty', zh: '教师' },
  students: { en: 'Students', zh: '学生' },
};
