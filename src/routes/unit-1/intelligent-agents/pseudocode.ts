/** Agent programs from Russell and Norvig, chapter 2, in plain pseudocode */

export const tableDriven = `
function TABLE-DRIVEN-AGENT(percept) returns an action
  persistent: percepts, a sequence, initially empty
              table, a table of actions, indexed by percept sequences, fully specified
  append percept to the end of percepts
  action ← LOOKUP(percepts, table)
  return action
`;

export const reflexVacuum = `
function REFLEX-VACUUM-AGENT([location, status]) returns an action
  if status = Dirty then return Suck
  else if location = A then return Right
  else if location = B then return Left
`;

export const simpleReflex = `
function SIMPLE-REFLEX-AGENT(percept) returns an action
  persistent: rules, a set of condition-action rules
  state ← INTERPRET-INPUT(percept)
  rule ← RULE-MATCH(state, rules)
  action ← rule.ACTION
  return action
`;

export const modelBased = `
function MODEL-BASED-REFLEX-AGENT(percept) returns an action
  persistent: state, the agent's current idea of the world state
              transition model, how the next state depends on the current state and action
              sensor model, how the world state is reflected in the agent's percepts
              rules, a set of condition-action rules
              action, the most recent action, initially none
  state ← UPDATE-STATE(state, action, percept, transition model, sensor model)
  rule ← RULE-MATCH(state, rules)
  action ← rule.ACTION
  return action
`;
