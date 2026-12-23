import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import rehypeBaseLinks from './src/lib/rehype-base-links.mjs';
import { base } from './paths.mjs';

// This repository is a project site, not the CODA-Team organization homepage.
export default defineConfig({
  site: 'https://coda-team.github.io',
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', zh: 'zh-CN' } },
    }),
  ],
  markdown: {
    processor: unified({ rehypePlugins: [[rehypeBaseLinks, { base }]] }),
  },
});
