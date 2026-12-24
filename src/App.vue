<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import SiteToc from '@/components/SiteToc.vue'
import { SITE_NAME } from '@/site'

const route = useRoute()
useHead({ htmlAttrs: { lang: 'ja' } })

const drawer = useTemplateRef<HTMLDialogElement>('drawer')

/** トップページは本文そのものが目次なので、横の目次を出さない */
const hasSidebar = computed(() => route.path !== '/')

watch(
  () => route.fullPath,
  () => drawer.value?.close(),
)
</script>

<template>
  <a class="skip-link" href="#main">本文へ移動</a>

  <header class="site-header">
    <RouterLink to="/" class="site-name">{{ SITE_NAME }}</RouterLink>
    <button v-if="hasSidebar" type="button" class="toc-button" @click="drawer?.showModal()">
      目次
    </button>
  </header>

  <div :class="['site-body', { 'with-sidebar': hasSidebar }]">
    <aside v-if="hasSidebar" class="sidebar">
      <nav aria-label="目次"><SiteToc /></nav>
    </aside>
    <main id="main" tabindex="-1">
      <RouterView />
    </main>
  </div>

  <footer class="site-footer">
    <p>
      個人用の非公式な日本語訳です。Microsoftが作成・承認したものではありません。
      <RouterLink to="/about/">このサイトについて</RouterLink>
    </p>
  </footer>

  <!-- 余白（::backdrop）を押したときも閉じる -->
  <dialog ref="drawer" class="drawer" aria-label="目次" @click.self="drawer?.close()">
    <div class="drawer-body">
      <button type="button" class="drawer-close" @click="drawer?.close()">閉じる</button>
      <nav aria-label="目次"><SiteToc /></nav>
    </div>
  </dialog>
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: var(--gutter);
  top: -4rem;
  z-index: 3;
  padding: 0.5rem 1rem;
  background: var(--surface);
  color: var(--text);
}

.skip-link:focus {
  top: 0.5rem;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  padding-inline: var(--gutter);
  background: var(--band);
  color: var(--on-band);
}

.site-name {
  flex: none;
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: inherit;
  text-decoration: none;
}

.toc-button {
  flex: none;
  min-height: 44px;
  padding-inline: 1rem;
  margin-inline-end: -1rem;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.site-header :focus-visible {
  outline-color: var(--on-band);
}

.site-body {
  max-width: 88rem;
  margin-inline: auto;
}

main {
  min-width: 0;
  padding: 2rem var(--gutter) 4rem;
}

main:focus {
  outline: none;
}

.sidebar {
  display: none;
}

.site-footer {
  padding: 1.5rem var(--gutter) calc(1.5rem + env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 0.8125rem;
}

.drawer {
  width: min(22rem, 88vw);
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: var(--surface);
  color: var(--text);
}

.drawer::backdrop {
  background: rgb(0 0 0 / 0.5);
}

.drawer-body {
  min-height: 100%;
  padding: 0.5rem var(--gutter) 2rem;
}

.drawer-close {
  display: block;
  min-height: 44px;
  margin-inline-start: auto;
  border: 0;
  background: none;
  color: var(--link);
  font: inherit;
  cursor: pointer;
}

@media (min-width: 60rem) {
  .toc-button {
    display: none;
  }

  .with-sidebar {
    display: grid;
    grid-template-columns: 17.5rem minmax(0, 1fr);
  }

  .sidebar {
    display: block;
    position: sticky;
    top: var(--header-height);
    height: calc(100dvh - var(--header-height));
    padding: 1.75rem 1rem 2rem var(--gutter);
    border-inline-end: 1px solid var(--border);
    overflow-y: auto;
  }

  main {
    padding: 2.5rem 3rem 5rem;
  }
}
</style>
