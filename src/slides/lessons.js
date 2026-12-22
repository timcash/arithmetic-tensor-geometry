// permanent ID | section | scene | title | explanation | annotations (left, upper right, lower right)
export const lessons = String.raw`
I
i-tensor-slices|1.2|slice|Tensor slices|Fix one index of a three-dimensional array. The remaining entries form a matrix.|T_{:,:,3}~Matrix slice|T\in\mathbb R^{5\times5\times5}~Full tensor|T_{5,3,3}~Single entry
i-tensor-fibers|1.2|fiber|Tensor fibers|Hold two indices fixed. The five remaining entries line up to form a vector.|T_{:,5,3}~One fiber|j=5~Fixed row|i=1,\dots,5~Free index
i-a-single-entry|1.2|entry|A single entry|A triple of indices gives the address of one number inside the tensor.|j=3~Middle row|k=3~Middle layer|T_{5,3,3}~One scalar
i-rows-and-columns|1.1|matrix|Rows and columns|A matrix has two indices. Pick a row and a column to locate their shared entry.|i=3~Third row|j=4~Fourth column|M_{34}~Intersection
i-the-identity-matrix|1.1|identity|The identity matrix|On the diagonal the two indices agree. Everywhere else the entry is zero.|I_{ij}=0~Different indices|i=j~Main diagonal|I_{55}=1~Matching indices
i-the-outer-product|1.1|outer|The outer product|Multiply every pair of coordinates from two vectors. Each column of the result is a multiple of the same vector.|u_i~Row factor|v_j~Column factor|u_i v_j~Product
i-matrix-rank|1.1|rank|Matrix rank|Count independent column directions. In this example the third column is the sum of the first two.|u~First column|u+v~Dependent column|v~Second column
i-removing-the-mean|1.1|project|Removing the mean|Subtract the mean of three coordinates. Every result lies on a plane through the origin.|x-\bar x\mathbf1~Projection|x~Original vector|\bar x\mathbf1~Removed part
i-cyclic-differences|1.1|triangle|Cyclic differences|Subtract each value from its predecessor around a triangle. The three differences sum to zero.|x_1-x_2~First difference|x_2-x_3~Second difference|x_3-x_1~Closing difference
i-matrix-restriction|1.1|crop|Matrix restriction|Selecting rows and columns is one kind of local map. Here a small matrix survives inside a larger one.|X=AYB^\top~Restriction|Y~Input matrix|X~Selected block
i-tensor-products|1.2|block|Tensor products|Replace each entry of a matrix by a scaled copy of a second matrix. The pair of row indices becomes one larger index.|A\otimes B~Block matrix|B~Repeated pattern|a_{ij} B~One block
i-the-unit-tensor|1.2|unit|The unit tensor|A unit tensor keeps only the entries where every index agrees. All other entries vanish.|i=j=k~Shared index|\langle5\rangle~Five terms|T_{555}=1~Diagonal entry
i-flattening|1.2|flatten|Flattening|Collect each layer into a single row. The same 125 numbers now form a matrix with five rows.|(i,j)~Paired indices|k~Layer index|M_{k,(i,j)}~Same entry
i-bilinear-products|1.3|fork|Bilinear products|A product takes two inputs. Holding either one fixed makes the output linear in the other.|a~First input|b~Second input|ab~Product
i-the-middle-coefficient|1.3|mix|The middle coefficient|In a product of two linear polynomials, two different pairs of terms contribute to the coefficient of z.|ad~First term|bc~Second term|ad+bc~Sum
i-graph-tensors|2.1|triangle|Graph tensors|Each edge carries a shared index. Every vertex records the pair of indices on its incident edges.|e_{ij}~First site|e_{jk}~Second site|e_{ki}~Third site
i-a-graph-cut|2.1|cut|A graph cut|The shaded plane separates one site from the other two. Each crossing wire contributes a factor to the cut rank.|A~First side|d_1d_2~Cut rank|A^c~Other side
i-tensor-powers|2.2|block|Tensor powers|Pairing a tensor with a copy of itself squares the dimension at each site.|X\otimes X~Two copies|d~One local size|d^2~Paired size
i-subrank-on-a-cycle|2.3|cycle|Subrank on a cycle|Subrank asks how large a shared diagonal the sites can recover using local maps.|C_5~Five sites|n~Wire dimension|Q(X)~Largest diagonal
i-wire-cost|3.1|cycle|Wire cost|The cost of a wire is its length times the number of bits it carries. Sum these costs around the boundary.|p~Perimeter|n~Wire dimension|p\log_2 n~Total cost
i-mean-width|3.1|plane|Mean width|For a triangle the book’s width equals half its perimeter. Each boundary edge contributes half its length.|a/2~First edge|b/2~Second edge|c/2~Third edge
i-spectral-distance|3.2|line|Spectral distance|A spectral point assigns a value to a binary wire. Its base-two logarithm gives a distance between the ends.|x~First site|\log_2 f(W)~Distance|y~Second site
i-a-shared-bit|3.3|triangle|A shared bit|All three vertices read the same bit. Its planar cost depends on the triangle they span.|b\in\{0,1\}~Shared bit|b~Same value|b~Same value
i-losing-a-dimension|4.1|project|Losing a dimension|Projecting onto a plane removes a direction. An approximation to the identity must miss a whole vector along that direction.|Px~Projection|x~Input|(I-P)x~Error
i-simultaneous-cuts|4.2|cut|Simultaneous cuts|Each choice of an isolated vertex gives a different flattening. A single approximation must work for all three.|A~One group|A\mid A^c~Partition|A^c~Isolated site
i-two-kinds-of-error|4.3|mix|Two kinds of error|Separate a small numerical error from an error divisible by a large modulus.|L~Small entries|G~Large multiples|L+G~Total error
i-monotone-values|4.4|line|Monotone values|A modular spectral point respects the comparison order. Moving up the order cannot decrease its value.|f(X)~Lower value|X\preceq_M Y~Comparison|f(Y)~Upper value
i-an-interior-site|4.5|line|An interior site|Placing a third site inside a unit segment splits the distance into two lengths that add to one.|0~Left endpoint|t~Interior site|1~Right endpoint
i-code-tensors|5.1|sparse|Code tensors|Each allowed word selects an entry equal to one. All other positions have value zero.|c\in C~Codeword|i\notin C~Outside code|T_c=1~Active entry
i-a-determinant-term|5.2|identity|A determinant term|A permutation picks one position in each row and each column. The identity permutation picks the diagonal.|i\ne j~Unused entry|\sigma(i)=i~Chosen column|a_{55}~Last factor
i-convexity|5.3|line|Convexity|Interpolate between two placements. Convexity bounds the intermediate cost by the same weighted average of endpoint costs.|H(x)~First cost|H((x+y)/2)~Midpoint cost|H(y)~Second cost
i-degrees-on-a-line|5.4|steps|Degrees on a line|Group determinant columns by position. The degree at a site counts how many columns it contributes.|k_1~First group|k_i~Local degree|\sum k_i=n~Total degree
i-matrix-products|5.5|chain|Matrix products|At each internal bond, sum over the column index of one factor and the matching row index of the next.|A_1~First factor|j~Shared index|A_m~Last factor
i-boundary-data|6.1|triangle|Boundary data|A single index shared by three vertices differs from three independent indices shared in pairs.|i~One vertex|j~Another vertex|k~Third vertex
i-a-geodesic|6.2|line|A geodesic|Along a shortest path, distances between successive sites add to the full distance.|x~Start|m~Midpoint|y~End
i-two-wires|6.3|parallel|Two wires|Track the two index dimensions separately. Cutting both wires multiplies their contributions to the rank.|X_-~First input|d_Y~Upper wire|X_+~First output
i-the-median|6.4|mid|The median|Join a vertex to the midpoint of the opposite edge. Comparing this length with the Euclidean value tests curvature.|x~Base vertex|z~Apex|m~Midpoint
i-the-modular-plane|7.1|plane|The modular plane|The theorem gives compatible costs over the rationals for which a binary wire costs its Euclidean length.|x~First site|y~Second site|\lVert x-y\rVert~Wire cost
i-binary-rails|7.2|rails|Binary rails|Each rail pairs two binary legs. With E rails, the identity has one row for each of the possible bit strings.|b_i~Input bit|2^E~Row count|b_i~Copied bit
i-a-rank-contradiction|7.3|fork|A rank contradiction|The proof assumes a modular plane is impossible. It then seeks incompatible bounds on the same approximation.|r_{\min}~Lower bound|r_{\max}~Upper bound|r_{\min}>r_{\max}~Contradiction
i-trivalent-nodes|7.4|fork|Trivalent nodes|Three wires meet at a trivalent vertex. The local table has one index for each incident wire.|i~First index|j~Second index|k~Third index
i-total-width|7.5|rails|Total width|Write each wire dimension as a power of two. Add the exponents to count the total number of bits.|2^{w_i}~Wire dimension|w_i~Width in bits|\sum_i w_i~Total width
i-local-verification|7.6|tree|Local verification|Check the steps of a computation separately. A full run passes only when every local check passes.|c_1~First check|\prod_i c_i~All checks|c_m~Last check
i-a-controller|7.7|swap|A controller|The controller tells the network which copy receives each rail. Its output determines the wiring.|i~Rail number|\pi~Assignment|\pi(i)~Destination
i-extending-costs|8.1|plane|Extending costs|Add a new site while keeping the costs already assigned to the old sites.|x~Old site|z~Added site|y~Old site
i-error-accounting|8.2|mix|Error accounting|When approximating a hypergraph tensor, keep separate accounts for size and divisibility.|L~Small error|G~Modular error|Y-Z~Residual
i-midpoint-construction|8.3|mid|Midpoint construction|A midpoint splits the base into equal lengths. The new site can act as a meeting point for incoming wires.|x~Endpoint|z~Incoming site|m~New site
i-copying-an-index|8.4|fork|Copying an index|To extend a shared index to another site, the new leg must agree with the existing ones.|e_i~First copy|e_i~Second copy|e_i~Added copy
i-incoming-sets|8.5|network|Incoming sets|Record the set of sites feeding each junction. Combining these local descriptions builds the boundary network.|x_j~Source|I_g~Incoming set|x_k~Source
i-test-wires|9.1|hex|Test wires|A finite test replaces a continuum of directions by a chosen collection of wires.|x_i~Test site|W_{ij}~Test wire|x_j~Other end
i-a-lattice-box|9.2|lattice|A lattice box|Divide a segment into equal intervals. Repeating the construction in a second direction gives a grid of sites.|0~Origin|1/R~Grid spacing|1~Far endpoint
i-the-residual|9.3|mix|The residual|Remove the approximating tensor from the target. What remains is the sum of the two allowed errors.|L~Small term|G~Divisible term|Y-Z=L+G~Difference
i-quadratic-trace|10.1|mix|Quadratic trace|Change the sign of the square root in a quadratic number. Adding the two versions cancels the irrational part.|a+b\sqrt2~Original|a-b\sqrt2~Conjugate|2a~Trace
i-dyadic-precision|10.2|round|Dyadic precision|Two binary fractions can need more places after multiplication. A quarter times a quarter needs four binary places.|2^{-2}~First factor|2^{-2}~Second factor|2^{-4}~Product
i-three-embeddings|10.3|triangle|Three embeddings|A cubic with one real root and a complex conjugate pair gives three choices for the image of its generator.|\theta~Real root|\omega~Complex root|\bar\omega~Conjugate
i-local-divisibility|11.1|diagonal|Local divisibility|Reduce the diagonal entries 6, 10 and 15 modulo 2. Only the last entry survives.|6\equiv0~Even|10\equiv0~Even|15\equiv1~Odd
i-local-ranks|11.2|cut|Local ranks|Reduce an integer matrix at different primes. Each reduction can lose rank in a different direction.|p=2~First prime|A~Integer matrix|p=3~Second prime
i-products-of-powers|11.3|powers|Products of powers|Every diagonal entry in a tensor power is a product of choices. Taking p twice gives the largest ordinary value for a prime p.|1~Smallest product|p~One factor|p^2~Largest product
i-a-rank-budget|11.4|crop|A rank budget|As the number of copies grows, compare approximation quality at a fixed exponential rate of rank growth.|r_n~Rank budget|A^{\otimes n}~Target|r_n^{1/n}~Rate per copy
i-grouping-sites|11.5|flatten|Grouping sites|Put the indices on one side of a cut into rows and those on the other side into columns. No entries change.|(i,j)~Grouped indices|k~Other side|T_{ijk}~Original value
i-projective-coordinates|11.6|directions|Projective coordinates|Multiplying a nonzero vector by a nonzero scalar keeps it on the same line. A projective point represents that entire line.|u~One direction|\lambda u~Same line|v~Another line
i-coinciding-modulo-p|11.7|square|Coinciding modulo p|Two primitive rows represent the same point after reduction exactly when their determinant vanishes modulo the prime.|z~First row|\det(z,w)~Test value|w~Second row
II
ii-two-sites|1.1|outer|Two sites|The first factor supplies a row coordinate, the second a column coordinate. Their tensor product is a matrix.|u_i~Row factor|v_j~Column factor|u_i v_j~Matrix entry
ii-a-hyperedge|1.2|fork|A hyperedge|A single hyperedge can join more than two sites. All its legs carry the same index.|i~First leg|i~Second leg|i~Third leg
ii-cost-on-a-line|1.3|line|Cost on a line|For a binary unit tensor placed on a line, the two extreme sites determine the diameter.|x_{\min}~First site|x_i~Interior site|x_{\max}~Last site
ii-modular-comparison|1.4|mix|Modular comparison|An approximation can leave a small remainder and a multiple of a prescribed modulus.|L~Small term|G~Divisible term|L+G~Combined error
ii-spectral-spaces|1.5|triangle|Spectral spaces|Distances in a spectral space come from costs assigned consistently across finite sets of sites.|x~Site|y~Site|z~Site
ii-euclidean-midpoint|1.6|mid|Euclidean midpoint|The squared distance from an apex to the midpoint equals the average squared side length minus a quarter of the squared base.|x~Base endpoint|z~Apex|m~Midpoint
ii-flat-triangles|2.1|plane|Flat triangles|A flat triangle preserves distances throughout the filled triangle when compared with its Euclidean model.|x~Base endpoint|z~Apex|y~Base endpoint
ii-parallel-geodesics|2.2|parallel|Parallel geodesics|Two geodesic lines are parallel when the distance between corresponding points stays bounded along the lines.|a(0)~First line|b(t)~Second line|a(t)~First line
ii-six-distances|2.3|square|Six distances|Four corners determine six pairwise distances. In a square of side one the two diagonals have length √2.|A~Corner|B~Adjacent corner|C~Opposite corner
ii-a-supremum-of-costs|2.4|line|A supremum of costs|Fix the tensor and its placement. Take the least upper bound over the permitted cost assignments on the line.|x_1~First site|x_i~Placement|x_m~Last site
ii-identity-on-rails|3.1|identity|Identity on rails|Each rail doubles the number of possible strings. The identity matches every input string to itself.|i\ne j~No match|i=j~Equal strings|I_{ii}=1~Match
ii-internal-bits|3.2|fork|Internal bits|Fix the external pins. Sum over possible internal bit values to obtain a network entry.|a~Input pin|b\in\{0,1\}~Internal bit|c~Output pin
ii-wire-substitution|3.3|chain|Wire substitution|Replace a direct wire by a chain. Summing over the middle index composes the two identity maps.|i~Input|k~Summed index|j~Output
ii-width-vectors|3.4|rails|Width vectors|List the widths of all wires as coordinates of one vector. Regrouping endpoints changes which widths cross a partition.|w_1~One width|w_i~Another width|\mathbf w~Width vector
ii-six-points|3.5|hex|Six points|Partition six sites into pairs and compare the distances within different pairings. The same six sites support each comparison.|x_1~First site|x_2~Second site|x_6~Last site
ii-a-space-of-subspaces|3.6|rank|A space of subspaces|A point of a Grassmannian represents a whole subspace. Changing its basis leaves that point unchanged.|u~First vector|U~Spanned plane|v~Second vector
ii-sparse-transitions|3.7|sparse|Sparse transitions|A stochastic matrix has nonnegative entries with each row summing to one. Sparse rows allow only a few destinations.|p_{ij}~Transition|0~Absent link|\sum_j p_{ij}=1~Row sum
ii-port-graphs|3.8|network|Port graphs|Split the possible transitions at a vertex among ports. Each port handles only a few connections.|u~Input port|v~Junction|w~Input port
ii-packing-wires|3.9|hex|Packing wires|Group the six endpoints at three positions. Wires inside one group no longer travel between positions.|A~First group|B~Second group|C~Third group
ii-restoring-degree|3.10|fork|Restoring degree|After substitution creates too many incident wires, split the junction into vertices with three ports each.|i~First port|j~Second port|k~Third port
ii-local-loads|3.11|table|Local loads|Two error patterns can have equal totals and different concentrations. Track the load at each base separately.|b_1~One base|b_i~Local load|\sum_i b_i~Total load
ii-regrouping|3.12|block|Regrouping|A base with a larger mean load can use smaller groups. This limits how much load one group collects.|G_1~One group|\mu_i~Mean load|G_i~Adjusted group
ii-error-amplification|3.13|mix|Error amplification|A contraction adds contributions across a shared index. Errors with the same sign can reinforce one another.|\epsilon_1~First error|\epsilon_2~Second error|\epsilon_1+\epsilon_2~Sum
ii-digit-expansion|3.14|round|Digit expansion|Resolve a table entry into binary digits. Bounding the effect of a substitution requires tracking the place value of each digit.|b_j~One digit|2^j~Place value|2^jb_j~Contribution
ii-replicated-networks|3.15|rails|Replicated networks|Independent copies repeat the same wiring. Keep track of both the number of copies and the width of each copy.|W~One width|m~Copies|mW~Total width
ii-destination-addresses|4.1|swap|Destination addresses|To distinguish m possible destinations, choose enough bits for at least m distinct binary strings.|m~Destinations|2^b\ge m~Capacity|\lceil\log_2m\rceil~Bits needed
ii-pin-assignments|4.2|flow|Pin assignments|A network gives one integer for each assignment of input pins. Fixing the pins selects the computation to evaluate.|x~Input|N~Network|N(x)~Value
ii-checking-a-run|4.3|chain|Checking a run|A run lists successive states. Verify that every neighboring pair follows the transition rule.|s_0~Initial state|s_j~Intermediate state|s_m~Final state
ii-compare-and-swap|4.4|swap|Compare and swap|A comparator sends the smaller key to one output and the larger key to the other.|a,b~Input keys|\min(a,b)~Lower key|\max(a,b)~Higher key
ii-routine-values|4.5|mix|Routine values|When a plan runs two routines in sequence, the plan combines their values by multiplication.|v_1~First routine|v_2~Second routine|v_1v_2~Plan value
ii-packing-short-words|4.6|block|Packing short words|A long word can store several short words. Divide the available bit length by the length of one item.|h~Item length|B~Word length|\lfloor B/h\rfloor~Whole items
ii-direct-simulation|4.7|flow|Direct simulation|Follow a task one operation at a time. Each step reads a state and produces the next one.|s_t~State|F~Operation|F(s_t)~Next state
ii-independent-components|4.8|network|Independent components|Separate components have no connecting wires. Evaluate them independently before combining their contributions.|M_1~Component|M~Entire network|M_2~Component
ii-indexing-an-expansion|4.9|tree|Indexing an expansion|A path from a root to a leaf records a sequence of choices. The complete path identifies one term.|\theta_1~First term|\Theta~All choices|\theta_4~Last term
ii-recursive-tables|4.10|fork|Recursive tables|A table at one level can refer to entries at the previous level. Follow the dependencies down to the initial data.|T_{j-1}~Prior table|i~Index|T_j(i)~New entry
ii-position-records|4.11|steps|Position records|A sequence of variable-length strings needs boundaries. A length record tells the next task where each string ends.|\ell_1~First length|\ell_i~Local length|\sum_i\ell_i~Total bits
ii-global-reports|4.12|tree|Global reports|Add a local statistic across several components. Their sum gives the global information needed for the next decision.|r_1~Local report|\sum_i r_i~Global total|r_m~Local report
ii-shared-plans|4.13|parallel|Shared plans|Different copies can follow the same plan. Reuse its instructions wherever their reports agree.|M_1~First copy|P~Common plan|M_2~Second copy
ii-trivalent-stages|4.14|fork|Trivalent stages|At each three-port vertex, a local table relates the incident indices. A stage groups many such vertices.|i~Port one|j~Port two|k~Port three
ii-tagged-permutations|5.1|swap|Tagged permutations|Give each word an address. The permutation specifies exactly one destination for every input address.|i~Source|\pi~Permutation|\pi(i)~Destination
ii-pseudometrics|5.2|triangle|Pseudometrics|A pseudometric allows distinct sites to have distance zero. The triangle inequality still constrains every triple.|x~First site|z~Intermediate site|y~Last site
ii-long-columns|5.3|parallel|Long columns|Compare two columns at matching heights. The sequence of cross distances detects how the columns separate.|a_0~First column|b_i~Second column|a_i~Matched site
ii-distance-probes|5.4|probe|Distance probes|Measure a pair indirectly using a third site. The difference of its two distances gives a lower bound on the pair’s distance.|x~First point|p~Probe|y~Second point
ii-colour-strings|5.5|table|Colour strings|Record the colour at each position as one symbol. The resulting word stores the pattern used for a routing decision.|c_1~First symbol|c_j~Local colour|c_m~Last symbol
ii-selecting-chains|5.6|paths|Selecting chains|A greedy selection takes an available chain, updates the remaining choices and repeats.|u~Start|P_j~Candidate path|v~Destination
ii-cut-constraints|5.7|cut|Cut constraints|Every route between opposite sides must cross the cut. Counting those routes gives a lower bound on crossing capacity.|S~One side|\delta(S)~Crossing edges|S^c~Other side
ii-powers-of-templates|5.8|block|Powers of templates|A repeated substitution expands into many terms. Truncation keeps a selected part and accounts for the omitted tail.|X^{\otimes m}~Full power|Z~Retained part|G+L~Remainder
ii-weighted-terms|5.9|tree|Weighted terms|Each leaf carries a tensor and a power of two. Add the weighted leaves to reconstruct the expansion.|Y_\theta~Leaf tensor|\sum_\theta 2^{j_\theta}Y_\theta~Expansion|2^{j_\theta}~Weight
ii-expansion-rounds|5.10|tree|Expansion rounds|Each decision extends a path in the tree. A full path records the choices made across successive rounds.|\theta~One outcome|t=0~Start|\theta'~Other outcome
ii-adding-a-probe|5.11|probe|Adding a probe|An extra measurement can improve a distance estimate, but the probe itself adds to the bookkeeping.|x~Data point|p~New probe|y~Data point
ii-fixed-destinations|5.12|paths|Fixed destinations|Different intermediate routes can implement the same permutation. The required endpoints stay fixed.|i~Input|P_i~Route|\pi(i)~Output
ii-grouping-by-data|5.13|block|Grouping by data|Terms with the same data vector can be collected before their contributions are added.|v~Data vector|Y_\theta~One term|\sum Y_\theta~Group sum
ii-switch-settings|5.14|swap|Switch settings|A two-way switch either passes two signals straight through or exchanges their destinations.|i~Input|s\in\{0,1\}~Setting|\pi_s(i)~Output
ii-radix-sorting|5.15|sort|Radix sorting|Group keys by one digit at a time. A stable pass preserves the previous ordering inside each group.|b_j~Current digit|0~First bucket|1~Second bucket
ii-string-operations|5.16|split|String operations|A local map can split a string into two parts. The lengths of the two outputs add to the input length.|u~Prefix|v~Suffix|uv~Whole string
ii-local-circuits|5.17|network|Local circuits|Connect the output of one operation to the input of the next. The resulting circuit implements the composed map.|x~Input|g(f(x))~Output|f~First gate
ii-describing-a-leaf|5.18|tree|Describing a leaf|Store a path of branch choices instead of listing every matrix associated with a leaf.|00~Left path|\Theta~Choice tree|11~Right path
ii-active-calls|5.19|crop|Active calls|Some calls carry no active data. The volume of active calls can therefore be smaller than the total allocated volume.|V_a~Active volume|V~Total volume|V_a\le V~Bound
ii-address-reduction|6.1|steps|Address reduction|Apply the reduction repeatedly. At every stage, track how much the addresses shrink and how much the volume grows.|b_0~Initial length|b_j~Current length|b_{j+1}~Next length
ii-compaction|6.2|crop|Compaction|Pack the active calls together. This frees groups of slots that contain no active work.|A~Active set|N~All slots|\#A~Slots needed
ii-splicing-rails|6.3|rails|Splicing rails|Join matching rail pins at the boundary between stages. Their common bit becomes an internal index.|b~Input bit|b\in\{0,1\}~Shared pin|b~Output bit
ii-volume-bounds|6.4|block|Volume bounds|Count cells per grid and the number of grids separately. Multiplying gives the total cell budget.|d~Cells per grid|g~Grids|dg~Total cells
ii-one-level-at-a-time|6.5|steps|One level at a time|Keep a term’s power of two separate while constructing the next stage. Restore the weight when summing terms.|Y_\theta~Old term|j_\theta~Exponent|2^{j_\theta}Y_\theta~Weighted term
ii-rearrangeable-networks|6.6|swap|Rearrangeable networks|Keep the physical network fixed. Vary the settings to realize different permutations of its terminals.|i~Terminal|s~Settings|\pi_s(i)~Destination
ii-iterated-descent|6.7|chain|Iterated descent|One reduction produces the input to the next. The final size depends on every step in the sequence.|N_0~Start|N_j~Intermediate size|N_k~Final size
ii-the-elementary-factor|6.8|fork|The elementary factor|The controller assigns rails to copies of the elementary factor. Each copy receives its own group of pins.|i~Rail|u~Controller|E_j~Assigned copy
ii-moving-intervals|6.9|paths|Moving intervals|Route a contiguous block of rails as a unit. Keeping the order within the block preserves each offset.|a+i~Input position|i~Offset|b+i~Output position
ii-two-approximations|6.10|parallel|Two approximations|Hold the controller fixed and compare two approximations to its output. Track each residual separately.|Z(u)~Target|E_1~First residual|E_2~Second residual
ii-executing-a-plan|6.11|network|Executing a plan|A plan assigns tasks to copies of the elementary factor. Shared pins connect the intermediate results.|E_i~First copy|P~Plan|E_j~Second copy
ii-verifying-long-runs|6.12|chain|Verifying long runs|Split a long sequence of states into short intervals. Adjacent checks must agree on their shared endpoint.|s_0~Start|s_j~Shared state|s_D~End
ii-the-diagonal-argument|6.13|mix|The diagonal argument|The proof chooses a controller whose output contains the identity plus the correction from that same controller.|I~Identity|F(u_*)~Correction|Z(u_*)~Combined output
`.trim()
