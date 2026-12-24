<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { SITE_NAME } from '@/site'

useHead({ title: `このサイトについて | ${SITE_NAME}` })

const licensesUrl = `${import.meta.env.BASE_URL}licenses.txt`
</script>

<template>
  <article class="prose">
    <h1>このサイトについて</h1>
    <p>
      {{ SITE_NAME }}は、MS
      Learnの英語の教材を日本語で勉強するために、個人で作っているサイトです。訳はClaudeによるもので、誤りがあるかもしれません。
    </p>

    <h2 id="unofficial">Microsoftとの関係</h2>
    <p>
      このサイトは非公式で、Microsoftが作成、承認、後援したものではありません。製品名やサービス名は、それぞれの会社の商標です。
    </p>

    <h2 id="rights">原文と訳の権利</h2>
    <p>
      原文の著作権はMicrosoftなどの権利者にあります。原文へのリンクとライセンスは、各ページの末尾に載せています。原文には日本語に訳すという変更を加えています。
    </p>

    <h2 id="software">使っているソフトウェア</h2>
    <p>
      このサイトを動かしているライブラリの著作権表示とライセンスは、<a :href="licensesUrl"
        >licenses.txt</a
      >にまとめています。
    </p>
  </article>
</template>

<style scoped>
article {
  max-width: var(--measure);
  margin-inline: auto;
}

h1 {
  margin-bottom: 1.5rem;
}
</style>
