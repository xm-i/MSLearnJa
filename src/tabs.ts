import { ref } from 'vue'

/** 選んだタブの id（後ろほど新しい）。ページを移っても、同じ id のタブがあれば引き継ぐ */
export const selectedTabs = ref<string[]>([])
