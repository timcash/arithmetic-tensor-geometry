import { slides as catalog } from './catalog.js'

// A suggested learning order, independent of the books’ table of contents.
// Area header: key | name | symbol | x% | y% | earlier areas.
// Within each area, modules name their lessons by stable ID.
const syllabus = `
matrices|Matrices|M|8|34|
Reading a matrix|i-rows-and-columns i-the-identity-matrix i-the-outer-product
Linear maps|i-matrix-rank i-removing-the-mean i-cyclic-differences i-matrix-restriction
Products|i-matrix-products i-a-determinant-term i-bilinear-products i-the-middle-coefficient

geometry|Distances|ℓ|8|60|
On a line|i-an-interior-site i-a-geodesic ii-cost-on-a-line
Midpoints|i-the-median ii-euclidean-midpoint ii-flat-triangles
Comparing paths|ii-parallel-geodesics ii-six-distances ii-six-points ii-pseudometrics

bits|Bits & wires|01|8|86|
Binary data|i-a-shared-bit ii-digit-expansion ii-string-operations
Shared indices|i-binary-rails ii-identity-on-rails ii-internal-bits ii-wire-substitution
Wire widths|i-two-wires i-total-width ii-width-vectors

numbers|Arithmetic|ℤ|8|9|
Integers & powers|i-local-divisibility i-products-of-powers i-dyadic-precision
Conjugates|i-quadratic-trace i-three-embeddings

tensors|Tensors|⊗|26|34|matrices
Coordinates|i-tensor-slices i-tensor-fibers i-a-single-entry
Reshaping|i-flattening i-grouping-sites ii-two-sites
Tensor products|i-tensor-products i-the-unit-tensor i-tensor-powers i-code-tensors

rank|Modular rank|p|33|9|numbers tensors
Reduction|i-local-ranks i-projective-coordinates i-coinciding-modulo-p
Rank bounds|i-losing-a-dimension i-a-rank-budget

circuits|Circuits|ƒ|26|86|bits
Local operations|ii-pin-assignments ii-compare-and-swap ii-local-circuits
Checking a run|ii-direct-simulation ii-checking-a-run i-local-verification
Addressing|ii-destination-addresses ii-packing-short-words ii-position-records

graphs|Graph tensors|G|44|34|tensors bits
Shared labels|i-boundary-data ii-a-hyperedge i-copying-an-index i-graph-tensors
Cuts & subrank|i-a-graph-cut i-simultaneous-cuts i-subrank-on-a-cycle
Junctions|i-trivalent-nodes i-incoming-sets ii-port-graphs

costs|Geometric costs|d|44|60|geometry tensors
Wire costs|i-wire-cost i-mean-width i-spectral-distance ii-spectral-spaces
Bounding costs|i-convexity i-degrees-on-a-line ii-a-supremum-of-costs
Extending sites|i-extending-costs i-midpoint-construction i-test-wires i-a-lattice-box

plans|Computation|Π|44|86|circuits
Components|ii-routine-values ii-independent-components ii-recursive-tables
Plans & reports|ii-global-reports ii-shared-plans ii-trivalent-stages i-a-controller
Expansion trees|ii-indexing-an-expansion ii-expansion-rounds ii-describing-a-leaf

errors|Approximation|ε|62|17|rank graphs costs
Two errors|i-two-kinds-of-error i-error-accounting i-the-residual
Comparisons|ii-modular-comparison i-monotone-values ii-error-amplification
Weighted terms|ii-powers-of-templates ii-weighted-terms ii-grouping-by-data

compression|Compression|Σ|62|60|graphs costs plans
Transitions|ii-a-space-of-subspaces ii-sparse-transitions ii-packing-wires ii-restoring-degree
Loads & copies|ii-local-loads ii-regrouping ii-replicated-networks
Active data|ii-active-calls ii-compaction ii-volume-bounds

routing|Routing|π|78|84|compression plans
Measuring routes|ii-tagged-permutations ii-long-columns ii-distance-probes ii-adding-a-probe
Choosing paths|ii-colour-strings ii-selecting-chains ii-cut-constraints ii-fixed-destinations
Switching|ii-switch-settings ii-radix-sorting ii-rearrangeable-networks

reduction|Reduction|↓|78|39|errors compression
Shorter addresses|ii-address-reduction ii-splicing-rails ii-one-level-at-a-time
Iterated descent|ii-iterated-descent ii-the-elementary-factor ii-moving-intervals

plane|Modular plane|ℝ²|93|60|errors reduction routing
Verification|ii-two-approximations ii-executing-a-plan ii-verifying-long-runs
The final argument|ii-the-diagonal-argument i-a-rank-contradiction i-the-modular-plane
`
const byId = new Map(catalog.map((slide) => [slide.id, slide]))
export const slides = []
export const neighborhoods = syllabus
  .trim()
  .split('\n\n')
  .map((section) => {
    const [header, ...rows] = section.split('\n')
    const [key, title, symbol, x, y, needs] = header.split('|')
    const start = slides.length
    const modules = rows.map((row) => {
      const [name, ids] = row.split('|')
      const moduleKey =
        title.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
        '-' +
        name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const indices = ids.split(' ').map((id) => {
        const slide = byId.get(id)
        if (!slide) throw Error('Unknown or repeated lesson ' + id)
        byId.delete(id)
        return slides.push({ ...slide, area: key, module: name, moduleKey }) - 1
      })
      return { key: moduleKey, title: name, indices }
    })
    return {
      key,
      title,
      symbol,
      x: Number(x),
      y: Number(y),
      needs: needs.split(' ').filter(Boolean),
      modules,
      start,
      end: slides.length - 1,
    }
  })
if (byId.size) throw Error('Unplaced lessons: ' + [...byId.keys()].join(', '))
export const groupKey = (slide) => slide.area

export const modules = neighborhoods.flatMap((area) =>
  area.modules.map((m) => ({ ...m, area: area.title })),
)
