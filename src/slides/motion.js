export function ease(value) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

// All cells take the same turn at the same time so the grid stays aligned.
export function taxi(a, b, t, order = [1, 0, 2]) {
  const point = [...a]
  order.forEach((axis, i) => {
    point[axis] = a[axis] + (b[axis] - a[axis]) * ease(t * order.length - i)
  })
  return point
}

// Travel at constant speed through a rectilinear polyline.
export function along(path, t) {
  const lengths = path.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - path[i][k])))
  let distance = lengths.reduce((n, d) => n + d, 0) * t
  for (const [i, length] of lengths.entries()) {
    if (length && distance <= length)
      return path[i].map((v, k) => v + ((path[i + 1][k] - v) * distance) / length)
    distance -= length
  }
  return path.at(-1)
}
