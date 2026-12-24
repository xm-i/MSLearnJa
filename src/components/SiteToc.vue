<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { findPosition, toc } from '@/toc'

const route = useRoute()
const currentModule = computed(() => findPosition(route.path)?.module?.path)
</script>

<template>
  <section v-for="group in toc" :key="group.id" class="group">
    <h2>{{ group.title }}</h2>
    <ul>
      <li v-for="item in group.items" :key="item.path">
        <details v-if="item.kind === 'module'" :open="item.path === currentModule">
          <summary>{{ item.title }}</summary>
          <ul class="units">
            <li><RouterLink :to="item.path">概要</RouterLink></li>
            <li v-for="unit in item.units" :key="unit.path">
              <RouterLink :to="unit.path">{{ unit.title }}</RouterLink>
            </li>
          </ul>
        </details>
        <RouterLink v-else :to="item.path">{{ item.title }}</RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.group + .group {
  margin-top: 1.75rem;
}

h2 {
  margin-bottom: 0.25rem;
  color: var(--text-muted);
  font-size: 0.8125rem;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

a,
summary {
  display: block;
  padding: 0.45rem 0.5rem;
  border-radius: var(--radius);
  color: var(--text);
  font-size: 0.875rem;
  line-height: 1.6;
  text-decoration: none;
}

/* 三角の印を右端に置き、モジュール名の左端を記事とそろえる */
summary {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary::after {
  content: '';
  flex: none;
  width: 0.45rem;
  height: 0.45rem;
  margin-top: 0.4rem;
  border: solid var(--text-muted);
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}

details[open] > summary::after {
  margin-top: 0.65rem;
  transform: rotate(225deg);
}

a:hover,
summary:hover {
  background: var(--hover);
}

a[aria-current='page'] {
  background: var(--accent-soft);
  color: var(--link);
  font-weight: 700;
}

.units {
  margin-inline-start: 0.75rem;
}
</style>
