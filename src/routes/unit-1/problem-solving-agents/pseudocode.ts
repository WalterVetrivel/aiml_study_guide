/** Problem-solving and search skeletons from Russell and Norvig, chapter 3 */

export const simpleProblemSolving = `
function SIMPLE-PROBLEM-SOLVING-AGENT(percept) returns an action
  persistent: seq, an action sequence, initially empty
              state, some description of the current world state
              goal, a goal, initially null
              problem, a problem formulation
  state ← UPDATE-STATE(state, percept)
  if seq is empty then
    goal ← FORMULATE-GOAL(state)
    problem ← FORMULATE-PROBLEM(state, goal)
    seq ← SEARCH(problem)
    if seq = failure then return a null action
  action ← FIRST(seq)
  seq ← REST(seq)
  return action
`;

export const treeSearch = `
function TREE-SEARCH(problem) returns a solution, or failure
  initialise the frontier using the initial state of problem
  loop do
    if the frontier is empty then return failure
    choose a leaf node and remove it from the frontier
    if the node contains a goal state then return the corresponding solution
    expand the chosen node, adding the resulting nodes to the frontier
`;

export const graphSearch = `
function GRAPH-SEARCH(problem) returns a solution, or failure
  initialise the frontier using the initial state of problem
  initialise the explored set to be empty
  loop do
    if the frontier is empty then return failure
    choose a leaf node and remove it from the frontier
    if the node contains a goal state then return the corresponding solution
    add the node to the explored set
    expand the chosen node, adding the resulting nodes to the frontier
      only if not in the frontier or explored set
`;

export const childNode = `
function CHILD-NODE(problem, parent, action) returns a node
  return a node with
    STATE = problem.RESULT(parent.STATE, action)
    PARENT = parent
    ACTION = action
    PATH-COST = parent.PATH-COST + problem.STEP-COST(parent.STATE, action)
`;
