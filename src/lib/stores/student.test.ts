import { describe, expect, it } from 'vitest';
import { NAME_LENGTH, toName } from './student.svelte';

describe('the name of the reader', () => {
	it.each([null, 3, {}, ['Asha'], '   ', '\n\t'])('is empty for %j', (saved) => {
		expect(toName(saved)).toBe('');
	});

	it('is one line without extra spaces', () => {
		expect(toName('  Asha \n  Devi ')).toBe('Asha Devi');
		expect(toName('அன்பு')).toBe('அன்பு');
	});

	it('is cut when it is too long', () => {
		expect(toName('a'.repeat(99))).toHaveLength(NAME_LENGTH);
	});
});
