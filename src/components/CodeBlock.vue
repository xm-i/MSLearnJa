<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

defineProps<{
  label: string
  /** ビルド時に Shiki で色を付けた HTML（plugins/content/markdown.ts） */
  html: string
}>()

const code = useTemplateRef<HTMLDivElement>('code')
const status = ref<'idle' | 'copied' | 'failed'>('idle')
const statusLabels = { idle: 'コピー', copied: 'コピーしました', failed: 'コピーできません' }

async function copy() {
  try {
    await navigator.clipboard.writeText(code.value?.textContent ?? '')
    status.value = 'copied'
  } catch {
    // https でないときや、ブラウザが許可しないとき
    status.value = 'failed'
  }
  setTimeout(() => (status.value = 'idle'), 2000)
}
</script>

<template>
  <div class="code-block">
    <div class="bar">
      <span>{{ label }}</span>
      <button type="button" aria-live="polite" @click="copy">{{ statusLabels[status] }}</button>
    </div>
    <!-- eslint-disable-next-line vue/no-v-html -- 自分のコンテンツをビルド時に変換したもの -->
    <div ref="code" v-html="html"></div>
  </div>
</template>

<style scoped>
.code-block {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  overflow: hidden;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-inline-start: 1rem;
  border-bottom: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 0.8125rem;
}

button {
  min-height: 40px;
  padding-inline: 1rem;
  border: 0;
  background: none;
  color: var(--link);
  font: inherit;
  cursor: pointer;
}

button:hover {
  background: var(--hover);
}

:deep(pre) {
  margin: 0;
  padding: 0.9rem 1rem;
  /* Shiki のテーマの背景色ではなく、サイトの面の色に合わせる */
  background: none !important;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.7;
  overflow-x: auto;
}

:deep(pre:focus-visible) {
  outline-offset: -2px;
}
</style>
