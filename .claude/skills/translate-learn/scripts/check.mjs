// 訳した Markdown を英語の下書きと突き合わせ、抜けと、訳文らしい言い回しを探す。
// 使い方: node .claude/skills/translate-learn/scripts/check.mjs <訳したファイル...>
//   content/training/... を渡すと、同じ場所の .work/training/... と比べる。
//
// 「抜け」と「用語」は必ず直す。「用語」は用語集の「使わない言い方」が訳に混ざったもの。
//「言い回し」は目安なので、そのほうが自然なら残してよい。

import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const FENCE = /^[ \t]*```[^\n`]*\n[\s\S]*?^[ \t]*```[ \t]*$/gm
const TRANSLATOR_NOTE = /^[ \t]*> \[!TRANSLATOR\]\n(?:[ \t]*>.*\n?)*/gm

/** 訳文に出たら読み直したい言い回し */
const PHRASES = [
  [/することができ/, '「〜できる」で足りる'],
  [/する必要があ/, '「〜します」「〜してください」で言えないか'],
  [/を提供し/, '何ができるかを書く'],
  [/を可能にし|が可能です/, '「〜できる」で足りる'],
  [/あなた/, '主語を省く'],
  [/において|に関して|に対して/, '「で」「の」「に」で言えないか'],
  [/することによ|ことによって/, '「〜すると」「〜して」で言えないか'],
  [/といった|などの?さまざま|さまざまな/, '中身がないなら消す'],
  [/(?:これ|それ)(?:は|により|によって)/, '何を指すか言葉で書く'],
  [
    /[ぁ-んァ-ヶ一-龠] [A-Za-z0-9`]|[A-Za-z0-9`] [ぁ-んァ-ヶ一-龠]/,
    '和文と英数字の間に空白を入れない',
  ],
  [/[Ａ-Ｚａ-ｚ０-９]/, '英数字は半角にする'],
]
const LONG_SENTENCE = 90

/** 用語集の「使わない言い方」。訳のゆれを、ここで見つける */
const GLOSSARY = fileURLToPath(new URL('../references/glossary.md', import.meta.url))
const words = (cell) => cell.split('、').filter(Boolean)
const AVOID = readFileSync(GLOSSARY, 'utf8')
  .split('## 使わない言い方')[1]
  .split('\n')
  .filter((line) => line.startsWith('| ') && !/^\| (?:---|使わない)/.test(line))
  .map((line) => line.split('|').map((cell) => cell.trim()))
  .flatMap(([, avoid, use, except]) =>
    words(avoid).map((word) => ({ word, use, except: words(except) })),
  )

function split(file) {
  const text = readFileSync(file, 'utf8')
  const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text)
  return { head: parse(head), body }
}

const count = (text, pattern) => (text.match(pattern) ?? []).length
const collect = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1])
const normalizeUrl = (url) =>
  url.replace(/^https:\/\/learn\.microsoft\.com\/en-us/, '').replace(/\/$/, '')
/** コメントは訳すので、比べる前に落とす */
const normalizeCode = (code) =>
  code
    .replace(/^[ \t]*```.*$/gm, '')
    .replace(/(^|\s)(?:#|\/\/) .*$/gm, '')
    .replace(/\s+/g, ' ')
    .trim()

let failed = false

for (const file of process.argv.slice(2)) {
  const draft = file.replace(/^content\//, '.work/')
  if (!existsSync(draft)) {
    console.error(`${file}: 英語の下書きがありません（${draft}）`)
    failed = true
    continue
  }
  const english = split(draft)
  const japanese = split(file)
  // 訳注は原文にないので、突き合わせからは外す
  const translated = japanese.body.replace(TRANSLATOR_NOTE, '')
  const missing = []

  const expectSame = (what, a, b) => {
    if (a !== b) missing.push(`${what}の数が違う: 原文 ${a}、訳 ${b}`)
  }
  expectSame(
    '見出し',
    count(english.body.replace(FENCE, ''), /^#+ /gm),
    count(translated.replace(FENCE, ''), /^#+ /gm),
  )
  expectSame('画像', count(english.body, /:::image /g), count(translated, /:::image /g))
  expectSame('注意書き', count(english.body, /^\s*> \[!/gm), count(translated, /^\s*> \[!/gm))
  expectSame(
    '表の行',
    count(english.body.replace(FENCE, ''), /^\s*\|/gm),
    count(translated.replace(FENCE, ''), /^\s*\|/gm),
  )

  const englishCode = english.body.match(FENCE) ?? []
  const japaneseCode = translated.match(FENCE) ?? []
  expectSame('コードブロック', englishCode.length, japaneseCode.length)
  englishCode.forEach((code, index) => {
    if (japaneseCode[index] && normalizeCode(code) !== normalizeCode(japaneseCode[index])) {
      missing.push(`${index + 1} 番目のコードが原文と違う: ${normalizeCode(code).slice(0, 60)}`)
    }
  })

  const englishText = english.body.replace(FENCE, '')
  const japaneseText = translated.replace(FENCE, '')
  const anchors = /\{#([\w.-]+)\}/g
  // 文章を箇条書きにするのは構わないので、節ごとに「減っていないか」だけを見る
  const listItems = (text) =>
    new Map(
      text
        .split(/^(?=#+ )/m)
        .map((section) => [
          /\{#([\w.-]+)\}/.exec(section)?.[1] ?? '（最初の節）',
          count(section, /^[\s>]*(?:[-*]|\d+\.) /gm),
        ]),
    )
  const japaneseItems = listItems(japaneseText)
  for (const [section, items] of listItems(englishText)) {
    const translatedItems = japaneseItems.get(section) ?? 0
    if (translatedItems < items) {
      missing.push(`${section} の箇条書きが減っている: 原文 ${items}、訳 ${translatedItems}`)
    }
  }

  for (const [what, pattern, normalize] of [
    ['リンク', /\]\(([^)\s]+)\)/g, normalizeUrl],
    ['見出しの目印', anchors, String],
    ['コード片', /(?<!`)`([^`\n]+)`(?!`)/g, String],
    ['数字', /(?<![\w.#/-])(\d+(?:[.,]\d+)*)(?![\w-])/g, String],
  ]) {
    const strip = (text) =>
      what === '数字' ? text.replace(/\]\([^)]*\)|`[^`]*`|^\s*\d+\. |\{#.*?\}/gm, ' ') : text
    const found = new Set(collect(strip(japaneseText), pattern).map(normalize))
    const inTranslation = (value) =>
      what === 'リンク' || what === '見出しの目印' ? found.has(value) : japaneseText.includes(value)
    for (const value of new Set(collect(strip(englishText), pattern).map(normalize))) {
      if (!inTranslation(value)) missing.push(`${what}が訳にない: ${value}`)
    }
  }

  const englishQuiz = english.head.quiz?.questions ?? []
  const japaneseQuiz = japanese.head.quiz?.questions ?? []
  expectSame('確認問題', englishQuiz.length, japaneseQuiz.length)
  englishQuiz.forEach((question, index) => {
    const answers = (item) =>
      (item?.choices ?? []).map((choice) => Number(choice.isCorrect)).join('')
    if (answers(question) !== answers(japaneseQuiz[index])) {
      missing.push(`確認問題 ${index + 1} の選択肢の数か正解の位置が違う`)
    }
  })

  const phrases = []
  const quizText = japaneseQuiz.flatMap((question) => [
    question.content,
    ...question.choices.flatMap((choice) => [choice.content, choice.explanation ?? '']),
  ])
  const prose = [...japanese.body.replace(FENCE, '').split('\n'), ...quizText]
  for (const line of prose) {
    const text = line
      .replace(/\]\([^)]*\)/g, ']')
      .replace(/^\s*(?:[-*>|#]|\d+\.)+ /, '')
      .replace(/ \{#.*$/, '')
    if (text.trimStart().startsWith(':::')) continue
    for (const sentence of text.split(/(?<=。)/)) {
      for (const [pattern, advice] of PHRASES) {
        if (pattern.test(sentence)) phrases.push(`${advice}: ${sentence.trim()}`)
      }
      if (sentence.length > LONG_SENTENCE && !line.trimStart().startsWith('|'))
        phrases.push(`長い（${sentence.length} 字）: ${sentence.trim()}`)
    }
  }

  const terms = []
  for (const line of [japanese.head.title, japanese.head.description ?? '', ...prose]) {
    for (const { word, use, except } of AVOID) {
      const rest = except.reduce((text, phrase) => text.replaceAll(phrase, ''), line)
      if (rest.includes(word)) terms.push(`「${word}」ではなく「${use}」: ${line.trim()}`)
    }
  }

  console.log(`${file}: 抜け ${missing.length}、用語 ${terms.length}、言い回し ${phrases.length}`)
  for (const item of missing) console.log(`  抜け  ${item}`)
  for (const item of terms) console.log(`  用語  ${item}`)
  for (const item of phrases) console.log(`  言い回し  ${item}`)
  if (missing.length + terms.length > 0) failed = true
}

process.exit(failed ? 1 : 0)
