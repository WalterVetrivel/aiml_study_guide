import type { Component } from 'svelte';
import {
	BookA,
	FileQuestionMark,
	FlaskConical,
	Info,
	ListChecks,
	NotebookPen,
	ScrollText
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
	{ path: '/quiz', label: 'Master quiz', icon: ListChecks },
	{ path: '/questions', label: 'Question bank', icon: FileQuestionMark },
	{ path: '/glossary', label: 'Glossary', icon: BookA }
];

export const labsLink: ExtraLink = { path: '/labs', label: 'Lab exercises', icon: FlaskConical };
export const aboutLink: ExtraLink = { path: '/about', label: 'About this guide', icon: Info };

/** All of them, in the order of the footer */
export const extraLinks: ExtraLink[] = [...studyTools, labsLink, aboutLink];
