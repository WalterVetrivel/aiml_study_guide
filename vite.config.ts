import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { temml_math } from 'mdsvex/math';
import temml from 'temml';
import { outlines } from './scripts/outlines.ts';

/**
 * Maths is rendered to MathML at build time. Temml adds inline style
 * attributes, which a strict Content Security Policy blocks, so they are
 * removed here and the same rules live in base.css instead.
 */
const renderMath = temml_math(temml);
const math = (latex: string, info: Parameters<typeof renderMath>[1]) =>
	renderMath(latex, info).replace(/\sstyle="[^"]*"/g, '');

export default defineConfig({
	plugins: [
		outlines(),
		mdsvex({
			extensions: ['.svx'],
			heading_ids: true,
			math,
			templates: {
				default: '/src/lib/templates/Topic.svelte',
				part: '/src/lib/templates/PagePart.svelte'
			},
			// Worked examples and key points are pieces that pages include, not pages
			select_template: (filename) => (filename?.includes('/src/lib/') ? 'part' : undefined)
		}),
		sveltekit({
			extensions: ['.svelte', '.svx'],
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ strict: true, fallback: '404.html' }),
			paths: {
				// Set to /aiml_study_guide by the GitHub Pages workflow
				base: (process.env.BASE_PATH ?? '') as '' | `/${string}`
			},
			prerender: {
				handleMissingId: 'fail'
			},
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					// Plein and Satoshi: Fontshare's list of font files, then the files
					'style-src': ['self', 'https://api.fontshare.com'],
					// Only SvelteKit's screen-reader route announcer, by exact hash.
					// base.css hides it too, in case a future version changes the string.
					'style-src-attr': [
						'unsafe-hashes',
						'sha256-S8qMpvofolR8Mpjy4kQvEm7m1q8clzU4dfDH0AmvZjo='
					],
					'img-src': ['self', 'data:'],
					'font-src': ['self', 'https://cdn.fontshare.com'],
					'connect-src': ['self'],
					'object-src': ['none'],
					'base-uri': ['self'],
					'form-action': ['self'],
					'require-trusted-types-for': ['script'],
					'trusted-types': ['svelte-trusted-html']
				}
			}
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}', 'scripts/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
