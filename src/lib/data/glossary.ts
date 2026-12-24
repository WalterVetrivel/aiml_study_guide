/**
 * Glossary terms. Every definition tooltip and the Glossary page read from here.
 * A term marked in content with <Term id="..."> must exist in this list;
 * scripts/check-glossary.ts fails the build otherwise.
 */
export interface GlossaryTerm {
	id: string;
	term: string;
	/** One plain sentence */
	definition: string;
	/** A tiny example */
	example?: string;
	/** Where the term is first taught: a path, optionally with #anchor */
	taught?: string;
}

export const glossary: GlossaryTerm[] = [
	{
		id: 'artificial-intelligence',
		term: 'Artificial intelligence (AI)',
		definition:
			'The simulation of human intelligence processes by machines, such as learning, reasoning and self-correction.',
		example: 'A route planner that finds the fastest way home.',
		taught: '/unit-1/what-is-ai'
	},
	{
		id: 'turing-test',
		term: 'Turing test',
		definition:
			'A test of intelligent behaviour: a machine passes if a human interrogator asking written questions cannot tell it from a person.',
		example: 'A chat program that judges keep mistaking for a human.',
		taught: '/unit-1/what-is-ai#acting-humanly-the-turing-test-approach'
	},
	{
		id: 'total-turing-test',
		term: 'Total Turing test',
		definition:
			'A harder Turing test that also checks if the machine can see and handle objects. It needs computer vision and robotics.',
		taught: '/unit-1/what-is-ai#acting-humanly-the-turing-test-approach'
	},
	{
		id: 'cognitive-science',
		term: 'Cognitive science',
		definition: 'The study of the human mind using computer models and experiments.',
		taught: '/unit-1/what-is-ai#thinking-humanly-the-cognitive-modelling-approach'
	},
	{
		id: 'rational-agent',
		term: 'Rational agent',
		definition:
			'An agent that acts to achieve the best outcome or, when there is uncertainty, the best expected outcome.',
		example:
			'A thermostat that switches heating on only when it will keep the room near the set temperature.',
		taught: '/unit-1/what-is-ai#acting-rationally-the-rational-agent-approach'
	},
	{
		id: 'machine-learning',
		term: 'Machine learning (ML)',
		definition:
			'A branch of AI in which systems improve at a task by learning patterns from data instead of being programmed with every rule.',
		example: 'A spam filter that learns from emails marked as spam.',
		taught: '/unit-1/what-is-ai#key-terms'
	},
	{
		id: 'deep-learning',
		term: 'Deep learning (DL)',
		definition: 'Machine learning with neural networks that have many layers.',
		example: 'Image recognition and speech recognition systems.',
		taught: '/unit-1/what-is-ai#key-terms'
	},
	{
		id: 'nlp',
		term: 'Natural language processing (NLP)',
		definition: 'The part of AI that lets computers understand and produce human language.',
		example: 'Translation tools and chatbots.',
		taught: '/unit-1/what-is-ai#key-terms'
	},
	{
		id: 'computer-vision',
		term: 'Computer vision',
		definition: 'The part of AI that lets computers perceive and interpret images and video.',
		example: 'Face unlock on a phone.',
		taught: '/unit-1/what-is-ai#key-terms'
	},
	{
		id: 'expert-system',
		term: 'Expert system',
		definition: 'A program that solves problems in one field using the knowledge of human experts.',
		example: 'A medical diagnosis system.',
		taught: '/unit-1/what-is-ai#applications-of-ai'
	},
	{
		id: 'narrow-ai',
		term: 'Artificial narrow intelligence (ANI)',
		definition:
			'AI built for one specific task or a small set of tasks. All AI in use today is narrow AI.',
		example: 'A chess engine, an email filter or a voice assistant.',
		taught: '/unit-1/what-is-ai#types-of-ai-by-capability'
	},
	{
		id: 'agi',
		term: 'Artificial general intelligence (AGI)',
		definition:
			'Theoretical AI that could learn and perform any intellectual task a human can, with human-like reasoning.',
		taught: '/unit-1/what-is-ai#types-of-ai-by-capability'
	},
	{
		id: 'asi',
		term: 'Artificial superintelligence (ASI)',
		definition: 'Theoretical AI that would exceed human intelligence in every area.',
		taught: '/unit-1/what-is-ai#types-of-ai-by-capability'
	},
	{
		id: 'agent',
		term: 'Agent',
		definition: 'Anything that senses its environment and acts on it.',
		example: 'A robot vacuum senses dirt and moves to clean it.',
		taught: '/unit-1/intelligent-agents'
	},
	{
		id: 'percept',
		term: 'Percept',
		definition:
			'What an agent senses at one instant. The percept sequence is everything it has ever sensed.',
		example: 'The vacuum agent perceives [A, Dirty].',
		taught: '/unit-1/intelligent-agents#agents-and-environments'
	},
	{
		id: 'agent-function',
		term: 'Agent function',
		definition: 'The mathematical mapping from every possible percept sequence to an action.',
		example: 'Percept [A, Dirty] maps to Suck.',
		taught: '/unit-1/intelligent-agents#agents-and-environments'
	},
	{
		id: 'performance-measure',
		term: 'Performance measure',
		definition:
			'A way to score a sequence of environment states, which defines what counts as success.',
		example: 'One point for each clean square at each time step.',
		taught: '/unit-1/intelligent-agents#good-behaviour-rationality'
	},
	{
		id: 'task-environment',
		term: 'Task environment',
		definition:
			'The problem an agent is built to solve: its performance measure, environment, actuators and sensors.',
		example: 'Driving a taxi on city roads.',
		taught: '/unit-1/intelligent-agents#specifying-the-task-environment-peas'
	},
	{
		id: 'peas',
		term: 'PEAS',
		definition:
			'A way to describe a task environment: Performance measure, Environment, Actuators and Sensors.',
		example: 'Taxi: safe trip; roads; steering and brake; cameras and GPS.',
		taught: '/unit-1/intelligent-agents#specifying-the-task-environment-peas'
	},
	{
		id: 'utility-function',
		term: 'Utility function',
		definition:
			'A function that gives each state a number for how desirable it is; the agent maximises its expected value.',
		example: 'A route scored on time, safety and cost together.',
		taught: '/unit-1/intelligent-agents#utility-based-agents'
	},
	{
		id: 'state-space',
		term: 'State space',
		definition:
			'The set of all states a problem can be in, joined by the actions that move between them.',
		example: 'Every arrangement of tiles in the 8-puzzle.',
		taught: '/unit-1/problem-solving-agents'
	},
	{
		id: 'transition-model',
		term: 'Transition model',
		definition:
			'A description of what each action does: RESULT(s, a) is the state reached by doing a in s.',
		example: 'RESULT(In(Arad), Go(Zerind)) = In(Zerind).',
		taught: '/unit-1/problem-solving-agents#well-defined-problems-and-solutions'
	},
	{
		id: 'search-tree',
		term: 'Search tree',
		definition:
			'A tree of nodes built by search: the root is the initial state and each child is reached by one action.',
		example: 'Arad at the root, with Sibiu, Timisoara and Zerind as its children.',
		taught: '/unit-1/problem-solving-agents#searching-for-solutions'
	},
	{
		id: 'frontier',
		term: 'Frontier',
		definition: 'The set of nodes that a search has generated but not yet expanded.',
		example: 'In BFS the frontier is a first-in, first-out queue.',
		taught: '/unit-1/uninformed-search'
	},
	{
		id: 'uninformed-search',
		term: 'Uninformed search',
		definition:
			'Search that uses only the problem definition, with no estimate of how close a state is to the goal. Also called blind search.',
		example: 'Breadth-first and depth-first search.',
		taught: '/unit-1/uninformed-search#uninformed-search-strategies'
	},
	{
		id: 'bfs',
		term: 'Breadth-first search (BFS)',
		definition: 'Search that expands the shallowest unexpanded node first, using a FIFO queue.',
		example: 'Visits a tree level by level.',
		taught: '/unit-1/uninformed-search#breadth-first-search'
	},
	{
		id: 'ucs',
		term: 'Uniform-cost search',
		definition:
			'Search that expands the node with the lowest path cost g(n) first, using a priority queue.',
		example: 'Finds the shortest road route, not the one with fewest roads.',
		taught: '/unit-1/uninformed-search#uniform-cost-search'
	},
	{
		id: 'dfs',
		term: 'Depth-first search (DFS)',
		definition:
			'Search that expands the deepest unexpanded node first, using a LIFO stack, and backtracks at dead ends.',
		example: 'Follows one branch of a tree to the bottom before trying the next.',
		taught: '/unit-1/uninformed-search#depth-first-search'
	},
	{
		id: 'dls',
		term: 'Depth-limited search',
		definition: 'Depth-first search that does not expand nodes below a fixed depth limit l.',
		example: 'With l = 2, nodes at depth 2 are treated as having no children.',
		taught: '/unit-1/uninformed-search#depth-limited-search'
	},
	{
		id: 'ids',
		term: 'Iterative deepening search',
		definition:
			'Repeated depth-limited search with limits 0, 1, 2 and so on until a goal is found.',
		example: 'Complete like BFS, with the small memory of DFS.',
		taught: '/unit-1/uninformed-search#iterative-deepening-search'
	},
	{
		id: 'heuristic',
		term: 'Heuristic',
		definition: 'An estimate of the cost from a state to the nearest goal.',
		example: 'Straight-line distance to the destination city.',
		taught: '/unit-1/informed-search'
	},
	{
		id: 'admissible',
		term: 'Admissible heuristic',
		definition: 'A heuristic that never overestimates the true cost to reach the goal.',
		example: 'Straight-line distance is admissible because roads are never shorter.',
		taught: '/unit-1/informed-search'
	},
	{
		id: 'greedy-best-first',
		term: 'Greedy best-first search',
		definition: 'Search that expands the node that seems closest to the goal, using f(n) = h(n).',
		example: 'On Romania it finds a 450 km route when 418 km is possible.',
		taught: '/unit-1/informed-search#greedy-best-first-search'
	},
	{
		id: 'a-star',
		term: 'A* search',
		definition:
			'Best-first search with f(n) = g(n) + h(n), the estimated cost of the cheapest solution through n.',
		example: 'Finds the 418 km route from Arad to Bucharest.',
		taught: '/unit-1/informed-search#a-search'
	},
	{
		id: 'consistent',
		term: 'Consistent heuristic',
		definition:
			'A heuristic where h(n) is at most the step cost to any successor plus that successor’s h; also called monotonic.',
		example: 'Straight-line distance obeys the triangle inequality.',
		taught: '/unit-1/informed-search#when-is-a-optimal'
	},
	{
		id: 'adversarial-search',
		term: 'Adversarial search',
		definition:
			'Search in a competitive environment, where an opponent’s moves must be taken into account; also called game search.',
		example: 'Choosing a chess move by thinking about the replies.',
		taught: '/unit-1/adversarial-search#games-and-adversarial-search'
	},
	{
		id: 'alpha-beta',
		term: 'Alpha-beta pruning',
		definition:
			'A way to compute the minimax decision while skipping branches that cannot affect it, using bounds α and β.',
		example: 'Stops looking at a move once one reply already makes it worse than another option.',
		taught: '/unit-1/adversarial-search#alpha-beta-pruning'
	},
	{
		id: 'minimax',
		term: 'Minimax',
		definition:
			'A game search that picks the move with the best result, assuming the opponent also plays their best.',
		taught: '/unit-1/adversarial-search'
	},
	{
		id: 'csp',
		term: 'Constraint satisfaction problem',
		definition:
			'A problem defined by variables, the values each can take, and constraints on which combinations are allowed.',
		example: 'Colouring a map so that no two neighbours share a colour.',
		taught: '/unit-1/constraint-satisfaction'
	},
	{
		id: 'constraint-graph',
		term: 'Constraint graph',
		definition:
			'A graph whose nodes are the variables of a CSP, with an edge between any two variables that share a constraint.',
		example: 'In the Australia map, SA is joined to WA, NT, Q, NSW and V.',
		taught: '/unit-1/constraint-satisfaction#example-map-colouring'
	},
	{
		id: 'constraint-propagation',
		term: 'Constraint propagation',
		definition:
			'Using the constraints to reduce the legal values of one variable, which can in turn reduce the legal values of others.',
		taught: '/unit-1/constraint-satisfaction#inference-in-csps-constraint-propagation'
	},
	{
		id: 'arc-consistency',
		term: 'Arc consistency',
		definition:
			'A variable is arc-consistent with another if every value in its domain has some supporting value in the other domain.',
		example:
			'For X > Y with X in {1, 5, 11} and Y in {3, 8, 15}, X = 1 is removed because no Y is smaller than 1.',
		taught: '/unit-1/constraint-satisfaction#arc-consistency'
	},
	{
		id: 'backtracking-search',
		term: 'Backtracking search',
		definition:
			'Depth-first search for a CSP that assigns one variable at a time and backtracks when a variable has no legal value left.',
		taught: '/unit-1/backtracking-search#searching-for-a-csp-solution'
	},
	{
		id: 'mrv',
		term: 'Minimum-remaining-values heuristic',
		definition:
			'Choose next the variable with the fewest legal values left. Also called most constrained variable or fail-first.',
		example: 'After WA = red and NT = green, SA has only blue left, so it is chosen next.',
		taught: '/unit-1/backtracking-search#minimum-remaining-values-heuristic'
	},
	{
		id: 'lcv',
		term: 'Least-constraining-value heuristic',
		definition:
			'Try first the value that rules out the fewest choices for the neighbouring variables.',
		taught: '/unit-1/backtracking-search#other-ordering-heuristics'
	},
	{
		id: 'forward-checking',
		term: 'Forward checking',
		definition:
			'After assigning a variable, delete from each unassigned neighbour every value that is inconsistent with the new assignment.',
		example: 'After WA = red, red is removed from NT and SA.',
		taught: '/unit-1/backtracking-search#forward-checking'
	},
	{
		id: 'backjumping',
		term: 'Back-jumping',
		definition:
			'On a failure, go back to the most recent variable in the conflict set instead of the most recent variable overall.',
		taught: '/unit-1/backtracking-search#back-jumping'
	},
	{
		id: 'local-search',
		term: 'Local search',
		definition:
			'Search that starts with a complete assignment and changes one variable at a time until no constraint is broken.',
		taught: '/unit-1/backtracking-search#local-search-for-csps'
	},
	{
		id: 'min-conflicts',
		term: 'Min-conflicts heuristic',
		definition:
			'In local search, give a variable the value that has the fewest conflicts with the other variables.',
		taught: '/unit-1/backtracking-search#min-conflicts-heuristic'
	},
	{
		id: 'knowledge-base',
		term: 'Knowledge base (KB)',
		definition: 'The set of facts and rules that an agent knows.',
		example: 'Facts: Tom is a cat. Rules: all cats are mammals.',
		taught: '/unit-2/knowledge-representation#knowledge-base-and-inference'
	},
	{
		id: 'ontology',
		term: 'Ontology',
		definition: 'A structured framework of the concepts and categories in a subject.',
		example: 'Animal, mammal and cat, and how they are related.',
		taught: '/unit-2/knowledge-representation#components-of-krr'
	},
	{
		id: 'semantic-network',
		term: 'Semantic network',
		definition:
			'A graph that stores knowledge: the nodes are concepts and the edges are relationships.',
		example: 'Tom is a Cat; Cat is a Mammal.',
		taught: '/unit-2/knowledge-representation#techniques-of-knowledge-representation'
	},
	{
		id: 'deductive-reasoning',
		term: 'Deductive reasoning',
		definition: 'Reasoning from known facts and rules to a certain conclusion.',
		example: 'You must be 18 to get a licence. John is 17, so he cannot get one.',
		taught: '/unit-2/knowledge-representation#types-of-reasoning'
	},
	{
		id: 'inductive-reasoning',
		term: 'Inductive reasoning',
		definition:
			'Reasoning from specific observations to a general rule that is likely, but not certain.',
		example: 'Every customer liked the food, so the food is good.',
		taught: '/unit-2/knowledge-representation#types-of-reasoning'
	},
	{
		id: 'abductive-reasoning',
		term: 'Abductive reasoning',
		definition: 'Reasoning from an observation to its best explanation.',
		example: 'The floor is wet, so it probably rained.',
		taught: '/unit-2/knowledge-representation#types-of-reasoning'
	},
	{
		id: 'proposition',
		term: 'Proposition',
		definition: 'A declarative statement that is either true or false, but not both.',
		example: 'The sky is blue.',
		taught: '/unit-2/propositional-logic#propositions'
	},
	{
		id: 'tautology',
		term: 'Tautology',
		definition: 'A proposition that is always true.',
		example: 'P ∨ ¬P',
		taught: '/unit-2/propositional-logic#tautology-contradiction-and-contingency'
	},
	{
		id: 'logical-equivalence',
		term: 'Logical equivalence',
		definition:
			'Two statements are logically equivalent if they have the same truth value in every case.',
		example: 'S → T and ¬S ∨ T',
		taught: '/unit-2/propositional-logic#logical-equivalence'
	},
	{
		id: 'modus-ponens',
		term: 'Modus ponens',
		definition: 'The inference rule: if P → Q and P are true, then Q is true.',
		example: 'If it rains, the ground is wet. It rains. So, the ground is wet.',
		taught: '/unit-2/propositional-logic#inference-rules'
	},
	{
		id: 'modus-tollens',
		term: 'Modus tollens',
		definition: 'The inference rule: if P → Q and ¬Q are true, then ¬P is true.',
		example: 'If it rains, the ground is wet. The ground is not wet. So, it did not rain.',
		taught: '/unit-2/propositional-logic#inference-rules'
	},
	{
		id: 'first-order-logic',
		term: 'First-order logic (FOL)',
		definition: 'Logic with objects, predicates and quantifiers. Also called predicate logic.',
		example: '∀x (Cat(x) → Mammal(x)) means all cats are mammals.',
		taught: '/unit-2/first-order-logic'
	},
	{
		id: 'predicate',
		term: 'Predicate',
		definition:
			'A property of an object or a relationship between objects, which is true or false.',
		example: 'Likes(Alice, Bob) means Alice likes Bob.',
		taught: '/unit-2/first-order-logic#components-of-first-order-logic'
	},
	{
		id: 'quantifier',
		term: 'Quantifier',
		definition:
			'A symbol that says how many objects a statement is about: ∀ (for all) or ∃ (there exists).',
		example: '∃x Likes(x, IceCream) means someone likes ice cream.',
		taught: '/unit-2/first-order-logic#quantifiers'
	},
	{
		id: 'unification',
		term: 'Unification',
		definition: 'Finding a substitution that makes two logical expressions the same.',
		example: 'Cat(x) and Cat(Tom) become the same with x = Tom.',
		taught: '/unit-2/first-order-logic#unification'
	},
	{
		id: 'resolution',
		term: 'Resolution',
		definition:
			'An inference rule that proves a goal by showing that its negation leads to a contradiction.',
		taught: '/unit-2/first-order-logic#resolution'
	},
	{
		id: 'prior-probability',
		term: 'Prior probability',
		definition: 'The belief in an event before considering any other information.',
		example: 'P(Total = 11) = 1/18 for two dice.',
		taught: '/unit-2/probability-bayes-rule#prior-and-conditional-probability'
	},
	{
		id: 'independence',
		term: 'Independence',
		definition: 'Two events are independent if one does not change the probability of the other.',
		example: 'The results of two dice.',
		taught: '/unit-2/probability-bayes-rule#independence'
	},
	{
		id: 'likelihood',
		term: 'Likelihood',
		definition: 'P(B | A): the probability of the evidence B if A is true.',
		example: '70% of patients with meningitis have a stiff neck.',
		taught: '/unit-2/probability-bayes-rule#key-terms'
	},
	{
		id: 'posterior-probability',
		term: 'Posterior probability',
		definition: 'P(A | B): the updated belief in A after seeing the evidence B.',
		example: 'The probability of a disease after a test result.',
		taught: '/unit-2/probability-bayes-rule#key-terms'
	},
	{
		id: 'cpt',
		term: 'Conditional probability table (CPT)',
		definition:
			'A table that gives the probability of a node for each combination of its parents’ values.',
		example: 'P(Alarm) for each value of Burglary and Earthquake.',
		taught: '/unit-2/bayesian-networks#components-of-a-bayesian-network'
	},
	{
		id: 'joint-distribution',
		term: 'Full joint distribution',
		definition: 'The probability of every combination of values of all the variables.',
		taught: '/unit-2/bayesian-networks#semantics-of-a-bayesian-network'
	},
	{
		id: 'markov-blanket',
		term: 'Markov blanket',
		definition: 'The parents, the children and the children’s other parents of a node.',
		example: 'The Markov blanket of Burglary is Alarm and Earthquake.',
		taught: '/unit-2/bayesian-networks#conditional-independence'
	},
	{
		id: 'exact-inference',
		term: 'Exact inference',
		definition:
			'Computing the exact probability of some variables, given evidence about other variables.',
		example: 'Variable elimination.',
		taught: '/unit-2/exact-inference#exact-inference'
	},
	{
		id: 'variable-elimination',
		term: 'Variable elimination',
		definition:
			'An exact inference method that sums out the hidden variables one by one and stores the results in factors.',
		taught: '/unit-2/exact-inference#variable-elimination'
	},
	{
		id: 'junction-tree',
		term: 'Junction tree algorithm',
		definition:
			'An exact inference method that changes the network into a tree of cliques and passes messages through it.',
		taught: '/unit-2/exact-inference#junction-tree-algorithm'
	},
	{
		id: 'belief-propagation',
		term: 'Belief propagation',
		definition:
			'An inference method in which nodes send messages to their neighbours. It is exact on trees.',
		taught: '/unit-2/exact-inference#belief-propagation'
	},
	{
		id: 'approximate-inference',
		term: 'Approximate inference',
		definition:
			'Finding an estimate of a probability with much less computation than exact inference.',
		example: 'Gibbs sampling.',
		taught: '/unit-2/approximate-inference#approximate-inference'
	},
	{
		id: 'monte-carlo',
		term: 'Monte Carlo methods',
		definition: 'Methods that use random samples to estimate a value.',
		example: 'Estimating π with random points in a square.',
		taught: '/unit-2/approximate-inference#monte-carlo-methods'
	},
	{
		id: 'mcmc',
		term: 'Markov chain Monte Carlo (MCMC)',
		definition:
			'Sampling methods that make each new sample by a small random change to the last one.',
		example: 'Gibbs sampling and Metropolis-Hastings.',
		taught: '/unit-2/approximate-inference#markov-chain-monte-carlo-mcmc'
	},
	{
		id: 'gibbs-sampling',
		term: 'Gibbs sampling',
		definition:
			'An MCMC method that samples one non-evidence variable at a time, given the current values of the others.',
		taught: '/unit-2/approximate-inference#gibbs-sampling'
	},
	{
		id: 'variational-inference',
		term: 'Variational inference',
		definition:
			'Finding a simple distribution that is as close as possible to the true posterior, by optimisation.',
		example: 'Mean-field approximation.',
		taught: '/unit-2/approximate-inference#variational-inference'
	},
	{
		id: 'loopy-belief-propagation',
		term: 'Loopy belief propagation',
		definition:
			'Belief propagation used on a network with loops. The answer is approximate and it may not converge.',
		taught: '/unit-2/approximate-inference#loopy-belief-propagation'
	},
	{
		id: 'entailment',
		term: 'Entailment',
		definition:
			'A sentence entails another when the second is true in every world where the first is true.',
		taught: '/unit-2/propositional-logic#checking-an-inference-with-a-truth-table'
	},
	{
		id: 'conditional-probability',
		term: 'Conditional probability',
		definition: 'The probability of an event given that another event is known to have happened.',
		example: 'P(rain | cloudy) is the chance of rain when it is cloudy.',
		taught: '/unit-2/probability-bayes-rule#prior-and-conditional-probability'
	},
	{
		id: 'bayesian-network',
		term: 'Bayesian network',
		definition:
			'A directed graph whose nodes are random variables and whose edges show direct influence, with a probability table at each node.',
		taught: '/unit-2/bayesian-networks'
	},
	{
		id: 'feature',
		term: 'Feature',
		definition: 'A measurable property of an example that a model uses as input.',
		example: 'Age, BMI and glucose level of a patient.',
		taught: '/unit-3/what-is-machine-learning'
	},
	{
		id: 'label',
		term: 'Label',
		definition: 'The correct output for an example, which a supervised model learns to predict.',
		example: 'Diabetic or not diabetic.',
		taught: '/unit-3/types-of-machine-learning'
	},
	{
		id: 'learning-rate',
		term: 'Learning rate',
		definition: 'The size of each step that gradient descent takes downhill.',
		example: 'A learning rate of 0.1 moves the weights one tenth of the gradient each step.',
		taught: '/unit-3/gradient-descent'
	},
	{
		id: 'overfitting',
		term: 'Overfitting',
		definition: 'When a model learns the noise in its training data and does badly on new data.',
		taught: '/unit-4/overfitting-cross-validation'
	},
	{
		id: 'cross-validation',
		term: 'Cross-validation',
		definition:
			'Testing a model several times, each time holding out a different part of the data for testing.',
		taught: '/unit-4/overfitting-cross-validation'
	},
	{
		id: 'decision-boundary',
		term: 'Decision boundary',
		definition:
			'The line or surface where a classifier changes its prediction from one class to another.',
		taught: '/unit-4/logistic-regression'
	},
	{
		id: 'entropy',
		term: 'Entropy',
		definition:
			'A measure of how mixed the classes in a set are; zero when all examples share one class.',
		taught: '/unit-4/decision-trees'
	},
	{
		id: 'ensemble',
		term: 'Ensemble',
		definition: 'A group of models whose predictions are combined into one prediction.',
		taught: '/unit-5/ensemble-learning'
	},
	{
		id: 'centroid',
		term: 'Centroid',
		definition: 'The mean position of all points in a cluster.',
		taught: '/unit-5/k-means'
	},
	{
		id: 'model',
		term: 'Model',
		definition:
			'The output of a learning algorithm applied to data. It holds the learned patterns and makes predictions.',
		example: 'A line that gives the price of a house from its area.',
		taught: '/unit-3/what-is-machine-learning#key-components-of-machine-learning'
	},
	{
		id: 'generalisation',
		term: 'Generalisation',
		definition: 'The ability of a model to work well on new, unseen data.',
		example: 'A spam filter that also catches new kinds of spam.',
		taught: '/unit-3/what-is-machine-learning#characteristics-of-machine-learning'
	},
	{
		id: 'supervised-learning',
		term: 'Supervised learning',
		definition:
			'Machine learning from labelled data, where each input comes with its correct output.',
		example: 'Learning to detect spam from emails marked as spam or not spam.',
		taught: '/unit-3/types-of-machine-learning#supervised-learning'
	},
	{
		id: 'unsupervised-learning',
		term: 'Unsupervised learning',
		definition: 'Machine learning that finds patterns or groups in unlabelled data.',
		example: 'Grouping customers by what they buy.',
		taught: '/unit-3/types-of-machine-learning#unsupervised-learning'
	},
	{
		id: 'semi-supervised-learning',
		term: 'Semi-supervised learning',
		definition:
			'Machine learning that uses a small amount of labelled data with a large amount of unlabelled data.',
		example: 'Using 100 labelled and 10,000 unlabelled X-rays.',
		taught: '/unit-3/types-of-machine-learning#semi-supervised-learning'
	},
	{
		id: 'reinforcement-learning',
		term: 'Reinforcement learning (RL)',
		definition:
			'Machine learning in which an agent learns from rewards and penalties by interacting with an environment.',
		example: 'A program that learns chess by playing many games.',
		taught: '/unit-3/types-of-machine-learning#reinforcement-learning'
	},
	{
		id: 'regression',
		term: 'Regression',
		definition: 'A supervised task that predicts a continuous number.',
		example: 'Predicting the price of a house.',
		taught: '/unit-3/regression-and-classification#regression'
	},
	{
		id: 'classification',
		term: 'Classification',
		definition: 'A supervised task that predicts a category.',
		example: 'Deciding if an email is spam or not spam.',
		taught: '/unit-3/regression-and-classification#classification'
	},
	{
		id: 'mae',
		term: 'Mean absolute error (MAE)',
		definition: 'The average size of the errors, without their signs.',
		example: 'Errors 3, −1 and 2 give an MAE of 2.',
		taught: '/unit-3/regression-and-classification#evaluation-metrics-for-regression'
	},
	{
		id: 'mse',
		term: 'Mean squared error (MSE)',
		definition: 'The average of the squared errors. Large errors count more.',
		example: 'Errors 3, −1 and 2 give an MSE of 4.67.',
		taught: '/unit-3/regression-and-classification#evaluation-metrics-for-regression'
	},
	{
		id: 'r-squared',
		term: 'R-squared (R²)',
		definition: 'The share of the change in the output that a regression model explains.',
		example: 'R² = 0.88 means that the model explains 88% of the change.',
		taught: '/unit-3/regression-and-classification#evaluation-metrics-for-regression'
	},
	{
		id: 'clustering',
		term: 'Clustering',
		definition: 'Grouping data points so that points in the same group are similar.',
		example: 'Customer segmentation.',
		taught: '/unit-3/unsupervised-learning#clustering'
	},
	{
		id: 'dimensionality-reduction',
		term: 'Dimensionality reduction',
		definition: 'Reducing the number of features while keeping the essential information.',
		example: 'Drawing data with 50 features in two dimensions.',
		taught: '/unit-3/unsupervised-learning#dimensionality-reduction'
	},
	{
		id: 'pca',
		term: 'Principal component analysis (PCA)',
		definition: 'A method that projects data onto the directions with the largest variance.',
		taught: '/unit-3/unsupervised-learning#principal-component-analysis-pca'
	},
	{
		id: 'association-rule',
		term: 'Association rule',
		definition: 'A rule of the form X → Y that says which items often occur together.',
		example: 'Bread → butter.',
		taught: '/unit-3/unsupervised-learning#association-rule-learning'
	},
	{
		id: 'support',
		term: 'Support',
		definition: 'The share of all transactions that contain all the items of a rule.',
		example: 'Bread and butter are in 4 of 8 baskets, so the support is 0.5.',
		taught: '/unit-3/unsupervised-learning#association-rule-learning'
	},
	{
		id: 'confidence',
		term: 'Confidence',
		definition: 'Of the transactions that contain X, the share that also contain Y.',
		example: 'Of 6 baskets with bread, 4 also have butter: 0.67.',
		taught: '/unit-3/unsupervised-learning#association-rule-learning'
	},
	{
		id: 'apriori',
		term: 'Apriori algorithm',
		definition: 'An algorithm that finds frequent itemsets and makes association rules from them.',
		taught: '/unit-3/unsupervised-learning#apriori-algorithm'
	},
	{
		id: 'anomaly-detection',
		term: 'Anomaly detection',
		definition: 'Finding data points that are very different from most of the data.',
		example: 'A card payment of an unusual amount in another country.',
		taught: '/unit-3/unsupervised-learning#anomaly-detection'
	},
	{
		id: 'reward',
		term: 'Reward',
		definition: 'A number that tells the agent how good its last action was.',
		example: '+1 for reaching the goal.',
		taught: '/unit-3/reinforcement-learning#key-components-of-reinforcement-learning'
	},
	{
		id: 'policy',
		term: 'Policy',
		definition: 'The strategy that tells an agent which action to take in each state.',
		taught: '/unit-3/reinforcement-learning#key-components-of-reinforcement-learning'
	},
	{
		id: 'exploration',
		term: 'Exploration',
		definition:
			'Trying new actions to learn more about them. Exploitation means using the best-known action.',
		example: 'Trying a new restaurant.',
		taught: '/unit-3/reinforcement-learning#exploration-and-exploitation'
	},
	{
		id: 'epsilon-greedy',
		term: 'ε-greedy strategy',
		definition:
			'Choose a random action with a small probability ε, and the best-known action the rest of the time.',
		example: 'With ε = 0.1, the agent explores about 1 time in 10.',
		taught: '/unit-3/reinforcement-learning#exploration-and-exploitation'
	},
	{
		id: 'q-learning',
		term: 'Q-learning',
		definition:
			'An off-policy algorithm that learns the value of each action using the best Q-value of the next state.',
		taught: '/unit-3/reinforcement-learning#q-learning'
	},
	{
		id: 'sarsa',
		term: 'SARSA',
		definition:
			'An on-policy algorithm that learns the value of each action using the next action that the agent really takes.',
		taught: '/unit-3/reinforcement-learning#sarsa'
	},
	{
		id: 'data-preprocessing',
		term: 'Data preprocessing',
		definition: 'Cleaning, transforming and organising raw data so that it is ready for a model.',
		example: 'Filling missing values and scaling the features.',
		taught: '/unit-3/data-preprocessing#data-preprocessing'
	},
	{
		id: 'normalisation',
		term: 'Normalisation',
		definition: 'Scaling the values of a feature to the range 0 to 1.',
		example: 'Ages from 20 to 60: age 30 becomes 0.25.',
		taught: '/unit-3/data-preprocessing#normalisation-and-standardisation'
	},
	{
		id: 'standardisation',
		term: 'Standardisation',
		definition: 'Scaling a feature so that it has mean 0 and standard deviation 1.',
		taught: '/unit-3/data-preprocessing#normalisation-and-standardisation'
	},
	{
		id: 'one-hot-encoding',
		term: 'One-hot encoding',
		definition:
			'Changing a category into columns of 0s and a single 1, with one column for each category.',
		example: 'Blood group B becomes 0, 1, 0.',
		taught: '/unit-3/data-preprocessing#encoding-categorical-data'
	},
	{
		id: 'feature-engineering',
		term: 'Feature engineering',
		definition: 'Selecting, transforming and creating features from raw data to improve a model.',
		example: 'Making BMI from weight and height.',
		taught: '/unit-3/data-preprocessing#feature-engineering'
	},
	{
		id: 'variance',
		term: 'Variance',
		definition: 'The average squared distance of the values from their mean.',
		example: 'The data 2, 4, 4, 6 has variance 2.',
		taught: '/unit-3/probability-statistics-ml#basic-statistics'
	},
	{
		id: 'correlation',
		term: 'Correlation',
		definition: 'A number from −1 to +1 that shows how strongly two features change together.',
		example: 'Hours studied and marks have a positive correlation.',
		taught: '/unit-3/probability-statistics-ml#basic-statistics'
	},
	{
		id: 'probability-distribution',
		term: 'Probability distribution',
		definition: 'A description of how likely each value of a random variable is.',
		example: 'A fair die gives each face the probability 1/6.',
		taught: '/unit-3/probability-statistics-ml#probability-distributions'
	},
	{
		id: 'gaussian-distribution',
		term: 'Gaussian distribution',
		definition:
			'A bell-shaped distribution of continuous values, set by its mean and standard deviation. Also called the normal distribution.',
		example: 'Heights of adults.',
		taught: '/unit-3/probability-statistics-ml#gaussian-distribution'
	},
	{
		id: 'mle',
		term: 'Maximum likelihood estimation (MLE)',
		definition: 'Choosing the parameters that make the observed data most probable.',
		example: '7 heads in 10 tosses give P(heads) = 0.7.',
		taught: '/unit-3/probability-statistics-ml#maximum-likelihood-estimation'
	},
	{
		id: 'bias',
		term: 'Bias',
		definition:
			'How far the average prediction of a model is from the truth. It is high when the model is too simple.',
		taught: '/unit-3/probability-statistics-ml#bias-and-variance'
	},
	{
		id: 'model-variance',
		term: 'Variance of a model',
		definition:
			'How much a model changes when it is trained on a different sample. It is high when the model is too complex.',
		taught: '/unit-3/probability-statistics-ml#bias-and-variance'
	},
	{
		id: 'bias-variance-tradeoff',
		term: 'Bias-variance trade-off',
		definition:
			'When a model becomes more complex, its bias goes down and its variance goes up. The best model has the lowest total error.',
		taught: '/unit-3/probability-statistics-ml#bias-variance-trade-off'
	},
	{
		id: 'cost-function',
		term: 'Cost function',
		definition:
			'A function that measures the average error of a model over the training set as a single number.',
		example: 'Mean squared error.',
		taught: '/unit-3/gradient-descent#cost-function'
	},
	{
		id: 'gradient-descent',
		term: 'Gradient descent',
		definition:
			'An iterative algorithm that finds a minimum of a function by moving against the gradient.',
		example: 'Walking downhill in fog, one step at a time.',
		taught: '/unit-3/gradient-descent#gradient-descent'
	},
	{
		id: 'epoch',
		term: 'Epoch',
		definition: 'One full pass through all the training data.',
		taught: '/unit-3/gradient-descent#types-of-gradient-descent'
	},
	{
		id: 'sgd',
		term: 'Stochastic gradient descent (SGD)',
		definition:
			'Gradient descent that uses one random training example, or a small batch, for each update.',
		taught: '/unit-3/gradient-descent#stochastic-gradient-descent'
	},
	{
		id: 'local-minimum',
		term: 'Local minimum',
		definition:
			'A point that is lower than all the points near it, but may not be the lowest of all.',
		taught: '/unit-3/gradient-descent#local-minima-and-saddle-points'
	},
	{
		id: 'saddle-point',
		term: 'Saddle point',
		definition:
			'A point with zero slope that is a minimum in one direction and a maximum in another.',
		taught: '/unit-3/gradient-descent#local-minima-and-saddle-points'
	},
	{
		id: 'convex-function',
		term: 'Convex function',
		definition: 'A bowl-shaped function, in which every local minimum is also the global minimum.',
		example: 'The cost of linear regression.',
		taught: '/unit-3/gradient-descent#local-minima-and-saddle-points'
	},
	{
		id: 'linear-regression',
		term: 'Linear regression',
		definition: 'A model that predicts a number with a weighted sum of the features.',
		example: 'Salary = 2.2 + 0.6 × years of experience.',
		taught: '/unit-4/linear-regression#linear-regression'
	},
	{
		id: 'multicollinearity',
		term: 'Multicollinearity',
		definition:
			'A strong relationship between two or more features, which makes the weights of a linear model unreliable.',
		example: 'Area in square feet and area in square metres.',
		taught: '/unit-4/linear-regression#single-and-multiple-variables'
	},
	{
		id: 'least-squares',
		term: 'Least squares',
		definition: 'The method that chooses the weights with the smallest sum of squared errors.',
		taught: '/unit-4/linear-regression#least-squares'
	},
	{
		id: 'regularisation',
		term: 'Regularisation',
		definition: 'Adding a penalty for large weights to the cost, to reduce overfitting.',
		example: 'Ridge and lasso.',
		taught: '/unit-4/regularisation#regularisation'
	},
	{
		id: 'lambda',
		term: 'Lambda (λ)',
		definition: 'The number that controls the strength of the penalty in regularisation.',
		example: 'λ = 0 means no penalty.',
		taught: '/unit-4/regularisation#regularisation'
	},
	{
		id: 'ridge',
		term: 'Ridge regression',
		definition: 'Linear regression with an L2 penalty: the sum of the squared weights.',
		taught: '/unit-4/regularisation#ridge-regression'
	},
	{
		id: 'lasso',
		term: 'Lasso regression',
		definition:
			'Linear regression with an L1 penalty: the sum of the absolute weights. It can make some weights exactly 0.',
		taught: '/unit-4/regularisation#lasso-regression'
	},
	{
		id: 'bayesian-linear-regression',
		term: 'Bayesian linear regression',
		definition:
			'Linear regression that gives a probability distribution for the weights and for each prediction.',
		taught: '/unit-4/bayesian-linear-regression#bayesian-linear-regression'
	},
	{
		id: 'discriminant-function',
		term: 'Discriminant function',
		definition:
			'A function that gives a score to a class. The class with the highest score is chosen.',
		example: 'g(x) = x₁ + 2x₂ − 6.',
		taught: '/unit-4/logistic-regression#discriminant-function'
	},
	{
		id: 'logistic-regression',
		term: 'Logistic regression',
		definition:
			'A classification model that gives the probability of a class with the sigmoid function.',
		example: 'The probability that a student passes, from the hours of study.',
		taught: '/unit-4/logistic-regression#logistic-regression'
	},
	{
		id: 'sigmoid',
		term: 'Sigmoid function',
		definition: 'An S-shaped function that changes any number into a value from 0 to 1.',
		example: 'σ(0) = 0.5.',
		taught: '/unit-4/logistic-regression#sigmoid-function'
	},
	{
		id: 'cross-entropy',
		term: 'Binary cross-entropy',
		definition:
			'The loss of logistic regression. It is large when the model is sure and wrong. Also called log loss.',
		taught: '/unit-4/logistic-regression#loss-function'
	},
	{
		id: 'one-vs-rest',
		term: 'One-vs-Rest (OvR)',
		definition:
			'A way to classify many classes by training one classifier for each class against all the others.',
		taught: '/unit-4/logistic-regression#more-than-two-classes'
	},
	{
		id: 'softmax',
		term: 'Softmax',
		definition: 'A function that changes a list of scores into probabilities that add up to 1.',
		example: 'Scores 2, 1 and 0 become 0.67, 0.24 and 0.09.',
		taught: '/unit-4/logistic-regression#more-than-two-classes'
	},
	{
		id: 'naive-bayes',
		term: 'Naive Bayes',
		definition:
			'A classifier that uses Bayes’ theorem and assumes that the features are independent given the class.',
		example: 'Spam filtering by words.',
		taught: '/unit-4/naive-bayes#naive-bayes-classifier'
	},
	{
		id: 'laplace-smoothing',
		term: 'Laplace smoothing',
		definition: 'Adding 1 to every count so that no probability is zero.',
		example: '0/5 becomes 1/8 for a feature with 3 values.',
		taught: '/unit-4/naive-bayes#zero-probability-problem'
	},
	{
		id: 'svm',
		term: 'Support vector machine (SVM)',
		definition:
			'A classifier that finds the hyperplane with the maximum margin between two classes.',
		taught: '/unit-4/support-vector-machines#support-vector-machine'
	},
	{
		id: 'margin',
		term: 'Margin',
		definition:
			'The width of the empty space between the two classes around the hyperplane of an SVM.',
		example: 'Margin = 2 ÷ the length of w.',
		taught: '/unit-4/support-vector-machines#key-terms'
	},
	{
		id: 'support-vector',
		term: 'Support vector',
		definition:
			'A training point closest to the hyperplane of an SVM. These points decide its position.',
		taught: '/unit-4/support-vector-machines#key-terms'
	},
	{
		id: 'slack-variable',
		term: 'Slack variable',
		definition:
			'A number that shows how far a point is inside the margin or on the wrong side in a soft margin SVM.',
		taught: '/unit-4/support-vector-machines#soft-margin-svm'
	},
	{
		id: 'kernel',
		term: 'Kernel',
		definition:
			'A function that gives the dot product of two points in a higher-dimensional space without calculating the new features.',
		example: 'The RBF kernel.',
		taught: '/unit-4/support-vector-machines#kernel-trick'
	},
	{
		id: 'decision-tree',
		term: 'Decision tree',
		definition:
			'A model that asks a series of questions about the features and ends in a leaf with the prediction.',
		example: 'If the outlook is overcast, play tennis.',
		taught: '/unit-4/decision-trees#decision-tree'
	},
	{
		id: 'information-gain',
		term: 'Information gain',
		definition: 'The entropy before a split minus the average entropy after it.',
		example: 'Outlook has a gain of 0.247 in the tennis data.',
		taught: '/unit-4/decision-trees#information-gain'
	},
	{
		id: 'gini',
		term: 'Gini index',
		definition:
			'A measure of how mixed the classes in a group are: 1 minus the sum of the squared class shares.',
		example: 'A pure group has a Gini index of 0.',
		taught: '/unit-4/decision-trees#gini-index'
	},
	{
		id: 'pruning',
		term: 'Pruning',
		definition: 'Making a decision tree smaller, to reduce overfitting.',
		taught: '/unit-4/decision-trees#stopping-and-pruning'
	},
	{
		id: 'random-forest',
		term: 'Random forest',
		definition:
			'An ensemble of decision trees that uses bootstrap samples and a random subset of features at each split.',
		taught: '/unit-4/random-forests#random-forest'
	},
	{
		id: 'bootstrap',
		term: 'Bootstrap sample',
		definition: 'A sample of the training data made by choosing rows at random with replacement.',
		example: 'From A, B, C we may get A, C, C.',
		taught: '/unit-4/random-forests#two-sources-of-randomness'
	},
	{
		id: 'oob-error',
		term: 'Out-of-bag error',
		definition:
			'The error of a forest, measured on the rows that each tree did not see in training.',
		taught: '/unit-4/random-forests#out-of-bag-error'
	},
	{
		id: 'underfitting',
		term: 'Underfitting',
		definition:
			'When a model is too simple to learn the pattern, so its error is high on both training and test data.',
		example: 'A straight line for curved data.',
		taught: '/unit-4/overfitting-cross-validation#underfitting-good-fit-and-overfitting'
	},
	{
		id: 'confusion-matrix',
		term: 'Confusion matrix',
		definition:
			'A table that counts true positives, false positives, false negatives and true negatives.',
		taught: '/unit-4/evaluation-metrics#confusion-matrix'
	},
	{
		id: 'precision',
		term: 'Precision',
		definition: 'Of the examples predicted as positive, the share that are really positive.',
		example: '40 of 50 emails marked as spam are spam: 0.8.',
		taught: '/unit-4/evaluation-metrics#classification-metrics'
	},
	{
		id: 'recall',
		term: 'Recall',
		definition:
			'Of the examples that are really positive, the share that the model found. Also called sensitivity.',
		example: '40 of 60 spam emails are found: 0.67.',
		taught: '/unit-4/evaluation-metrics#classification-metrics'
	},
	{
		id: 'f1-score',
		term: 'F1-score',
		definition: 'The harmonic mean of precision and recall.',
		taught: '/unit-4/evaluation-metrics#classification-metrics'
	},
	{
		id: 'roc-curve',
		term: 'ROC curve',
		definition:
			'A curve of the true positive rate against the false positive rate for all thresholds.',
		taught: '/unit-4/evaluation-metrics#threshold-and-roc-curve'
	},
	{
		id: 'auc',
		term: 'AUC',
		definition: 'The area under the ROC curve. 1 is perfect and 0.5 is no better than guessing.',
		taught: '/unit-4/evaluation-metrics#threshold-and-roc-curve'
	},
	{
		id: 'hyperparameter',
		term: 'Hyperparameter',
		definition: 'A setting of a learning algorithm that we choose before training.',
		example: 'K in KNN, or the depth of a tree.',
		taught: '/unit-4/hyperparameter-tuning#hyperparameters'
	},
	{
		id: 'hyperparameter-tuning',
		term: 'Hyperparameter tuning',
		definition: 'Finding the best values for the hyperparameters.',
		taught: '/unit-4/hyperparameter-tuning#hyperparameters'
	},
	{
		id: 'validation-set',
		term: 'Validation set',
		definition:
			'Data used to compare models and choose hyperparameters. It is separate from the test set.',
		taught: '/unit-4/hyperparameter-tuning#validation-set'
	},
	{
		id: 'grid-search',
		term: 'Grid search',
		definition: 'Trying all possible combinations of the given hyperparameter values.',
		example: '3 depths × 2 learning rates = 6 trials.',
		taught: '/unit-4/hyperparameter-tuning#grid-search'
	},
	{
		id: 'random-search',
		term: 'Random search',
		definition: 'Trying random combinations of hyperparameter values.',
		taught: '/unit-4/hyperparameter-tuning#random-search'
	},
	{
		id: 'bayesian-optimisation',
		term: 'Bayesian optimisation',
		definition: 'A tuning method that uses the results of earlier trials to choose the next one.',
		taught: '/unit-4/hyperparameter-tuning#bayesian-optimisation'
	},
	{
		id: 'early-stopping',
		term: 'Early stopping',
		definition: 'Stopping the training when the validation error starts to rise.',
		taught: '/unit-4/hyperparameter-tuning#early-stopping'
	},
	{
		id: 'interpretability',
		term: 'Interpretability',
		definition: 'How well a human can understand, explain and trust the predictions of a model.',
		example: 'The rules of a decision tree.',
		taught: '/unit-4/interpretability#interpretability'
	},
	{
		id: 'black-box',
		term: 'Black-box model',
		definition: 'A model whose reasons are hard to understand.',
		example: 'A deep neural network.',
		taught: '/unit-4/interpretability#interpretable-and-black-box-models'
	},
	{
		id: 'feature-importance',
		term: 'Feature importance',
		definition: 'A score that shows how much a model uses each feature.',
		taught: '/unit-4/interpretability#feature-importance'
	},
	{
		id: 'pdp',
		term: 'Partial dependence plot (PDP)',
		definition: 'A curve that shows how the average prediction changes when one feature changes.',
		taught: '/unit-4/interpretability#partial-dependence-plot-pdp'
	},
	{
		id: 'shap',
		term: 'SHAP values',
		definition: 'Numbers that show how much each feature adds to one prediction.',
		example: 'Glucose adds +1.60 to the risk score.',
		taught: '/unit-4/interpretability#shap-values'
	},
	{
		id: 'lime',
		term: 'LIME',
		definition:
			'A method that explains one prediction by fitting a simple model near that example.',
		taught: '/unit-4/interpretability#lime'
	},
	{
		id: 'base-learner',
		term: 'Base learner',
		definition: 'One of the models that are combined in an ensemble.',
		example: 'One decision tree in a random forest.',
		taught: '/unit-5/ensemble-learning#ensemble-learning'
	},
	{
		id: 'voting',
		term: 'Voting',
		definition: 'Combining the outputs of several learners with a (weighted) sum.',
		example: 'Three trees predict A, A and B. The answer is A.',
		taught: '/unit-5/ensemble-learning#voting'
	},
	{
		id: 'bagging',
		term: 'Bagging',
		definition:
			'Bootstrap aggregating: training the same type of learner on different bootstrap samples and taking a vote.',
		example: 'Random forest.',
		taught: '/unit-5/ensemble-learning#bagging'
	},
	{
		id: 'unstable-learner',
		term: 'Unstable algorithm',
		definition:
			'A learning algorithm whose model changes a lot when the training set changes a little.',
		example: 'Decision trees.',
		taught: '/unit-5/ensemble-learning#stable-and-unstable-algorithms'
	},
	{
		id: 'stacking',
		term: 'Stacking',
		definition: 'An ensemble in which another model learns how to combine the base models.',
		taught: '/unit-5/ensemble-learning#stacking'
	},
	{
		id: 'meta-model',
		term: 'Meta-model',
		definition: 'The model in stacking that learns from the predictions of the base models.',
		example: 'Logistic regression over a tree, an SVM and KNN.',
		taught: '/unit-5/ensemble-learning#stacking'
	},
	{
		id: 'boosting',
		term: 'Boosting',
		definition:
			'Training learners in sequence, where each one works on the mistakes of the previous ones.',
		example: 'AdaBoost.',
		taught: '/unit-5/boosting#boosting'
	},
	{
		id: 'weak-learner',
		term: 'Weak learner',
		definition: 'A learner with an error probability less than 1/2, a little better than guessing.',
		example: 'A tree with one split.',
		taught: '/unit-5/boosting#weak-and-strong-learners'
	},
	{
		id: 'strong-learner',
		term: 'Strong learner',
		definition: 'A learner whose error probability can be made as small as we want.',
		taught: '/unit-5/boosting#weak-and-strong-learners'
	},
	{
		id: 'decision-stump',
		term: 'Decision stump',
		definition: 'A decision tree with only one split.',
		example: 'Predict + if x is less than 2.5.',
		taught: '/unit-5/boosting#weak-and-strong-learners'
	},
	{
		id: 'adaboost',
		term: 'AdaBoost',
		definition:
			'Adaptive boosting: it uses the same training set again and gives more weight to the examples that were wrong.',
		taught: '/unit-5/boosting#adaboost'
	},
	{
		id: 'boosting-margin',
		term: 'Margin (boosting)',
		definition: 'The total vote for the correct class minus the largest vote for another class.',
		taught: '/unit-5/boosting#why-adaboost-works'
	},
	{
		id: 'k-means',
		term: 'K-means',
		definition:
			'A clustering algorithm that puts each point in the cluster with the nearest of K centroids.',
		taught: '/unit-5/k-means#k-means-clustering'
	},
	{
		id: 'reconstruction-error',
		term: 'Reconstruction error',
		definition: 'The sum of the squared distances from each point to its nearest centroid.',
		taught: '/unit-5/k-means#reconstruction-error'
	},
	{
		id: 'leader-cluster',
		term: 'Leader cluster algorithm',
		definition:
			'A clustering method that makes a new centroid when a point is far from all the existing ones.',
		taught: '/unit-5/k-means#choosing-the-starting-centroids'
	},
	{
		id: 'elbow-method',
		term: 'Elbow method',
		definition: 'Choosing the number of clusters where the curve of the error bends.',
		taught: '/unit-5/k-means#choosing-k'
	},
	{
		id: 'vector-quantisation',
		term: 'Vector quantisation',
		definition: 'Replacing each data point with the nearest value from a small set.',
		example: 'Showing an image with only 256 colours.',
		taught: '/unit-5/k-means#application-colour-quantisation'
	},
	{
		id: 'instance-based-learning',
		term: 'Instance-based learning',
		definition: 'Learning by storing the training examples and comparing new examples with them.',
		example: 'K-nearest neighbours.',
		taught: '/unit-5/k-nearest-neighbours#instance-based-learning'
	},
	{
		id: 'knn',
		term: 'K-nearest neighbours (KNN)',
		definition:
			'An algorithm that gives a new point the most common class of its K closest training examples.',
		taught: '/unit-5/k-nearest-neighbours#k-nearest-neighbours'
	},
	{
		id: 'lazy-learner',
		term: 'Lazy learner',
		definition:
			'An algorithm that only stores the data in training and does the work at prediction time.',
		example: 'KNN.',
		taught: '/unit-5/k-nearest-neighbours#lazy-learning'
	},
	{
		id: 'euclidean-distance',
		term: 'Euclidean distance',
		definition: 'The straight-line distance between two points.',
		example: 'From (1, 2) to (4, 6) it is 5.',
		taught: '/unit-5/k-nearest-neighbours#distance-measures'
	},
	{
		id: 'manhattan-distance',
		term: 'Manhattan distance',
		definition: 'The sum of the absolute differences between two points.',
		example: 'From (1, 2) to (4, 6) it is 7.',
		taught: '/unit-5/k-nearest-neighbours#distance-measures'
	},
	{
		id: 'hamming-distance',
		term: 'Hamming distance',
		definition: 'The number of features that are different between two examples.',
		taught: '/unit-5/k-nearest-neighbours#distance-measures'
	},
	{
		id: 'gmm',
		term: 'Gaussian mixture model (GMM)',
		definition: 'A model that describes data as a weighted sum of several Gaussian distributions.',
		taught: '/unit-5/gaussian-mixture-models#gaussian-mixture-model'
	},
	{
		id: 'mixing-coefficient',
		term: 'Mixing coefficient',
		definition: 'The share of one component in a mixture. All of them add up to 1.',
		taught: '/unit-5/gaussian-mixture-models#gaussian-mixture-model'
	},
	{
		id: 'latent-variable',
		term: 'Latent variable',
		definition: 'A hidden variable that we cannot see in the data.',
		example: 'The type of fruit, when we know only the weight.',
		taught: '/unit-5/gaussian-mixture-models#how-the-model-makes-a-point'
	},
	{
		id: 'em-algorithm',
		term: 'Expectation-maximisation (EM)',
		definition:
			'An algorithm for models with hidden variables. It repeats the E-step and the M-step.',
		taught: '/unit-5/gaussian-mixture-models#expectation-maximisation'
	},
	{
		id: 'responsibility',
		term: 'Responsibility',
		definition: 'The probability that a component of a mixture made a given point.',
		taught: '/unit-5/gaussian-mixture-models#e-step'
	}
];

export const glossaryById = new Map(glossary.map((g) => [g.id, g]));
