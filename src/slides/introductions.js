// One connection on the atlas, then a neighborhood beat and a closer
// example for each branch. Both use the first model on that branch.
export const introductions = {
  matrices: [
    'A table of numbers can describe a transformation. This is where the path to tensors begins.',
    [
      'A row and a column meet at one number. Those numbers will describe a transformation.',
      'How do you find a single entry? Follow row three to column four.',
    ],
    [
      'Each column shows where a basis vector lands. Together the columns describe the map.',
      'How many directions can the output reach? Count the independent columns.',
    ],
    [
      'When one map feeds another, a matrix product describes the whole trip.',
      'The output of one factor becomes the next input. Sum over their shared index.',
    ],
  ],
  geometry: [
    'Distances turn a drawing into a cost model. Later, the length of a wire will help set its price.',
    [
      'Distance starts with two endpoints. A point between them splits the trip into two lengths.',
      'Which stops leave the length unchanged? Try a stop between zero and one.',
    ],
    [
      'A midpoint makes the two lengths equal. It gives us a way to compare nearby paths.',
      'Halfway between two points, how far are you from a third?',
    ],
    [
      'Measure the gap between two moving points to see whether their paths stay close.',
      'Two paths can run forever side by side. Can one bound cover every gap?',
    ],
  ],
  bits: [
    'The same bit can appear at several sites. That simple link leads to both circuits and graph tensors.',
    [
      'A shared bit ties several sites together. Choosing its value fixes it everywhere.',
      'Three sites read one bit. Which triples can they see if all three must agree?',
    ],
    [
      'Several bits form an address. Copying them wire by wire preserves the whole address.',
      'Each extra binary rail doubles the number of strings the bundle can carry.',
    ],
    [
      'Independent wires combine their choices. Their capacities tell us how wide a bundle must be.',
      'Count the possible pairs by matching each choice on one wire with every choice on the other.',
    ],
  ],
  numbers: [
    'Arithmetic gives us a second way to compare matrices. We can ask which entries agree modulo a prime.',
    [
      'Dividing by a prime leaves a remainder. Different integers can leave the same one.',
      'Reduce six, ten and fifteen modulo two. Which diagonal entries survive?',
    ],
    [
      'Conjugates pair two versions of a number. Adding them can reveal an integer underneath.',
      'Change the sign of the square root. Adding the pair cancels the two radical terms.',
    ],
  ],
  tensors: [
    'A matrix has two indices. Add a third and its rows and columns become layers of a tensor.',
    [
      'A third coordinate picks a layer. Hold it fixed and a familiar matrix appears.',
      'How much of a tensor does one address reveal? Fix one index, then two, then three.',
    ],
    [
      'We can turn the layers back into one matrix by combining two coordinates into a single address.',
      'Each layer becomes a row. Where do its 25 entries go when we flatten the stack?',
    ],
    [
      'A tensor product builds a larger array by repeating a smaller pattern at different scales.',
      'Replace every entry of one matrix with a scaled copy of the other.',
    ],
  ],
  rank: [
    'Arithmetic meets linear algebra here. Reducing a matrix modulo a prime can change its rank.',
    [
      'The same matrix can look different at different primes. Some columns may even coincide.',
      'Which columns stay independent when we compare their remainders?',
    ],
    [
      'When directions disappear, the rank drops. Tracking that loss gives a bound on what remains.',
      'A projection keeps one part of a vector and discards the rest. How many directions are left?',
    ],
  ],
  circuits: [
    'Bits carry data. A circuit tells us how small operations on those bits fit together.',
    [
      'Each gate changes a few bits. Connecting the gates turns a local rule into a computation.',
      'Trace the inputs through a gate. Which output belongs on each pin?',
    ],
    [
      'The outputs of one step become the next inputs. We can check the run one link at a time.',
      'Does every pair of neighboring states obey the same update rule?',
    ],
    [
      'To send an output to the right input, give each destination a binary address.',
      'How many bits give every destination its own address?',
    ],
  ],
  graphs: [
    'Graph tensors combine two ideas. The graph says who shares data and the tensor records the choices.',
    [
      'An edge gives its endpoints a shared index. Each vertex records all the indices it sees.',
      'Read the labels at the boundary. Which choices must agree across a shared edge?',
    ],
    [
      'Cut the graph in two. Only the wires crossing the cut can connect the two groups.',
      'Multiply the numbers of choices on the crossing wires to count the joint possibilities.',
    ],
    [
      'At a junction, several indices meet. Joining these local pieces rebuilds the network.',
      'What information must a three-way junction keep to connect all its neighbors?',
    ],
  ],
  costs: [
    'Distance measures how far data travels. Tensor dimensions tell us how much data a wire carries.',
    [
      'Length and capacity combine into a cost. The same wire costs more when it carries more bits.',
      'Multiply the total length by the number of bits carried along each edge.',
    ],
    [
      'Comparing nearby layouts can bound the cost of a new one between them.',
      'For a convex cost, the cost at the midpoint cannot exceed the average at the ends.',
    ],
    [
      'A new site adds new distances. We want to extend the cost rule while preserving the old ones.',
      'Insert a site between two others. Which existing cost must stay fixed?',
    ],
  ],
  plans: [
    'Circuits describe individual steps. A computation plan organizes which steps depend on one another.',
    [
      'Small routines become components. Their outputs give us the pieces of a larger calculation.',
      'How does the value of a plan depend on the values of the routines inside it?',
    ],
    [
      'A shared plan combines local reports so every component can use the same total.',
      'Each component knows its own count. Add the reports to recover the global count.',
    ],
    [
      'When a plan branches, each path records a different sequence of choices.',
      'Follow one path from the root to a leaf. Its turns identify a term in the expansion.',
    ],
  ],
  errors: [
    'Rank, networks and cost meet in approximation. What can a cheaper construction still reproduce?',
    [
      'An approximation can miss in two ways. Some entries are small, while others vanish modulo a number.',
      'Separate an ordinary numerical error from a multiple of the modulus.',
    ],
    [
      'A modular comparison removes multiples of the modulus and exposes the remaining error.',
      'If two values have the same remainder, how large can their ordinary difference be?',
    ],
    [
      'When we combine many terms, their weights determine how much each error contributes.',
      'Track what remains after subtracting an approximation from several copies of the target.',
    ],
  ],
  compression: [
    'A graph shows the connections and a plan shows the work. Compression asks how much space they really need.',
    [
      'Different descriptions can represent the same space. Changing the description can simplify a transition.',
      'Two different pairs of vectors can span one plane. What stays fixed when the basis changes?',
    ],
    [
      'The same total workload can crowd one site or spread across many. Copies can redistribute it.',
      'Find the busiest site before deciding where to add another copy.',
    ],
    [
      'Once we know where the work is, we can pack the active calls together and drop empty slots.',
      'Compare all the allocated space with the space that holds active data.',
    ],
  ],
  routing: [
    'A compact plan still has to move its data. Routing connects each source to the destination it needs.',
    [
      'Tags identify the endpoints of each trip. Distance gives a first estimate of the work.',
      'Follow a single input through a permutation. Which output carries its tag?',
    ],
    [
      'Many trips can compete for one crossing. Choosing routes means sharing that limited space.',
      'A string of colors records choices in order. Which paths can share a segment?',
    ],
    [
      'A switch realizes a local choice. Together the switches determine the entire permutation.',
      'One bit selects straight or crossed wires. Trace where the chosen input lands.',
    ],
  ],
  reduction: [
    'Compression saves space and approximation tracks error. Reduction applies those savings again and again.',
    [
      'A shorter address makes one step smaller. We still need to recover the correct destination.',
      'Compare the original address length with the length after one more reduction.',
    ],
    [
      'Each smaller problem becomes the input to the next step. Small savings can accumulate.',
      'Follow the size through several rounds. How much of the original problem remains?',
    ],
  ],
  plane: [
    'Routing, reduction and approximation come together in the plane. Can the proposed wire costs all hold at once?',
    [
      'Check two approximations against the same target. Their errors reveal how closely the plans agree.',
      'Subtract each approximation from the target. Both residuals must explain the same output.',
    ],
    [
      'A single choice of controller links the estimates. Opposing rank bounds can then rule out a proposed cost.',
      'Evaluate the correction at the chosen controller and add it to the identity term.',
    ],
  ],
}
