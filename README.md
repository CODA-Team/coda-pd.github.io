# CODA-PD · Fudan University

Static bilingual site for the physical design group. English lives at `/coda-pd.github.io/`,
Chinese at `/coda-pd.github.io/zh/`. Built with Astro, deployed to GitHub Pages by
`.github/workflows/pages.yml`.

## 日常修改：只改 Markdown

内容都在 `src/content/` 下，由 `src/content.config.ts` 里的 schema 校验。字段写错、缺语言、
少链接都会在构建时直接报错，不会悄悄上线一个坏页面。

| 想做什么 | 改哪里 |
|---|---|
| 加/改成员 | `src/content/people/<id>.md`，`id` 就是 `#五行锚点`，`name` 要和论文里的英文作者名一致才能自动互链；可选填 `website`、`orcid`、`github` |
| 加论文 | `src/content/papers/<citation-key>.md`，文件名就是论文页锚点，也是 BibTeX 的 key |
| 发一条动态 | 同时新建 `src/content/news/<slug>-en.md` 和 `<slug>-zh.md`，两边 `date` 必须一致 |
| 改研究方向 | `src/content/research/<id>.md`，`projects` 和 `paper` 填其他文件的 id |
| 改开源项目 | `src/content/projects/<id>.md` |
| 改导航、页脚、机构名 | `src/site.ts` |
| 招生信息 | `src/components/Contact.astro` 里的 `#admissions` 段落 |

不确定字段怎么填时，复制 [`docs/content-templates/`](docs/content-templates/) 里对应的模板文件，
改个文件名放到 `src/content/` 下即可。成员页的教师 / 学生 / 校友三个分组、论文页年份分组、
研究方向页和联系页招生区都已经搭好骨架：某组暂时没有内容时会显示标题和占位文字，
添加第一条内容后自动显示，不需要改页面代码。

几条约定：

- 同一个条目里，中英文放在同一个 frontmatter 的 `en` / `zh` 字段，避免两份内容走样。
- 动态是唯一需要两个文件的类型，因为正文要用真实的 Markdown 链接，不能塞进 frontmatter。
- Markdown 里写站内链接直接用站点根路径，例如 `[ReviewDSE](/publications/#zheng2026reviewdse)`；
  构建时根据动态的 `lang` 自动添加语言和部署路径前缀。图片、下载文件不加语言前缀。
- 论文标题、作者和 BibTeX 保留原文。状态或奖项的 `note` 填 [翻译表](src/lib/i18n.ts) 中的英文键，
  新增状态时同步补上中文。仅当 `url` 是会议日程时才填 `urlIsProgram: true`。
- 只写已经确认的成员，论文合作者不要自动当成组员。

## 设计基线

- 排版：Source Serif 4（西文标题）+ Noto Serif SC（中文标题）+ Inter（正文，中文回落到
  系统无衬线）。思源宋体只用于标题，所以只下载标题用到的字形分片。
- 动效：全站共用 `--dur-1/2/3` 与 `--ease-out` 一条缓动；滚动入场统一 10px + 淡入，
  列表按 45ms 递进。`prefers-reduced-motion` 下全部关闭。
- 渐进增强：`data-reveal` 只有在 JS 生效时才隐藏；脚本失败或禁用 JS 时内容照常可读。
- 链接在正文里始终带下划线，颜色不是唯一线索。

## 本地命令

```bash
npm ci
npm run dev        # 本地预览，注意访问打印出来的带 /coda-pd.github.io/ 的地址
npm run check      # 类型 + schema 检查
npm run build      # 构建到 dist/，并自动裁剪字体分片
npm run budget     # 体积预算（gzip）
npm test           # Playwright：中英文页面、链接、搜索、动效降级、无 JS 可读
npm run verify     # 以上全部串起来
```

`npx playwright install chromium` 只需执行一次。

## 两个构建后处理

- `scripts/prune-fonts.mjs`：统计标题实际用到的中日韩字符，只保留命中的字体分片，并删掉
  没用到的 woff。新增中文标题后如果出现个别字回落到系统宋体，重新构建即可自动纳入。
- `scripts/check-budget.mjs`：按 gzip 体积守住 JS / CSS / 单页上限，防止以后顺手引进大库。

## 部署

仓库 Settings → Pages → Source 选 **GitHub Actions**。之后 push 到 `main` 自动构建部署。
`dist/`、`node_modules/`、`.preview/` 都不入库。

## 来源与许可

- 页面结构与作者互链思路改编自 [Tong Group Lab Website Template](https://github.com/tonggroup/lab-website-template/tree/34806d577b221bdd97131aa8596a1d35a0b90de5)（MIT，见 `public/licenses/tonggroup.txt`）；版式参考 [UCSD VLSI CAD Laboratory](https://vlsicad.ucsd.edu/)，未使用其素材。
- 院徽与院名组合取自 [复旦 ICMNE](https://icmne.fudan.edu.cn/)：[白色标识](https://icmne.fudan.edu.cn/_upload/tpl/15/2c/5420/template5420/images/logo.png)、[彩色组合](https://icmne.fudan.edu.cn/_upload/tpl/15/2c/5420/template5420/images/logo2.png)，仅做裁剪缩放，权利归学院。
- 字体与图标许可见 `public/licenses/`。
- 人员与论文信息： [Zhiang Wang](https://icmne.fudan.edu.cn/97/b8/c48925a759736/page.htm)、[Zhiyu Zheng](https://zhiyuzheng.com/)；会议与论文链接指向原始来源。
