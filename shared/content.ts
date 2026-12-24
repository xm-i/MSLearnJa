/** プラグイン（ビルド時）と画面（src/）の両方で使う、コンテンツの型 */

export interface License {
  name: string
  url: string
}

/** 訳の元になった英語の記事 */
export interface Original {
  url: string
  title?: string
  author?: string
  /** 原文の更新日（YYYY-MM-DD） */
  updated?: string
  license?: License
}

export interface Provenance {
  /** 見本ページ。原文を持たず、画面にも見本と出す */
  placeholder: boolean
  original?: Original
  /** 訳した日（YYYY-MM-DD） */
  translated?: string
}

export interface PageLink {
  path: string
  title: string
}

export interface ModuleEntry extends PageLink, Provenance {
  kind: 'module'
  description: string
  units: PageLink[]
}

export interface ArticleEntry extends PageLink {
  kind: 'article'
  description: string
}

export type TocEntry = ModuleEntry | ArticleEntry

/** 目次の大きなまとまり。MS Learn のラーニングパス 1 つ、または記事の分類 1 つに当たる */
export interface TocGroup {
  id: string
  title: string
  description: string
  originalUrl?: string
  items: TocEntry[]
}

export interface Heading {
  id: string
  text: string
  depth: 2 | 3
}

export interface QuizChoice {
  html: string
  correct: boolean
  explanationHtml: string
}

export interface QuizQuestion {
  html: string
  choices: QuizChoice[]
}

export interface PageInfo extends PageLink, Provenance {
  description: string
  headings: Heading[]
  quiz: QuizQuestion[]
}
