import { defineConfig } from 'astro/config';
import { base } from './paths.mjs';

// This repository is a project site, not the CODA-Team organization homepage.
export default defineConfig({
  site: 'https://coda-team.github.io',
  base,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
