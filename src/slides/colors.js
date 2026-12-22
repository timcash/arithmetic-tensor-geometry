// The three roles are shared by the material highlights, leaders and TeX.
export const roleNames = ['blue', 'ink', 'amber']
export const paints = { blue: '#2453e7', ink: '#007f79', amber: '#d8540a' }
export const colors = roleNames.map((name) => paints[name])

// Bring each material back through neutral gray as attention shifts.
export function tint(gray, target, amount) {
  if (amount >= 1) return target
  if (amount <= 0) return gray
  const rgb = [1, 3, 5].map((i) => {
    const a = parseInt(gray.slice(i, i + 2), 16)
    const b = parseInt(target.slice(i, i + 2), 16)
    return Math.round(a + (b - a) * amount)
      .toString(16)
      .padStart(2, '0')
  })
  return '#' + rgb.join('')
}
