import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import vercel from '@astrojs/vercel'
import tailwindcss from '@tailwindcss/vite'
import icon from 'astro-icon'
import { defineConfig } from 'astro/config'
import { redirects } from './src/libs/configs'

const ignoreElementNames = ['h1', 'a', 'img', 'table']

export default defineConfig({
  server: { port: 8000, host: true },
  site: 'https://lifeni.life',
  integrations: [mdx({ optimize: { ignoreElementNames } }), sitemap(), icon()],
  vite: { plugins: [tailwindcss()] },
  markdown: {
    syntaxHighlight: 'shiki',
    shikiConfig: { theme: 'css-variables' },
  },
  redirects,
  adapter: vercel({
    isr: { expiration: 60 * 10 },
  }),
})
