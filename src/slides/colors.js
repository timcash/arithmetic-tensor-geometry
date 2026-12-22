// The three roles are shared by the material highlights, leaders and TeX.
export const roleNames = ['blue', 'ink', 'amber']
export const paints = { blue: '#2453e7', ink: '#007f79', amber: '#d8540a' }
export const colors = roleNames.map((name) => paints[name])

// Where multiple roles occur in one expression preserve the colors of its operands.
// The outer operation (and the leader to the result) retains the result color.
const tex = String.raw
const expressions = {
  'i-matrix-rank': [null, '@0{u}+@2{v}'],
  'i-removing-the-mean': [tex`@1{x}-@2{\bar x\mathbf1}`],
  'i-matrix-restriction': [tex`@2{X}=A@1{Y}B^\top`],
  'i-rows-and-columns': [null, null, 'M_{@0{3}@1{4}}'],
  'i-a-single-entry': [null, null, 'T_{5,@0{3},@1{3}}'],
  'i-tensor-products': [tex`A\otimes @1{B}`, null, 'a_{ij}@1{B}'],
  'i-the-unit-tensor': [null, null, 'T_{@0{555}}=1'],
  'i-flattening': [null, null, 'M_{@1{k},@0{(i,j)}}'],
  'i-bilinear-products': [null, null, '@0{a}@1{b}'],
  'i-the-middle-coefficient': [null, null, '@0{ad}+@1{bc}'],
  'i-tensor-powers': [null, null, '@1{d}^2'],
  'i-wire-cost': [null, null, tex`@0{p}\log_2 @1{n}`],
  'i-losing-a-dimension': ['P@1{x}', null, '(I-P)@1{x}'],
  'i-simultaneous-cuts': [null, tex`@0{A}\mid @2{A^c}`],
  'i-monotone-values': [null, tex`@0{X}\preceq_M @2{Y}`],
  'i-convexity': [null, 'H((@0{x}+@2{y})/2)'],
  'i-the-modular-plane': [null, null, tex`\lVert @0{x}-@1{y}\rVert`],
  'i-a-rank-contradiction': [null, null, tex`@0{r_{\min}}>@1{r_{\max}}`],
  'i-total-width': ['2^{@1{w_i}}', null, tex`\sum_i @1{w_i}`],
  'i-a-controller': [null, null, tex`@1{\pi}(@0{i})`],
  'i-the-residual': [null, null, 'Y-Z=@0{L}+@1{G}'],
  'i-products-of-powers': [null, null, '@1{p}^2'],
  'i-a-rank-budget': [null, null, '@0{r_n}^{1/n}'],
  'i-grouping-sites': [null, null, 'T_{@0{ij}@1{k}}'],
  'i-projective-coordinates': [null, tex`\lambda @0{u}`],
  'i-coinciding-modulo-p': [null, tex`\det(@0{z},@2{w})`],
  'ii-error-amplification': [null, null, tex`@0{\epsilon_1}+@1{\epsilon_2}`],
  'ii-digit-expansion': [null, null, '@1{2^j}@0{b_j}'],
  'ii-replicated-networks': [null, null, '@1{m}@0{W}'],
  'ii-destination-addresses': [null, tex`2^b\ge @0{m}`, tex`\lceil\log_2 @0{m}\rceil`],
  'ii-pin-assignments': [null, null, '@1{N}(@0{x})'],
  'ii-routine-values': [null, null, '@0{v_1}@1{v_2}'],
  'ii-packing-short-words': [null, null, tex`\lfloor @1{B}/@0{h}\rfloor`],
  'ii-direct-simulation': [null, null, '@1{F}(@0{s_t})'],
  'ii-recursive-tables': [null, null, 'T_j(@1{i})'],
  'ii-tagged-permutations': [null, null, tex`@1{\pi}(@0{i})`],
  'ii-string-operations': [null, null, '@0{u}@1{v}'],
  'ii-local-circuits': [null, 'g(@2{f}(@0{x}))'],
  'ii-active-calls': [null, null, tex`@0{V_a}\le @1{V}`],
  'ii-compaction': [null, null, tex`\#@0{A}`],
  'ii-volume-bounds': [null, null, '@0{d}@1{g}'],
  'ii-one-level-at-a-time': [null, null, tex`2^{@1{j_\theta}}@0{Y_\theta}`],
  'ii-rearrangeable-networks': [null, null, tex`\pi_{@1{s}}(@0{i})`],
  'ii-moving-intervals': ['a+@1{i}', null, 'b+@1{i}'],
}

export function formula(slide, i) {
  const math = slide.tags[i][0]
  const common = { 'u_i v_j': '@0{u_i}@1{v_j}', 'L+G': '@0{L}+@1{G}' }
  const code = expressions[slide.id]?.[i] ?? common[math] ?? math
  return code.replace(/@([012])\{/g, (_, n) => '\\textcolor{' + colors[n] + '}{')
}
