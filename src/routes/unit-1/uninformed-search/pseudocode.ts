/** Uninformed search algorithms, simplified from the unit notes and Russell and Norvig, section 3.4 */

export const bfs = `
function BFS(problem)
  put the start node in a queue and mark it as visited
  while the queue is not empty do
    remove the first node from the queue
    if the node is a goal then return the solution
    for each successor of the node do
      if the successor is not visited then
        mark it as visited and add it to the end of the queue
  return failure
`;

export const dfs = `
function DFS(problem)
  put the start node on a stack
  while the stack is not empty do
    remove the top node from the stack
    if the node is a goal then return the solution
    if the node is not visited then
      mark it as visited
      add its unvisited successors, with the first one on top
  return failure
`;

export const dls = `
function DLS(node, limit)
  if the node is a goal then return the solution
  if limit = 0 then return cutoff
  for each successor of the node do
    result ← DLS(successor, limit − 1)
    if result is a solution then return result
  if any result was cutoff then return cutoff
  return failure
`;

export const ucs = `
function UCS(problem)
  put the start node in a priority queue, with g = 0
  while the queue is not empty do
    remove the node n with the lowest g(n) from the queue
    if n is a goal then return the path to n
    add n to the explored set
    for each successor m of n that is not in the explored set do
      cost ← g(n) + cost of the step from n to m
      if m is not in the queue, or cost < g(m) then
        g(m) ← cost
        add m to the queue, or update it
  return failure
`;

export const ids = `
function IDS(problem)
  for limit ← 0, 1, 2, ... do
    result ← DLS(start node, limit)
    if result is not cutoff then return result
`;
