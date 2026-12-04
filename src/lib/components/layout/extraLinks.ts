import type { Component } from 'svelte';
import { BookA, FileQuestionMark, FlaskConical, Info, Map } from '@lucide/svelte';

/** Site pages that are not units or topics, in the order they appear in the sidebar and footer */
export interface ExtraLink {
	path: string;
	label: string;
	icon: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
}

export const extraLinks: ExtraLink[] = [
	{ path: '/syllabus', label: 'Syllabus map', icon: Map },
	{ path: '/glossary', label: 'Glossary', icon: BookA },
	{ path: '/questions', label: 'Question bank', icon: FileQuestionMark },
	{ path: '/labs', label: 'Labs', icon: FlaskConical },
	{ path: '/about', label: 'About this guide', icon: Info }
];
