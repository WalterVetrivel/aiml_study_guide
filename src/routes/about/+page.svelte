<script lang="ts">
	import { BOOKS, SITE_NAME } from '#lib/data/nav';
</script>

<svelte:head>
	<title>About this guide | {SITE_NAME}</title>
</svelte:head>

<article class="prose about">
	<h1>About this guide</h1>

	<p>
		This is a free study guide for the course <strong>
			Foundations of Artificial Intelligence and Machine Learning
		</strong>. It explains every topic in the syllabus and in the unit notes, in plain English, with
		interactive diagrams, key points and quizzes.
	</p>

	<h2 id="disclaimer">Please read: how to use this guide</h2>
	<p>
		This guide helps you study. It is <strong>not an official course resource</strong>. It can
		contain mistakes, and it cannot replace your prescribed textbooks and class notes. Always check
		against them. They are the final word for your exams.
	</p>

	<h2 id="sources">Sources</h2>
	<p>Topic pages are written from these sources, in this order of priority:</p>
	<ol>
		<li><strong>The prescribed textbooks.</strong> {BOOKS.aima}; {BOOKS.alpaydin}.</li>
		<li><strong>The unit notes</strong> for Units 1 to 5, with their slides.</li>
		<li><strong>Other sources,</strong> only to fill gaps, and always cited on the page.</li>
	</ol>
	<p>
		The guide cites the third editions of both textbooks. It gives section titles as well as
		numbers, so you can find the same material in other editions.
	</p>

	<h2 id="errors">Found a mistake?</h2>
	<p>
		Please tell your teacher, or open an issue on the
		<a href="https://github.com/WalterVetrivel/aiml_study_guide/issues" rel="noopener noreferrer">
			project's GitHub page
		</a>.
	</p>
</article>

<style>
	.about {
		padding: var(--space-4) 0 var(--space-6);
	}
</style>
