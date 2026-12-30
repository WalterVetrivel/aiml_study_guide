# Writing a topic page

Topic pages are Markdown files (`.svx`) processed by mdsvex. They use the `Topic.svelte` template automatically.

## Where a page goes

1. Find the topic in `src/lib/data/nav.ts`. Its unit and slug give the path, for example `src/routes/unit-1/uninformed-search/+page.svx`.
2. When the page is finished, change the topic's `status` from `'planned'` to `'ready'`. Only ready topics appear in links and previous/next. The unit page lists the page's `##` and `###` headings by itself.

## Frontmatter

```yaml
---
id: t04
---
```

The `id` links the page to its entry in `nav.ts`. The title, summary, unit and textbook references come from there. Add `title`, `summary` or `refs` to the frontmatter only to override them.

### Introduction and outcomes

The top of the page has a short introduction, a list called "After this page you can", and links to the sections. Write the first two in `src/lib/data/introductions.ts`, under the id of the topic. The links come from the `##` headings of the page.

- The introduction is two sentences: what the topic is, and what the page covers.
- Give three to five outcomes. Each one starts with a verb, such as Define, Calculate, Trace or Compare, and the page must teach it.

`npm run check:content` fails when a ready topic has no introduction or outcomes.

### Further reading

Every topic page ends with a **Further reading** section. It lists the textbook sections from `refs` in `nav.ts`, the lab exercise on the topic, if there is one, and the outside links. Some topics have good outside reading. List it in the frontmatter. Leave the list out when there is nothing worth adding.

```yaml
---
id: t01
reading:
  - title: Computing Machinery and Intelligence
    source: A. M. Turing, Mind (1950)
    note: The paper that proposed the imitation game.
    url: https://academic.oup.com/mind/article/LIX/236/433/986238
---
```

### Related videos

Videos are chosen by the course teacher only. Do not add videos when writing a page.

All videos live in one file, `src/lib/data/videos.ts`, listed by topic id. Add an entry to a topic's list and its page shows the videos in **Further reading**; no page needs editing. The file has a copy-ready example at the top.

```ts
export const topicVideos: Record<string, ExternalLink[]> = {
	t04: [
		{
			title: 'Breadth-first search, step by step',
			source: 'Channel or course name',
			note: 'Optional one-line note.',
			url: 'https://www.youtube.com/watch?v=...'
		}
	]
};
```

### Links between pages

Write `<a href={href('/unit-4/naive-bayes')}>naive Bayes</a>` and import `href` from `#lib/paths`. A Markdown link such as `[naive Bayes](/unit-4/naive-bayes)` breaks on GitHub Pages, where the site is in a sub-folder. `npm run check:content` finds these.

### Rules for outside links

- Links must use `https://`. Others are dropped.
- Links open in a new tab with `rel="noopener noreferrer"`.
- Prefer stable sources: textbook sites, university courses, original papers and official channels. Check each link works before adding it.
- Pages link to videos only. Do not embed them, because the Content Security Policy blocks third-party frames.

## mdsvex syntax (it is not standard Markdown)

| You want      | Write                                   | Not                                |
| ------------- | --------------------------------------- | ---------------------------------- |
| **Bold**      | `*bold*`                                | `**bold**` (this nests bold twice) |
| _Italic_      | `_italic_`                              |                                    |
| Inline maths  | ``$`f(n) = g(n) + h(n)`$``              | `$...$`                            |
| Display maths | a fenced block with the `math` language |                                    |

Curly braces `{ }` run Svelte code. Do not use them in plain text; write them inside code spans or maths instead.

Svelte blocks such as `{#snippet}` do not work inside Markdown. Put that markup in a small `.svelte` file next to the page and import it.

## Page structure

1. Sections with `##` headings, in teaching order. Each idea gets a definition, an everyday example and a topic example.
2. An **In short** callout at the end of long sections.
3. `<KeyPoints>` near the end.
4. `<Formulas>` after the key points, if the topic has formulas.
5. `<ExamQuestions />` after them, if `src/lib/questions/bank.ts` has a question for the topic.
6. `<Quiz>` last in the Markdown.
7. The games of the topic and Further reading appear after the quiz by themselves.

The page starts with its introduction, so do not repeat it at the top of the Markdown.

Every algorithm has an interactive `Figure` with a step-through or chart, and a table alternative.

## Language

- Use the terminology of the unit notes and the textbooks. Do not invent new names for ideas they already name, for example write "frontier", "goal test" and "transition model" as the textbook does.
- Headings are short, plain labels for what the section holds, such as "Uninformed search strategies" or "Properties of BFS". Do not write headings as questions or as sentences that lead into the next section, such as "Why this matters" or "Putting it all together".

- English is not the first language of most readers. Use short sentences, common words and one idea per sentence. Avoid idioms.
- Keep pages short. Aim for 1,000 to 1,500 words of reading, not counting the quiz. Cut a detail if the notes and slides do not teach it and students do not need it to understand the topic.
- Keep the important keywords and definitions from the notes and slides, in their exact form. Explain each one in simple words.
- Prefer a small table, a list or a worked example to a long paragraph. Use the examples from the notes and slides first.
- Write algorithms as numbered steps or short pseudocode in plain words.
- Bold the keywords an examiner looks for.
- Wrap glossary words in `<Term id="...">` the first time they appear. `npm run check:content` fails if the id is not in `src/lib/data/glossary.ts`.
- No course codes anywhere. The content check fails on anything that looks like one.
- No em dashes, emoji, exclamation marks or filler phrases.

## Worked examples

Each worked example is one file in `src/lib/examples/unit-N/<name>.svx`. The topic page imports it and shows it under its own `###` heading, so the text is written only once.

- Frontmatter: `title`, `topic` (the topic id) and `section` (the id of the heading above it on the topic page).
- Put every part in `<ExamplePart kind="...">`, in this order: `question`, `method`, `derivation` (when a formula needs one), `steps`, then the figure, `check` (optional) and `answer`.
- Steps are numbered, with one calculation in each. Put the numbers into the formula before you give the result.
- Put everything after the question inside `<Solution>`. The topic page shows it straight away, and the Worked problems page keeps it closed.
- The question must make sense by itself on the Worked problems page. If it needs a table or a graph from another part of the topic page, add it inside the question with `<Given>`. Only the Worked problems page shows it. `src/lib/examples/given` has the data that several examples share.
- Draw a figure from the numbers of the example, and give the same information as text or a table.
- Show the example from the notes first. Keep other correct examples after it.
- Add a test for every numeric answer in `src/lib/examples/unit-N/examples.test.ts`.

## Part A questions

`src/lib/questions/bank.ts` lists the Part A questions of every unit, with the topic section that teaches each one. The sample answer to question 3 of Unit 1 is `src/lib/questions/unit-1/a3.svx`. The unit page of the question bank and the topic page both use these files, so an answer is written only once.

- Write an answer that fits in 10 handwritten lines on an A4 page. A diagram is extra. `bank.test.ts` counts the lines.
- Start with the definition. Then give an example, and a diagram if it helps.
- When the question asks for a list, advantages or disadvantages, write a short sentence for each item, not only a keyword.
- For a problem, name the concept, write the formula, put in the numbers, show the steps and give the final answer.
- Use the wording of the unit notes and the textbooks for definitions and keywords.
- The answers are samples only. `<SampleWarning />` says so on every page that shows them. Never say how the marks are divided, how many marks a question has, or which exam asked it.
- Diagrams are data in `sketches.ts`, drawn by `<Sketch>`. Keep them at most 340 wide, and simple enough to copy by hand.

## Part B questions

`partB` in `src/lib/questions/bank.ts` lists the Part B questions (`u1-b3`) of every unit. The important problems are the last ones. Each one has a sample outline, such as `src/lib/questions/unit-1/b3.svx`. An outline is a plan, never a full answer.

- Start with one or two sentences that say what the question asks for.
- Then put each part in `<OutlinePart kind="...">`, in this order: `definitions`, `cover`, `formulas` (if there are any), `diagrams` and `examples`.
- Number the sub-topics in `cover` in the order to write them, with the length of each, such as "(1½ pages)". The lengths add up to 5 pages.
- For a problem, the first sub-topics are the general definitions of the topic. Then plan the solution, and link to the worked example.
- Link to the section that teaches each sub-topic with `<See at="t02#properties-of-task-environments">`. `bank.test.ts` checks that the section exists.

## Quiz questions

The questions of a topic are in `quiz.ts` next to its page. The master quiz at `/quiz` uses the same questions.

- Each question must make sense by itself, because the master quiz shows it without its topic page. Name the algorithm, the network or the data that it is about.
- Do not refer to an option by its letter or its position. The master quiz shows the options in a new order each time.
- Give each question a `section`, so that a student can go to the part that teaches it.
- Keep at least 75 questions in each unit, so that a quiz of 50 questions on one unit is different each time.

## Key points

The key points of a topic are in `src/lib/revision/unit-N/<slug>.svx`, as a short list. Write it as a plain Markdown list; the style adds a tick to each point. When the topic has formulas, put them in `<slug>.formulas.svx` in the same folder, also as a list. The topic page shows them in their own section, inside `<Formulas>`. The topic page shows this file inside `<KeyPoints>`, and the unit's revision sheet shows it with the other topics. The PDF is made from the sheet, so there is nothing else to edit. Keep tables to four short columns, so that they fit the printed page.

## Lab pages

Each lab exercise is a page at `src/routes/labs/<slug>/+page.svx`. Its frontmatter has one line, `lab: <slug>`. The title, notebook, datasets and linked topics come from `src/lib/data/labs.ts`.

- Sections: Aim, Algorithm, Program (one or more), Result, Key points.
- Put each part of the program in `<Code>` with a `python` fence, and each output in `<Output>` with a `text` fence. For a plot, use `<Output src={plot1} alt="..." width={...} height={...} />` and describe what the plot shows in `alt`.
- The template adds the note that asks students to write the code themselves first. It is in `LabNote.svelte`, and the Labs page shows it too. Do not repeat it in the page.
- Copy the code and outputs from the notebooks in the lab repository without changes. If a notebook changes, update the page too.

## Sources

The unit notes and slides come first. They decide what a page covers, how deep it goes and which examples it uses. The textbooks come second: use them to check that everything is correct and to fill small gaps. Do not reproduce them. Put useful extra detail from a textbook in a short `<Expandable>`, or leave it out. Textbook sections are listed in each topic's `refs` in `nav.ts`.
