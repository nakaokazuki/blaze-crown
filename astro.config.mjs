// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// https://astro.build/config
export default defineConfig({
  site: 'https://blaze-crown.com',
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => {
        if (page.includes('/search')) return false;
        if (page.includes('/drafts/')) return false;
        if (page.includes('/events/')) return false;
        if (page.includes('/page-submissions/')) return false;
        return true;
      },
    }),
    {
      name: 'omit-draft-pages',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          await rm(fileURLToPath(new URL('./drafts', dir)), { recursive: true, force: true });
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
