<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed } from 'vue'
import type { PageInfo } from '#shared/content'
import KnowledgeCheck from '@/components/KnowledgeCheck.vue'
import PagePager from '@/components/PagePager.vue'
import PageProvenance from '@/components/PageProvenance.vue'
import PlaceholderNotice from '@/components/PlaceholderNotice.vue'
import { SITE_NAME } from '@/site'
import { findPosition } from '@/toc'

const props = defineProps<{ page: PageInfo }>()

const module = computed(() => findPosition(props.page.path)?.module)
const unitNumber = computed(
  () => (module.value?.units.findIndex((unit) => unit.path === props.page.path) ?? -1) + 1,
)

useHead({
  title: () => `${props.page.title} | ${SITE_NAME}`,
  meta: [{ name: 'description', content: () => props.page.description }],
})
</script>

<template>
  <div class="layout">
    <article>
      <p v-if="module" class="position">
        <RouterLink :to="module.path">{{ module.title }}</RouterLink>
        <span>{{ unitNumber }} / {{ module.units.length }}</span>
      </p>
      <h1>{{ page.title }}</h1>
      <p v-if="page.original?.title" class="original-title" lang="en">{{ page.original.title }}</p>
      <PlaceholderNotice v-if="page.placeholder" />

      <details v-if="page.headings.length > 1" class="outline-inline">
        <summary>このページの内容</summary>
        <ul>
          <li v-for="heading in page.headings" :key="heading.id" :class="`depth-${heading.depth}`">
            <a :href="`#${heading.id}`">{{ heading.text }}</a>
          </li>
        </ul>
      </details>

      <div class="prose"><slot /></div>
      <KnowledgeCheck v-if="page.quiz.length > 0" :questions="page.quiz" />

      <PageProvenance :provenance="page" />
      <PagePager :path="page.path" />
    </article>

    <nav v-if="page.headings.length > 1" class="outline-side" aria-labelledby="outline-title">
      <h2 id="outline-title">このページの内容</h2>
      <ul>
        <li v-for="heading in page.headings" :key="heading.id" :class="`depth-${heading.depth}`">
          <a :href="`#${heading.id}`">{{ heading.text }}</a>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
article {
  max-width: var(--measure);
  margin-inline: auto;
}

.position {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin-bottom: 0.5rem;
  color: var(--text-muted);
  font-size: 0.875rem;
}

.original-title {
  margin-top: 0.5rem;
  color: var(--text-muted);
}

.prose {
  margin-top: 2rem;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.outline-inline {
  margin-top: 1.5rem;
  border-block: 1px solid var(--border);
}

.outline-inline summary {
  min-height: 44px;
  padding-block: 0.6rem;
  font-weight: 700;
  cursor: pointer;
}

.outline-inline ul {
  padding-bottom: 0.75rem;
}

.outline-inline a {
  display: block;
  padding-block: 0.4rem;
}

.depth-3 {
  padding-inline-start: 1rem;
}

.outline-side {
  display: none;
}

@media (min-width: 80rem) {
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 14rem;
    gap: 3rem;
  }

  .outline-inline {
    display: none;
  }

  .outline-side {
    display: block;
    position: sticky;
    top: calc(var(--header-height) + 2.5rem);
    align-self: start;
    max-height: calc(100dvh - var(--header-height) - 4rem);
    overflow-y: auto;
    font-size: 0.8125rem;
    line-height: 1.6;
  }

  .outline-side h2 {
    margin-bottom: 0.5rem;
    font-size: inherit;
  }

  .outline-side a {
    display: block;
    padding-block: 0.3rem;
    color: var(--text-muted);
    text-decoration: none;
  }

  .outline-side a:hover {
    color: var(--link);
    text-decoration: underline;
  }
}
</style>
