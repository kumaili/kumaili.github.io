import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Renders pages on request in dev; scripts/prerender.mjs does it for the build
function pages(): Plugin {
  return {
    name: 'pages',
    apply: 'serve',
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        if (!ctx.server) return html
        const path = new URL(ctx.originalUrl ?? '/', 'http://localhost').pathname
        const { render } = await ctx.server.ssrLoadModule('/src/render.tsx')
        const page = render(path)
        return html.replace('<!--head-->', () => page.head).replace('<!--app-->', () => page.body).replace('data-page=""', `data-page="${page.key}"`)
      },
    },
    handleHotUpdate({ file, server }) {
      if (/src\/.*\.tsx?$/.test(file)) server.ws.send({ type: 'full-reload' })
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), pages()],
  build: { copyPublicDir: !isSsrBuild },
}))
