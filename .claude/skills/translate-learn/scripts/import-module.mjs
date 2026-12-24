// MS Learn のモジュール 1 つを、訳す前の下書き（英語）として .work/ に取り込む。
// 使い方: node .claude/skills/translate-learn/scripts/import-module.mjs <learn リポジトリのモジュールのフォルダー>
//
// 原文は YAML（題名・確認問題）と includes/*.md（本文）に分かれているので、1 ユニット 1 ファイルにまとめる。
// ついでに、どのモジュールにもある書式の崩れを直す。文章には手を付けない。

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parse, stringify } from 'yaml'

const source = process.argv[2]
if (!source || !existsSync(path.join(source, 'index.yml'))) {
  console.error('モジュールのフォルダー（index.yml がある場所）を指定してください')
  process.exit(1)
}

const moduleName = path.basename(path.resolve(source))
const outDir = path.join('.work/training/modules', moduleName)
mkdirSync(outDir, { recursive: true })

const readYaml = (file) => parse(readFileSync(path.join(source, file), 'utf8'))
/** MM/DD/YYYY → YYYY-MM-DD */
const toIsoDate = (value) =>
  String(value).replace(
    /^(\d+)\/(\d+)\/(\d+)$/,
    (_m, m, d, y) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`,
  )

/** 計測用の azure-portal は、読む人には要らない */
const cleanUrls = (text) =>
  text.replace(/([?&])azure-portal=true(&?)/g, (_m, head, tail) => (tail ? head : ''))

/** コードブロックの外側だけを書き換える */
function outsideCode(text, transform) {
  return text
    .split(/(^[ \t]*```[^\n`]*\n[\s\S]*?^[ \t]*```[ \t]*$)/m)
    .map((part, index) => (index % 2 === 0 ? transform(part) : part))
    .join('')
}

function cleanBody(text) {
  const used = new Map()
  return outsideCode(
    cleanUrls(text.replace(/\r\n|\{% (?:end)?raw %\}/g, (found) => (found === '\r\n' ? '\n' : ''))),
    (part) =>
      part
        .replace(/<!--[\s\S]*?-->\n?/g, '')
        .replace(/```([^`\n]+)```/g, '`$1`')
        .replace(
          /^(\s*)>?\s*\[!(\w+)\]\s*$/gm,
          (_m, indent, name) => `${indent}> [!${name.toUpperCase()}]`,
        )
        .replaceAll('../media/', 'media/')
        // 見出しに原文と同じ目印を付ける。訳しても #リンク が変わらない
        .replace(/^(#{1,6}) +(.+?):?[ \t]*$/gm, (_m, marks, title) => {
          const slug = title
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s_-]/gu, '')
            .trim()
            .replace(/\s+/g, '-')
          const count = used.get(slug) ?? 0
          used.set(slug, count + 1)
          return `${marks} ${title} {#${count ? `${slug}-${count}` : slug}}`
        }),
  )
    .replace(/[ \t]+$/gm, (spaces) => (spaces === '  ' ? spaces : ''))
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const index = readYaml('index.yml')
const unitFiles = readdirSync(source).filter(
  (file) => file.endsWith('.yml') && file !== 'index.yml',
)
const byUid = new Map(unitFiles.map((file) => [readYaml(file).uid, file]))

const units = index.units.map((uid) => {
  const file = byUid.get(uid.trim())
  if (!file) throw new Error(`ユニットが見つかりません: ${uid}`)
  const unit = readYaml(file)
  const include = /\[!include\[.*?\]\((.+?)\)\]/i.exec(unit.content ?? '')?.[1]
  const body = include ? cleanBody(readFileSync(path.join(source, include), 'utf8')) : ''

  const head = {
    title: unit.title.trim(),
    description: unit.metadata.description?.trim(),
    original: {
      title: unit.title.trim(),
      updated: toIsoDate(unit.metadata['ms.date']),
      license: 'CC-BY-4.0',
    },
    translated: new Date().toLocaleDateString('sv-SE'),
  }
  if (unit.quiz) head.quiz = { questions: unit.quiz.questions }
  const name = path.basename(file, '.yml')
  writeFileSync(
    path.join(outDir, `${name}.md`),
    `---\n${stringify(head, { lineWidth: 0 })}---\n\n${body}\n`,
  )
  return name
})

writeFileSync(
  path.join(outDir, 'module.yml'),
  stringify(
    {
      title: index.title,
      description: index.summary.trim(),
      original: {
        title: index.title,
        updated: toIsoDate(index.metadata['ms.date']),
        license: 'CC-BY-4.0',
      },
      translated: new Date().toLocaleDateString('sv-SE'),
      units,
    },
    { lineWidth: 0 },
  ),
)
if (existsSync(path.join(source, 'media'))) {
  cpSync(path.join(source, 'media'), path.join(outDir, 'media'), { recursive: true })
}
console.log(`${outDir} に ${units.length} ユニットを取り込みました`)
