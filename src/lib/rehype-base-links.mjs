/**
 * Content authors write site-rooted links such as /publications/#foo.
 * GitHub Pages serves this repository under a subpath, so prefix them here
 * instead of making every Markdown file aware of the deployment URL.
 */
export default function rehypeBaseLinks({ base = '/' } = {}) {
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  const visit = node => {
    if (node.type === 'element' && node.properties) {
      for (const key of ['href', 'src']) {
        const value = node.properties[key];
        if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
          node.properties[key] = prefix + value;
        }
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  return tree => visit(tree);
}
