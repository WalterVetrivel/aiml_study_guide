import { questionCounts } from '#lib/data/questions.server';

export const load = () => ({ counts: questionCounts() });
