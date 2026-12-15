/** Informed search algorithms from Russell and Norvig, sections 3.5 and 3.6 */

export const bestFirst = `
function BEST-FIRST-SEARCH(problem, f) returns a solution, or failure
  node ← a node with STATE = problem.INITIAL-STATE, PATH-COST = 0
  frontier ← a priority queue ordered by f, with node as the only element
  explored ← an empty set
  loop do
    if EMPTY?(frontier) then return failure
    node ← POP(frontier)                // the node with the lowest f(n)
    if problem.GOAL-TEST(node.STATE) then return SOLUTION(node)
    add node.STATE to explored
    for each action in problem.ACTIONS(node.STATE) do
      child ← CHILD-NODE(problem, node, action)
      if child.STATE is not in explored or frontier then
        frontier ← INSERT(child, frontier)
      else if child.STATE is in frontier with a higher f then
        replace that frontier node with child
`;

export const greedy = `
function GREEDY-BEST-FIRST-SEARCH(problem) returns a solution, or failure
  return BEST-FIRST-SEARCH(problem, f) where f(n) = h(n)
`;

export const astar = `
function A*-SEARCH(problem) returns a solution, or failure
  return BEST-FIRST-SEARCH(problem, f) where f(n) = g(n) + h(n)

  // In detail:
  open ← a priority queue containing the start node, with g = 0 and f = h(start)
  closed ← an empty set
  loop do
    if open is empty then return failure
    n ← the node in open with the lowest f; remove it from open
    if n is a goal then return the path to n     // test on expansion, not generation
    add n to closed
    for each successor m of n do
      g' ← g(n) + c(n, m)
      if m is in closed then skip m
      if m is not in open then add m to open with g(m) = g' and parent n
      else if g' < g(m) then update g(m) = g' and parent n
      f(m) ← g(m) + h(m)
`;

export const rbfs = `
function RECURSIVE-BEST-FIRST-SEARCH(problem) returns a solution, or failure
  return RBFS(problem, MAKE-NODE(problem.INITIAL-STATE), ∞)

function RBFS(problem, node, f-limit) returns a solution, or failure and a new f-cost limit
  if problem.GOAL-TEST(node.STATE) then return SOLUTION(node)
  successors ← []
  for each action in problem.ACTIONS(node.STATE) do
    add CHILD-NODE(problem, node, action) into successors
  if successors is empty then return failure, ∞
  for each s in successors do      // update f with value from previous search, if any
    s.f ← max(s.g + s.h, node.f)
  loop do
    best ← the lowest f-value node in successors
    if best.f > f-limit then return failure, best.f
    alternative ← the second-lowest f-value among successors
    result, best.f ← RBFS(problem, best, min(f-limit, alternative))
    if result ≠ failure then return result
`;
