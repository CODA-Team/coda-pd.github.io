# 参与维护 CODA-PD 网站

日常更新从[内容模板](docs/content-templates/README.md)开始。先看[编辑规范](docs/editorial-guide.md)核实事实，改页面或样式时再看[设计规范](docs/design-system.md)。使用编程助手时请它先读 [AGENTS.md](AGENTS.md)。

## 谁来确认

| 改动 | 提交与审核 |
| --- | --- |
| 个人资料、主页、联系方式 | 本人更新，代改需本人确认。首次列入课题组、身份变化和校友归类请负责人确认。 |
| 论文、代码、动态 | 成员可以提交有来源的条目。由维护者核对归属、链接及双语内容，涉及他人信息时先与本人确认。 |
| 首页精选、研究方向、招生及代表课题组的公告 | 在 PR 里写明依据，由课题组负责人或其指定维护者确认后发布。 |
| 全站样式、依赖、部署及检查规则 | 单独说明影响、验证方法及回退方式，由网站维护者审阅。 |

这里描述协作分工。CI 检查代码与页面，事实和审批仍由人核对。不要将内部邮件、未公开名单、私人联系方式或访问凭据贴到公开 PR。

## 第一次提交

1. 从最新的 `main` 建分支，例如 `git switch -c content/update-profile`。没有仓库写权限时，可以在自己的 fork 上操作。
2. 修改对应的 Markdown。例如新增成员时把 [person.md](docs/content-templates/person.md) 复制到 `src/content/people/<id>.md`，替换所有示例，删除不用的可选字段。现有成员直接编辑原文件。成员页会自动汇总，名字与论文英文署名完全匹配时会自动互链。
3. 使用 Node.js 22.12 或更高的兼容版本，在项目根目录执行以下命令。首次安装或锁文件变化时执行 `npm ci`，首次使用或升级 Playwright 后安装对应的 Chromium。

   ```sh
   npm ci
   npx playwright install chromium
   npm run verify
   git diff --check
   ```

4. 用 `npm run dev` 打开终端打印的站点地址。检查英文页和对应的 `zh/` 页面、语言切换、成员锚点及外链。新增成员时，确认分组和姓名顺序正确，两种姓名均可搜到。新增论文时，核对作者链接和复制出来的引用。
5. 用 `git status --short` 检查文件，按路径暂存并查看 `git diff --cached`。提交标题用简短的英文动词短语，例如 `Update member research interests`。不添加 AI 署名、AI 联合作者或生成工具尾注。推送分支后，向 `main` 发起 PR，填写[模板](.github/pull_request_template.md)。

## 检查与发布

- PR 会运行 [Site checks](.github/workflows/ci.yml)。`npm run verify` 依次做类型检查、构建、体积检查和浏览器测试。缺少双语文件、链接锚点错误或检查失败时，先定位到具体条目再修正。正常新增条目不需要手动调整测试里的总数。
- 维护者核对依据、检查结果和必要的审核意见后再合并。维护者明确授权的直接推送也要完成相同核验。
- 更新 `main` 后，[Pages 工作流](.github/workflows/pages.yml)会重新验证并部署。维护者检查该提交的 [Actions 运行记录](https://github.com/CODA-Team/coda-pd.github.io/actions/workflows/pages.yml)，再从[英文首页](https://coda-team.github.io/coda-pd.github.io/)和[中文首页](https://coda-team.github.io/coda-pd.github.io/zh/)核实更新。需要回退时，优先用新提交撤销对应改动，保留历史。
