// Pin contents, an optional worked substitution, and the operation at a junction.
// Use the symbol itself for abstract sites with no numerical value.
// The result begins arriving at the output pin partway through the third step.
export const RESULT_BEAT = 2.56
const rows = String.raw`
i-rows-and-columns|3 4 14|M_{34}=14
i-the-identity-matrix|0 1 1|I_{55}=1
i-the-outer-product|4 4 16|4\times4=16
i-matrix-rank|u u+v v|\operatorname{rank}[u,v,u+v]=2
i-removing-the-mean|Px x μ1|\bar x=(1+2+3)/3=2
i-cyclic-differences|−1 −2 3|-1-2+3=0
i-matrix-restriction|3×3 5×5 3×3|Y_{3:5,3:5}=X
i-tensor-slices|25 125 65|T_{5,3,3}=65
i-tensor-fibers|5 5 75|T_{:,5,3}=(71,72,73,74,75)
i-a-single-entry|3 3 65|5+5(3-1)+25(3-1)=65
i-tensor-products|6×6 B 3B|a_{22}=3\ \Rightarrow\ 3B
i-the-unit-tensor|1 5 1|T_{555}=1,\ T_{554}=0
i-flattening|5,5 5 75|M_{3,25}=T_{5,5,3}=75
i-bilinear-products|2 3 6|2\times3=6|×
i-the-middle-coefficient|6 4 10|2\cdot3+1\cdot4=10|+
i-graph-tensors|12 23 31|(i,j,k)=(1,2,3)
i-a-graph-cut|A 6 Aᶜ|2\times3=6
i-tensor-powers|X² 3 9|3^2=9
i-subrank-on-a-cycle|C₅ 2 Q
i-wire-cost|10 4 20|10\log_2 4=20
i-mean-width|1.5 2 2.5|(3+4+5)/2=6
i-spectral-distance|0 3 3|\log_2 8=3
i-a-shared-bit|1 1 1|(b,b,b)=(1,1,1)
i-losing-a-dimension|Px x x−Px
i-simultaneous-cuts|A A∣B B|B=A^c
i-two-kinds-of-error|0.1 8 8.1|0.1+8=8.1|+
i-monotone-values|2 ≤ 5|2\le5
i-an-interior-site|0 t 1|t+(1-t)=1
i-code-tensors|1 0 1
i-a-determinant-term|0 1 1|1^5=1
i-convexity|x² 0 y²|H(0)=0
i-degrees-on-a-line|2 3 6|2+3+1=6
i-matrix-products|A₁ j Aₘ
i-boundary-data|1 2 3|T_{123}
i-a-geodesic|0 3 6|3+3=6
i-two-wires|0 4 0|2\cdot4=8
i-the-median|x z m
i-the-modular-plane|x y d|d((0,0),(3,4))=5
i-binary-rails|1 32 1|2^5=32
i-a-rank-contradiction|5 3 ⊥|5\le r\le 3\ \Rightarrow\ \bot|>
i-trivalent-nodes|1 2 3|T_{123}
i-total-width|8 3 15|5\times3=15
i-local-verification|1 0 0|1\cdot1\cdot1\cdot0=0
i-a-controller|1 π 5|\pi(1)=5
i-extending-costs|x z y
i-error-accounting|0.1 8 8.1|0.1+8=8.1|+
i-midpoint-construction|x z m
i-copying-an-index|e₂ e₂ e₂|i=2
i-incoming-sets|x₁ I x₂|\{x_1,x_2\}\subseteq I_g
i-test-wires|xᵢ W xⱼ
i-a-lattice-box|0 ⅓ 1|3\cdot\tfrac13=1
i-the-residual|0.1 8 8.1|0.1+8=8.1|+
i-quadratic-trace|1+√2 1−√2 2|(1+\sqrt2)+(1-\sqrt2)=2|+
i-dyadic-precision|¼ ¼ 1⁄16|\tfrac14\times\tfrac14=\tfrac1{16}
i-three-embeddings|θ ω ω̄
i-local-divisibility|6 10 15|15\bmod 2=1
i-local-ranks|2 A 3
i-products-of-powers|1 p p²
i-a-rank-budget|8 A³ 2|\sqrt[3]{8}=2
i-grouping-sites|5,5 5 75|T_{553}=75
i-projective-coordinates|u λu v
i-coinciding-modulo-p|1,0 3 1,3|3\equiv0\pmod3
ii-two-sites|4 4 16|4\times4=16
ii-a-hyperedge|2 2 2|i=2
ii-cost-on-a-line|0 3 6|6-0=6
ii-modular-comparison|0.1 8 8.1|0.1+8=8.1|+
ii-spectral-spaces|x y z
ii-euclidean-midpoint|x z m
ii-flat-triangles|x z y
ii-parallel-geodesics|a₀ bₜ aₜ
ii-six-distances|A B C|d(A,C)=\sqrt{1^2+1^2}
ii-a-supremum-of-costs|x₁ xᵢ xₘ
ii-identity-on-rails|0 1 1
ii-internal-bits|0 1 1|b\in\{0,1\}
ii-wire-substitution|2 2 2|I_{22}I_{22}=1
ii-width-vectors|2 3 w|\mathbf w=(2,3,1,2,4)
ii-six-points|x₁ x₂ x₆
ii-a-space-of-subspaces|u U v
ii-sparse-transitions|½ 0 1|\tfrac12+\tfrac12=1
ii-port-graphs|u v w
ii-packing-wires|A B C
ii-restoring-degree|1 2 3|T_{123}
ii-local-loads|2 3 9|2+1+3+1+2=9
ii-regrouping|G₁ μ Gᵢ
ii-error-amplification|0.1 0.2 0.3|0.1+0.2=0.3|+
ii-digit-expansion|1 4 4|2^2\cdot1=4
ii-replicated-networks|3 5 15|5\times3=15
ii-destination-addresses|5 8 3|2^3=8\ge5
ii-pin-assignments|01 N 1|N(01)=1
ii-checking-a-run|s₀ s₃ s₆
ii-compare-and-swap|7,2 2 7|(7,2)\mapsto(2,7)
ii-routine-values|2 5 10|2\times5=10|×
ii-packing-short-words|3 16 5|\lfloor16/3\rfloor=5
ii-direct-simulation|3 +1 4|F(3)=3+1=4
ii-independent-components|M₁ M M₂
ii-indexing-an-expansion|00 Θ 11
ii-recursive-tables|T₀ 2 T₁|T_1(2)
ii-position-records|2 3 9|2+1+3+1+2=9
ii-global-reports|2 9 3|2+1+3+3=9
ii-shared-plans|M₁ P M₂
ii-trivalent-stages|1 2 3|T_{123}
ii-tagged-permutations|1 π 5|\pi(1)=5
ii-pseudometrics|x z y
ii-long-columns|a₀ bᵢ aᵢ
ii-distance-probes|x p y
ii-colour-strings|A B C|c=(A,A,B,C,C)
ii-selecting-chains|u Pⱼ v
ii-cut-constraints|S 2 Sᶜ|\#\delta(S)=2
ii-powers-of-templates|X² Z G+L
ii-weighted-terms|3 10 2|2\cdot3+4=10
ii-expansion-rounds|00 0 11
ii-adding-a-probe|x p y
ii-fixed-destinations|2 P₂ 2|\pi(2)=2
ii-grouping-by-data|v 3 7|3+4=7
ii-switch-settings|1 1 2|\pi_1(1)=2
ii-radix-sorting|0 0 1|10010\mapsto 00011
ii-string-operations|10 01 1001|10\,\Vert\,01=1001
ii-local-circuits|2 6 +1|2(2+1)=6
ii-describing-a-leaf|00 Θ 11
ii-active-calls|9 25 9≤25|9\le25
ii-address-reduction|8 4 2|8\to4\to2
ii-compaction|A 25 9|\#A=9
ii-splicing-rails|1 1 1
ii-volume-bounds|9 4 36|9\times4=36
ii-one-level-at-a-time|3 2 12|2^2\cdot3=12
ii-rearrangeable-networks|1 s 5|\pi_s(1)=5
ii-iterated-descent|64 8 1|64\to8\to1
ii-the-elementary-factor|2 u E₃|u(2)=3
ii-moving-intervals|12 2 22|10+2\mapsto20+2
ii-two-approximations|10 2 1|8+2=9+1=10
ii-executing-a-plan|Eᵢ P Eⱼ
ii-verifying-long-runs|s₀ s₃ s₆
ii-the-diagonal-argument|I F Z|Z(u_*)=I+F(u_*)|+
`
export const examples = new Map(
  rows
    .trim()
    .split('\n')
    .map((line) => {
      const [id, values, calculation, operation] = line.split('|')
      return [id, { values: values.split(' '), calculation, operation }]
    }),
)

// The scalar product 2 × 3 is reused as the first summand of the next example.
// Reuse a pin only where the author intends a correspondence between examples.
export function reusesProduct(previous, next) {
  return previous?.id === 'i-bilinear-products' && next.id === 'i-the-middle-coefficient'
}

export function substitution(id, color) {
  const example = examples.get(id)
  if (!example?.calculation) return
  const { values, calculation } = example
  return calculation.replace(/=([0-9]+(?:\.[0-9]+)?)$/, (match, value) =>
    value === values[2] ? '=\\textcolor{' + color + '}{' + value + '}' : match,
  )
}
