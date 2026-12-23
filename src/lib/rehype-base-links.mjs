/** Markdown uses site-rooted paths. Only page links follow the entry's language. */
export default function rehypeBaseLinks({ base = '/' } = {}) {
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  return (tree, file) => {
    const zh = file.data.astro?.frontmatter?.lang === 'zh';
    const visit = node => {
      if (node.type === 'element' && node.properties) {
        for (const key of ['href', 'src']) {
          const value = node.properties[key];
          if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) continue;

          // Keep downloads, images, explicit /zh/ paths, queries and fragments intact.
          const path = value.split(/[?#]/, 1)[0];
          const page = node.tagName === 'a' && key === 'href' && !/\.[^/]+$/.test(path);
          const locale = zh && page && !/^\/zh(?:\/|$)/.test(path) ? '/zh' : '';
          node.properties[key] = prefix + locale + value;
        }
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(tree);
  };
}
