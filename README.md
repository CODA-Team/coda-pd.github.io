# CODA-PD · Fudan University

CODA-PD is a physical design research group at Fudan University.
CODA stands for [Computing, Optimization, and Design Automation](https://github.com/krzhu/krzhu.github.io/blob/7dc73a3b0394ebfb1c84f0e46b909e044a1d4db8/_pages/opening.md#L8).

English lives at `/coda-pd.github.io/`,
Chinese at `/coda-pd.github.io/zh/`. Built with Astro, deployed to GitHub Pages by
`.github/workflows/pages.yml`.

## 参与维护

从[贡献指南](CONTRIBUTING.md)开始。只改内容可以直接在 GitHub 提交 PR，由 CI 验证。编程助手先读 [AGENTS.md](AGENTS.md)。

成员、论文、动态、研究方向和开源项目都在 [src/content](src/content/) 下，页面会自动汇总。
导航、机构名和页脚配置见 [src/site.ts](src/site.ts)，招生信息在 [Contact.astro](src/components/Contact.astro) 的 `#admissions` 段落。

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

仓库 Settings → Pages → Source 选 **GitHub Actions**。更新 `main` 后先执行 `npm run verify`，通过后部署。
`dist/`、`node_modules/`、`.preview/` 都不入库。

## 来源与许可

- 页面结构与作者互链思路改编自 [Tong Group Lab Website Template](https://github.com/tonggroup/lab-website-template/tree/34806d577b221bdd97131aa8596a1d35a0b90de5)（MIT，见 `public/licenses/tonggroup.txt`）；版式参考 [UCSD VLSI CAD Laboratory](https://vlsicad.ucsd.edu/)，未使用其素材。
- 院徽与院名组合取自 [复旦 ICMNE](https://icmne.fudan.edu.cn/)：[白色标识](https://icmne.fudan.edu.cn/_upload/tpl/15/2c/5420/template5420/images/logo.png)、[彩色组合](https://icmne.fudan.edu.cn/_upload/tpl/15/2c/5420/template5420/images/logo2.png)，仅做裁剪缩放，权利归学院。
- 字体与图标许可见 `public/licenses/`。
- 人员与论文信息： [Zhiang Wang](https://icmne.fudan.edu.cn/97/b8/c48925a759736/page.htm)、[Zhiyu Zheng](https://zhiyuzheng.com/)；会议与论文链接指向原始来源。
