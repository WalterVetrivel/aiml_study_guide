/** Backtracking search for CSPs, simplified from the lecture notes and Russell and Norvig, sections 6.3 and 6.4 */

export const backtracking = `
function BACKTRACK(assignment)
  if every variable has a value then return assignment
  V ← a variable that has no value
  for each value d in the domain of V do
    if V = d satisfies the constraints then
      add V = d to assignment
      result ← BACKTRACK(assignment)
      if result is not failure then return result
      remove V = d from assignment
  return failure
`;

export const minConflicts = `
function MIN-CONFLICTS(csp, max_steps)
  current ← a complete assignment                // random, or a quick first guess
  for i = 1 to max_steps do
    if current breaks no constraint then return current
    V ← a random variable that is in conflict
    d ← the value of V with the fewest conflicts
    set V = d in current
  return failure
`;

export const forwardChecking = `
function FORWARD-CHECK(assignment)
  if every variable has a value then return assignment
  V ← a variable that has no value
  for each value d left in the domain of V do
    add V = d to assignment
    for each unassigned variable X connected to V do
      remove the values of X that do not fit with V = d
    if no domain is empty then                  // no domain wipe-out
      result ← FORWARD-CHECK(assignment)
      if result is not failure then return result
    remove V = d from assignment
    put back the values that were removed
  return failure
`;
