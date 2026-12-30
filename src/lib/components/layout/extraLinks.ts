import type { Component } from 'svelte';
import {
	BookA,
	FileQuestionMark,
	FlaskConical,
	Gamepad2,
	Info,
	ListChecks,
	NotebookPen,
	ScrollText,
	Trophy
} from '@lucide/svelte';

/** Site pages that are not units or topics */
export interface ExtraLink {
	path: string;
	label: string;
	icon: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
}

/** The Study tools section of the sidebar */
export const studyTools: ExtraLink[] = [
	{ path: '/revision', label: 'Revision sheets', icon: ScrollText },
	{ path: '/problems', label: 'Worked problems', icon: NotebookPen },
	{ path: '/quiz', label: 'Quizzes', icon: ListChecks },
	{ path: '/questions', label: 'Question bank', icon: FileQuestionMark },
	{ path: '/glossary', label: 'Glossary', icon: BookA },
	{ path: '/games', label: 'Games', icon: Gamepad2 }
];

/** What each unit has besides its topics, in the sidebar and on the home page */
export const unitLinks = (slug: string): ExtraLink[] => [
	{ path: `/quiz/${slug}`, label: 'Unit quiz', icon: ListChecks },
	{ path: `/revision/${slug}`, label: 'Revision sheet', icon: ScrollText },
	{ path: `/questions/${slug}`, label: 'Question bank', icon: FileQuestionMark }
];

/** Beside Home in the sidebar, and in the top bar */
export const progressLink: ExtraLink = { path: '/progress', label: 'Your progress', icon: Trophy };
export const labsLink: ExtraLink = { path: '/labs', label: 'Lab exercises', icon: FlaskConical };
export const aboutLink: ExtraLink = { path: '/about', label: 'About this guide', icon: Info };

/** All of them, in the order of the footer */
export const extraLinks: ExtraLink[] = [...studyTools, labsLink, progressLink, aboutLink];
