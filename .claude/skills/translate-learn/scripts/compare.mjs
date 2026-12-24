// 英語の下書きと訳を、節ごとに並べて表示する。訳で落としやすい言葉は「?」で知らせる。
// 使い方: node .claude/skills/translate-learn/scripts/compare.mjs [--hints] <訳したファイル...>
//   --hints を付けると、「?」の付いた節だけを表示する。
//
//「?」は目安。英語に must や only があるのに、それに当たる日本語が同じ節に見当たらないという意味で、
// 別の言い方で訳してあれば問題ない。逆に「?」がなくても、抜けがないとは限らない。

import { existsSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'

const FENCE = /^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\2[ \t]*$/gm

/** 訳で落としやすい言葉と、訳にあるはずの日本語 */
const HINTS = [
  [
    'must / required',
    /\b(?:must|required|requires?|have to|has to)\b/i,
    /なけれ|ません|必須|必ず|要[るりらっ]|必要|ください|条件|ないと|求め/,
  ],
  ['only', /\bonly\b/i, /だけ|しか|のみ|限|絞/],
  [
    'typically / often',
    /\b(?:typically|usually|often|generally|commonly|frequently)\b/i,
    /ふつう|普通|普段|よく|多く|たいてい|一般|ことが多/,
  ],
  ['automatically', /\bautomat(?:ic|ically)\b/i, /自動/],
  ['default', /\bdefaults?\b/i, /デフォルト|標準|最初から|指定しな|default/],
  ['optional', /\boptional(?:ly)?\b/i, /省略|任意|いいえ|なくても|必要なら|必須では|こともでき/],
  [
    'at least / up to',
    /\b(?:at least|up to|at most|no more than)\b/i,
    /以上|少なくとも|最低|まで|最大|以内|以下|上限/,
  ],
  ['manually', /\bmanual(?:ly)?\b/i, /手動|手作業|自分で|手で/],
  [
    'unless / except',
    /\b(?:unless|except|excluding)\b/i,
    /限り|なければ|ないと|除|以外|のほか|ほかは|ない/,
  ],
  [
    'might / could',
    /\b(?:might|could|may)\b/i,
    /ことがあ|かもしれ|おそれ|場合|ことも|でしょう|とします|あるので|かねな|こともあ/,
  ],
  ['recommend', /\brecommend/i, /すすめ|目安|向いて|よいでしょう|ましょう/],
  ['secure', /\bsecur(?:e|ely|ity)\b/i, /安全|セキュ/],
  ['compliance', /\bcomplian(?:ce|t)\b/i, /コンプライアンス|規制|準拠/],
  ['unique', /\bunique\b/i, /一意|固有|重複|だけの|1つだけ/],
  ['reliable', /\breliab/i, /安定|信頼|確実/],
  ['consistent', /\bconsisten/i, /そろ|一貫|同じ|統一/],
  [
    'quickly',
    /\b(?:quick(?:ly|er)?|faster|fast|immediately|rapidly)\b/i,
    /すぐ|早|速|手早|短|すばや|数分/,
  ],
  [
    'multiple',
    /\b(?:multiple|several|many|various)\b/i,
    /いくつ|複数|何[人台度回個]|多く|たくさん|いろいろ|それぞれ|種類|まとめて|両方|別々/,
  ],
  ['before', /\bbefore\b/i, /前|先に|まで|まず/],
  ['resolve / fix', /\b(?:resolution|resolve|fix(?:es|ed)?)\b/i, /解決|直|修正|対応|決ま|対処/],
  ['efficient', /\befficien/i, /効率|無駄|手早|うまく|費用/],
  ['maintain', /\bmaintain|maintenance/i, /メンテナンス|保|維持|管理|続け|残/],
  ['specific', /\bspecific/i, /特定|決ま|具体|細か|指定|選ん|絞|独自|だけ|特別|専用/],
  [
    'deprecated / no longer',
    /\b(?:deprecated|no longer|obsolete)\b/i,
    /廃止|なくな|使え|非推奨|古い/,
  ],
]

function read(file) {
  const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(file, 'utf8'))
  const text = body
    .replace(FENCE, '$1［コード］')
    .replace(/\]\((?:[^()\s]|\([^)]*\))*\)/g, ']')
    .replace(/:::image[\s\S]*?alt-text="([\s\S]*?)"[\s\S]*?:::/g, '［画像］$1')
    .replace(/\{#[^}]*\}/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
  const quiz = (parse(head).quiz?.questions ?? []).map((question) =>
    [
      question.content,
      ...question.choices.map((choice) => `  - ${choice.content}\n    ${choice.explanation}`),
    ].join('\n'),
  )
  const sections = text.split(/^(?=[ \t]*#{1,6} )/m).map((part) => part.trim())
  return [...sections, ...quiz]
}

const hintsOnly = process.argv.includes('--hints')
for (const file of process.argv.slice(2).filter((arg) => arg !== '--hints')) {
  const draft = file.replace(/^content\//, '.work/')
  if (!existsSync(draft)) {
    console.error(`${file}: 英語の下書きがありません（${draft}）`)
    process.exitCode = 1
    continue
  }
  const english = read(draft)
  const japanese = read(file)
  console.log(`\n${'='.repeat(20)} ${file}`)
  if (english.length !== japanese.length) {
    console.log(`節の数が違います: 原文 ${english.length}、訳 ${japanese.length}`)
  }
  english.forEach((source, index) => {
    const target = japanese[index] ?? ''
    const hints = HINTS.filter(([, en, ja]) => en.test(source) && !ja.test(target))
    if (hintsOnly && hints.length === 0) return
    console.log(`\n${source}\n----\n${target}`)
    for (const [name] of hints) console.log(`? ${name}`)
  })
}
