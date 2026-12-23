import { unitSections } from '#lib/data/unitSections.server';

export const load = () => ({ sections: unitSections(5) });
