/// <reference types="vite/client" />

/** 目次とページの一覧（plugins/content/index.ts が content/ から作る） */
declare module 'virtual:content' {
  import type { Component } from 'vue'
  import type { TocGroup } from '#shared/content'

  export const toc: TocGroup[]
  /** content/ の Markdown 1 つにつき 1 件。モジュールの概要ページは toc 側にある */
  export const pages: { path: string; load: () => Promise<{ default: Component }> }[]
}
