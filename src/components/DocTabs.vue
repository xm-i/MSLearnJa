<script setup lang="ts">
import { computed, nextTick, useId, useTemplateRef } from 'vue'
import { selectedTabs } from '@/tabs'

const props = defineProps<{ tabs: { id: string; title: string }[] }>()

const uid = useId()
const buttons = useTemplateRef<HTMLButtonElement[]>('buttons')

/** ほかの場所で同じ id のタブを選んでいれば、ここでも同じものを開く */
const current = computed(() => {
  const matches = props.tabs
    .map((tab, index) => ({ index, order: selectedTabs.value.lastIndexOf(tab.id) }))
    .filter((match) => match.order !== -1)
    .sort((a, b) => b.order - a.order)
  return matches[0]?.index ?? 0
})

function select(index: number) {
  const tab = props.tabs[index]
  if (!tab) return
  selectedTabs.value = [...selectedTabs.value.filter((id) => id !== tab.id), tab.id]
}

async function move(step: number) {
  const next = (current.value + step + props.tabs.length) % props.tabs.length
  select(next)
  await nextTick()
  buttons.value?.[next]?.focus()
}
</script>

<template>
  <div class="tabs">
    <div role="tablist" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
      <button
        v-for="(tab, index) in tabs"
        :id="`${uid}-tab-${index}`"
        ref="buttons"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="index === current"
        :aria-controls="`${uid}-panel-${index}`"
        :tabindex="index === current ? 0 : -1"
        @click="select(index)"
      >
        {{ tab.title }}
      </button>
    </div>
    <div
      v-for="(tab, index) in tabs"
      :id="`${uid}-panel-${index}`"
      :key="tab.id"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-${index}`"
      :hidden="index !== current"
      class="panel"
    >
      <slot :name="`tab${index}`" />
    </div>
  </div>
</template>

<style scoped>
[role='tablist'] {
  display: flex;
  border-bottom: 1px solid var(--border-strong);
  overflow-x: auto;
}

button {
  flex: none;
  min-height: 44px;
  padding-inline: 1rem;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  color: var(--text-muted);
  font: inherit;
  font-size: 0.9375rem;
  cursor: pointer;
}

button:hover {
  background: var(--hover);
}

button:focus-visible {
  outline-offset: -2px;
}

button[aria-selected='true'] {
  border-bottom-color: var(--link);
  color: var(--text);
  font-weight: 700;
}

.panel {
  padding-top: 1.25rem;
}
</style>
