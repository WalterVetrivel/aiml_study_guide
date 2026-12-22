/** Arc consistency, simplified from Russell and Norvig, section 6.2 */

export const ac3 = `
function AC-3(csp)
  queue ← all the arcs in csp
  while queue is not empty do
    remove an arc (X, Y) from queue
    for each value x in the domain of X do
      if no value of Y satisfies the constraint with x then
        delete x from the domain of X
    if the domain of X is empty then return false     // no solution
    if a value was deleted then
      for each other neighbour Z of X do
        add the arc (Z, X) to queue
  return true
`;
