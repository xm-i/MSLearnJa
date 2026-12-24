import { renameSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
// ssgOptions の型（vite の UserConfig への拡張）を読み込む
import type {} from 'vite-ssg'
import { content } from './plugins/content/index.ts'

const fromRoot = (target: string) => fileURLToPath(new URL(target, import.meta.url))
const distDir = fromRoot('./dist')

export default defineConfig({
  // content() は vue() より前に動かして .md を Vue SFC へ変換する
  plugins: [
    content(),
    vue({
      include: [/\.vue$/, /\.md$/],
      // コメントを残すと、書き出した HTML とブラウザ側の組み立てが食い違う
      template: { compilerOptions: { comments: false } },
    }),
  ],
  resolve: {
    alias: { '@': fromRoot('./src'), '#shared': fromRoot('./shared') },
  },
  build: {
    // 小さな画像も data: にしない。画像だけを開くリンクが、data: ではブラウザに止められるため
    assetsInlineLimit: 0,
    // 配布する JS に入るライブラリの著作権表示とライセンス文を書き出す
    license: { fileName: 'licenses.txt' },
  },
  ssgOptions: {
    script: 'async',
    formatting: 'none',
    dirStyle: 'nested',
    includedRoutes: (paths) => [...paths.filter((route) => !route.includes(':')), '/404/'],
    onFinished() {
      // 静的サーバーの多くは 404.html を 404 ページとして返す
      renameSync(path.join(distDir, '404/index.html'), path.join(distDir, '404.html'))
      rmSync(path.join(distDir, '404'), { recursive: true })
      // vite-ssg が作業用に書き出す一覧。配信には要らない
      rmSync(path.join(distDir, '.vite'), { recursive: true })
    },
  },
})
