import { readFileSync } from 'node:fs'
import path from 'node:path'
import { imageSize } from 'image-size'
import MarkdownIt from 'markdown-it'
import { bundledLanguages, bundledLanguagesAlias, createHighlighter } from 'shiki'
import type { Heading, PageInfo, QuizQuestion } from '../../shared/content.ts'
import { fail, LEARN_ORIGIN, learnUrl, normalizePath, type Page, type Site } from './site.ts'

type Token = ReturnType<InstanceType<typeof MarkdownIt>['parse']>[number]

interface Alert {
  type: string
  title: string
}

const ALERTS: Record<string, Alert> = {
  NOTE: { type: 'note', title: '補足' },
  TIP: { type: 'tip', title: 'ヒント' },
  IMPORTANT: { type: 'important', title: '重要' },
  CAUTION: { type: 'caution', title: '注意' },
  WARNING: { type: 'warning', title: '警告' },
  // MS Learn にはない、このサイトだけの書き方。原文と、訳した人の補足を見分けられるようにする
  TRANSLATOR: { type: 'translator', title: '訳注' },
}

const JAPANESE = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/

/**
 * Markdown の決まりでは、`**「設定」**を` のように、記号と文字に挟まれた `**` は太字の終わりにならない。
 * 単語の間に空白がある言語のための決まりなので、隣が日本語のときは終わり（と始まり）として扱う。
 */
function createMarkdown() {
  const md = new MarkdownIt({ html: true })
  md.inline.State = class extends md.inline.State {
    override scanDelims(start: number, canSplitWord: boolean) {
      const result = super.scanDelims(start, canSplitWord)
      if (this.src[start] !== '*') return result
      const before = this.src[start - 1] ?? ' '
      const after = this.src[start + result.length] ?? ' '
      result.can_open ||= JAPANESE.test(before) && !/\s/.test(after)
      result.can_close ||= JAPANESE.test(after) && !/\s/.test(before)
      return result
    }
  }
  return md
}

/** `> [!div class="..."]` のうち、見た目を用意しているもの */
const DIV_CLASSES: Record<string, string> = {
  nextstepaction: 'next-step',
  checklist: 'checklist',
}

/** MS Learn で使われる言語名 → Shiki の言語名（同じ名前のものは書かない） */
const LANGUAGE_ALIASES: Record<string, string> = {
  '': 'text',
  azurecli: 'bash',
  azurepowershell: 'powershell',
  cmd: 'bat',
  console: 'text',
  dotnetcli: 'bash',
  output: 'text',
}

const LANGUAGE_LABELS: Record<string, string> = {
  '': 'テキスト',
  azurecli: 'Azure CLI',
  azurepowershell: 'Azure PowerShell',
  bash: 'Bash',
  bat: 'コマンド プロンプト',
  cmd: 'コマンド プロンプト',
  console: 'コンソール',
  csharp: 'C#',
  css: 'CSS',
  dockerfile: 'Dockerfile',
  dotnetcli: '.NET CLI',
  html: 'HTML',
  http: 'HTTP',
  javascript: 'JavaScript',
  json: 'JSON',
  markdown: 'Markdown',
  output: '出力',
  powershell: 'PowerShell',
  python: 'Python',
  sh: 'シェル',
  sql: 'SQL',
  text: 'テキスト',
  typescript: 'TypeScript',
  xml: 'XML',
  yaml: 'YAML',
  yml: 'YAML',
}

const highlighter = await createHighlighter({
  themes: ['github-light-high-contrast', 'github-dark-high-contrast'],
  langs: [],
})

/** コードブロックの言語名。Learn の「試してみる」ボタン用の -interactive は使わないので落とす */
function fenceLanguage(info: string): string {
  return (info.trim().split(/[\s{]/)[0] ?? '').toLowerCase().replace(/-interactive$/, '')
}

function shikiLanguage(name: string): string {
  const language = LANGUAGE_ALIASES[name] ?? name
  return language in bundledLanguages || language in bundledLanguagesAlias ? language : 'text'
}

function highlight(code: string, name: string): string {
  const html = highlighter.codeToHtml(code.replace(/\n$/, ''), {
    lang: shikiLanguage(name),
    themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    defaultColor: 'light-dark()',
  })
  // 色は light-dark() で足りるので、一緒に出る変数を落として半分ほどの大きさにする
  return html.replace(/;--shiki-(?:light|dark)(?:-bg)?:#[0-9a-f]+/gi, '')
}

/** script に置く文字列。</script> がそのまま入ると、SFC の script がそこで終わってしまう */
function literal(value: unknown): string {
  return JSON.stringify(value).replaceAll('</', '<\\/')
}

/** `key="value"` の並びを読む（:::image など） */
function parseAttributes(source: string, file: string): Record<string, string> {
  const attributes: Record<string, string> = {}
  const rest = source.replace(/([\w-]+)="([^"]*)"/g, (_match, key: string, value: string) => {
    attributes[key] = value
    return ''
  })
  if (rest.trim() !== '') fail(file, `読み取れない書き方があります: ${source.trim()}`)
  return attributes
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

function plainText(tokens: Token[] | null): string {
  return (tokens ?? [])
    .filter((token) => token.type === 'text' || token.type === 'code_inline')
    .map((token) => token.content)
    .join('')
}

/** Vue のテンプレートに置くので、本文の `{{`（GitHub Actions の式など）を補間と読ませない */
function escapeMustaches(html: string): string {
  return html.replaceAll('{{', '&#123;&#123;').replaceAll('}}', '&#125;&#125;')
}

/**
 * 1 ページ分の変換。MS Learn の Markdown のうち、注意書き・タブ・画像・見出しの目印を読む。
 * 用意していない書き方は、崩れたまま表示せずにビルドを止める。
 */
class PageRenderer {
  readonly headings: Heading[] = []
  /** コンポーネントへ渡す値。テンプレートに埋め込まず script 側の定数にする */
  readonly constants: string[] = []
  readonly #md = createMarkdown()
  readonly #anchors = new Set<string>()
  readonly #page: Page
  readonly #site: Site
  readonly #contentRoot: string
  /** クイズの文は v-html で出すので、中の内部リンクも普通の <a> にする */
  #plainLinks = false

  constructor(page: Page, site: Site, contentRoot: string) {
    this.#page = page
    this.#site = site
    this.#contentRoot = contentRoot
    this.#addDirectives()
    this.#addTransforms()
    this.#addRenderRules()
  }

  async renderBody(): Promise<string> {
    const env = {}
    const tokens = this.#md.parse(this.#page.body, env)
    const languages = tokens
      .filter((token) => token.type === 'fence' || token.type === 'code_block')
      .map((token) => shikiLanguage(fenceLanguage(token.info)))
      .filter((language) => language !== 'text')
    await highlighter.loadLanguage(...(languages as (keyof typeof bundledLanguages)[]))
    return escapeMustaches(this.#md.renderer.render(tokens, this.#md.options, env))
  }

  renderQuiz(): QuizQuestion[] {
    const quiz = this.#page.quiz
    if (quiz === undefined) return []
    this.#plainLinks = true
    const questions = (quiz as { questions?: unknown }).questions
    if (!Array.isArray(questions)) this.#fail('quiz.questions がありません')

    return questions.map((question: { content?: unknown; choices?: unknown }, index) => {
      const where = `quiz の ${index + 1} 問目`
      const { content, choices } = question
      if (typeof content !== 'string') this.#fail(`${where}に content がありません`)
      if (!Array.isArray(choices)) this.#fail(`${where}に choices がありません`)
      if (!choices.some((choice) => choice.isCorrect === true)) {
        this.#fail(`${where}に正解（isCorrect: true）がありません`)
      }
      return {
        html: this.#md.renderInline(content),
        choices: choices.map((choice) => ({
          html: this.#md.renderInline(String(choice.content)),
          correct: choice.isCorrect === true,
          explanationHtml: this.#md.renderInline(String(choice.explanation ?? '')),
        })),
      }
    })
  }

  #fail(message: string): never {
    fail(this.#page.file, message)
  }

  #constant(value: unknown): string {
    const name = `c${this.constants.length}`
    this.constants.push(`const ${name} = ${literal(value)}`)
    return name
  }

  /** `:::image ...:::` を読み、ほかの `:::` で始まる書き方は断る */
  #addDirectives() {
    this.#md.block.ruler.before(
      'fence',
      'learn_directive',
      (state, startLine, endLine, silent) => {
        const lineAt = (line: number) =>
          state.src.slice((state.bMarks[line] ?? 0) + (state.tShift[line] ?? 0), state.eMarks[line])
        const line = lineAt(startLine)
        if (!line.startsWith(':::')) return false
        if (silent) return true

        const match = /^:::image\s+(.*?):::\s*$/.exec(line)
        if (!match) this.#fail(`まだ用意していない書き方です: ${line}`)
        const attributes = parseAttributes(match[1] ?? '', this.#page.file)
        const { type = 'content', source, 'alt-text': alt, lightbox } = attributes
        if (type !== 'content' && type !== 'complex') {
          this.#fail(`まだ用意していない画像の type です: ${type}`)
        }
        if (!source || !alt) this.#fail(`画像に source か alt-text がありません: ${line}`)

        let nextLine = startLine + 1
        let longDescription = ''
        if (type === 'complex') {
          const lines: string[] = []
          while (nextLine < endLine && !/^:::image-end:::\s*$/.test(lineAt(nextLine))) {
            lines.push(lineAt(nextLine))
            nextLine++
          }
          if (nextLine >= endLine) this.#fail(`:::image-end::: がありません: ${line}`)
          nextLine++
          longDescription = lines.join('\n').trim()
        }

        const token = state.push('html_block', '', 0)
        token.map = [startLine, nextLine]
        const description = longDescription
          ? `<figcaption class="visually-hidden">${this.#md.utils.escapeHtml(longDescription)}</figcaption>`
          : ''
        token.content = `<figure>${this.#image(source, alt, lightbox)}${description}</figure>\n`
        state.line = nextLine
        return true
      },
      { alt: ['paragraph', 'blockquote', 'list'] },
    )
  }

  #addTransforms() {
    // インラインを読む前に、行頭の目印（[!NOTE] や {#id}）を本文から取り除く
    this.#md.core.ruler.after('block', 'learn_blocks', (state) => {
      this.#transformTabs(state.tokens)
      this.#transformQuotes(state.tokens)
      this.#transformHeadings(state.tokens)
    })
    this.#md.core.ruler.push('learn_outline', (state) => {
      state.tokens.forEach((token, index) => {
        if (token.type !== 'heading_open' || (token.tag !== 'h2' && token.tag !== 'h3')) return
        const text = plainText(state.tokens[index + 1]?.children ?? null)
        const id = String(token.attrGet('id') ?? slugify(text))
        if (this.#anchors.has(id)) this.#fail(`見出しの目印 #${id} が 2 回出てきます`)
        this.#anchors.add(id)
        token.attrSet('id', id)
        this.headings.push({ id, text, depth: token.tag === 'h2' ? 2 : 3 })
      })
    })
    this.#md.core.ruler.push('learn_links', (state) => {
      for (const token of state.tokens) this.#transformLinks(token.children ?? [])
    })
  }

  /** `# [見出し](#tab/id)` から `---` までを <DocTabs> にまとめる */
  #transformTabs(tokens: Token[]) {
    const tabHeading = /^\[(.+)\]\(#tab\/([\w.-]+)(\/[\w.-]+)?\)$/
    let open: { index: number; level: number; tabs: { id: string; title: string }[] } | undefined

    for (let index = 0; index < tokens.length; index++) {
      const token = tokens[index]
      if (!token) continue

      const match =
        token.type === 'heading_open' ? tabHeading.exec(tokens[index + 1]?.content ?? '') : null
      if (match) {
        const [, title = '', id = '', dependent] = match
        if (dependent) this.#fail(`まだ用意していないタブの書き方です: ${match[0]}`)
        if (open && open.level !== token.level) this.#fail(`タブの入れ子は使えません: ${title}`)

        const slot = `<template #tab${open ? open.tabs.length : 0}>\n`
        token.type = 'html_block'
        token.nesting = 0
        token.tag = ''
        token.content = open ? `</template>\n${slot}` : slot
        open ??= { index, level: token.level, tabs: [] }
        open.tabs.push({ id, title })
        tokens.splice(index + 1, 2)
        continue
      }

      if (open && token.type === 'hr' && token.level === open.level) {
        const first = tokens[open.index]
        const name = this.#constant(open.tabs)
        if (first) first.content = `<DocTabs :tabs="${name}">\n${first.content}`
        token.type = 'html_block'
        token.tag = ''
        token.content = '</template>\n</DocTabs>\n'
        open = undefined
      }
    }
    if (open) this.#fail(`タブの終わりの --- がありません: ${open.tabs[0]?.title}`)
  }

  /** `> [!NOTE]` などの注意書き */
  #transformQuotes(tokens: Token[]) {
    tokens.forEach((token, index) => {
      const inline = tokens[index + 2]
      if (token.type !== 'blockquote_open' || inline?.type !== 'inline') return
      const marker = /^\[!([A-Za-z]+)([^\]]*)\]\s*/.exec(inline.content)
      if (!marker) return

      const name = marker[1] ?? ''
      const alert = ALERTS[name.toUpperCase()]
      const divClass = DIV_CLASSES[/class="(\w+)"/.exec(marker[2] ?? '')?.[1] ?? '']
      if (name.toUpperCase() === 'VIDEO') {
        const url = (marker[2] ?? '').trim()
        inline.content = `[動画を見る（英語）](${url})`
        token.meta = { className: 'next-step' }
        return
      }
      if (alert) token.meta = { className: `alert alert-${alert.type}`, title: alert.title }
      else if (name === 'div' && divClass) token.meta = { className: divClass }
      else this.#fail(`まだ用意していない書き方です: ${marker[0].trim()}`)

      inline.content = inline.content.slice(marker[0].length)
      if (inline.content === '') {
        for (const empty of tokens.slice(index + 1, index + 4)) empty.hidden = true
      }
    })
  }

  /** 見出しの末尾の {#id} を id にする。訳しても原文と同じ #リンク が使えるようにするため */
  #transformHeadings(tokens: Token[]) {
    tokens.forEach((token, index) => {
      if (token.type !== 'heading_open') return
      const inline = tokens[index + 1]
      if (!inline) return
      if (token.tag === 'h1') {
        this.#fail(`本文の見出しは ## から始めてください（題名は title に書く）: ${inline.content}`)
      }
      const match = /\s*\{#([\w.-]+)\}\s*$/.exec(inline.content)
      if (!match) return
      token.attrSet('id', match[1] ?? '')
      inline.content = inline.content.slice(0, match.index)
    })
  }

  #transformLinks(children: Token[]) {
    const closing: string[] = []
    for (const token of children) {
      if (token.type === 'text' && /^\[!/.test(token.content)) {
        this.#fail(`まだ用意していない書き方です: ${token.content}`)
      }
      if (token.type === 'link_close') {
        token.tag = closing.pop() ?? 'a'
      }
      if (token.type !== 'link_open') continue

      const link = this.#resolveLink(String(token.attrGet('href') ?? ''))
      const isRouterLink = link.internal && !link.href.startsWith('#') && !this.#plainLinks
      token.tag = isRouterLink ? 'RouterLink' : 'a'
      token.attrs = [[isRouterLink ? 'to' : 'href', link.href]]
      if (!link.internal) {
        token.attrPush(['target', '_blank'])
        token.attrPush(['rel', 'noopener'])
        token.attrPush(['class', 'external'])
      }
      closing.push(token.tag)
    }
  }

  /** 訳があるページはサイト内へ、ないページは英語の原文へつなぐ */
  #resolveLink(href: string): { href: string; internal: boolean } {
    if (href.startsWith('#')) {
      const id = decodeURIComponent(href.slice(1))
      if (!pageAnchors(this.#page).has(id)) this.#fail(`このページに ${href} の見出しがありません`)
      return { href: `#${id}`, internal: true }
    }

    const isAbsolute = /^[a-z][a-z+.-]*:/i.test(href)
    // <xref:...> は .NET や Azure の API 名から URL を引く書き方で、対応表がないと直せない
    if (isAbsolute && !/^(https?|mailto):/i.test(href)) {
      this.#fail(`まだ用意していないリンクの書き方です: ${href}`)
    }
    if (isAbsolute && !href.startsWith(`${LEARN_ORIGIN}/`)) return { href, internal: false }

    // 相対パスは、このファイルの場所を基準にする（index.md でも同じ数え方になる）
    const base = new URL(`/${this.#page.file}`, LEARN_ORIGIN)
    const url = new URL(href.replace(/\.(md|yml)(?=$|[?#])/, ''), base)
    const target = normalizePath(
      url.pathname.replace(/^\/[a-z]{2}-[a-z]{2}(?=\/)/, '').replace(/\/index$/, ''),
    )

    if (this.#site.paths.has(target)) {
      const page = this.#site.pages.get(target)
      const id = decodeURIComponent(url.hash.slice(1))
      if (id && !(page && pageAnchors(page).has(id))) {
        this.#fail(`リンク先に見出しがありません: ${href}`)
      }
      return { href: target + (id && `#${id}`), internal: true }
    }

    const isRelative = !isAbsolute && !href.startsWith('/')
    const original = this.#page.original?.url
    if (isRelative && original && !original.startsWith(`${LEARN_ORIGIN}/`)) {
      return { href: new URL(href, original).href, internal: false }
    }
    if (isRelative && this.#page.placeholder) this.#fail(`リンク先がありません: ${href}`)
    return { href: learnUrl(target) + url.search + url.hash, internal: false }
  }

  #image(source: string, alt: string, lightbox?: string): string {
    if (/^([a-z]+:|\/)/i.test(source)) {
      this.#fail(`画像は記事の近くに置いて、相対パスで書いてください: ${source}`)
    }
    const file = path.join(this.#contentRoot, path.dirname(this.#page.file), source)
    let size: { width: number; height: number }
    try {
      size = imageSize(readFileSync(file))
    } catch {
      this.#fail(`画像を読めません: ${source}`)
    }
    const image = {
      src: this.#importAsset(source),
      full: lightbox ? this.#importAsset(lightbox) : undefined,
      alt: this.#constant(alt),
    }
    const full = image.full ? ` :full="${image.full}"` : ''
    return `<ContentImage :src="${image.src}"${full} :alt="${image.alt}" :width="${size.width}" :height="${size.height}" />`
  }

  #importAsset(source: string): string {
    const name = `c${this.constants.length}`
    this.constants.push(`import ${name} from ${JSON.stringify(`./${source.replace(/^\.\//, '')}`)}`)
    return name
  }

  #addRenderRules() {
    const { rules } = this.#md.renderer
    const { escapeHtml } = this.#md.utils

    rules.fence = rules.code_block = (tokens, index) => {
      const token = tokens[index]
      if (!token) return ''
      const language = fenceLanguage(token.info)
      const html = this.#constant(highlight(token.content, language))
      const label = LANGUAGE_LABELS[language] ?? language
      return `<CodeBlock label="${escapeHtml(label)}" :html="${html}" />\n`
    }
    rules.image = (tokens, index) => {
      const token = tokens[index]
      return token ? this.#image(String(token.attrGet('src') ?? ''), token.content) : ''
    }
    rules.blockquote_open = (tokens, index) => {
      const meta = tokens[index]?.meta as { className: string; title?: string } | null
      if (!meta) return '<blockquote>\n'
      const title = meta.title ? `<p class="alert-title">${meta.title}</p>\n` : ''
      return `<div class="${meta.className}"${meta.title ? ' role="note"' : ''}>\n${title}`
    }
    rules.blockquote_close = (tokens, index) => {
      let depth = 1
      for (let i = index - 1; i >= 0; i--) {
        if (tokens[i]?.type === 'blockquote_close') depth++
        if (tokens[i]?.type === 'blockquote_open' && --depth === 0) {
          return tokens[i]?.meta ? '</div>\n' : '</blockquote>\n'
        }
      }
      return '</blockquote>\n'
    }
    rules.table_open = () => '<div class="table-scroll" tabindex="0">\n<table>\n'
    rules.table_close = () => '</table>\n</div>\n'
  }
}

const anchorCache = new WeakMap<Page, Set<string>>()

/** ページ内の見出しの目印。リンク先が実在するかを調べるために、見出しだけを先に読む */
function pageAnchors(page: Page): Set<string> {
  const cached = anchorCache.get(page)
  if (cached) return cached
  const tokens = createMarkdown().parse(page.body, {})
  const anchors = new Set<string>()
  tokens.forEach((token, index) => {
    if (token.type !== 'heading_open') return
    const text = plainText(tokens[index + 1]?.children ?? null)
    const match = /\s*\{#([\w.-]+)\}\s*$/.exec(text)
    anchors.add(match?.[1] ?? slugify(text))
  })
  anchorCache.set(page, anchors)
  return anchors
}

/** Markdown 1 ページを、記事の枠（ArticlePage）に本文を入れた Vue SFC にする */
export async function compilePage(page: Page, site: Site, contentRoot: string): Promise<string> {
  const renderer = new PageRenderer(page, site, contentRoot)
  const html = await renderer.renderBody()
  const info: PageInfo = {
    path: page.path,
    title: page.title,
    description: page.description,
    placeholder: page.placeholder,
    original: page.original,
    translated: page.translated,
    headings: renderer.headings,
    quiz: renderer.renderQuiz(),
  }
  const components = ['ArticlePage', 'CodeBlock', 'ContentImage', 'DocTabs']
  return [
    '<script setup>',
    ...components.map((name) => `import ${name} from '@/components/${name}.vue'`),
    ...renderer.constants,
    `const page = ${literal(info)}`,
    '</script>',
    '<template>',
    `<ArticlePage :page="page">\n${html}</ArticlePage>`,
    '</template>',
    '',
  ].join('\n')
}
