import {describe, expect, it} from "vitest";
import {CARDS_PER_COLOR, COLORS, dealCards, generateDeck, INITIAL_HAND_SIZE, shuffleDeck} from "../deck";
import {createRng} from "../rng";

describe("generateDeck", () => {
	it("produces 7 colors x 7 numbers = 49 unique cards", () => {
		const deck = generateDeck();
		expect(deck).toHaveLength(COLORS.length * CARDS_PER_COLOR);

		const ids = new Set(deck.map((c) => `${c.color}_${c.number}`));
		expect(ids.size).toBe(49);
	});

	it("every color appears exactly 7 times, numbers 1-7", () => {
		const deck = generateDeck();
		COLORS.forEach((color) => {
			const cards = deck.filter((c) => c.color === color);
			expect(cards.map((c) => c.number).sort((a, b) => a - b)).toEqual([
				1, 2, 3, 4, 5, 6, 7,
			]);
		});
	});
});

describe("shuffleDeck", () => {
	it("returns a permutation — same cards, does not mutate input", () => {
		const deck = generateDeck();
		const original = deck.slice();
		const shuffled = shuffleDeck(deck, createRng(42));

		expect(deck).toEqual(original); // input untouched
		expect(shuffled).toHaveLength(deck.length);
		expect(shuffled.slice().sort((a, b) => a.number - b.number || a.color.localeCompare(b.color))).toEqual(
			deck.slice().sort((a, b) => a.number - b.number || a.color.localeCompare(b.color))
		);
	});

	it("is deterministic for a given seed", () => {
		const deck = generateDeck();
		const a = shuffleDeck(deck, createRng(7));
		const b = shuffleDeck(deck, createRng(7));
		expect(a).toEqual(b);
	});

	it("produces a different order for a different seed", () => {
		const deck = generateDeck();
		const a = shuffleDeck(deck, createRng(1));
		const b = shuffleDeck(deck, createRng(2));
		expect(a).not.toEqual(b);
	});
});

describe("dealCards", () => {
	it("deals the requested amount and shrinks the remaining deck", () => {
		const deck = generateDeck();
		const {dealt, remaining} = dealCards(deck, INITIAL_HAND_SIZE);
		expect(dealt).toHaveLength(INITIAL_HAND_SIZE);
		expect(remaining).toHaveLength(deck.length - INITIAL_HAND_SIZE);
		expect(remaining).toHaveLength(new Set(remaining.map((c) => `${c.color}_${c.number}`)).size);
	});

	it("does not mutate the input deck", () => {
		const deck = generateDeck();
		const original = deck.slice();
		dealCards(deck, 5);
		expect(deck).toEqual(original);
	});

	it("throws when asked for more cards than remain", () => {
		const deck = generateDeck();
		expect(() => dealCards(deck, 50)).toThrow();
	});
});
