# 内容模板

请先看[贡献指南](../../CONTRIBUTING.md)与[编辑规范](../editorial-guide.md)。复制对应模板，替换全部示例并删除不用的可选字段。

| 想添加 | 复制到 | 文件名决定 |
| --- | --- | --- |
| 成员（教师 / 学生 / 校友） | `src/content/people/<id>.md` | 页面锚点 `#<id>` |
| 论文 | `src/content/papers/<citation-key>.md` | 论文锚点与 BibTeX key |
| 研究方向 | `src/content/research/<id>.md` | 页面锚点 `#<id>` |
| 动态 | `src/content/news/<slug>-en.md` 和 `<slug>-zh.md` | 两个文件必须成对、日期一致 |
| 开源项目 | `src/content/projects/<id>.md` | 页面锚点 `#<id>` |

注意：

- 这里的模板文件不会被站点加载，只供复制；正式内容只放在 `src/content/` 下。
- 新增成员、论文或动态后，核对双语页面、成员互链和外部来源。首页精选由负责人审核。
- 改完在本地运行 `npm run verify`，通过后提交到贡献分支并发起 PR。
