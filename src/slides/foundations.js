// id | title | direct inputs | model | equation | three symbol ~ callout ~ explanation triples
const source = String.raw`
@count
counting|Counting||count|[0]\quad[1]\quad[2]|1~One~Touch one object. Say “one” once.|2~Two~Touch the next object. Now you have counted two.|3~Three~Touch the last object. Three tells how many there are.
zero|Zero|counting|empty|[0]\quad[1]\quad[2]|2~Two left~Start with two counters.|1~One left~Take one away. One counter remains.|0~None left~Take away the last one. Zero names the empty place.
digits|Place value|zero|digits|[0]\quad[1]\quad[2]|1~One ten~After nine single units, bundle the next ten units together.|2~Two ones~Keep two extra units beside the bundle.|12~Twelve~Read the digits left to right. One ten and two ones make twelve.
equal|Equality|zero|balance|[0]\;[1]\;[2]|2~Left pair~Count two objects on this side.|=~Same amount~The equals sign says the amounts on its two sides are the same.|2~Right pair~A pair on the other side also counts as two.
order|Comparing numbers|equal|line|[0]<[1]<[2]|1~Smaller~One comes before two. The narrow end of < faces the smaller number.|2~Between~Two is greater than one. Write this as 2 > 1.|3~Larger~Three is largest. Unequal amounts can also be marked ≠.
bounds|Bounds|order|line|[0]\le[1]\le[2]|1~Lower limit~The sign ≤ allows equality. The number must be at least one.|2~Allowed value~Two lies between the limits. Either end would also be allowed.|3~Upper limit~At most three means three or less. Read ≥ as “at least”.
@ops
add|Addition|equal digits|join|[0]+[1]=[2]|2~First group~Start with two counters.|1~Add one~The plus sign joins another counter to the group.|3~Sum~Count the joined group. The sum is three.
subtract|Subtraction|add|take|[0]-[1]=[2]|3~Start~Start with the full group of three.|1~Take away~The minus sign asks you to remove one counter.|2~Difference~Two remain. Adding the missing one brings back three.
multiply|Multiplication|add|times|[0]\times[1]=[2]|2~Groups~Make two equal groups.|3~In each~The times sign gives each group three objects.|6~Product~Count both groups. Two groups of three give six.
divide|Division|multiply|share|[0]\div[1]=[2]|6~Total~Start with six counters.|2~Groups~The division sign asks for two equal shares here.|3~Per group~Each share contains three. Two times three checks the division.
fractions|Fractions|divide|halves|\frac{[0]}{[1]}=[2]|1~Numerator~The top number counts the parts you take.|2~Denominator~The bottom number divides one whole into two equal parts. It cannot be zero.|\tfrac12~One half~The bar means division. Write one half as 1/2 or 0.5. The digit after the point counts tenths.
negative|Negative numbers|subtract order|line|[0]<[1]<[2]|-1~Left of zero~A minus sign before a number points to its opposite across zero.|0~Origin~Zero separates negative and positive numbers.|1~Right of zero~One and negative one are equally far from zero. Both are integers.
remainder|Remainders|divide subtract order|mix|[0]=[1]+[2]|7~Dividend~Try to share seven objects in groups of three.|2\times3~Whole groups~Two complete groups use six objects.|1~Remainder~One is left over. A remainder is smaller than the positive group size.
primes|Prime numbers|remainder|line|[0]\quad[1]\quad[2]|1~One~A positive divisor leaves no remainder. One has just one positive divisor.|2~Prime~Two has exactly two positive divisors, one and itself. That makes it prime.|4~Composite~Four has a third divisor, two. It is composite.
@sets
sets|Sets|equal|fork|[0]=\{[1],[2]\}|S~Set~A capital letter can name a collection of distinct objects called a set.|1~First member~Braces collect the members. A comma separates one member from another.|2~Second member~This set contains one and two. Listing a member twice adds nothing.
membership|Membership|sets equal|fork|[0]\in[1],\quad[2]\notin S|1~Member~The symbol ∈ reads “belongs to”. One belongs to the set.|S=\{1,2\}~Set~Read the braces to check which values are present.|3~Outside~Three is missing. The slash in ∉ means “does not belong to”.
subset|Subsets|membership order|split|[0]\subset[1]\subseteq[2]|A~Smaller set~Put one in A. Every member of A also belongs to B.|B~Larger set~Put one and two in B. The sign ⊂ here means B has something extra.|B~Equality allowed~Write ⊆ when both sets may have exactly the same members.
cardinality|Size of a set|membership zero|mix|[0]=\{1,2\},\quad[1]=[2]|S~Collection~List each member once.| \#S~Count~The hash sign asks how many distinct members S contains.|2~Size~This set has size two. An empty set has size zero.
partition|Partitions|subset cardinality|split|[0]=[1]\sqcup[2]|S~Whole set~Split the set into groups with each member in exactly one group.|A~First part~Choose some members for A. The symbol ⊔ joins disjoint parts.|A^c~Complement~The superscript c means everything in S that was left out of A.
pairs|Ordered pairs|sets equal|fork|[2]=([0],[1])|1~First position~Parentheses keep the entries in order. Start with one.|2~Second position~A comma separates the next entry, two.|p~Pair~The letter p names the pair. Swapping its entries changes the pair.
logic|Implication|membership order|chain|[0]\;[1]\;[2]|1<2~Condition~Begin with a statement you know to be true.|\Rightarrow~Implies~The double arrow says the statement on the left guarantees the one on the right.|1\ne2~Conclusion~A smaller number cannot equal the larger one.
contradiction|Contradiction|logic bounds|mix|[0],\;[1]\Rightarrow[2]|1<2~First claim~Suppose the first number is smaller.|1\ge2~Opposing claim~Now require that same number to be at least as large.| \bot~Impossible~The symbol ⊥ marks a contradiction. Both claims cannot hold together.
@algebra
variables|Variables|add sets|mix|[0]+[1]=[2]|x~Unknown~A letter, even a Greek letter like θ, can stand for a number. Which fits here?|2~Known amount~Adding two must give the value on the right.|5~Target~Three fits because three plus two gives five.
equations|Solving equations|variables subtract logic|line|[0]+2=[1]\Rightarrow x=[2]|x~Unknown~Find a value that makes both sides equal.|5~Right side~Subtract two from each side to keep the equality true.|3~Solution~Put three back in place of x and check the sum.
functions|Functions|variables pairs|fork|[0]\mapsto[1]=[2]|x~Input~A function gives each allowed input one output. The arrow means “maps to”.|f(x)~Function value~Read f(x) as “f of x”. Parentheses enclose the input.|x+1~Rule~This rule adds one. An input of two produces three.
composition|Function composition|functions|chain|[0]\to[1]\to[2]|x~Start~Feed a number to the first rule. A single arrow shows the next step.|f(x)~Intermediate~The first output becomes the second input.|g(f(x))~Finish~Read nested parentheses inside out. Apply f first and g second.
products|Algebraic products|multiply variables|mix|[0]\cdot[1]=[2]|a~Factor~Use a to stand for a number, such as two.|b~Factor~A centered dot also means multiply. Let b be three.|ab~Product~Letters side by side mean multiplication here. The product is six.
distribute|Distribution|products pairs|split|[0]([1]+[2])=ab+ac|a~Multiplier~Parentheses group the sum into a single input.|b~First term~Multiply the first term by the outside factor.|c~Second term~Multiply the second term too. Adding the two products gives the same result.
indices|Indices|variables pairs digits|chain|[0],\;[1],\;\ldots,\;[2]|x_1~First entry~A small number below a letter picks a position in a list.|x_2~Next entry~Continue in order. Three dots stand for the entries between.|x_i~Position i~An index such as i can choose any allowed position.
sum|Summation|indices add bounds|mix|[0]=[1]+[2]|\sum_{i=1}^{2}x_i~Sum~Capital sigma adds terms. Start at the lower index and stop at the upper one.|x_1~First term~Set i equal to one and take the first value.|x_2~Last term~Set i equal to two and add this last value.
product|Repeated products|sum products|mix|[0]=[1][2]|\prod_{i=1}^{2}x_i~Product~Capital pi multiplies a list of terms over the indicated indices.|x_1~First factor~Take the term at the starting index.|x_2~Second factor~Multiply by the next term. Dots can stand for more factors.
mean|The mean|sum fractions|mid|[0]=([1]+[2])/2|\bar x~Average~A bar over a list name can mean its arithmetic mean.|x_1~First value~Add all the values, starting with the first.|x_2~Second value~Divide the sum by the count. Two and four have mean three.
extremes|Minimum and maximum|functions bounds|line|[0]\le[1]\le[2]|\min(1,3)~Minimum~The minimum is the smallest available value, here one.|2~Between~Two is between the endpoints. The bounds allow equality.|\max(1,3)~Maximum~The maximum is the largest available value, here three.
@powers
powers|Powers|products|times|[0]^{[1]}=[2]|2~Base~Use two as the repeated factor.|3~Exponent~The raised three asks for three copies of the base multiplied together.|8~Power~Two times two times two gives eight.
inverse|Negative powers|powers fractions negative|fork|[0]^{[1]}=[2]|2~Base~A nonzero number raised to zero is one.|-2~Exponent~A negative exponent takes the reciprocal of the positive power.|\tfrac14~Reciprocal~Two squared gives four. Its reciprocal is one divided by four.
roots|Roots|powers fractions bounds|line|[0]=[1]=[2]|\sqrt{9}~Square root~The square root asks which nonnegative number squares to nine.|9^{1/2}~Half power~A power of one half means square root. One over n gives the positive nth root here.|3~Answer~Three times three gives nine.
real|The real line|roots negative membership|line|[0],\;[1]\in[2]|-1~Integer~Integers include zero and whole steps on either side of it.|\sqrt2~Between ticks~Some points cannot be written as a fraction of integers. The root of two is one.|\mathbb R~Real numbers~Every position on the number line represents a real number.
log|Logarithms|powers functions indices|fork|[0]^{[1]}=[2],\quad\log_2 8=3|2~Base~Choose two as the repeated factor.|3~Exponent~A logarithm asks for the exponent. Here it asks how many twos to multiply.|8~Target~Three twos produce eight. So the base two logarithm of eight is three.
rounding|Rounding up and down|real bounds|line|[0]\le[1]\le[2]|\lfloor x\rfloor~Floor~The floor is the greatest integer at or below the input.|x~Input~Put x halfway between two and three. Its floor is two.|\lceil x\rceil~Ceiling~The ceiling is the least integer at or above x, here three.
polynomial|Polynomials|powers distribute indices functions|mix|f(x)=[0]+[1]x+[2]x^2|a~Constant~A polynomial adds terms built from whole number powers of a variable.|b~Coefficient~A coefficient multiplies a power. Here b multiplies the first power.|c~Quadratic term~The last coefficient multiplies the square. A root is an input that gives zero.
complex|Complex numbers|real products|plane|[0]+[1][2],\quad i^2=-1|a~Real part~A complex number has two real coordinates. The first is the real part.|b~Imaginary part~The second coordinate multiplies the imaginary unit.|i~Imaginary unit~The square of i is negative one. Changing the sign of b gives the conjugate.
supremum|Least upper bound|real subset functions|line|[0]<[1]\le[2]|0~Left endpoint~Consider all real numbers greater than zero and less than one.|x~Member~Every member lies below one, but members come as close as we like.|\sup S=1~Supremum~The supremum is the lowest upper bound. It need not belong to the set.
@shape
points|Points and segments|real pairs|line|[0]\quad[1]\quad[2]|A~Point~A point marks a position. Call the first one A.|AB~Segment~The straight part between the endpoints is a segment. AB names it here.|B~Endpoint~The second point B fixes the other end. A line extends beyond both ends.
length|Distance|points functions|line|d([0],[1])=[2]|x~Start~Distance measures the gap between positions. Put x at one.|y~End~Put y at four. Count the unit steps between them.|3~Length~The distance is three in either direction. The letter d names this rule.
absolute|Absolute value|length negative|line|[0]\quad[1]\quad[2]|-3~Number~Start three units to the left of zero.|0~Reference~Measure how far the number is from zero, ignoring direction.|\lvert-3\rvert=3~Magnitude~Vertical bars around a number mean absolute value. Length is nonnegative.
triangle|Triangles|length|triangle|\triangle[0][1][2]|A~Vertex~Pick a corner, called a vertex. The triangle symbol names a three-sided shape.|B~Base endpoint~Join the first two corners by a straight side.|C~Third vertex~A third point off the line closes the triangle. Sum the sides for its perimeter.
axes|Coordinates|points powers|lattice|([0],[1])\in[2]|x~Horizontal~Measure along the horizontal axis from zero.|y~Vertical~A second axis meets it at a right angle. Move up or down to find y.|\mathbb R^2~Plane~Two real coordinates specify a point in the plane.
right|Right triangles|triangle axes roots|triangle|[0]^2+[1]^2=[2]^2|a~First leg~Two sides meet at a right angle. Make the first three units long.|b~Second leg~Set the other leg to four. Their squares add to twenty-five.|c~Hypotenuse~The opposite side has length five by the Pythagorean theorem.
midpoint|Halfway points|mean length|line|[0]\quad[1]\quad[2]|x~First end~Put the first point at zero.|m~Midpoint~The midpoint is equally far from both ends. Average their positions.|y~Second end~If y is six, the midpoint lands at three.
metric|Triangle inequality|triangle functions bounds|triangle|d([0],[2])\le d(x,[1])+d(z,y)|x~Start~A metric gives a nonnegative distance. Only a point and itself have distance zero.|z~Detour~Reversing the endpoints preserves distance. Add both legs of a detour.|y~Finish~The direct distance cannot exceed that sum. This is the triangle inequality.
@discrete
bits-basic|Bits|membership powers|fork|[0]\in\{[1],[2]\}|b~Bit~A bit is a choice between exactly two values.|0~Off~Use zero for the first possible state.|1~On~Use one for the other. Two bits give four possible pairs.
strings|Strings|bits-basic indices cardinality|chain|[0]=[1][2]|s~String~A string is an ordered list of symbols. Vertical bars count its length.|01~Prefix~Read the initial symbols as a prefix, keeping the leading zero.|10~Suffix~Append the ending symbols. Here writing strings together joins them into 0110.
choices|Counting choices|pairs multiply sets|tree|[0]\times[1]=[2]|2~First choice~Choose one of two branches.|2~Next choice~Each branch offers two more choices. Pair the two decisions.|4~Possibilities~Multiply the counts to get the number of possible paths.
permutation|Permutations|functions indices|swap|[0](1)=[1],\quad\pi(2)=[2]|\pi~Permutation~A permutation rearranges positions. Each destination appears once.|2~First destination~The Greek letter pi names the rule. Position one goes to two.|1~Second destination~Send the second position back to one. This permutation swaps them.
probability|Probability|choices fractions bounds sum|tree|[0]+[1]=[2]|\tfrac12~First outcome~With two equally likely outcomes, each has probability one half.|\tfrac12~Second outcome~The other outcome cannot happen at the same time. Add their probabilities.|1~Certainty~The full set of possible outcomes has probability one.
nodes|Vertices and edges|pairs sets composition|chain|[0]\to[1]\to[2]|u~Vertex~A graph consists of dots called vertices and links called edges.|v~Neighbor~An arrow is a directed edge. Follow one from u to v.|w~Path~Following edges in sequence gives a path. This path ends at w.
cycle|Cycles|nodes indices|cycle|[0]\to[1]\to\cdots\to[2]|v_1~Start~Choose a starting vertex.|v_2~Next vertex~Follow edges without revisiting a vertex along the way.|v_1~Return~Return to the start to close a cycle. A cycle with five vertices is called C₅.
trees|Trees|nodes choices|tree|[0]\leftarrow[1]\rightarrow[2]|u~Child~A tree connects its vertices by a unique simple path.|r~Root~Choose a starting vertex as the root. Edges lead out to its children.|v~Child~Keep branching. A vertex with no children is a leaf.
wires|Wires and ports|nodes bits-basic functions|rails|[0]\xrightarrow{[1]}[2]|x~Input pin~A port or pin is a connection point. Feed a bit into one.|W~Wire~A wire carries its value along an edge. The label above an arrow names the link.|y~Output pin~The receiving pin reads the same value. A binary wire has two possible values.
@vectors
vectors|Vectors|axes indices|directions|[0]=([1],[2])|v~Vector~A vector records a displacement using an ordered list of numbers.|v_1~First component~The first component gives the horizontal change.|v_2~Second component~The second gives the vertical change. Bold letters can mark vectors.
scale|Scalar multiplication|vectors products|directions|[0][1]=[2]|2~Scalar~One number multiplying a vector is a scalar.|v~Original~Multiply each component by that same number.|2v~Scaled vector~A positive factor of two doubles the length and keeps the direction.
vector-add|Adding vectors|vectors add|rank|[0]+[1]=[2]|u~First step~Make the first displacement.|v~Next step~Place the start of the next vector at the end of the first.|w~Combined step~Add matching components to get the total displacement.
span|Linear combinations|scale vector-add sets|rank|[0]+[1]\in[2]|au~Scaled u~Choose any real multiple of the first vector.|bv~Scaled v~Add any multiple of the other vector. The result is a linear combination.|\operatorname{span}\{u,v\}~Span~The span collects every result. It is a subspace, closed under addition and scaling.
basis|A basis|span|rank|[0]\quad[1]\quad[2]|e_1~First axis~A basis spans the space. The first standard vector is one on its axis and zero elsewhere.|e_2~Second axis~No basis vector can come from the others. This property is independence.|2~Dimension~Two independent directions span a plane. The number of basis vectors is its dimension.
norm|Vector length|vectors right absolute|triangle|[0]=\sqrt{[1]^2+[2]^2}|\lVert v\rVert~Norm~Double bars measure vector length. Here we use Euclidean distance.|v_1~Horizontal step~Square the horizontal change.|v_2~Vertical step~Add the squared vertical change and take the square root.
linear|Linear maps|functions span|fork|[0]=[1]+[2]|F(au+bv)~Map a sum~A linear map preserves every linear combination.|aF(u)~First image~Transform the first vector and keep its multiplier.|bF(v)~Second image~Do the same for the second. Adding both images gives the same result.
projection|Projections|linear norm|project|[0]=[1]+[2]|v~Vector~Start with a vector above a plane.|Pv~Projection~An orthogonal projection drops it straight onto the plane.|v-Pv~Remainder~The discarded direction meets the plane at a right angle.
@tables
grid|Tables|indices pairs composition|matrix|[0],\;[1]\to[2]|i~Row~Read a horizontal row across a table. Count rows from the top.|j~Column~Read a vertical column down the table. Count columns from the left.|M_{ij}~Matrix entry~A matrix is a rectangular table. Two indices locate the cell at their crossing.
transpose|Transpose|grid vectors|matrix|([0])_{[1]}=[2]|M^\top~Transpose~A raised T turns each row into a column.|ji~Swapped positions~Exchange the positions of the two indices.|M_{ij}~Original entry~The number in the cell stays the same. A column vector becomes a row.
diagonal|Matrix diagonals|grid equal|identity|[0]\quad[1]\quad[2]|M_{11}~Start~Start where the first row meets the first column.|i=j~Equal indices~Move down and right together. The row and column numbers stay equal.|M_{55}~Last diagonal entry~In a five by five matrix the fifth diagonal entry ends the line.
dot|Dot products|vectors sum products|mix|[0]\cdot[1]=[2]|u~First vector~Here a dot between two vectors gives a single number.|v~Second vector~Multiply the components in matching positions.|\sum_i u_i v_i~Sum of products~Add those products. This is how a matrix row acts on a column.
determinant|Determinants|grid subtract products permutation basis|square|[0]=[1]-[2]|\det M~Determinant~For a two by two matrix the determinant measures signed area scaling.|M_{11}M_{22}~Main diagonal~Multiply the entries on the main diagonal.|M_{12}M_{21}~Other diagonal~Subtract the other product. Zero means the two columns are dependent.
array|Higher dimensions|grid real multiply|slice|[0]\in\mathbb R^{[1]},\quad [2]|T~Array~A tensor here is a table with one index for each direction, called a mode.|5\times5\times5~Shape~Stack five square layers. The three sizes tell how far each index runs.|T_{:,:,3}~Slice~Read column, row, layer here. A colon keeps an axis free. The three fixes the layer.
tensor-symbol|Tensor notation|array transpose products|outer|([0]\otimes[1])_{ij}=[2]|u~First factor~The circled cross combines factors and keeps their indices separate.|v~Second factor~Choose one coordinate from each vector.|u_i v_j~Paired entry~Multiply those values. Repeating a factor n times is written with a raised ⊗n.
@modular
modulo|Modular arithmetic|remainder negative|line|[0]\equiv[1]\pmod{[2]}|7~Integer~Choose seven as the number to reduce.|1~Remainder~The triple bar says both integers have the same remainder.|3~Modulus~The modulus specifies the divisor. Seven and one differ by two threes.
field|Arithmetic modulo a prime|modulo primes products|fork|[0]\cdot[1]\equiv 1\pmod{[2]}|2~Factor~With a prime modulus, each nonzero remainder has a multiplicative inverse.|3~Inverse~Two times three leaves remainder one when divided by five.|5~Prime modulus~This allows division by every nonzero remainder. These rules form a field.
roots-of-polynomials|Polynomial roots|polynomial complex equations|curve|[0]=[1],\quad[2]=0|f(x)~Polynomial~A root is a number that makes the polynomial zero.|x^2+1~Example~No real square equals negative one. The imaginary unit does square to it.|f(i)~Substitution~Replace x with i. Both i and its conjugate solve this equation.
@tools
restriction|Restricting tensors|tensor-symbol linear basis composition|crop|[0]\to[1]\to[2]|X~Input~Start with a tensor whose indices belong to separate sites.|A_i~Local map~At each site apply a linear map to its coordinates.|Y~Restriction~The resulting tensor is a restriction. Selecting coordinates is one example.
spectrum|Spectral values|restriction products bounds composition|fork|[0]\to[1]\le[2]|Y~Restriction~A spectral point assigns nonnegative numbers to tensors.|f(Y)~Smaller value~Values add on separate sums and multiply on tensor products.|f(X)~Original value~If Y comes from X by restriction, its value cannot increase.
errors-basic|Approximations|absolute bounds variables|line|[0]-[1]=[2]|x~Exact value~Start with the number you want to represent.|y~Estimate~Choose a nearby number as its approximation.|\epsilon~Error~The Greek letter epsilon names the error. Its absolute value measures the size.
limits|Sequences and limits|errors-basic indices inverse composition|steps|[0],\;[1],\ldots\to[2]|1~First term~A sequence lists terms in order. Here the term at position n is one over n.|\tfrac12~Second term~Each new term gets closer to zero.|0~Limit~A limit means every positive error allowance holds from some position onward.
recursion|Recursion|trees functions indices subtract|tree|[0]=[1]([2])|x_{j}~Next value~A recursive rule defines a value using a smaller case.|F~Rule~Apply the same operation at every step.|x_{j-1}~Previous value~Work back to a known starting value, called the base case.
`
export function parseBasics(source) {
  let area
  const result = []
  for (const line of source.trim().split('\n')) {
    if (line.startsWith('@')) {
      area = line.slice(1)
      continue
    }
    const [id, title, inputs, scene, equation, ...terms] = line.split('|')
    const triples = terms.map((t) => t.trim().split('~'))
    const tags = triples.map(([tex, label]) => [tex, label])
    const captions = triples.map((t) => t[2])
    result.push({
      area,
      id,
      title,
      inputs: inputs ? inputs.split(' ') : [],
      scene,
      equation,
      tags,
      captions,
      caption: captions.join(' '),
    })
  }
  return result
}
export const basics = parseBasics(source)
