import { topicQuestions } from '#lib/questions/load';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ route }) => ({
	examQuestions: await topicQuestions(route.id)
});
