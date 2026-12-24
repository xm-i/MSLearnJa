<script setup lang="ts">
import type { Provenance } from '#shared/content'

defineProps<{ provenance: Provenance }>()
</script>

<template>
  <section v-if="provenance.original" class="provenance" aria-label="原文と訳について">
    <p>
      原文:
      <a
        :href="provenance.original.url"
        target="_blank"
        rel="noopener"
        class="external"
        lang="en"
        >{{ provenance.original.title ?? provenance.original.url }}</a
      >
      <template v-if="provenance.original.author">（{{ provenance.original.author }}）</template>
      <template v-if="provenance.original.updated">
        {{ provenance.original.updated }} 更新の版
      </template>
    </p>
    <p>
      原文をClaudeで日本語に訳しました<template v-if="provenance.translated">
        （{{ provenance.translated }}）</template
      >。誤りがあるかもしれないので、迷ったら原文を確かめてください。
    </p>
    <p v-if="provenance.original.license">
      原文のライセンス:
      <a :href="provenance.original.license.url" target="_blank" rel="noopener" class="external">{{
        provenance.original.license.name
      }}</a>
    </p>
  </section>
</template>

<style scoped>
.provenance {
  margin-top: 3.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 0.875rem;
}
</style>
