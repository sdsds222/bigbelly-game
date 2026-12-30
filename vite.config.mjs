import { readFileSync } from 'node:fs'

// Use live sources in dev while keeping the root HTML playable from disk.
export default {
  plugins: [
    {
      name: 'big-belly-template',
      apply: 'serve',
      transformIndexHtml: {
        order: 'pre',
        handler() {
          return readFileSync(new URL('./game.template', import.meta.url), 'utf8')
        },
      },
    },
  ],
}
