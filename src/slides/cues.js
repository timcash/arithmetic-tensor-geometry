// id | equation | three explanations in anchor order. [i] inserts tag i, [i:TeX] overrides it.
const cues = String.raw`
i-rows-and-columns|M_{[0:i],[1:j]}=[2]\quad ([0],[1])|Start with the third row of the matrix.|Trace the fourth column across the rows.|The row and column meet at a single entry.
i-the-identity-matrix|[0:I_{ij}=0]\ (i\ne j),\quad [2:I_{ij}=1]\ ([1])|Every entry off the diagonal is zero.|The two indices agree along the diagonal.|The fifth diagonal entry is one.
i-the-outer-product|[2:(uv^\top)_{ij}]=[0][1]|Pick a coordinate from the first vector.|The second vector supplies the column factor.|Multiply the two to fill one cell.
i-matrix-rank|[1:w]=[0]+[2]|The first column gives one direction.|The sum lies in the plane of the two columns.|The second direction completes a basis of rank two.
i-removing-the-mean|[0:Px]=[1]-[2]|The projection lies in a plane through the origin.|The original vector extends above the plane.|Subtract the mean from every coordinate.
i-cyclic-differences|([0])+([1])+([2])=0|Take the difference along the first edge.|The second difference cancels the middle value.|Closing the triangle cancels every term.
i-matrix-restriction|[2]=[0:A][1][0:B^\top]|Two selection matrices choose rows and columns.|Start with all entries of the input matrix.|The chosen rows and columns form a smaller block.
i-tensor-slices|[1:T]\to[0]\to[2]|Fix the third index to expose a matrix.|The full tensor contains five such layers.|In layer three, column five of row three holds 65.
i-tensor-fibers|[0]=(T_{[2:i],[1:5],3})_{[2:i=1]}^{[2:5]}|Fix two indices to pull out a fiber.|Each layer has a fifth row. Keep the one in layer three.|Step across the fiber from 71 to 75.
i-a-single-entry|[2:T]_{5,[0:3],[1:3]}\in\mathbb{R}|Choose the middle row in the layer.|Select the third layer of the stack.|Column five brings us back to 65.
i-tensor-products|([0])_{ij}^{\rm block}=[2:a_{ij}][1]|The product arranges smaller matrices in blocks.|Each block uses the same matrix as its pattern.|One entry of the first matrix scales a whole block.
i-the-unit-tensor|[1]=\sum_{[0:i=1]}^5 e_i^{\otimes 3},\quad [2]|Only triples of equal indices survive.|Five basis tensors form the diagonal.|At the final diagonal position the value is one.
i-flattening|[2:M]_{[1:k],[0:(i,j)]}=[2:T_{ijk}]|Pair two indices to address one of 25 columns.|Each layer becomes a row in the matrix.|Reshaping preserves all 125 entries.
i-bilinear-products|[2:f]([0],[1])=[2:ab]|Start with two as the first factor.|Multiply it by three, the second factor.|Two times three gives six. Doubling either input doubles that product.
i-the-middle-coefficient|[2:\operatorname{coeff}_z](fg)=[0]+[1]|In (a + bz)(c + dz), reuse two times three for the first term.|The other pairing contributes one times four.|Add both contributions for the middle coefficient.
i-graph-tensors|[0]\otimes[1]\otimes[2]|The first site records two incident indices.|The next site shares one of them.|The last site closes the cycle of shared indices.
i-a-graph-cut|r_{[0]\mid[2]}=[1]|Group the two sites on one side of the cut.|Multiply the dimensions of the crossing wires.|The remaining site forms the other side.
i-tensor-powers|[0]\colon\ [1]\mapsto[2]|Take two copies of the same tensor.|Each site has a choice of d indices per copy.|Pair the choices to square the local dimension.
i-subrank-on-a-cycle|X_{[0]}([1])\to \langle [2]\rangle|Arrange five sites in a cycle.|Each wire carries one of n possible indices.|Subrank measures the largest recoverable diagonal.
i-wire-cost|[2:C]=[0]\log_2 [1]|Add the edge lengths to get the perimeter.|A wire of dimension n carries log₂ n bits.|Multiply the perimeter by the bits per wire.
i-mean-width|w=[0]+[1]+[2]|The first edge contributes half its length.|Add half the length of the second edge.|The result is half the triangle’s perimeter.
i-spectral-distance|d([0],[2])=[1]|Start at one end of the binary wire.|Take the base-two logarithm of its spectral value.|The result measures the distance to the other end.
i-a-shared-bit|\sum_{[0]}e_{[0:b]}\otimes e_{[1]}\otimes e_{[2]}|Choose zero or one at the first vertex.|The second vertex reads that same bit.|All three agree, so only two triples occur.
i-losing-a-dimension|[1]=[0]+[2]|Projection keeps the part in the plane.|The input also has a perpendicular component.|The discarded direction accounts for the error.
i-simultaneous-cuts|[1:T]_{[0]\mid[2]}|Combine two sites on one side.|The partition turns the tensor into a matrix.|Isolate each site in turn to test all three cuts.
i-two-kinds-of-error|[2:E]=[0]+[1]|The first error has small entries.|The second contains multiples of the modulus.|Together they account for the entire error.
i-monotone-values|[1]\Rightarrow[0]\le [2]|Evaluate the first tensor at a spectral point.|The modular comparison orders the two tensors.|The second value must be at least as large.
i-an-interior-site|([1]-[0])+([2]-[1])=1|Measure from the left endpoint at zero.|Moving the interior site changes both lengths.|The two lengths always add up to one.
i-code-tensors|[0]\Rightarrow[2],\quad [1]\Rightarrow T_i=0|A codeword gives an allowed address.|An address outside the code contributes zero.|Every allowed entry carries a one.
i-a-determinant-term|a_{[0:ij]}\ (i\ne j),\quad [1:a_{11}]\cdots[2]|The identity permutation skips off-diagonal cells.|In each row select the column with the same index.|Multiply through the last diagonal entry.
i-convexity|[1]\le\tfrac12([0]+[2])|The first cost sets one end of the chord.|The midpoint cost stays at or below the chord.|Average both endpoint costs to get the bound.
i-degrees-on-a-line|[0]+\cdots+[1]+\cdots+k_m=[2:n]|Count the columns in the first group.|Each local degree counts columns at one site.|Every column contributes once to the total.
i-matrix-products|([0]\cdots A_m)_{ik}=\sum_{[1]}(A_1\cdots A_{m-1})_{ij}([2])_{jk}|The first factor starts the chain.|Sum over the index joining adjacent factors.|The last factor supplies the output column.
i-boundary-data|T_{[0][1][2]}|Give the first vertex an index.|A second index can vary independently.|A single shared value would constrain all three.
i-a-geodesic|d([0],[2])=d(x,[1])+d(m,y)|Start at one end of a shortest path.|The midpoint divides the path equally.|The two distances add to the full distance.
i-two-wires|[0]\to [2],\quad r=d_X[1]|Follow the first input along its wire.|The upper wire contributes its own dimension.|Cutting both wires multiplies their dimensions.
i-the-median|[2:m]=\tfrac12([0]+y),\quad d([1],m)|Choose the base opposite the apex.|Draw the median down from the apex.|It meets the base halfway between the endpoints.
i-the-modular-plane|[2:c]([0],[1])=[2:\lVert x-y\rVert]|Place the first site in the plane.|The other endpoint determines the displacement.|The binary wire costs its Euclidean length.
i-binary-rails|([0])_{i=1}^E\to([2])_{i=1}^E,\quad [1]|Each input rail carries a single bit.|E rails allow two to the power E strings.|The identity copies every bit to its partner.
i-a-rank-contradiction|[0]>[1]\Rightarrow[2:\bot]|A lower bound forces the rank up.|An upper bound limits the same rank.|If the bounds cross, no rank can satisfy both.
i-trivalent-nodes|T_{[0][1][2]}|The first wire supplies an index.|A second wire selects another coordinate.|All three ports specify one local table entry.
i-total-width|[0]=d_i,\quad [2:W]=\sum_i[1]|Express a wire’s dimension as a power of two.|Its exponent counts the bits on that wire.|Add the bit counts across all wires.
i-local-verification|[1]=[0]\cdots[2]|The first check returns one for success.|A single failed check makes the product zero.|The last check must pass as well.
i-a-controller|[0]\xrightarrow{[1]}[2]|Choose a numbered input rail.|The controller assigns each rail to a copy.|Follow the assignment to its destination.
i-extending-costs|\{[0],[2]\}\subset\{x,[1],y\}|Start with a site whose costs are known.|Extend the assignment to an additional site.|Keep the original pair’s cost unchanged.
i-error-accounting|[2]=[0]+[1]|Track the size of the numerical error.|Track divisibility separately.|Subtract the approximation to recover both errors.
i-midpoint-construction|[2:m]=\tfrac12([0]+y),\quad [1]\to m|Start with a base endpoint.|An incoming wire approaches from above.|Meet the wire at the midpoint of the base.
i-copying-an-index|[0]\otimes[1]\mapsto e_i\otimes e_i\otimes[2]|Start with a basis label on the first leg.|The second leg carries the same index.|The added leg must agree with both.
i-incoming-sets|\{[0],[2]\}\subseteq[1]|Trace a wire back to its source.|Collect the sources feeding this junction.|A second source belongs to the same set.
i-test-wires|[0]\xrightarrow{[1]}[2]|Choose one site from the finite test set.|A test wire samples a particular direction.|The second endpoint fixes its length.
i-a-lattice-box|[0],\;[1],\;\ldots,\;[2]|Begin the grid at the origin.|Each step covers one of R equal intervals.|R steps reach the far endpoint.
i-the-residual|[2:Y-Z]=[0]+[1]|Bound the small term by its size.|Check the other term for divisibility.|Their sum is the residual after approximation.
i-quadratic-trace|([0])+([1])=[2]|The original number has a square-root term.|Conjugation reverses its sign.|Adding the two cancels the irrational parts.
i-dyadic-precision|[0]\cdot[1]=[2]|A quarter needs two binary places.|Multiplication by another quarter shifts twice more.|The product needs four binary places.
i-three-embeddings|\theta\mapsto [0],\ [1],\ [2]|One embedding sends the generator to a real root.|Another chooses a nonreal root.|Its complex conjugate gives the third embedding.
i-local-divisibility|([0:6],[1:10],[2:15])\equiv([0:0],[1:0],[2:1])\pmod 2|Six vanishes modulo two.|Ten is also divisible by two.|Fifteen leaves a one, the only surviving entry.
i-local-ranks|[1]\mapsto(A\bmod[0:2],\,A\bmod[2:3])|Reduce the entries modulo two.|Keep the original integer matrix fixed.|Reduction modulo three can give a different rank.
i-products-of-powers|([0],[1])^{\otimes2}=(1,p,p,[2])|Choosing one twice gives the smallest product.|Choosing p once gives either middle entry.|Choosing p twice gives the square.
i-a-rank-budget|[1]\colon\ [0]\mapsto[2]|Set a rank budget for the approximation.|The target consists of n tensor copies.|Take the nth root to compare rates per copy.
i-grouping-sites|M_{[0],[1]}=[2]|Pair the indices on one side of the cut.|The remaining index selects a column.|The new address holds the original tensor value.
i-projective-coordinates|\langle [0]\rangle=\langle [1]\rangle\ne\langle [2]\rangle|A nonzero vector determines a line.|Rescaling by a nonzero number preserves the line.|A different direction gives another projective point.
i-coinciding-modulo-p|[1:\det]([0],[2])\equiv0\pmod p|Reduce the first primitive row modulo p.|Test the determinant for divisibility by p.|A zero result means the rows give the same point.
ii-two-sites|[2:(u\otimes v)_{ij}]=[0][1]|Choose a coordinate from the first site.|The other site supplies the column factor.|Multiply the two coordinates for a matrix entry.
ii-a-hyperedge|\sum_i e_{[0]}\otimes e_{[1]}\otimes e_{[2]}|Choose an index at the first site.|The second leg repeats the index.|One hyperedge ties all three legs together.
ii-cost-on-a-line|[0]\le[1]\le[2]|The leftmost site starts the interval.|Moving an interior site leaves the span unchanged.|Subtract the two extremes to find the diameter.
ii-modular-comparison|[2:E]=[0]+[1]|Measure the small numerical remainder.|Allow a multiple of the chosen modulus.|Both contributions enter the combined error.
ii-spectral-spaces|d([0],[1])\le d(x,[2])+d(z,y)|Start at a site in the spectral space.|A consistent wire cost sets the pairwise distance.|A detour through another site cannot be shorter.
ii-euclidean-midpoint|d([1],[2])^2=\tfrac12(d(z,[0])^2+d(z,y)^2)-\tfrac14d(x,y)^2|Measure the base between its endpoints.|Average the squared lengths from the apex.|Subtract a quarter of the squared base.
ii-flat-triangles|\triangle [0][1][2]\subset\mathbb R^2|Start with the left base endpoint.|The apex fixes the shape of the triangle.|In a flat triangle all interior distances match the Euclidean model.
ii-parallel-geodesics|d([2],[1])\le C,\quad d([0],b(0))\le C|Mark a starting point on the first line.|Move along the second line at the same rate.|A uniform bound on separation means the lines are parallel.
ii-six-distances|d([0],[1])=1,\quad d(A,[2])=\sqrt{2}|Fix a corner of a unit square.|Each neighboring corner is one unit away.|The opposite corner lies across a diagonal.
ii-a-supremum-of-costs|\sup_f f(T;[0],\ldots,[1],\ldots,[2])|Fix the first site on the line.|Keep the interior placements fixed as costs vary.|With every site fixed, take the least upper bound.
ii-identity-on-rails|[0]\Rightarrow I_{ij}=0,\quad [1]\Rightarrow[2]|A single mismatched bit gives zero.|All corresponding bits must agree.|Every matching string gives a diagonal one.
ii-internal-bits|N_{[0][2]}=\sum_{[1]}A_{ab}B_{bc}|Fix the input pin.|Try both values of the internal bit.|Sum the contributions for the fixed output pin.
ii-wire-substitution|\sum_{[1]}I_{[0]k}I_{k[2]}=I_{ij}|The first identity passes the input index through.|Sum over the index joining the two wires.|The output still matches the original input.
ii-width-vectors|[2]=([0],\ldots,[1],\ldots,w_m)|Record the first wire’s width.|Keep a coordinate for each additional wire.|The vector preserves the individual widths.
ii-six-points|\{[0],[1],\ldots,[2]\}|Start with one of six sites.|A second site completes the first pair.|Regroup the same six sites to compare pairings.
ii-a-space-of-subspaces|[1]=\operatorname{span}\{[0],[2]\}|Start with one basis vector.|The whole plane represents one point of the Grassmannian.|A different second vector can span the same plane.
ii-sparse-transitions|[0]\ge [1],\quad [2]|A transition probability cannot be negative.|A zero entry rules out that destination.|All probabilities in one row add to one.
ii-port-graphs|[0]\to[1]\leftarrow[2]|One port carries a possible transition.|The junction collects the incoming connections.|Another port shares the load.
ii-packing-wires|[0]\sqcup[1]\sqcup[2]|Place the first pair of endpoints together.|Group a second pair at another position.|Within each group a wire travels no distance.
ii-restoring-degree|T_{[0][1][2]}|Keep one port for the first incident wire.|The second port supplies another table index.|Three ports finish the new junction.
ii-local-loads|[2:B]=[0]+\cdots+[1]+\cdots+b_m|Measure the load at the first base.|Check for concentration at a single base.|Equal totals can hide different local loads.
ii-regrouping|[0],\ldots,[2],\quad [1]=\operatorname{mean}_{G_i} b|Collect bases into an initial group.|Estimate the mean load in a group.|Use smaller groups where the mean is high.
ii-error-amplification|[2:E]=[0]+[1]|Track one error in the contraction.|A second error may have the same sign.|Adding like signs amplifies the error.
ii-digit-expansion|[2:x]=\sum_j[1][0]|Read one binary digit.|Its position determines its weight.|Add the weighted digits to recover the entry.
ii-replicated-networks|[2:W_{\rm total}]=[1][0]|Count the width of one network.|Repeat the same wiring m times.|Multiply to get the total width.
ii-destination-addresses|[1:2^b]\ge[0],\quad b_{\min}=[2]|Count the distinct destinations.|The address space needs at least that many strings.|Round the base-two logarithm up to whole bits.
ii-pin-assignments|[0]\xrightarrow{[1]}[2]|Fix the values of the input pins.|Evaluate the network with those values.|The assignment selects one integer output.
ii-checking-a-run|[0]\to\cdots\to[1]\to\cdots\to[2]|Read the initial state.|Check each neighboring pair against the rule.|A valid run reaches the final state through valid steps.
ii-compare-and-swap|([0])\mapsto([1],[2])|Read the two input keys together.|Send the smaller key to the low output.|Send the larger key to the high output.
ii-routine-values|[2:V]=[0][1]|Evaluate the first routine.|Evaluate the routine that follows it.|Multiply their values for the plan.
ii-packing-short-words|[2:k]=\lfloor[1]/[0]\rfloor|Count the bits in one short item.|Measure the available bits in the longer word.|Round down to count only complete items.
ii-direct-simulation|[0]\xrightarrow{[1]}[2]|Read the state at this step.|Apply the next operation.|Its output becomes the next state.
ii-independent-components|[1]=[0]\sqcup[2]|Evaluate the first connected component.|No wires link the two components.|The second component can run independently.
ii-indexing-an-expansion|[1]=\{[0],\ldots,[2]\}|A path to the first leaf identifies one term.|The complete tree records all choices.|The last leaf has its own sequence of decisions.
ii-recursive-tables|[0]\longrightarrow[2:T_j]([1])|Start with entries from the previous level.|Select an index in the current table.|Follow its dependencies to compute the new entry.
ii-position-records|[2:L]=[0]+\cdots+[1]+\cdots+\ell_m|The first length locates the first boundary.|Add the next string’s length to advance.|The sum counts all stored bits.
ii-global-reports|[1:R]=[0]+\cdots+[2]|One component reports its local count.|The plan uses the sum across components.|Include the last report before deciding.
ii-shared-plans|[0]\leftarrow[1]\rightarrow[2]|The first copy reports its state.|A shared plan supplies the instructions.|A second copy can reuse them when reports agree.
ii-trivalent-stages|T_{[0][1][2]}|One port carries the first local index.|A second wire meets it at the same vertex.|The three indices select a local table entry.
ii-tagged-permutations|[0]\xrightarrow{[1]}[2]|Tag each word with its source address.|A permutation assigns destinations uniquely.|The tag identifies the required output.
ii-pseudometrics|d([0],[2])\le d(x,[1])+d(z,y)|Distinct sites may have zero separation.|Measure a detour through the middle site.|The direct distance cannot exceed the detour.
ii-long-columns|[0]\to [2],\quad d(a_i,[1])|Start at the base of the first column.|Locate a site in the second column.|Compare it with the first column at the same height.
ii-distance-probes|\lvert d([0],[1])-d([2],p)\rvert\le d(x,y)|Measure from the first point to a probe.|Use the same probe for both measurements.|Their difference bounds the direct distance from below.
ii-colour-strings|c=([0],\ldots,[1],\ldots,[2])|Record the first color as a symbol.|Keep the color at each position in order.|The final symbol completes the routing pattern.
ii-selecting-chains|[0]\xrightarrow{[1]}[2]|Start at an available source.|Select an available chain to the destination.|Reserve the chain and update the remaining choices.
ii-cut-constraints|[0]\xrightarrow{[1]}[2]|Place the source on one side of a cut.|Count the edges that cross the boundary.|Every route to the far side needs crossing capacity.
ii-powers-of-templates|[0]=[1]+[2]|Expand repeated copies of the template.|Keep a selected part of the expansion.|Account separately for the omitted remainder.
ii-weighted-terms|[1:Y]=\sum_\theta [2][0]|Each leaf contributes a tensor.|Sum the weighted leaves to recover the expansion.|The exponent fixes each leaf’s weight.
ii-expansion-rounds|[0]\leftarrow [1]\rightarrow[2]|Trace a sequence of decisions to a leaf.|Return to the root before any decisions.|Another choice leads to a different outcome.
ii-adding-a-probe|[0]\to [1]\leftarrow [2]|Choose a point to measure.|Add a probe and record its distances.|A second measurement can sharpen the bound.
ii-fixed-destinations|[0]\xrightarrow{[1]}[2]|Fix the input address.|The route may change between the endpoints.|Keep the prescribed destination fixed.
ii-grouping-by-data|[2:\sum]_{\theta:\,v_\theta=[0]} [1]|Use the data vector as a grouping key.|Check the vector attached to one term.|Sum all terms with the same key.
ii-switch-settings|[0]\xrightarrow{[1]}[2]|Follow an input into the switch.|A single bit selects straight or crossed wires.|The setting determines the output.
ii-radix-sorting|[0]\in\{[1],[2]\}|Read the current digit of each key.|Move zeroes into the first bucket in order.|Keep the order of the ones in the second bucket.
ii-string-operations|\lvert[2]\rvert=\lvert[0]\rvert+\lvert[1]\rvert|Separate the prefix from the input.|The remaining symbols form the suffix.|The two lengths add to the original length.
ii-local-circuits|[0]\xrightarrow{[2]}f(x)\xrightarrow{g}[1]|Supply the circuit with an input.|The output combines two operations.|The first gate feeds its result into the next.
ii-describing-a-leaf|[1]=\{[0],01,10,[2]\}|Two left turns reach the first leaf.|The tree records the available binary paths.|Two right turns identify the last leaf.
ii-active-calls|0\le[0]\,[2:\le]\,[1]|Count the volume carrying active data.|Include empty calls in the allocated total.|The active volume stays between zero and the total.
ii-address-reduction|[0]\to\cdots\to[1]\to[2]|Start with the original address length.|Measure the length after several reductions.|Track the change at the next step.
ii-compaction|[0]\subseteq\{1,\ldots,N\},\quad[2]\le[1]|Identify the calls with active data.|The original array has N slots.|Pack the active calls into one slot each.
ii-splicing-rails|[0]\longrightarrow [1]\longrightarrow [2]|Follow a bit to the end of a rail.|Join matching pins to form an internal index.|The next stage receives the same bit.
ii-volume-bounds|[2:V]=[0][1]|Count the cells in a single grid.|Count how many grids are present.|Multiply to bound the total cell budget.
ii-one-level-at-a-time|[2:Z_\theta]=2^{[1]}[0]|Carry the tensor forward without its weight.|Store the exponent separately.|Restore the weight before adding the term.
ii-rearrangeable-networks|[0]\xrightarrow{[1]}[2]|Choose an input terminal.|Change the settings on a fixed network.|A new permutation sends the input to its destination.
ii-iterated-descent|[0]\to\cdots\to[1]\to\cdots\to[2]|Start with the original size.|Use each reduced size as the next input.|The last size reflects every reduction.
ii-the-elementary-factor|[0]\xrightarrow{[1]}[2]|Start with one numbered rail.|The controller assigns it to a copy.|The chosen copy receives that rail’s pins.
ii-moving-intervals|[0]\mapsto [2],\quad [1]\ge0|Read a position in the source interval.|Keep the offset within the block fixed.|Add that offset to the new starting address.
ii-two-approximations|[0]=A_1+[1]=A_2+[2]|Hold the controller and its target fixed.|The first residual measures the first approximation’s error.|Compare the second residual against the same target.
ii-executing-a-plan|[0]\xrightarrow{[1]}[2]|The first copy executes its assigned task.|The plan connects tasks through shared pins.|A second copy uses the intermediate result.
ii-verifying-long-runs|[0]\to\cdots\to[1]\to\cdots\to[2]|Check the run in short intervals.|Adjacent checks must agree at the shared state.|Join the intervals to verify the entire run.
ii-the-diagonal-argument|[2]=[0]+[1]|Start with the identity contribution.|Evaluate the correction at the chosen controller.|That same controller produces the combined output.
`
const guide = new Map(
  cues
    .trim()
    .split('\n')
    .map((line) => {
      const [id, equation, ...captions] = line.split('|')
      return [id, { equation, captions }]
    }),
)

export function cue(slide, focus, color) {
  const step = slide.equation ? slide : guide.get(slide.id)
  const template = step?.equation ?? '[0]\\quad[1]\\quad[2]'
  const math = template.replace(/\[([012])(?::([^\]]+))?\]/g, (_, n, tex) => {
    const term = tex ?? slide.tags[n][0]
    if (Array.isArray(color)) return '\\textcolor{' + color[n] + '}{' + term + '}'
    return +n === focus ? '\\textcolor{' + color + '}{' + term + '}' : '{' + term + '}'
  })
  return { math, caption: step?.captions[focus] ?? slide.caption }
}
