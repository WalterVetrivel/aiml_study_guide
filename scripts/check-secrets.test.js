import { describe, expect, it } from 'vitest';
import { findSecrets, isPrivateFile } from './check-secrets.mjs';

// Put together here, so that this file does not hold anything that looks like a real one
const college = '@kiot' + '.ac.in';
const key = 'AI' + 'za' + 'x'.repeat(35);

describe('findSecrets', () => {
	it.each([
		['a Firebase key', `apiKey: "${key}"`],
		['a client secret', 'GOC' + 'SPX-' + 'x'.repeat(28)],
		['a private key', '-----BEGIN ' + 'PRIVATE KEY-----'],
		['a service account', '{ "type": ' + '"service_account" }'],
		['a Cloudflare token', 'CLOUDFLARE_API_' + 'TOKEN=' + 'x'.repeat(40)],
		['a Firebase setting', 'PUBLIC_FIREBASE_' + 'PROJECT_ID=my-project-1'],
		['a college email', `Write to anitha.r${college}`]
	])('finds %s', (_, text) => {
		expect(findSecrets(`first line\n${text}`)).toEqual([expect.stringMatching(/^2: /)]);
	});

	it('does not repeat the secret', () => {
		expect(findSecrets(key).join()).not.toContain(key);
	});

	it('allows empty settings, references to GitHub settings and made-up people', () => {
		const text = [
			'PUBLIC_FIREBASE_API_KEY=',
			"PUBLIC_FIREBASE_PROJECT_ID: 'demo-study-guide'",
			'PUBLIC_FIREBASE_API_KEY: ${{ vars.PUBLIC_FIREBASE_API_KEY }}',
			'apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}',
			`student${college}`,
			`the address ends in ${college}`
		].join('\n');
		expect(findSecrets(text)).toEqual([]);
	});
});

describe('isPrivateFile', () => {
	it('refuses files of settings and keys', () => {
		for (const file of ['.env', '.env.local', 'firebase/.env', 'x-firebase-adminsdk-1.json'])
			expect(isPrivateFile(file), file).toBe(true);
	});
	it('allows the example', () => {
		expect(isPrivateFile('.env.example')).toBe(false);
	});
});
