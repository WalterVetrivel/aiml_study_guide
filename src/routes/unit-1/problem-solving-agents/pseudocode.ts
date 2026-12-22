/** The search steps shared by every search algorithm, simplified from Russell and Norvig, section 3.3 */

export const graphSearch = `
function GRAPH-SEARCH(problem)
  put the initial state in the frontier
  the explored set is empty
  loop do
    if the frontier is empty then return failure
    remove a node from the frontier
    if the node is a goal state then return the solution
    add the node to the explored set
    expand the node
    add its new child nodes to the frontier
`;
