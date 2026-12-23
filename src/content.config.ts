import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { paperNotes } from './lib/i18n';

// Every prose field carries both languages, so one file stays the single
// source of truth for a person, paper or project.
const localized = z.object({ en: z.string(), zh: z.string() });

// ---------------------------------------------------------------------------
// 内容填写速查（可直接复制的模板在 docs/content-templates/）
//
// 所有内容都是 src/content/<collection>/<id>.md，文件名去掉 .md 就是 id，
// 也是页面锚点、论文 BibTeX key 等对外稳定的标识。字段缺失或写错会在
// `npm run check` / `npm run build` 时报错，不会悄悄上线坏页面。
// ---------------------------------------------------------------------------

// 成员：src/content/people/<id>.md
// category 决定成员页分组（教师 / 学生 / 校友），order 控制组内顺序。
// name 与论文 authors 里的英文名一致时，论文页会自动链接到该成员。
//
// ---
// name: Zhiyu Zheng
// chinese: 中文姓名
// category: students        # faculty | students | alumni
// order: 1
// role:
//   en: PhD Student
//   zh: 博士研究生
// bio:
//   en: One or two sentences about research interests.
//   zh: 一两句话介绍研究方向。
// email: name@fudan.edu.cn   # 可选
// website: https://...       # 可选
// orcid: https://orcid.org/0000-0000-0000-0000   # 可选
// github: https://github.com/username            # 可选
// ---
const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(), // must match the name used in paper author lists
    chinese: z.string(),
    category: z.enum(['faculty', 'students', 'alumni']),
    order: z.number().default(0),
    role: localized,
    bio: localized,
    email: z.string().optional(),
    website: z.string().optional(),
    orcid: z.string().optional(),
    github: z.string().optional(),
  }),
});

// 论文：src/content/papers/<citation-key>.md
// 文件名（citation key）就是锚点和 BibTeX key；year 自动生成年份分组；
// featured: true 会显示在首页“论文选读”。url 必填，其余链接可选。
//
// ---
// title: "Paper title"
// authors: ["Zhiyu Zheng", "Zhiang Wang"]
// venue: ICCAD             # 会议/期刊简称；预印本写 arXiv
// bibType: inproceedings  # 会议默认值；期刊用 article，书籍章节用 incollection
// publisher: Springer      # 书籍章节填出版社
// year: 2026
// note: Accepted           # 可选：可用值见 src/lib/i18n.ts 中的 paperNotes
// featured: false
// url: https://...          # 出版社页面、arXiv 或 DOI 链接
// urlIsProgram: true     # 仅当 url 指向会议日程时填写
// pdf: https://...          # 可选
// slides: https://...       # 可选
// code: https://...         # 可选
// doi: 10.xxxx/xxxxx        # 可选
// pages: "1-10"             # 可选
// ---
const papers = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/papers' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    venue: z.string(),
    bibType: z.enum(['inproceedings', 'article', 'incollection']).default('inproceedings'),
    publisher: z.string().trim().min(1).optional(),
    year: z.number().int().min(1990).max(2100),
    note: z.enum(Object.keys(paperNotes) as (keyof typeof paperNotes)[]).optional(),
    urlIsProgram: z.boolean().default(false),
    featured: z.boolean().default(false),
    url: z.string(),
    pdf: z.string().optional(),
    slides: z.string().optional(),
    code: z.string().optional(),
    doi: z.string().optional(),
    pages: z.string().optional(),
  }).refine(paper => paper.bibType !== 'incollection' || !!paper.publisher, {
    path: ['publisher'], message: 'Book chapters need a publisher',
  }),
});

// 动态：每一条必须是成对的两个文件 <slug>-en.md 和 <slug>-zh.md，
// 两边 date 必须一致，否则构建失败。正文就是 Markdown，站内链接写根路径
// （例如 [某论文](/publications/#zheng2026reviewdse)），构建时会自动补部署和语言前缀。
//
// ---
// date: 2026-12               # YYYY-MM
// lang: en                    # en | zh，与文件名后缀一致
// ---
// 正文写在这里。
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    date: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM, e.g. 2026-12'),
    lang: z.enum(['en', 'zh']),
  }),
});

// 开源项目：src/content/projects/<id>.md
// repo 是 GitHub 的 owner/repo，页面会自动拼成 https://github.com/<repo>。
//
// ---
// name: Project Name
// repo: owner/repo
// order: 1
// featured: false           # true 会出现在首页“精选开源项目”
// description:
//   en: One sentence.
//   zh: 一句话介绍。
// ---
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    repo: z.string(),
    order: z.number().default(0),
    featured: z.boolean().default(false),
    description: localized,
  }),
});

// 研究方向：src/content/research/<id>.md
// projects 填 projects 的 id，paper 填 papers 的 id（可选），
// 页面上会自动生成为指向开源项目和论文的链接。
//
// ---
// order: 1
// title:
//   en: Placement and partitioning
//   zh: 布局与划分
// description:
//   en: Two or three sentences.
//   zh: 两三句话介绍。
// projects: [openroad, orfs]
// paper: zheng2026reviewdse   # 可选
// ---
const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    order: z.number().default(0),
    title: localized,
    description: localized,
    projects: z.array(z.string()).default([]),
    paper: z.string().optional(),
  }),
});

export const collections = { people, papers, news, projects, research };
