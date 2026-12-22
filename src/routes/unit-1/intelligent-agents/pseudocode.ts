/** The vacuum agent program from Russell and Norvig, chapter 2 */

export const reflexVacuum = `
function VACUUM-AGENT(location, status)
  if status = Dirty then return Suck
  else if location = A then return Right
  else if location = B then return Left
`;
