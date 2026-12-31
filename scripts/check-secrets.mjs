#!/usr/bin/env node
/**
 * Fails when a key, a password or a real college email address is in a file that Git tracks.
 * The repository is public. Settings go in GitHub's variables and secrets, never in a file.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Made-up people that tests and examples may use, before the @ */
const MADE_UP =
	/^(student|classmate|teacher|newcomer|someone|other|example|new-[a-z]+|\$\{[^}]*\})$/i;

const KINDS = [
	{ name: 'a Google or Firebase key', test: /\bAIza[\w-]{35}/ },
	{ name: 'a Google client secret', test: /\bGOCSPX-[\w-]{20,}/ },
	{ name: 'a Google login token', test: /\b(ya29\.|1\/\/0)[\w-]{20,}/ },
	{ name: 'a private key', test: /-----BEGIN [A-Z ]*PRIVATE KEY/ },
	{ name: 'a service account file', test: /"type"\s*:\s*"service_account"/ },
	{ name: 'a GitHub token', test: /\b(gh[pousr]_\w{30,}|github_pat_\w{30,})/ },
	{
		// Firebase keeps names that begin with demo- for its emulators
		name: 'a value for a secret setting',
		test: /\b(CLOUDFLARE_API_TOKEN|CLOUDFLARE_ACCOUNT_ID|PUBLIC_FIREBASE_\w+)["']?\s*[=:]\s*["']?(?!\$|demo-)[\w-]{8,}/
	}
];

/**
 * What must not be public in one file, as "line: what it is". Never repeats the secret itself.
 * @param {string} text
 */
export function findSecrets(text) {
	return text.split('\n').flatMap((line, i) => {
		const found = KINDS.filter((kind) => kind.test.test(line)).map((kind) => kind.name);
		for (const [, person] of line.matchAll(/([\w.%+${}-]+)@kiot\.ac\.in\b(?!\.)/gi))
			if (!MADE_UP.test(person)) found.push('a college email address');
		return found.map((name) => `${i + 1}: ${name}`);
	});
}

/**
 * Files that must not be in the repository, whatever they hold
 * @param {string} file
 */
export const isPrivateFile = (file) =>
	/(^|\/)(\.env(?!\.example$)[^/]*|\.dev\.vars[^/]*|service-?account[^/]*\.json|[^/]*-firebase-adminsdk-[^/]*\.json)$/i.test(
		file
	);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const root = fileURLToPath(new URL('..', import.meta.url));
	const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
		.split('\0')
		.filter(Boolean);
	const problems = files.flatMap((file) => [
		...(isPrivateFile(file) ? [`${file}: must not be in the repository`] : []),
		...findSecrets(readFileSync(`${root}/${file}`, 'utf8')).map((found) => `${file}:${found}`)
	]);
	if (problems.length) {
		console.error(problems.join('\n'));
		console.error(
			'\nThis repository is public. Take these out, and replace any key that was pushed.'
		);
		process.exit(1);
	}
	console.log(`No keys or college email addresses in ${files.length} files.`);
}
