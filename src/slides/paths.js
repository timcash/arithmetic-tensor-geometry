// Every book lesson must name direct prerequisites. The reverse edges are computed.
export const paths = `
@matrices
i-rows-and-columns grid
i-the-identity-matrix i-rows-and-columns diagonal order
i-the-outer-product i-rows-and-columns transpose products
i-matrix-rank i-rows-and-columns basis
i-removing-the-mean i-matrix-rank projection mean
i-cyclic-differences cycle subtract
i-matrix-products i-rows-and-columns dot linear composition
i-matrix-restriction i-matrix-products transpose array
i-a-determinant-term determinant diagonal product
i-bilinear-products products linear functions
i-the-middle-coefficient i-bilinear-products polynomial distribute
@geometry
i-an-interior-site midpoint fractions
i-a-geodesic i-an-interior-site metric
ii-cost-on-a-line i-an-interior-site extremes indices
i-the-median i-a-geodesic triangle mean
ii-euclidean-midpoint i-the-median norm powers
ii-flat-triangles ii-euclidean-midpoint axes subset
ii-parallel-geodesics i-a-geodesic functions bounds
ii-six-distances metric right axes
ii-six-points ii-six-distances indices sets
ii-pseudometrics metric ii-six-points
@bits
i-a-shared-bit bits-basic tensor-symbol sum basis
ii-digit-expansion bits-basic powers sum
ii-string-operations strings add
i-binary-rails ii-digit-expansion ii-string-operations choices composition
ii-identity-on-rails i-binary-rails i-the-identity-matrix logic
ii-internal-bits ii-identity-on-rails i-matrix-products
ii-wire-substitution ii-internal-bits ii-identity-on-rails
i-two-wires wires choices products indices subtract
i-total-width i-two-wires log sum
ii-width-vectors i-total-width vectors indices
@numbers
i-local-divisibility modulo diagonal
i-products-of-powers powers tensor-symbol
i-dyadic-precision inverse products bits-basic
i-quadratic-trace real distribute complex pairs
i-three-embeddings roots-of-polynomials functions
@tensors
i-tensor-slices array i-rows-and-columns
i-tensor-fibers i-tensor-slices indices
i-a-single-entry i-tensor-fibers membership
i-flattening i-a-single-entry pairs i-rows-and-columns
i-grouping-sites i-flattening
ii-two-sites i-the-outer-product tensor-symbol
i-tensor-products ii-two-sites i-rows-and-columns scale logic
i-the-unit-tensor i-tensor-products basis sum diagonal
i-tensor-powers i-tensor-products powers choices
i-code-tensors i-a-single-entry strings membership logic
@rank
i-local-ranks field i-local-divisibility i-matrix-rank
i-projective-coordinates scale span
i-coinciding-modulo-p i-projective-coordinates determinant field
i-losing-a-dimension i-removing-the-mean i-the-identity-matrix vector-add
i-a-rank-budget i-local-ranks i-tensor-powers roots limits
@circuits
ii-pin-assignments wires functions
ii-compare-and-swap permutation extremes
ii-local-circuits ii-pin-assignments ii-compare-and-swap composition
ii-direct-simulation ii-local-circuits indices
ii-checking-a-run ii-direct-simulation
i-local-verification ii-checking-a-run product
ii-destination-addresses ii-digit-expansion log rounding bounds extremes
ii-packing-short-words ii-destination-addresses ii-string-operations divide rounding
ii-position-records ii-packing-short-words sum
@graphs
i-boundary-data i-a-single-entry nodes
ii-a-hyperedge i-boundary-data i-a-shared-bit i-the-unit-tensor
i-copying-an-index ii-a-hyperedge basis
i-graph-tensors i-copying-an-index i-grouping-sites cycle
i-a-graph-cut i-graph-tensors partition i-two-wires
i-simultaneous-cuts i-a-graph-cut i-flattening
i-subrank-on-a-cycle i-simultaneous-cuts i-the-unit-tensor restriction
i-trivalent-nodes i-boundary-data wires
i-incoming-sets i-trivalent-nodes subset
ii-port-graphs i-incoming-sets ii-a-hyperedge
@costs
i-wire-cost i-total-width triangle log
i-mean-width i-wire-cost mean
i-spectral-distance spectrum i-wire-cost log length
ii-spectral-spaces i-spectral-distance ii-pseudometrics
i-convexity i-mean-width midpoint functions bounds
i-degrees-on-a-line ii-cost-on-a-line sum
ii-a-supremum-of-costs ii-spectral-spaces supremum i-convexity
i-extending-costs ii-a-supremum-of-costs subset
i-midpoint-construction i-extending-costs i-the-median wires
i-test-wires i-midpoint-construction indices
i-a-lattice-box i-test-wires axes fractions
@plans
ii-routine-values i-local-verification products
ii-independent-components ii-routine-values partition nodes
ii-recursive-tables ii-routine-values recursion i-rows-and-columns
ii-global-reports ii-independent-components sum
ii-shared-plans ii-global-reports ii-recursive-tables ii-port-graphs
ii-trivalent-stages ii-shared-plans i-trivalent-nodes
i-a-controller ii-trivalent-stages i-binary-rails permutation
ii-indexing-an-expansion ii-recursive-tables trees sets
ii-expansion-rounds ii-indexing-an-expansion
ii-describing-a-leaf ii-expansion-rounds strings
@errors
i-two-kinds-of-error errors-basic i-local-divisibility i-a-single-entry
i-error-accounting i-two-kinds-of-error i-dyadic-precision
i-the-residual i-error-accounting
ii-modular-comparison i-the-residual i-local-ranks restriction
i-monotone-values ii-modular-comparison spectrum logic
ii-error-amplification i-the-residual sum
ii-powers-of-templates ii-error-amplification i-tensor-powers
ii-weighted-terms ii-powers-of-templates ii-expansion-rounds sum powers
ii-grouping-by-data ii-weighted-terms ii-describing-a-leaf vectors
@compression
ii-a-space-of-subspaces span basis
ii-sparse-transitions probability grid ii-a-space-of-subspaces
ii-packing-wires partition ii-port-graphs ii-width-vectors
ii-restoring-degree ii-packing-wires i-degrees-on-a-line i-trivalent-nodes
ii-local-loads ii-restoring-degree sum
ii-regrouping ii-local-loads mean
ii-replicated-networks ii-local-loads ii-shared-plans products
ii-active-calls ii-replicated-networks ii-routine-values bounds
ii-compaction ii-active-calls cardinality subset
ii-volume-bounds ii-compaction ii-regrouping ii-sparse-transitions multiply
@routing
ii-tagged-permutations permutation i-a-controller ii-position-records
ii-long-columns ii-tagged-permutations i-a-geodesic ii-volume-bounds
ii-distance-probes ii-long-columns absolute metric
ii-adding-a-probe ii-distance-probes i-test-wires
ii-colour-strings ii-tagged-permutations strings
ii-selecting-chains ii-colour-strings ii-adding-a-probe ii-port-graphs
ii-cut-constraints ii-selecting-chains i-a-graph-cut partition
ii-fixed-destinations ii-cut-constraints ii-tagged-permutations
ii-switch-settings ii-fixed-destinations ii-compare-and-swap bits-basic
ii-radix-sorting ii-switch-settings ii-digit-expansion
ii-rearrangeable-networks ii-radix-sorting ii-switch-settings
@reduction
ii-address-reduction ii-volume-bounds ii-destination-addresses ii-grouping-by-data
ii-splicing-rails ii-address-reduction ii-wire-substitution
ii-one-level-at-a-time ii-splicing-rails ii-weighted-terms
ii-iterated-descent ii-one-level-at-a-time recursion
ii-the-elementary-factor ii-iterated-descent i-a-controller
ii-moving-intervals ii-the-elementary-factor ii-tagged-permutations
@plane
ii-two-approximations ii-modular-comparison i-a-controller ii-error-amplification
ii-executing-a-plan ii-moving-intervals ii-shared-plans ii-rearrangeable-networks
ii-verifying-long-runs ii-executing-a-plan ii-checking-a-run
ii-the-diagonal-argument ii-two-approximations ii-verifying-long-runs i-the-identity-matrix
i-a-rank-contradiction ii-the-diagonal-argument i-a-rank-budget contradiction i-coinciding-modulo-p
i-the-modular-plane i-a-rank-contradiction i-monotone-values i-a-lattice-box norm ii-flat-triangles
`
