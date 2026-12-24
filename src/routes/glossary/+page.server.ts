import { glossaryUses } from '#lib/data/glossaryUses.server';

export const load = () => ({ uses: glossaryUses() });
