# CODA-PD · Fudan University

Static bilingual website for the physical design group. The English homepage is at
`/coda-pd.github.io/` and the Chinese version is at `/coda-pd.github.io/zh/`.

## Local development

Use Node.js 22.12+ and npm. Run `npm ci`, then `npm run dev` and follow the printed URL (including the project path). `npm run check` runs type checks. `npm run build` generates `dist/` and `npm run preview` serves that build.

After building, `npx playwright install chromium` (once) and `npm test` check both languages, links, responsive layout, search, and citation controls. The tests start and stop their own local preview on port 4325.

## 编辑内容

- `src/data/news.ts`：中英文动态，新的放在最前面。中括号中的文字按顺序对应 `links`；链接数量不符会导致构建失败。首页展示前四条。
- `src/data/people.ts`：维护成员及其公开资料。英文姓名应与论文作者名一致，以自动关联作者链接。仅列经确认的成员；不要将所有合作者自动加入。`contact` 指定咨询联系人。
- `src/data/projects.ts`：研究方向、开源项目及关联的论文 ID。`src/data/publications.ts`：论文、资源链接和 BibTeX，首页展示 `featured: true` 的论文。
- `src/site.ts`：共享文案和地址。`src/layouts/Layout.astro`：公共页眉、导航、页脚。`src/components/Home.astro`：课题组介绍。`src/styles/site.css`：桌面和移动端样式。
- 修改 ID 需要同步检查站内链接。公开前请审核人员名单、论文与招生措辞、院徽使用及院系审批要求。

## GitHub Pages

Select **GitHub Actions** as the Pages source under repository Settings → Pages. The workflow builds and deploys pushes to `main`. There is no custom domain. `paths.mjs` holds the project base; `astro.config.mjs` holds the origin. Do not commit `dist/` or `node_modules/`.

## Credits and sources

- Adapted the academic page organization and author-link component of [Tong Group Lab Website Template](https://github.com/tonggroup/lab-website-template/tree/34806d577b221bdd97131aa8596a1d35a0b90de5) (MIT; see `public/licenses/tonggroup.txt`). Design reference: [UCSD VLSI CAD Laboratory](https://vlsicad.ucsd.edu/). No UCSD assets are embedded.
- The college emblem and wordmark are from [Fudan ICMNE](https://icmne.fudan.edu.cn/): [white mark](https://icmne.fudan.edu.cn/_upload/tpl/15/2c/5420/template5420/images/logo.png) and [color lockup](https://icmne.fudan.edu.cn/_upload/tpl/15/2c/5420/template5420/images/logo2.png), cropped and resized. Rights remain with the institution. Fonts and icon licenses: `public/licenses/`.
- Profiles: [Zhiang Wang](https://icmne.fudan.edu.cn/97/b8/c48925a759736/page.htm), [Zhiyu Zheng](https://zhiyuzheng.com/). Research and publications link directly to the source projects, conference programs and papers. Additional records: [UCSD conference list](https://vlsicad.ucsd.edu/Publications/Conferences/index.html), [MLCAD 2026](https://mlcad.org/symposium/2026/program/), [ISPD 2026](https://dblp.org/db/conf/ispd/ispd2026.html), [ASP-DAC 2027](https://www.aspdac.com/aspdac2027/).
