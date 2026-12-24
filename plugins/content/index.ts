import path from 'node:path'
import type { Plugin } from 'vite'
import { compilePage } from './markdown.ts'
import { loadSite, type Site } from './site.ts'

const VIRTUAL_ID = 'virtual:content'
const RESOLVED_ID = `\0${VIRTUAL_ID}`

/**
 * content/ を読むプラグイン。
 * - `virtual:content` … 目次（toc）とページの一覧（pages）
 * - `content/**\/*.md` … 記事ページの Vue コンポーネントに変換
 */
export function content(): Plugin {
  let root = ''
  let site: Site | undefined
  const currentSite = () => (site ??= loadSite(root))

  return {
    name: 'content',
    enforce: 'pre',
    configResolved(config) {
      root = path.join(config.root, 'content')
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      const { toc, pages } = currentSite()
      const entries = [...pages.values()].map(
        (page) =>
          `{ path: ${JSON.stringify(page.path)}, load: () => import(${JSON.stringify(`/content/${page.file}`)}) }`,
      )
      return `export const toc = ${JSON.stringify(toc)}\nexport const pages = [${entries.join(',\n')}]\n`
    },
    async transform(_code, id) {
      if (!id.endsWith('.md') || !id.startsWith(root)) return null
      const file = path.relative(root, id).replaceAll(path.sep, '/')
      const page = [...currentSite().pages.values()].find((entry) => entry.file === file)
      if (!page) return null
      return { code: await compilePage(page, currentSite(), root), map: null }
    },
    configureServer(server) {
      // 目次・リンク・題名はページをまたいで効くので、content/ が変わったら全部読み直す
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(root)) return
        site = undefined
        server.moduleGraph.invalidateAll()
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
