<script setup lang="ts">
import { computed } from 'vue'
import { findNeighbors } from '@/toc'

const props = defineProps<{ path: string }>()
const neighbors = computed(() => findNeighbors(props.path))
</script>

<template>
  <nav v-if="neighbors.previous || neighbors.next" class="pager" aria-label="前後のページ">
    <RouterLink v-if="neighbors.previous" :to="neighbors.previous.path" rel="prev">
      <span>前へ</span>{{ neighbors.previous.title }}
    </RouterLink>
    <RouterLink v-if="neighbors.next" :to="neighbors.next.path" rel="next" class="next">
      <span>次へ</span>{{ neighbors.next.title }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.pager {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 2.5rem;
}

a {
  padding: 0.85rem 1rem;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  font-weight: 700;
  line-height: 1.6;
  text-decoration: none;
}

a:hover {
  background: var(--hover);
}

span {
  display: block;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

.next {
  grid-column: 2;
  text-align: end;
}
</style>
