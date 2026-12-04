# Writing a topic page

Topic pages are Markdown files (`.svx`) processed by mdsvex. They use the `Topic.svelte` template automatically.

## Where a page goes

1. Find the topic in `src/lib/data/nav.ts`. Its unit and slug give the path, for example `src/routes/unit-1/uninformed-search/+page.svx`.
2. When the page is finished, change the topic's `status` from `'planned'` to `'ready'`. Only ready topics appear in links, previous/next and the concept map.

## Frontmatter

```yaml
---
id: t04
---
```

The `id` links the page to its entry in `nav.ts`. The title, summary, unit and textbook references come from there. Add `title`, `summary` or `refs` to the frontmatter only to override them.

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
4. `<Quiz>` last.

Every algorithm has an interactive `Figure` with a step-through or chart, and a table alternative.

## Language

- Use the terminology of the textbooks and the unit notes. Do not invent new names for ideas they already name, for example write "frontier", "goal test" and "transition model" as the textbook does.
- Headings are short, plain labels for what the section holds, such as "Uninformed search strategies" or "Properties of BFS". Do not write headings as questions or as sentences that lead into the next section, such as "Why this matters" or "Putting it all together".

- Short sentences, one idea per paragraph, simple words. Most readers speak English as a second language.
- Keep the full technical depth. A topic may feed several 16-mark answers.
- Bold the keywords an examiner looks for.
- Wrap glossary words in `<Term id="...">` the first time they appear. `npm run check:content` fails if the id is not in `src/lib/data/glossary.ts`.
- No course codes anywhere. The content check fails on anything that looks like one.
- No em dashes, emoji, exclamation marks or filler phrases.

## Sources

Textbooks first, then the unit notes, then other sources. Textbook sections are listed in each topic's `refs` in `nav.ts`.
