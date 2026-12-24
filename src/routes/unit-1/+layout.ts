import { topicQuestions } from '#lib/questions/load';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ route }) => ({
	twoMarks: await topicQuestions(route.id)
});
