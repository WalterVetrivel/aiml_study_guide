import type { Step } from '#lib/viz/core/stepper.svelte';

/** The Tom example with x replaced by Tom, so it can be proved by propositional resolution */
export const tomKb = ['Cat(Tom) ⇒ Mammal(Tom)', 'Mammal(Tom) ⇒ Animal(Tom)', 'Cat(Tom)'];

export interface ProofNode {
	id: string;
	parent: string | null;
	label: string;
}

/** The proof tree for Criminal(West): the goal is the root and the given facts are the leaves */
export const proofNodes: ProofNode[] = [
	{ id: 'criminal', parent: null, label: 'Criminal(West)' },
	{ id: 'american', parent: 'criminal', label: 'American(West)' },
	{ id: 'weapon', parent: 'criminal', label: 'Weapon(M1)' },
	{ id: 'missile1', parent: 'weapon', label: 'Missile(M1)' },
	{ id: 'sells', parent: 'criminal', label: 'Sells(West, M1, Nono)' },
	{ id: 'missile2', parent: 'sells', label: 'Missile(M1)' },
	{ id: 'owns', parent: 'sells', label: 'Owns(Nono, M1)' },
	{ id: 'hostile', parent: 'criminal', label: 'Hostile(Nono)' },
	{ id: 'enemy', parent: 'hostile', label: 'Enemy(Nono, America)' }
];

const facts = ['american', 'missile1', 'missile2', 'owns', 'enemy'];

export interface ProofStep extends Step {
	/** Nodes known to be true so far */
	known: string[];
	/** The node proved in this step */
	proved?: string;
}

export const proofSteps: ProofStep[] = [
	{ caption: 'Start with the given facts at the bottom of the tree.', known: facts },
	{
		caption: 'Rule 4: M1 is a missile, so M1 is a weapon.',
		known: [...facts, 'weapon'],
		proved: 'weapon'
	},
	{
		caption: 'Rule 3: M1 is a missile and Nono owns it, so West sold M1 to Nono.',
		known: [...facts, 'weapon', 'sells'],
		proved: 'sells'
	},
	{
		caption: 'Rule 5: Nono is an enemy of America, so Nono is hostile.',
		known: [...facts, 'weapon', 'sells', 'hostile'],
		proved: 'hostile'
	},
	{
		caption: 'Rule 1: all four conditions are true, so West is a criminal. The proof is complete.',
		known: [...facts, 'weapon', 'sells', 'hostile', 'criminal'],
		proved: 'criminal'
	}
];
