// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { remarkInlineEditorialImage } from './scripts/remark-inline-editorial-image.mjs';
import { getDeploymentTarget } from './deployment-targets.mjs';

const deployment = getDeploymentTarget(process.env.DEPLOY_TARGET);
const basePath = deployment.base.replace(/\/$/, '');
const legacyProductRoutes = new Set([
  '/digital-signage',
  '/shelf-labels',
  '/video-streaming',
  '/software-development',
  '/mk/digital-signage',
  '/mk/shelf-labels',
  '/mk/video-streaming',
  '/mk/software-development',
]);

// https://astro.build/config
export default defineConfig({
  site: deployment.site,

  i18n: {
    locales: ["en", "mk"],
    defaultLocale: "en",

    routing: {
      prefixDefaultLocale: false,
    },
  },

  base: deployment.base,

  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        const route = basePath && pathname.startsWith(`${basePath}/`)
          ? pathname.slice(basePath.length)
          : pathname;
        return !legacyProductRoutes.has(route.replace(/\/+$/, '') || '/');
      },
    }),
  ],

  markdown: {
    processor: unified({
      remarkPlugins: [remarkInlineEditorialImage],
    }),
  },
});

