/** Game search algorithms, simplified from Russell and Norvig, sections 5.2 and 5.3 */

export const minimax = `
function MINIMAX(state)
  if the game is over then return the utility of state
  if it is MAX's turn then
    return the maximum of MINIMAX(child) over all children
  if it is MIN's turn then
    return the minimum of MINIMAX(child) over all children
`;

export const alphaBeta = `
function ALPHA-BETA(state, α, β)          // start with α = −∞ and β = +∞
  if the game is over then return the utility of state
  if it is MAX's turn then
    v ← −∞
    for each child of state do
      v ← MAX(v, ALPHA-BETA(child, α, β))
      α ← MAX(α, v)
      if α ≥ β then stop checking children   // prune
    return v
  if it is MIN's turn then
    v ← +∞
    for each child of state do
      v ← MIN(v, ALPHA-BETA(child, α, β))
      β ← MIN(β, v)
      if α ≥ β then stop checking children   // prune
    return v
`;
