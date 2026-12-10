// Deck construction/shuffling/dealing, ported from server/utils/initUtils.js.
//
// The live game's authoritative deck is still generated and shuffled on the
// server (server/utils/initUtils.js) — that file is intentionally untouched
// so the deployed server doesn't need to change in lockstep with the client.
// This module exists for client-side tests, simulation, and any future
// local/offline mode, using a proper Fisher-Yates shuffle over a seedable RNG
// instead of the server's do-N-random-swaps approach.

import type {Card, CardColor} from "./types";
import {type Rng} from "./rng";

export const COLORS: CardColor[] = [
	"red",
	"orange",
	"yellow",
	"green",
	"blue",
	"indigo",
	"violet",
];

export const CARDS_PER_COLOR = 7;
export const INITIAL_HAND_SIZE = 7;

/** A full, unshuffled 49-card deck: every color × every number 1-7. */
export const generateDeck = (): Card[] => {
	const deck: Card[] = [];
	for (let number = 1; number <= CARDS_PER_COLOR; number++) {
		for (const color of COLORS) {
			deck.push({number, color});
		}
	}
	return deck;
};

/** Fisher-Yates shuffle. Pure — returns a new array, does not mutate `deck`. */
export const shuffleDeck = (deck: Card[], rng: Rng = Math.random): Card[] => {
	const shuffled = deck.slice();
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		const a = shuffled[i]!;
		const b = shuffled[j]!;
		shuffled[i] = b;
		shuffled[j] = a;
	}
	return shuffled;
};

/**
 * Deals `amount` cards off the top of `deck`. Pure — returns the dealt cards
 * and the remaining deck rather than mutating the input (the server's
 * `dealCards` mutates via `Array.pop`; this module never shares state with
 * that one, so there's no need to match its mutation style).
 */
export const dealCards = (
	deck: Card[],
	amount: number
): {dealt: Card[]; remaining: Card[]} => {
	if (deck.length < amount) {
		throw new Error("deck is empty");
	}
	return {
		dealt: deck.slice(deck.length - amount),
		remaining: deck.slice(0, deck.length - amount),
	};
};
