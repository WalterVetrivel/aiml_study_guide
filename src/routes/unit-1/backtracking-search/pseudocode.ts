/** Backtracking search for CSPs, from Russell and Norvig, section 6.3, and the lecture notes */

export const backtracking = `
function BACKTRACKING-SEARCH(csp) returns a solution, or failure
  return BACKTRACK({ }, csp)

function BACKTRACK(assignment, csp) returns a solution, or failure
  if assignment is complete then return assignment
  var ← SELECT-UNASSIGNED-VARIABLE(csp)
  for each value in ORDER-DOMAIN-VALUES(var, assignment, csp) do
    if value is consistent with assignment then
      add {var = value} to assignment
      inferences ← INFERENCE(csp, var, value)
      if inferences ≠ failure then
        add inferences to assignment
        result ← BACKTRACK(assignment, csp)
        if result ≠ failure then
          return result
    remove {var = value} and inferences from assignment
  return failure
`;

export const forwardChecking = `
function FC-CHECK(C, x) returns ok or DWO
  // C is a constraint whose variables are all assigned except x
  for each d in CurDom[x] do
    if x = d, with the earlier assignments in the scope of C, falsifies C then
      remove d from CurDom[x]
  if CurDom[x] is empty then return DWO   // domain wipe-out
  return ok

function FC(level)
  if all variables are assigned then return the assignment
  V ← PICK-UNASSIGNED-VARIABLE()
  for each d in CurDom[V] do
    Value[V] ← d
    DWO-occurred ← false
    for each constraint C over V with exactly one unassigned variable X do
      if FC-CHECK(C, X) = DWO then
        DWO-occurred ← true
        break
    if not DWO-occurred then FC(level + 1)
    restore all values pruned by FC-CHECK
  return
`;

export const minConflicts = `
function MIN-CONFLICTS(csp, max-steps) returns a solution or failure
  inputs: csp, a constraint satisfaction problem
          max-steps, the number of steps allowed before giving up
  current ← an initial complete assignment for csp
  for i = 1 to max-steps do
    if current is a solution for csp then return current
    var ← a randomly chosen conflicted variable from csp.VARIABLES
    value ← the value v for var that minimizes CONFLICTS(var, v, current, csp)
    set var = value in current
  return failure
`;
