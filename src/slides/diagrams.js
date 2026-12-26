// Each row is an object name and a sample element. In the path and order
// examples the vertices themselves are objects, so no element is displayed.
const pair = (x, y = x) => '(' + x + ', ' + y + ')'
export function diagram(id, x, focus) {
  const next = x + 1,
    double = 2 * next
  const A = ['A', x],
    B = ['B', next],
    C = ['C', double]
  const f = 'f  ·  +1',
    g = 'g  ·  ×2'
  const first = [0, 1, f],
    second = [1, 2, g]
  const triangle = (nodes, labels, caption) => ({
    nodes,
    edges: [
      [0, 1, labels[0]],
      [1, 2, labels[1]],
      [0, 2, labels[2], 'below'],
    ],
    steps: [[0], [1], [2]],
    caption,
  })
  const square = (nodes, labels, caption) => ({
    layout: 'square',
    nodes,
    edges: [
      [0, 1, labels[0]],
      [1, 3, labels[1]],
      [0, 2, labels[2]],
      [2, 3, labels[3]],
    ],
    steps: [
      [0, 1],
      [2, 3],
      [0, 1, 2, 3],
    ],
    caption,
  })
  switch (id) {
    case 'morphisms':
      return {
        nodes: [A, B],
        edges: [[0, 1, f]],
        steps: [[], [0], [0]],
        objects: [[0], [], [1]],
        caption: 'A = {1, 2, 3}     ·     B = {2, 3, 4}',
      }
    case 'arrow-composition':
      return triangle([A, B, C], [f, g, 'g ∘ f  ·  ×2 after +1'], x + ' → ' + next + ' → ' + double)
    case 'identity-arrow':
      return {
        nodes: [A, B],
        edges: [first, [0, 0, 'id A', 'loop'], [1, 1, 'id B', 'loop']],
        steps: [[0], [2], [1, 0, 2]],
        caption: 'Both round trips leave their own number unchanged.',
      }
    case 'associativity':
      return {
        nodes: [A, B, C, ['D', double + 3]],
        edges: [first, second, [2, 3, 'h  ·  +3'], [0, 2, 'g ∘ f', 'below'], [1, 3, 'h ∘ g', 'below']],
        steps: [
          [0, 1, 2],
          [3, 2],
          [0, 4],
        ],
        hidden: focus === 0 ? [3, 4] : focus === 1 ? [4] : [3],
        caption: 'Result   ' + (double + 3),
      }
    case 'category':
      return {
        nodes: [A, B, C],
        edges: [
          first,
          second,
          [0, 2, 'g ∘ f', 'below'],
          ...[0, 1, 2].map((i) => [i, i, 'id ' + 'ABC'[i], 'loop']),
        ],
        steps: [[0, 1], [2], [3, 4, 5]],
        caption: 'Sets as objects    ·    Functions as arrows',
      }
    case 'path-category':
      return {
        nodes: [['u'], ['v'], ['w']],
        edges: [
          [0, 1, 'p'],
          [1, 2, 'q'],
        ],
        steps: [[0], [1], [0, 1]],
        caption: 'q ∘ p    =    u → v → w',
        fixed: true,
      }
    case 'order-category':
      return {
        ...triangle(
          [['1'], ['2'], ['3']],
          ['1 ≤ 2', '2 ≤ 3', '1 ≤ 3'],
          'One arrow for each true comparison',
        ),
        fixed: true,
      }
    case 'matrix-category':
      return triangle(
        [
          ['1', x],
          ['2', pair(x, 2 * x)],
          ['1', 3 * x],
        ],
        ['M  ·  expand', 'N  ·  sum', 'NM  ·  ×3'],
        'Dimension 1 → 2 → 1',
      )
    case 'isomorphisms':
      return {
        nodes: [
          ['A', pair(x, 1)],
          ['B', pair(2 * x, 2)],
        ],
        edges: [
          [0, 1, 'f  ·  double', 'above'],
          [1, 0, 'g  ·  halve', 'below'],
        ],
        steps: [[0], [1], [0, 1]],
        caption: 'A → B → A    ·    B → A → B',
      }
    case 'commuting-square':
      return square(
        [A, B, ['C', 2 * x], ['D', double]],
        [f, g, 'h  ·  ×2', 'k  ·  +2'],
        '2 × (' + x + ' + 1)  =  2 × ' + x + ' + 2  =  ' + double,
      )
    case 'pair-functor':
      return {
        nodes: [
          ['F(A)', pair(x, 2)],
          ['F(B)', pair(next, 3)],
          ['F(C)', pair(double, 6)],
        ],
        edges: [
          [0, 1, 'F(f)  ·  +1'],
          [1, 2, 'F(g)  ·  ×2'],
          [0, 2, 'F(g ∘ f)', 'below'],
        ],
        steps: [[], [0, 1], [2]],
        objects: [[0], [], []],
        caption: 'Apply the same rule to both entries',
      }
    case 'naturality':
      return square(
        [A, B, ['F(A)', pair(x)], ['F(B)', pair(next)]],
        [f, 'd B  ·  copy', 'd A  ·  copy', 'F(f)  ·  +1'],
        'Both routes give  ' + pair(next),
      )
    default:
      throw Error('Missing category diagram ' + id)
  }
}
