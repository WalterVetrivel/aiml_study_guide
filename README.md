# Foundations of AI and ML: study guide

**Read it online: [aiml-study-guide.pages.dev](https://aiml-study-guide.pages.dev)**

A free study guide for the undergraduate Foundations of AI and Machine Learning course. It covers the five units of the syllabus in simple English, with interactive diagrams, key points and a short quiz on every topic. It also has a printable revision sheet and worked problems for each unit, a bank of exam questions with sample answers for Part A and sample outlines for Part B, a quiz for each unit, and a custom quiz on the units a student chooses. The browser remembers the last topic, the quiz scores and the progress of a student. Students can sign in with their college account to have their progress on all their devices, and then their teachers can see it.

This guide helps students study. It does not replace the prescribed textbooks and class notes, which are the final word for exams.

## Built with

- [SvelteKit](https://svelte.dev/docs/kit) and Svelte 5, prerendered to static HTML with `@sveltejs/adapter-static`
- [mdsvex](https://github.com/pngwn/MDsveX) for topic pages written in Markdown (`.svx`)
- [temml](https://temml.org) to turn maths into MathML at build time
- d3-scale, d3-shape and d3-contour for chart maths; the charts themselves are plain SVG components
- [Three.js](https://threejs.org) for the 3D town of one mini-game, loaded only when it is on screen
- Lucide icons, stored with the site; the LinkedIn and GitHub icons are from [Feather](https://feathericons.com) (MIT License, Copyright (c) 2013-2023 Cole Bemis)
- Plein for headings and Satoshi for text, loaded from [Fontshare](https://www.fontshare.com); JetBrains Mono for code, stored with the site
- Google Sans and Google Sans Code, stored with the site, for symbols the other fonts lack and for when Fontshare cannot be reached
- Hosted on Cloudflare Pages, published by GitHub Actions

There are no analytics. For a reader who does not sign in, Fontshare is the only outside service: a visitor's browser asks it for the two fonts, so it sees their IP address. Signing in uses Google Firebase, and one script of Google's opens its window. Do not add the Plein or Satoshi files to this repository, because their licence does not allow sharing them. The site ships a strict Content Security Policy with Trusted Types, which allows Fontshare for fonts only.

## Run it locally

You need Node.js 22 or later.

```sh
npm install
npm run dev        # start the dev server at http://localhost:5173
npm run build      # build the static site into build/
npm run preview    # serve the built site at http://localhost:4173
npm run pdfs       # make the PDF of each revision sheet in build/pdf, after a build
```

## Checks

```sh
npm run check:secrets  # no keys, private files or college email addresses in the repository
npm run lint           # Prettier and ESLint
npm run check          # svelte-check (types)
npm run check:content  # no course codes anywhere; every <Term> is in the glossary; every topic has an introduction
npm run check:style    # colours and sizes come from the design tokens
npm run test:unit      # Vitest
npm run test:e2e       # Playwright: accessibility with axe, no sideways scroll at 320 px, navigation, quizzes and progress
npm run verify         # everything above except the e2e tests, then a build
```

Pull requests run all of these in the **Checks** workflow. There, the navigation and quiz tests also run in Firefox and in WebKit, the engine of Safari.

## Database rules

The [`firebase`](firebase) folder holds the rules for student sign-in and progress sync. `firestore.rules` decides who can read and change what. To check the rules in Google's emulator, use Node.js 24 and Java 21. No Firebase project or login is needed:

```sh
cd firebase
npm install
npm test
```

## Sign-in

Sign-in is optional, and nothing in the guide depends on it. The code is in `src/lib/account` and `src/lib/stores/session.svelte.ts`. The Firebase code is a separate file, which a browser downloads only when a reader signs in or is signed in already.

`PUBLIC_SIGN_IN` decides who sees it: `off` for nobody, `pilot` for browsers that opened the site once with `#pilot` at the end of the address, and `on` for everyone. If it is `off`, or a Firebase setting is missing, the site is built without sign-in and its security policy allows no address of Google's.

The browser always has its own copy of the progress, and `src/lib/stores/sync.svelte.ts` keeps the copy in the account the same. The teacher dashboard is in `src/routes/teacher` and `src/lib/teacher`. [MAINTENANCE.md](MAINTENANCE.md) says how to turn sign-in on and off, publish the rules, add teachers and remove data.

The tests of signing in use Google's emulators, so they need no Firebase project. Run `npm install` in the `firebase` folder first:

```sh
npm run test:account
```

## Keys and packages

This repository is public, so no key, password or real email address goes in a file. Settings go in the repository's Actions variables, and the publishing token in its `cloudflare` environment. `.env.example` lists the settings for trying sign-in on your own computer.

Packages cannot run scripts when they are installed, and npm waits until a version is a week old (`.npmrc`, with npm 11.10 or later for the wait). GitHub Actions are pinned to exact commits, and Dependabot proposes updates once a month.

## Deploying

Every push to `main` runs the **Publish** workflow:

1. It builds the site and makes the revision sheet PDFs with Chromium. The PDFs are not in the repository, so the download links work on the published site only.
2. It publishes the site to Cloudflare Pages (`cloudflare/publish.mjs`), and checks that the new address works. Only this job can read the Cloudflare token. `static/_headers` has the security headers.
3. It replaces the old address on GitHub Pages with pages that open the same page at the new one (`scripts/make-redirects.mjs`). They also offer to bring the progress that the browser saved there.

One-time setup: add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` to an environment called `cloudflare` that only `main` can use, and in **Settings > Pages** set **Source** to **GitHub Actions**.

## Project layout

```
src/
  lib/
    components/   layout, content (callouts, terms, key points), quiz, ui, unit pages
    data/         nav.ts (units, topics, order), introductions.ts, glossary.ts, labs.ts, videos.ts
    design/       tokens.css (every colour, size and time), base.css, code.css, motion.css, points.css, skeleton.css
    games/        the mini-games: dust-duty/, city-courier/, stick-detective/, dont-get-fired/, orchard-duel/, timetable-tamer/, cave-of-clues/, foggy-valley/, twenty-questions/ and pizza-hubs/ (the rules, levels and screens of a game), art/ (drawings), city/ (the 3D town), ui/ (controls, sounds, and the level, puzzle and result screens), games.ts (the list of games)
    examples/     one worked example per file, shown on its topic page and in Worked problems
    questions/    the question bank: bank.ts lists the questions, unit-N/ has one sample answer per file, sketches.ts draws the diagrams
    revision/     the key points of each topic, shown on its topic page and on the revision sheet
    templates/    Topic.svelte, the layout every topic page uses
    viz/          core (stepper, figure, sliders) and charts
  routes/         one folder per page; topic pages are .svx files
static/           favicon-<theme>.svg (the tab icon in the colour of each theme), theme-init.js (applies the saved theme before first paint), fonts.js (asks Fontshare for the fonts)
scripts/          check-content.mjs, check-style.mjs, make-pdfs.mjs, outlines.ts, screenshots.mjs
e2e/              Playwright tests
```

## Style

The look is flat: cards have no border and no shadow, and stand out from the page by colour alone. Only cards that can be clicked get a 2 px border, and only under the pointer (`.clickable` and `.opens` in `motion.css`). Every corner is 4 px (`--radius`). There are three colour themes, each with a light and a dark mode: _Autumn_ (orange and aubergine), the default, _Summer_ (green and blue), and _Winter_ (red, blue and near-black). In the code they are `sunset`, `meadow` and `sky`, the names that readers' browsers have saved. Change them in `tokens.css`; components never type in a colour, and `npm run check:style` checks this. It also finds gradients, which buttons and cards do not have. Unit tests check the contrast of all six sets of colours.

- Pale colours (`--first-tint`, `--second-tint`, `--note`) go behind `--ink` text. Strong colours (`--first-strong`, `--second-strong`) go behind `--on-strong` text. `--accent` follows the section: the first colour for Units 1 and 2, the second for Units 3 to 5.
- Right and wrong answers use `--correct` and `--incorrect`, and map colouring uses the `--map-` colours. These mean the same in every theme, so never use the first or second colour for them.
- In diagrams, solid second colour with a thick outline is the current step, pale second colour with a dashed outline is waiting, pale first colour is finished, solid first colour is the answer, and red with a dashed outline is removed. Use the outline as well as the colour.
- Movement is in `motion.css`. Take its times from the `--dur-` tokens and multiply its distances by `--move`. Reduce motion sets both to 0.
- A card that is a link has the class `lift`. The chosen item of a menu or a group of options is a block that slides, made by `marker` in `components/ui/marker.svelte.ts`. Every button has an icon.
- The splash screen (`pages/Splash.svelte`) opens each time the guide is entered at the home page. `theme-init.js` shows it before the first paint. Its scenery (`pages/Scenery.svelte`) then flies into the hero.
- A new page opens at its top. For a moment it is a skeleton (`skeleton.css` and `stores/pageTurn.svelte.ts`), so nobody sees it scroll.

See [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for how to write a topic page, and `/styleguide` on the running site for every component. `/styleguide/games` has the artwork of the games. It uses the `--art-` colours for real things, such as wood and leaves, and the theme colours for the rest.

## How to play a game

Every game has a How to play guide, which opens from the page of the game and from each level (`games/ui/HowToPlay.svelte`). `games/guides.ts` needs an entry for every game, so `npm run check` fails until a new game has one. To add it:

1. Write `guide.ts` in the folder of the game: two to four steps, the ways to win, the ways to lose, and what the second and third star are for. Name the levels when a rule is not the same in all of them, and take numbers from `rules.ts`.
2. Draw `GuidePicture.svelte` next to it: one picture of 400 by 250 for each step, and two of 400 by 150 for winning and losing. Use the drawings in `games/art/`, and hide the pictures from screen readers, because the text says the same.
3. Add the guide to `games/guides.ts`. The button, the pages, and the Win or lose and Stars pages come by themselves.
