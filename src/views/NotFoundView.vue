<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { SITE_NAME } from '@/site'

useHead({ title: `ページがありません | ${SITE_NAME}` })
</script>

<template>
  <h1>ページがありません</h1>
  <p>まだ訳していないページか、URLが違います。</p>
  <p><RouterLink to="/">目次へ戻る</RouterLink></p>
</template>

<style scoped>
p {
  margin-top: 1rem;
}
</style>
