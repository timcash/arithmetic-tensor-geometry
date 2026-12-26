import { cue } from './cues.js'
import { substitution } from './examples.js'

// Symbols in the equation, its three callouts and the worked substitution
// all use the same dictionary. The target is the lesson that teaches the mark.
const vocabulary = `
int|accumulation|∫ sums the contributions over an interval, with the endpoints below and above
id|identity-arrow|The identity arrow leaves things unchanged
angle|turns|∠ measures the turn between two directions
circ|turns|° measures degrees, with 360 in a full turn
=|equal|= means equal amounts
.|fractions|The first digit after the decimal point counts tenths
:|array|A colon holds an entire axis open or selects a range of positions
*|i-a-controller|The star marks a specific choice of controller
'|variables|A prime mark distinguishes a second variable from the first
,|sets|Commas separate entries
(|pairs|Parentheses group entries or enclose an input
[|grid|Brackets group the columns of a matrix
{|sets|Braces list the members of a set
< >|order|< and > compare two values
le ge|bounds|≤ or ≥ allows equality
ne|order|≠ means unequal
+|add|+ joins amounts
-|subtract|− takes away or marks the opposite
times|multiply|× multiplies or gives the sizes of an array
div|divide|÷ divides into equal parts
frac tfrac /|fractions|A fraction bar means division
in notin|membership|∈ means belongs to a set. ∉ means outside it
subset subseteq|subset|⊂ marks a proper subset. ⊆ allows equality
#|cardinality|# counts members
sqcup|partition|⊔ joins disjoint sets
Rightarrow|logic|⇒ means the first claim guarantees the second
bot|contradiction|⊥ marks a contradiction
mapsto|functions|↦ sends an input to its output
to leftarrow rightarrow longrightarrow|composition|Follow the arrow to the next step
xrightarrow|wires|The label above the arrow names the operation or link
cdot|products|· multiplies factors
_|indices|A lower index selects an entry
ldots dots cdots|indices|… continues a pattern
sum|sum|Σ adds indexed terms
prod|product|Π multiplies indexed terms
bar|mean|A bar denotes the average here
min max|extremes|min and max select the smallest and largest values
^|powers|A raised exponent counts repeated factors
sqrt|roots|√ asks for a root
mathbb|real|ℝ is the real number line
log|log|log asks for an exponent
lfloor rfloor lceil rceil|rounding|⌊ ⌋ rounds down. ⌈ ⌉ rounds up
sup|supremum|sup gives the least upper bound
pi sigma|permutation|π and σ can name permutations
lvert rvert|absolute|Single bars give absolute value
triangle|triangle|△ names a triangle by its corners
equiv pmod bmod|modulo|≡ compares remainders for a given modulus
lVert rVert|norm|Double bars measure vector length
top|transpose|A raised T exchanges rows and columns
det|determinant|det gives the determinant
otimes|tensor-symbol|⊗ pairs indices and multiplies entries
mathbf|vectors|Bold letters stand for vectors
theta omega Theta|variables|θ, ω and Θ are Greek letters used as names
epsilon|errors-basic|ε names an error
Vert|strings|Here ∥ joins strings end to end
langle rangle|i-the-unit-tensor|⟨n⟩ names a diagonal tensor of size n
lambda|scale|λ names a scalar multiplier
mid|partition|A vertical bar separates two sides of a partition
ell|indices|ℓ names a length
preceq|ii-modular-comparison|≼ with M below marks modular comparison
mu|mean|μ denotes the average of the group
delta|i-a-graph-cut|δ(S) collects the wires crossing the cut
rank|i-matrix-rank|Rank counts independent directions
span|span|Span collects all linear combinations
mean|mean|Mean is the sum divided by the count
coeff|polynomial|A coefficient multiplies a power of the variable
`
const dictionary = new Map()
for (const row of vocabulary.trim().split('\n')) {
  const [names, id, text] = row.split('|')
  for (const name of names.split(' ')) dictionary.set(name, { id, text })
}
const format = new Set(['textcolor', 'quad', 'rm', 'colon'])
export function notation(s) {
  const tex = [cue(s, 0, 'blue').math, ...s.tags.map((t) => t[0]), substitution(s.id, 'blue')]
    .join(' ')
    .replaceAll('\\int_0^x', '\\int')
  const result = new Map()
  if (/[^a-zA-Z0-9{}=<>+\\\s,().:;'*#_\[\]\/^\-]/.test(tex)) throw Error('Unregistered mark in ' + s.id)
  for (const hit of tex.matchAll(/\\operatorname\{(\w+)\}|\\([A-Za-z]+)|[=<>+\-/#_^:.,(*'\[]|\\(\{)/g)) {
    const name = hit[1] || hit[2] || hit[3] || hit[0]
    if (format.has(name)) continue
    let entry = dictionary.get(name)
    if (!entry) throw Error('Define ' + name + ' before using it in ' + s.id)
    if (s.id === 'density-slope' && name === "'")
      entry = { id: 'density-slope', text: 'A prime on F means its derivative, the local slope' }
    if (s.area === 'categories') {
      if (name === 'circ') entry = { id: 'arrow-composition', text: 'Read g ∘ f as f followed by g' }
      if (name === 'xrightarrow')
        entry = { id: 'morphisms', text: 'The letter over an arrow names the morphism' }
      if (name === 'times')
        entry = { id: 'pair-functor', text: 'A × A is the set of ordered pairs of elements of A' }
      if (name === '_')
        entry = { id: 'identity-arrow', text: 'A lower letter names the object this arrow belongs to' }
    }
    if (name === '^' && tex.slice(hit.index).startsWith('^\\circ')) continue
    if (name === '^' && tex.slice(hit.index).startsWith('^c'))
      entry = { id: 'partition', text: 'A raised c means the complement, everything on the other side' }
    else if (
      name === '^' &&
      (/^\^(?:\\top|c|\\otimes)/.test(tex.slice(hit.index)) || s.id === 'i-projective-coordinates')
    )
      continue
    if (name === '^' && ['sum', 'product'].includes(s.id)) continue
    if (name === 'bar' && s.id === 'i-three-embeddings')
      entry = { id: 'complex', text: 'A bar over a complex number gives its conjugate' }
    if (name === 'cdot' && s.id === 'dot')
      entry = { id: 'dot', text: 'A dot between vectors gives their dot product' }
    if (['lvert', 'rvert'].includes(name) && s.id === 'ii-string-operations')
      entry = { id: 'strings', text: 'Bars count the symbols in a string' }
    if (['langle', 'rangle'].includes(name) && s.id === 'i-projective-coordinates')
      entry = { id: 'span', text: 'Brackets enclose a vector that spans a line' }
    if (name === ':' && s.id === 'ii-grouping-by-data')
      entry = { id: 'sum', text: 'The colon filters the sum to terms matching the condition' }
    if (name === '[' && s.id === 'i-a-rank-budget')
      entry = { id: 'roots', text: 'The small index on a radical gives the degree of the root' }
    if (name === '(' && s.id === 'pairs')
      entry = { id: 'pairs', text: 'Parentheses keep a pair in order' }
    if (name === '{' && !tex.includes('\\{')) continue
    if (name === ',' && hit.index > 0 && tex[hit.index - 1] === '\\') continue
    result.set(entry.text, entry)
  }
  return [...result.values()]
}
