import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parse as parseYaml } from 'yaml'
import type { ModuleEntry, Original, Provenance, TocEntry, TocGroup } from '../../shared/content.ts'

export const LEARN_ORIGIN = 'https://learn.microsoft.com'
/** 訳がないページへのリンクは、日本語版ではなく英語の原文へ送る */
const LEARN_ENGLISH = `${LEARN_ORIGIN}/en-us`

/** original.license に書けるライセンス（SPDX 識別子） */
const LICENSES: Record<string, { name: string; url: string }> = {
  'CC-BY-4.0': {
    name: 'CC BY 4.0',
    url: 'https://creativecommons.org/licenses/by/4.0/deed.ja',
  },
  MIT: { name: 'MIT License', url: 'https://opensource.org/license/mit' },
}

/** original.author を省いたときの著作者 */
const AUTHORS: Record<string, string> = {
  'learn.microsoft.com': 'Microsoft',
  'docs.github.com': 'GitHub',
}

/** 画面側で使っているので、コンテンツを置けない URL */
const RESERVED_PATHS = new Set(['/', '/about/', '/404/'])

export interface Page extends Provenance {
  file: string
  path: string
  title: string
  description: string
  /** frontmatter を除いた本文 */
  body: string
  quiz: unknown
}

export interface Site {
  toc: TocGroup[]
  /** URL のパス → Markdown のページ */
  pages: Map<string, Page>
  /** モジュールの概要ページを含む、すべての URL のパス */
  paths: Set<string>
}

type Fields = Record<string, unknown>

export function fail(file: string, message: string): never {
  throw new Error(`[content] ${file}: ${message}`)
}

function asFields(value: unknown, file: string, what: string): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    fail(file, `${what}の書き方が正しくありません`)
  }
  return value as Fields
}

function requiredText(fields: Fields, key: string, file: string): string {
  const value = fields[key]
  if (typeof value !== 'string' || value.trim() === '') fail(file, `${key} がありません`)
  return value.trim()
}

function optionalText(fields: Fields, key: string, file: string): string | undefined {
  if (fields[key] === undefined || fields[key] === null) return undefined
  return requiredText(fields, key, file)
}

function optionalDate(fields: Fields, key: string, file: string): string | undefined {
  const value = optionalText(fields, key, file)
  if (value !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    fail(file, `${key} は YYYY-MM-DD の形で書いてください: ${value}`)
  }
  return value
}

/** 末尾を / にそろえる。/ なしの URL は、置くサーバーによって余分な転送が起きるため */
export function normalizePath(value: string): string {
  return `/${value.split('/').filter(Boolean).join('/')}/`.replace('//', '/')
}

/** このサイトのパスに対応する、MS Learn の英語ページの URL */
export function learnUrl(pagePath: string): string {
  return `${LEARN_ENGLISH}${pagePath.replace(/\/$/, '')}`
}

function readProvenance(fields: Fields, pagePath: string, file: string): Provenance {
  if (fields.placeholder === true) return { placeholder: true }

  const source = asFields(fields.original ?? {}, file, 'original ')
  const url = optionalText(source, 'url', file) ?? learnUrl(pagePath)
  if (!URL.canParse(url)) fail(file, `original.url が URL ではありません: ${url}`)

  const licenseId = optionalText(source, 'license', file)
  const license = licenseId === undefined ? undefined : LICENSES[licenseId]
  if (licenseId !== undefined && !license) {
    fail(
      file,
      `知らないライセンスです: ${licenseId}（使えるもの: ${Object.keys(LICENSES).join(', ')}）`,
    )
  }

  const original: Original = {
    url,
    title: optionalText(source, 'title', file),
    author: optionalText(source, 'author', file) ?? AUTHORS[new URL(url).host],
    updated: optionalDate(source, 'updated', file),
    license,
  }
  return { placeholder: false, original, translated: optionalDate(fields, 'translated', file) }
}

function readPage(root: string, file: string): Page {
  const source = readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source)
  if (!match) fail(file, '先頭に --- で囲んだ title などの情報がありません')

  const fields = asFields(parseYaml(match[1] ?? ''), file, '先頭の情報')
  const pagePath = normalizePath(file.replace(/\.md$/, '').replace(/(^|\/)index$/, ''))
  return {
    file,
    path: pagePath,
    title: requiredText(fields, 'title', file),
    description: optionalText(fields, 'description', file) ?? '',
    body: match[2] ?? '',
    quiz: fields.quiz,
    ...readProvenance(fields, pagePath, file),
  }
}

function readModule(root: string, file: string, pages: Map<string, Page>): ModuleEntry {
  const fields = asFields(parseYaml(readFileSync(path.join(root, file), 'utf8')), file, '内容')
  const modulePath = normalizePath(path.posix.dirname(file))
  if (!Array.isArray(fields.units) || fields.units.length === 0) fail(file, 'units がありません')

  const units = fields.units.map((name) => {
    const page = pages.get(normalizePath(`${modulePath}${String(name)}`))
    if (!page) fail(file, `units の ${String(name)} に当たる ${String(name)}.md がありません`)
    return { path: page.path, title: page.title }
  })
  const listed = new Set(units.map((unit) => unit.path))
  for (const page of pages.values()) {
    if (page.path.startsWith(modulePath) && !listed.has(page.path)) {
      fail(page.file, `${file} の units に載っていません`)
    }
  }

  return {
    kind: 'module',
    path: modulePath,
    title: requiredText(fields, 'title', file),
    description: optionalText(fields, 'description', file) ?? '',
    units,
    ...readProvenance(fields, modulePath, file),
  }
}

function readToc(root: string, modules: Map<string, ModuleEntry>, pages: Map<string, Page>) {
  const file = 'toc.yml'
  if (!existsSync(path.join(root, file))) fail(file, 'ファイルがありません')
  const groups: unknown = parseYaml(readFileSync(path.join(root, file), 'utf8'))
  if (!Array.isArray(groups)) fail(file, '目次はグループの並びで書いてください')

  const listed = new Set<string>()
  const toc = groups.map((raw: unknown): TocGroup => {
    const fields = asFields(raw, file, 'グループ')
    const items = Array.isArray(fields.items) ? fields.items : []
    return {
      id: requiredText(fields, 'id', file),
      title: requiredText(fields, 'title', file),
      description: optionalText(fields, 'description', file) ?? '',
      originalUrl: optionalText(fields, 'original', file),
      items: items.map((item: unknown): TocEntry => {
        const itemPath = normalizePath(String(item))
        if (listed.has(itemPath)) fail(file, `${itemPath} が 2 回出てきます`)
        listed.add(itemPath)
        const module = modules.get(itemPath)
        if (module) {
          for (const unit of module.units) listed.add(unit.path)
          return module
        }
        const page = pages.get(itemPath)
        if (!page) fail(file, `${itemPath} に当たるファイルがありません`)
        return {
          kind: 'article',
          path: page.path,
          title: page.title,
          description: page.description,
        }
      }),
    }
  })

  for (const entryPath of [...modules.keys(), ...pages.keys()]) {
    if (!listed.has(entryPath)) fail(file, `${entryPath} が目次に載っていません`)
  }
  return toc
}

/** content/ 全体を読み、目次・モジュール・本文の対応が崩れていればビルドを止める */
export function loadSite(root: string): Site {
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll(path.sep, '/'))
    .sort()

  const pages = new Map<string, Page>()
  for (const file of files.filter((name) => name.endsWith('.md'))) {
    const page = readPage(root, file)
    if (RESERVED_PATHS.has(page.path)) fail(file, `${page.path} は別の画面で使っています`)
    if (pages.has(page.path)) fail(file, `${page.path} のページが 2 つあります`)
    pages.set(page.path, page)
  }

  const modules = new Map<string, ModuleEntry>()
  for (const file of files.filter((name) => path.posix.basename(name) === 'module.yml')) {
    const module = readModule(root, file, pages)
    modules.set(module.path, module)
  }

  return {
    toc: readToc(root, modules, pages),
    pages,
    paths: new Set([...modules.keys(), ...pages.keys()]),
  }
}
