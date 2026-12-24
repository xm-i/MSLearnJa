<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { SITE_DESCRIPTION, SITE_NAME } from '@/site'
import { toc } from '@/toc'

useHead({ title: SITE_NAME, meta: [{ name: 'description', content: SITE_DESCRIPTION }] })
</script>

<template>
  <div class="home">
    <h1>{{ SITE_NAME }}</h1>
    <p class="lead">{{ SITE_DESCRIPTION }}</p>

    <section v-for="group in toc" :id="group.id" :key="group.id">
      <h2>{{ group.title }}</h2>
      <p v-if="group.description">{{ group.description }}</p>
      <p v-if="group.originalUrl">
        <a :href="group.originalUrl" target="_blank" rel="noopener" class="external">英語の原文</a>
      </p>
      <ul>
        <li v-for="item in group.items" :key="item.path">
          <RouterLink :to="item.path">{{ item.title }}</RouterLink>
          <span v-if="item.kind === 'module'" class="count">全{{ item.units.length }}ユニット</span>
          <p>{{ item.description }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home {
  max-width: 52rem;
  margin-inline: auto;
}

.lead {
  margin-top: 0.5rem;
  color: var(--text-muted);
}

section {
  margin-top: 3.5rem;
}

h2 {
  margin-bottom: 0.25rem;
  font-size: 1.375rem;
}

ul {
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

li {
  padding-block: 1rem;
  border-top: 1px solid var(--border);
}

li a {
  font-size: 1.0625rem;
  font-weight: 700;
}

li p,
.count {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.count {
  margin-inline-start: 0.75rem;
}
</style>
