# 更新 CODA-PD 网站

## 只改内容

可以直接在 GitHub 网页编辑 Markdown，**不需要在本地安装 Node.js 或 Chromium**。

1. 在 [src/content](src/content/) 找到原文件。新增时复制[模板](docs/content-templates/README.md)，替换示例，删去不用的可选字段。保留已有文件名，避免旧链接失效。
2. 同步中英文。动态成对提交 `<slug>-en.md` 和 `<slug>-zh.md`，日期相同，`lang` 与后缀一致。站内链接写成 `/publications/#论文ID`，无需手写部署路径或语言前缀。
3. 提交到新分支或自己的 fork，向 `main` 发起 PR。写清改了什么，学术条目附公开来源。等 [Site checks](.github/workflows/ci.yml) 跑完，按报错修改。只改个人简介时，核对姓名、双语简介和链接即可。

提交标题用简短英文动词短语，例如 `Update member research interests`。不加 AI 署名或生成工具尾注。

## 哪些信息需要确认

| 内容 | 审核方式 |
| --- | --- |
| 本人资料 | 本人可更新。代改需本人确认，首次列入、身份变化和校友归类请负责人确认。 |
| 论文、项目和动态 | 维护者核对来源、归属和双语内容。公开论文署名按原文收录，不需要逐一征求合作者确认。 |
| 首页精选、研究方向、招生和公共声明 | 说明理由，交课题组负责人或其指定维护者确认。 |

合作者不自动算作组员。不要上传未公开的联系方式、内部邮件或凭据。遇到同名作者、发表状态变化或精选提名时，查阅[编辑规范](docs/editorial-guide.md)。

## 改代码、样式或部署

使用 Node.js 22.12 或更高的兼容版本。首次安装或锁文件变化后运行 `npm ci`，首次使用或升级 Playwright 后运行 `npx playwright install chromium`。提交前执行 `npm run verify` 和 `git diff --check`。改界面时按[设计规范](docs/design-system.md)核对桌面和手机效果。依赖或部署变动需说明影响和回退方法。

维护者审核后合并。直接推送 `main` 需维护者明确授权并在本地完成验证。主分支通过检查后自动部署，由发布者查看 [Actions](https://github.com/CODA-Team/coda-pd.github.io/actions/workflows/pages.yml) 并核对受影响的线上页面。
