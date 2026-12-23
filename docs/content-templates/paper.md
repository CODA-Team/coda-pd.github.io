---
# 论文：复制到 src/content/papers/<citation-key>.md
# 文件名即论文锚点与 BibTeX key，例如 zheng2026reviewdse
# year 会自动生成年份分组；featured: true 会出现在首页“论文选读”
title: "Paper title"
authors: ["Author One", "Author Two"]
venue: ICCAD
# 会议默认 inproceedings。期刊填 article，书籍章节填 incollection 并补 publisher。
# arXiv 预印本只需填 venue: arXiv，自动按 article 导出。
# bibType: article
# publisher: Springer International Publishing
year: 2026
# note: Accepted          # 可选：可用值见 src/lib/i18n.ts 中的 paperNotes
featured: false
url: https://example.com   # 必填：出版社页面、arXiv 或 DOI 链接
# urlIsProgram: true  # 仅当 url 指向会议日程时取消注释
pdf: https://example.com/paper.pdf   # 可选
slides: https://example.com/slides.pdf   # 可选
code: https://github.com/owner/repo   # 可选
doi: 10.0000/example   # 可选
pages: "1-10"          # 可选
---
