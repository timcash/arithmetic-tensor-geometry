// The two sides describe the objects in the picture. A verb names the rule,
// including a test, measurement or change of representation when appropriate.
const rows = String.raw`
counting|Three counters|Count|3
zero|Two counters|Remove both|0
digits|1 ten and 2 ones|Read the digits|12
equal|Two pairs|Compare counts|2 = 2
order|3, 1, 2|Sort|1 < 2 < 3
bounds|1, 2, 3|Bound the middle|1 ≤ 2 ≤ 3
add|2 and 1|Join|3 counters
subtract|3 counters|Take one away|2 counters
multiply|2 groups of 3|Combine|6 counters
divide|6 counters|Share equally|2 groups of 3
fractions|One whole|Halve|Two halves
negative|1|Reflect about zero|−1
remainder|7 counters|Group in threes|1 left over
primes|1, 2, 4|Test for primality|Only 2
sets|1, 2, 1|Collect distinct values|{1, 2}
membership|1 and 3|Test membership in S|Yes and no
subset|Sets A and B|Check inclusion|A ⊂ B
cardinality|{1, 2}|Count members|2
partition|Set S|Separate by membership|A and its complement
pairs|First 1, then 2|Pair in order|(1, 2)
logic|1 < 2|Deduce|1 ≠ 2
contradiction|Two opposing claims|Test consistency|Contradiction
variables|x + 2 = 5|Find the missing value|x = 3
equations|x + 2 = 5|Subtract 2|x = 3
functions|2|Add 1|3
composition|x|Apply f then g|g(f(x))
products|a and b|Multiply|ab
distribute|a(b + c)|Distribute|ab + ac
indices|List and index i|Look up|xᵢ
sum|x₁ and x₂|Add|x₁ + x₂
product|x₁ and x₂|Multiply|x₁x₂
mean|x₁ and x₂|Average|(x₁ + x₂) / 2
extremes|1, 2, 3|Find the extremes|1 and 3
powers|2|Cube|8
inverse|2²|Take the reciprocal|¼
roots|9|Take the square root|3
real|Real numbers|Locate|Points on a line
log|8|Find the power of 2|3
rounding|Real number x|Round down and up|Integer bounds
polynomial|x|Evaluate|a + bx + cx²
complex|(a, b)|Encode|a + bi
supremum|0 < x < 1|Find the least upper bound|1
bits-basic|Two choices|Encode|0 or 1
strings|0, 1, 1, 0|Concatenate|0110
choices|Two binary choices|Pair|4 outcomes
permutation|1, 2|Swap|2, 1
probability|½ and ½|Add disjoint probabilities|1
nodes|Two directed edges|Join at v|Path from u to w
cycle|Open path|Close the path|Cycle
trees|Root r|Branch|Children u and v
wires|Signal x|Transmit|Signal y
points|Points A and B|Join|Segment AB
length|Positions 1 and 4|Measure the gap|3
absolute|−3|Measure from zero|3
triangle|Three corners|Connect|Triangle ABC
axes|Coordinates (x, y)|Plot|Point in the plane
right|Legs 3 and 4|Find the hypotenuse|5
midpoint|0 and 6|Average|3
metric|Three points|Compare routes|Triangle inequality
modulo|7|Reduce modulo 3|1
field|2 and 3|Multiply modulo 5|1
roots-of-polynomials|i|Square and add one|0
vectors|Displacement|Read components|(v₁, v₂)
scale|Vector v|Double|2v
vector-add|Vectors u and v|Add|Vector w
span|Vectors u and v|Take all combinations|Span of u and v
basis|Two basis vectors|Count directions|Dimension 2
norm|Vector v|Measure|Length of v
linear|au + bv|Apply F|aF(u) + bF(v)
projection|Vector v|Project|Vector Pv
grid|Row i, column j|Look up|Entry Mᵢⱼ
transpose|Entry (i, j)|Swap indices|Entry (j, i)
diagonal|Square matrix|Keep equal indices|Diagonal
dot|Two vectors|Sum paired products|Scalar
determinant|Two columns|Measure signed area|det M
array|5 × 5 × 5 array|Fix layer 3|5 × 5 slice
tensor-symbol|Vectors u and v|Pair components|u ⊗ v
i-an-interior-site|Two subintervals|Add lengths|1
i-a-geodesic|Two legs through m|Add lengths|d(x, y)
ii-cost-on-a-line|Sites on a line|Measure span|6
i-the-median|Endpoints x and y|Average|Midpoint m
ii-euclidean-midpoint|Three side lengths|Compute|Squared median length
ii-flat-triangles|Three sites|Represent in the plane|Euclidean triangle
ii-parallel-geodesics|Two paths|Bound separation|Common bound C
ii-six-distances|Four points|Measure every pair|Six distances
ii-six-points|Six labeled sites|Collect|Set of six points
ii-pseudometrics|Pairs of sites|Measure|Nonnegative distances
i-rows-and-columns|Row 3, column 4|Read the entry|14
i-the-identity-matrix|Indices i and j|Test equality|0 or 1
i-the-outer-product|Two vectors|Multiply across|Matrix
i-matrix-rank|Three columns|Count independent columns|Rank 2
i-removing-the-mean|Vector x|Subtract the mean|Centered vector
i-cyclic-differences|Three differences|Sum around the cycle|0
i-matrix-products|Compatible matrices|Compose|Product matrix
i-matrix-restriction|5 × 5 matrix|Select a block|3 × 3 matrix
i-a-determinant-term|Diagonal entries|Multiply|One determinant term
i-bilinear-products|2 and 3|Multiply|6
i-the-middle-coefficient|Two linear factors|Sum cross terms|10
i-local-divisibility|(6, 10, 15)|Reduce modulo 2|(0, 0, 1)
i-products-of-powers|(1, p)|Tensor square|(1, p, p, p²)
i-dyadic-precision|¼ and ¼|Multiply|1 / 16
i-quadratic-trace|Conjugate pair|Add|2a
i-three-embeddings|One generator|Take its images|Three roots
restriction|Object X|Apply local maps|Object Y
spectrum|Object Y|Evaluate f|Scalar f(Y)
errors-basic|Values x and y|Subtract|Error ε
limits|1, ½, ⅓, …|Take the limit|0
recursion|Previous value|Apply F|Next value
i-a-shared-bit|Bit b|Copy to three sites|(b, b, b)
ii-digit-expansion|Binary digits|Weight and sum|Number x
ii-string-operations|10 and 01|Concatenate|1001
i-binary-rails|Five bits|Count patterns|32 states
ii-identity-on-rails|Input rail i|Preserve|Output rail i
ii-internal-bits|Two linked tables|Sum over b|Boundary table
ii-wire-substitution|Two identity wires|Compose|One identity wire
i-two-wires|Two wire dimensions|Multiply|Combined dimension
i-total-width|Five widths of 3|Sum|15
ii-width-vectors|Individual widths|Collect in order|Width vector
i-tensor-slices|125 entries|Fix k = 3|25 entries
i-tensor-fibers|5 × 5 × 5 tensor|Fix j = 5 and k = 3|5 entries
i-a-single-entry|Tensor T|Read (5, 3, 3)|65
i-flattening|5 × 5 × 5 tensor|Merge i and j|5 × 25 matrix
i-grouping-sites|Three sites|Group two|Two sites
ii-two-sites|Two site vectors|Pair indices|Product table
i-tensor-products|Matrices A and B|Scale copies of B|Block matrix
i-the-unit-tensor|Triple of indices|Test all equal|0 or 1
i-tensor-powers|Dimension d|Tensor square|Dimension d²
i-code-tensors|Index tuple|Test code membership|0 or 1
i-local-ranks|Integer matrix|Reduce locally|Two modular matrices
i-projective-coordinates|Nonzero vector|Forget scale|Line through zero
i-coinciding-modulo-p|Two columns|Reduce determinant|Residue modulo p
i-losing-a-dimension|Vector x|Project|Lower-dimensional image
i-a-rank-budget|Rank 8|Take the cube root|2
i-boundary-data|Indices i, j, k|Look up|Boundary value
ii-a-hyperedge|Shared index|Copy|Three matching indices
i-copying-an-index|Two copies|Add a copy|Three copies
i-graph-tensors|Edge indices i, j, k|Group by vertex|Three index pairs
i-a-graph-cut|Crossing dimensions|Multiply|6
i-simultaneous-cuts|Tensor T|Group by cuts|Family of matrices
i-subrank-on-a-cycle|Cycle tensor|Restrict|Diagonal tensor
i-trivalent-nodes|Three ports|Index the tensor|Node value
i-incoming-sets|Incoming wires|Collect labels|Input set
ii-port-graphs|Two incoming ports|Connect|Vertex v
i-wire-cost|Length 10, width 2|Multiply|Cost 20
i-mean-width|Sides 3, 4, 5|Halve the perimeter|6
i-spectral-distance|Wire value 8|Take log base 2|Distance 3
ii-spectral-spaces|Pairs of sites|Evaluate wire costs|Distance table
i-convexity|Two values|Average|Midpoint upper bound
i-degrees-on-a-line|2, 3, 1|Sum degrees|6
ii-a-supremum-of-costs|Family of costs|Take the supremum|Least upper bound
i-extending-costs|Original sites|Insert z|Extended configuration
i-midpoint-construction|Two sites|Bisect|Midpoint m
i-test-wires|Pairs of sites|Connect|Test wires
i-a-lattice-box|Unit interval|Divide in thirds|Four grid points
ii-pin-assignments|Input pins|Run N|N(x)
ii-compare-and-swap|(7, 2)|Sort|(2, 7)
ii-local-circuits|Signal x|Run f then g|g(f(x))
ii-direct-simulation|State 3|Advance one step|State 4
ii-checking-a-run|State sequence|Check transitions|Validity
i-local-verification|Local checks|Multiply|0 if any fail
ii-destination-addresses|m destinations|Count required bits|Minimum address length
ii-packing-short-words|Capacity B|Fit words of length h|Word count
ii-position-records|Lengths 2, 3, 4|Add|Total length 9
ii-routine-values|2 and 5|Multiply|10
ii-independent-components|Two components|Take disjoint union|Network M
ii-recursive-tables|Previous table|Update|Next table
ii-global-reports|Local reports|Add|Global report
ii-shared-plans|Plan P|Apply twice|Two instances
ii-trivalent-stages|Three ports|Read the stage|Tensor entry
i-a-controller|Index i|Permute|Destination π(i)
ii-indexing-an-expansion|Expansion terms|Label|Index set
ii-expansion-rounds|One term|Branch|Child terms
ii-describing-a-leaf|Two decisions|Encode|Two-bit address
i-two-kinds-of-error|0.1 and 8|Combine|8.1
i-error-accounting|Y and Z|Subtract|Residual L + G
i-the-residual|Target and model|Subtract|Residual
ii-modular-comparison|Error 8.1|Remove multiple of 8|0.1
i-monotone-values|Ordered objects|Evaluate f|Ordered values
ii-error-amplification|Two errors|Accumulate|Total error
ii-powers-of-templates|Template X|Take a tensor power|Expanded terms
ii-weighted-terms|3 and 1|Weight by 2 and 4|10
ii-grouping-by-data|Terms|Group by shared data|Partial sums
ii-a-space-of-subspaces|Vectors u and v|Take the span|Subspace U
ii-sparse-transitions|One state|Read its row|Transition probabilities
ii-packing-wires|Wires|Partition|Three groups
ii-restoring-degree|Three ports|Join|Trivalent node
ii-local-loads|2, 1, 3, 1, 2|Sum|Load 9
ii-regrouping|Grouped loads|Average each group|Group means
ii-replicated-networks|Width W|Make m copies|Total width mW
ii-active-calls|25 calls|Filter|9 active calls
ii-compaction|Active positions|Pack together|Compact block
ii-volume-bounds|9 groups of 4|Multiply|Volume 36
ii-tagged-permutations|Tagged inputs|Permute|Tagged outputs
ii-long-columns|Paired columns|Compare positions|Distances by row
ii-distance-probes|Two sites|Compare distances to p|Lower bound
ii-adding-a-probe|Existing sites|Add probe p|Extra distances
ii-colour-strings|Sites|Record colors|Color string
ii-selecting-chains|Two endpoints|Choose a path|Connecting chain
ii-cut-constraints|Network|Separate sides|Crossing wires
ii-fixed-destinations|Source i|Follow the route|Destination π(i)
ii-switch-settings|Switch settings|Trace wires|Permutation
ii-radix-sorting|10010|Sort by bit|00011
ii-rearrangeable-networks|Requested permutation|Configure|Switch settings
ii-address-reduction|8 bits|Halve twice|2 bits
ii-splicing-rails|Input bit|Splice rails|Same output bit
ii-one-level-at-a-time|Term 3|Multiply by 2²|12
ii-iterated-descent|64|Reduce by stages|1
ii-the-elementary-factor|Index 2|Apply u|Index 3
ii-moving-intervals|12|Shift by 10|22
ii-two-approximations|Two approximations|Add corrections|Same target
ii-executing-a-plan|Input state|Execute P|Output state
ii-verifying-long-runs|Long run|Check intermediate states|Validity
ii-the-diagonal-argument|Identity and error|Add|Corrected value
i-a-rank-contradiction|Lower and upper bounds|Compare|Contradiction
i-the-modular-plane|Two planar points|Measure|Euclidean distance
turns|Two directions|Measure|Angle
tangents|Curves|Take tangents|Directions
similarity|Vectors|Scale and rotate|Mapped vectors
conformal|Original crossing|Preserve angles|Mapped crossing
stretch-test|Circle|Stretch horizontally|Ellipse
square-map|Point z|Square|Point z²
local-derivative|Step h|Multiply by 2z|Linear part
critical-zero|45° at zero|Square|90° at zero
sphere-lift|Plane|Lift|Sphere
morphisms|Set A|Add one|Set B
arrow-composition|Set A|Compose|Set C
identity-arrow|Input|Apply identity|Same value
associativity|Three arrows|Regroup|Same composite
category|Matching arrows|Compose|One arrow
path-category|Vertex u|Follow p then q|Vertex w
order-category|1 ≤ 2 and 2 ≤ 3|Use transitivity|1 ≤ 3
matrix-category|One coordinate|Multiply by NM|One coordinate
isomorphisms|Plane A|Double coordinates|Plane B
commuting-square|Number x|Take either route|2x + 2
pair-functor|Functions|Act on pairs|Pair maps
naturality|Input x|Map and copy|(f(x), f(x))
circle-equation|Geometry|Square and add|Algebra
shear|Unit cube|Shear|Slanted solid
tensor-section|Tensor|Select one layer|Matrix
density|Interval|Measure area|Probability
accumulation|Probability density|Integrate|Cumulative probability
density-slope|Cumulative probability|Differentiate|Probability density
`
export const flows = new Map(
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const [id, from, rule, to] = row.split('|')
      return [id, { from, rule, to }]
    }),
)
