/**
 * The settings of sign-in, from GitHub's variables when the site is built (.env.example
 * lists them). They are public: every browser gets them, and the database rules protect
 * the data. Without them the site is built without sign-in.
 */
const env = import.meta.env as Record<string, string | undefined>;

const settings = {
	apiKey: env.PUBLIC_FIREBASE_API_KEY,
	authDomain: env.PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: env.PUBLIC_FIREBASE_PROJECT_ID,
	appId: env.PUBLIC_FIREBASE_APP_ID
};

/** off: nowhere. pilot: in browsers that opened the site with #pilot once. on: for everyone. */
export const signIn: 'off' | 'pilot' | 'on' = !Object.values(settings).every(Boolean)
	? 'off'
	: env.PUBLIC_SIGN_IN === 'on' || env.PUBLIC_SIGN_IN === 'pilot'
		? env.PUBLIC_SIGN_IN
		: 'off';

export const firebaseConfig = settings as Record<keyof typeof settings, string>;

/** Only for the tests: Google's emulators on this computer, in place of the real Firebase */
export const emulator = env.PUBLIC_FIREBASE_EMULATOR === 'on';
