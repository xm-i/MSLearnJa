<script setup lang="ts">
defineProps<{
  src: string
  /** 拡大用の画像。なければ src をそのまま開く */
  full?: string
  alt: string
  width: number
  height: number
}>()
</script>

<template>
  <!-- スマホでは図の文字が小さくなるので、押すと画像だけを開いて拡大できるようにする -->
  <a :href="full ?? src" target="_blank" class="image" :aria-label="`画像を開く: ${alt}`">
    <img :src="src" :alt="alt" :width="width" :height="height" loading="lazy" />
  </a>
</template>

<style scoped>
.image {
  display: inline-block;
  max-width: 100%;
}

/* 原文の図は白地が前提で、背景が透けているものもある。ダークでも白い紙に載せる */
img {
  display: block;
  max-width: 100%;
  height: auto;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: #fff;
}
</style>
