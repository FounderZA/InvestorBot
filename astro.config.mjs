import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

const useVercel = process.env.DEPLOY_TARGET === 'vercel';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? 'http://localhost:4321',
  output: 'static',
  adapter: useVercel ? vercel() : node({ mode: 'standalone' }),
  devToolbar: { enabled: false },
});
