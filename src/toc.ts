import { toc } from 'virtual:content'
import type { ModuleEntry, PageLink, TocGroup } from '#shared/content'

export { toc }

export const modules: ModuleEntry[] = toc.flatMap((group) =>
  group.items.filter((item) => item.kind === 'module'),
)

interface Position {
  group: TocGroup
  module?: ModuleEntry
}

/** 目次の順に 1 列に並べたページ（前後のページへの移動に使う） */
const sequence: PageLink[] = []
const positions = new Map<string, Position>()

for (const group of toc) {
  for (const item of group.items) {
    sequence.push(item)
    if (item.kind === 'article') {
      positions.set(item.path, { group })
      continue
    }
    positions.set(item.path, { group, module: item })
    for (const unit of item.units) {
      sequence.push(unit)
      positions.set(unit.path, { group, module: item })
    }
  }
}

export function findPosition(path: string): Position | undefined {
  return positions.get(path)
}

export function findNeighbors(path: string): { previous?: PageLink; next?: PageLink } {
  const index = sequence.findIndex((page) => page.path === path)
  if (index === -1) return {}
  return { previous: sequence[index - 1], next: sequence[index + 1] }
}
