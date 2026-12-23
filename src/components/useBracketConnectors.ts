import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type { Bracket } from '../bracket'

export function useBracketConnectors(bracket: Readonly<Ref<Bracket>>) {
  const diagram = ref<HTMLElement | null>(null)
  const viewBox = ref('0 0 1 1')
  const paths = ref<{ id: string, d: string }[]>([])
  let observer: ResizeObserver | undefined

  function update() {
    const element = diagram.value
    if (!element || !element.offsetWidth || !element.offsetHeight) {
      paths.value = []
      return
    }

    const bounds = element.getBoundingClientRect()
    const scaleX = element.offsetWidth / bounds.width
    const scaleY = element.offsetHeight / bounds.height
    const cards = new Map(Array.from(element.querySelectorAll<HTMLElement>('.bracket-match'))
      .map(card => [card.dataset.matchId, card]))
    const lines: { id: string, d: string }[] = []

    for (const match of bracket.value.rounds.flat()) {
      for (const source of match.sources ?? []) {
        if (source?.type !== 'consolation-winner') continue
        const from = cards.get(source.matchId)
        const to = cards.get(match.id)
        if (!from || !to) throw new Error(`Cannot draw connection to match ${match.id}.`)
        const start = from.getBoundingClientRect()
        const end = to.getBoundingClientRect()
        const x1 = (start.right - bounds.left) * scaleX
        const y1 = (start.top + start.height / 2 - bounds.top) * scaleY
        const x2 = (end.left - bounds.left) * scaleX
        const y2 = (end.top + end.height / 2 - bounds.top) * scaleY
        const middle = (x1 + x2) / 2
        lines.push({ id: `${source.matchId}-${match.id}`, d: `M ${x1} ${y1} H ${middle} V ${y2} H ${x2}` })
      }
    }

    viewBox.value = `0 0 ${element.offsetWidth} ${element.offsetHeight}`
    paths.value = lines
  }

  function observe() {
    observer?.disconnect()
    if (!diagram.value) return
    observer ??= new ResizeObserver(update)
    observer.observe(diagram.value)
    diagram.value.querySelectorAll('.bracket-match').forEach(card => observer?.observe(card))
    update()
  }

  onMounted(observe)
  watch(bracket, observe, { flush: 'post' })
  onBeforeUnmount(() => observer?.disconnect())

  return { diagram, viewBox, paths }
}
