<script setup lang="ts">
import { useHead } from '@unhead/vue'
import type { ModuleEntry } from '#shared/content'
import PagePager from '@/components/PagePager.vue'
import PageProvenance from '@/components/PageProvenance.vue'
import PlaceholderNotice from '@/components/PlaceholderNotice.vue'
import { SITE_NAME } from '@/site'

const props = defineProps<{ module: ModuleEntry }>()

useHead({
  title: () => `${props.module.title} | ${SITE_NAME}`,
  meta: [{ name: 'description', content: () => props.module.description }],
})
</script>

<template>
  <article>
    <h1>{{ module.title }}</h1>
    <p v-if="module.original?.title" class="original-title" lang="en">
      {{ module.original.title }}
    </p>
    <PlaceholderNotice v-if="module.placeholder" />
    <p class="description">{{ module.description }}</p>

    <h2>ユニット</h2>
    <ol>
      <li v-for="unit in module.units" :key="unit.path">
        <RouterLink :to="unit.path">{{ unit.title }}</RouterLink>
      </li>
    </ol>

    <PageProvenance :provenance="module" />
    <PagePager :path="module.path" />
  </article>
</template>

<style scoped>
article {
  max-width: var(--measure);
  margin-inline: auto;
}

.original-title {
  margin-top: 0.5rem;
  color: var(--text-muted);
}

.description {
  margin-top: 1.5rem;
}

h2 {
  margin-top: 2.5rem;
  font-size: 1.25rem;
}

ol {
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
  counter-reset: unit;
}

li {
  display: flex;
  gap: 1rem;
  align-items: baseline;
  border-top: 1px solid var(--border);
  counter-increment: unit;
}

li::before {
  content: counter(unit);
  flex: none;
  min-width: 1.25rem;
  color: var(--text-muted);
  text-align: end;
  font-variant-numeric: tabular-nums;
}

li a {
  flex: 1;
  padding-block: 0.75rem;
}
</style>
