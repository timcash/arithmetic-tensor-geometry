// Counters stay in place while the relevant objects lift one axis at a time.
const counts = {
  count: [1, 1, 1],
  empty: [2, 1, 0],
  digits: [10, 2, 12],
  balance: [2, 0, 2],
  join: [2, 1, 3],
  take: [3, 1, 2],
  powers: [2, 3, 8],
  times: [2, 3, 6],
  share: [6, 2, 3],
  halves: [1, 2, 1],
}
export function counters(f, scene, id, t) {
  const groups = counts[id] ?? (scene === 'powers' ? null : counts[scene])
  if (!groups) return
  const beat = t * 3
  return groups.map((count, i) => {
    const x = (i - 1) * 2.65
    const lift = 0.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, beat - i))) ** 2
    const y = -0.78 + lift
    if (!count) {
      const center = [x, y, 0]
      if (scene === 'balance')
        for (const dy of [-0.25, 0.25])
          f.rod([-0.68, y + dy, 0], [0.68, y + dy, 0], 'sky', 0.085, false, [i])
      else
        for (let j = 0; j < 32; j++) {
          const point = (k) => [
            x + 0.59 * Math.cos((k * Math.PI) / 16),
            y - 0.35,
            0.59 * Math.sin((k * Math.PI) / 16),
          ]
          f.rod(point(j), point(j + 1), 'sky', 0.045, false, [i])
        }
      return center
    }
    const cols = count >= 6 ? 2 : 1
    const size = count >= 10 ? 0.59 : 0.92

    let pin
    for (let j = 0; j < count; j++) {
      const pos = [x + ((j % cols) - (cols - 1) / 2) * size, y + Math.floor(j / cols) * size, 0]
      if (scene === 'halves') {
        if (i === 2) f.cube([x, y + size, 0], 'pale', size * 0.96, 0.2, null, [])
      }
      if (scene === 'count') f.ball(pos, 'pale', 0.59, [i])
      else f.cube(pos, 'pale', size * 0.955, 1, null, [i])
      if (j === count - 1) pin = pos
    }
    return pin
  })
}
