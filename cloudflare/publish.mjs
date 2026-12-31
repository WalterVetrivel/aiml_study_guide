/**
 * Publishes a built site to Cloudflare Pages, and makes the project the first time.
 * GitHub runs it: node publish.mjs project folder
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const [project, folder] = process.argv.slice(2);
const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, GITHUB_OUTPUT } = process.env;
if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_API_TOKEN)
	throw new Error('Add both Cloudflare secrets to the "cloudflare" environment of the repository');

const wrangler = (...args) =>
	execFileSync('npx', ['--no-install', 'wrangler', 'pages', ...args], { stdio: 'inherit' });

/** The project, or nothing if there is none with this name */
async function find() {
	const response = await fetch(
		`https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/pages/projects/${project}`,
		{ headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}` } }
	);
	if (response.status === 404) return;
	const { result, errors } = await response.json();
	if (!response.ok) throw new Error(`Cloudflare: ${response.status} ${JSON.stringify(errors)}`);
	return result;
}

if (!(await find())) wrangler('project', 'create', project, '--production-branch', 'main');
wrangler('deploy', folder, '--project-name', project, '--branch', 'main', '--commit-dirty=true');

// Cloudflare adds letters to the address when another site has the name
const site = `https://${(await find()).subdomain}`;
console.log(`Published at ${site}`);
if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `site=${site}\n`);
