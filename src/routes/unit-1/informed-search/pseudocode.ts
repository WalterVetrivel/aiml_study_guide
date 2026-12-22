/** Informed search, simplified from the unit notes and Russell and Norvig, section 3.5 */

export const astar = `
function A-STAR(problem)
  put the start node in the open list, with g = 0
  while the open list is not empty do
    remove the node n with the lowest f(n) from the open list
    if n is the goal then return the path to n
    add n to the closed list
    for each successor m of n that is not in the closed list do
      cost ← g(n) + cost of the edge from n to m
      if m is new, or cost < g(m) then
        g(m) ← cost
        f(m) ← g(m) + h(m)
        add m to the open list, or update it
  return failure
`;
