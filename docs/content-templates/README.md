# 内容模板

复制对应文件到 `src/content/` 下改名即可，页面会自动更新。

| 想添加 | 复制到 | 文件名决定 |
| --- | --- | --- |
| 成员（教师 / 学生 / 校友） | `src/content/people/<id>.md` | 页面锚点 `#<id>` |
| 论文 | `src/content/papers/<citation-key>.md` | 论文锚点与 BibTeX key |
| 研究方向 | `src/content/research/<id>.md` | 页面锚点 `#<id>` |
| 动态 | `src/content/news/<slug>-en.md` 和 `<slug>-zh.md` | 两个文件必须成对、日期一致 |
| 开源项目 | `src/content/projects/<id>.md` | 页面锚点 `#<id>` |

注意：

- 这里的模板文件不会被站点加载，只供复制；正式内容只放在 `src/content/` 下。
- 字段缺失、写错或语言不全，`npm run check` 会直接报错并指出文件。
- 改完在本地运行 `npm run verify`，通过后再提交推送。
