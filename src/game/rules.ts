// The Red7 canvas-rule engine, ported from src/mainGame/utils/GameUtils.js.
//
// Canvas rule = the color of the top pile card. A move is legal only if the
// acting player's resulting panel beats *every* opponent's panel under that
// rule (ties lose). This module is pure: same inputs always produce the same
// output, no React/DOM/Three, and it doesn't touch the network.
//
// src/mainGame/utils/GameUtils.js now re-exports checkMove/checkTurn from
// here so there is exactly one copy of this logic.

import {areCardsEqual, filterDifferent} from "../mainGame/utils/utils";
import type {
	Card,
	CardColor,
	CheckMoveInput,
	CheckTurnInput,
	Opponent,
	PileCard,
} from "./types";

export const COLOR_TO_SCORE: Record<CardColor, number> = {
	red: 7,
	orange: 6,
	yellow: 5,
	green: 4,
	blue: 3,
	indigo: 2,
	violet: 1,
};

export const COLOR_TO_RULE: Record<CardColor, string> = {
	red: "Highest Card",
	orange: "Most of one number",
	yellow: "Most of one color",
	green: "Most even cards",
	blue: "Most of different colors",
	indigo: "Most cards in a row",
	violet: "Most below four",
};

export const checkMove = ({
	hand,
	card,
	actionType,
	pile,
	playerPanel,
	opponents,
}: CheckMoveInput): boolean => {
	switch (actionType) {
		case "toPanel": {
			return checkTurn({pile, playerPanel, opponents, addedToPanel: card});
		}
		case "toPile": {
			return checkTurn({pile, playerPanel, opponents, addedToPile: card});
		}
		case "toPileAndContinue": {
			// simulate add-to-pile and check whether any remaining hand card would
			// then produce a legal panel move
			const restOfCards = hand.filter(filterDifferent(card));
			return restOfCards.some((_card) =>
				checkTurn({
					pile: [...pile, card],
					playerPanel,
					opponents,
					addedToPanel: _card,
				})
			);
		}
	}
};

export const checkTurn = ({
	pile,
	playerPanel,
	opponents,
	addedToPanel,
	addedToPile,
}: CheckTurnInput): boolean => {
	const newRuleCard: PileCard | undefined =
		addedToPile ?? pile[pile.length - 1];
	const newPanel = addedToPanel ? [...playerPanel, addedToPanel] : playerPanel;

	return (
		!!newPanel.length &&
		!!newRuleCard &&
		checkTurnComparedToOpponents(newRuleCard.color, newPanel, opponents)
	);
};

const checkTurnComparedToOpponents = (
	ruleColor: CardColor,
	panel: Card[],
	opponents: Opponent[]
): boolean =>
	opponents.every(({opponentPanel}) =>
		checkTurnComparedToOpponent(ruleColor, panel, opponentPanel)
	);

/** true if panel1 defeats panel2 under the given canvas-rule color. */
export const checkTurnComparedToOpponent = (
	ruleColor: CardColor,
	panel1: Card[] = [],
	panel2: Card[] = []
): boolean => {
	if (panel1.length && !panel2.length) return true;

	switch (ruleColor) {
		case "red": {
			// Highest Card
			return isHighestComparedToOpponent(panel1, panel2);
		}
		case "orange": {
			// Most of one number
			const {mostFrequent: mostFrequent1, count: count1} =
				getNumbersWithMostOccurences(panel1);
			const {mostFrequent: mostFrequent2, count: count2} =
				getNumbersWithMostOccurences(panel2);
			if (count1 === count2) {
				return isHighestComparedToOpponent(mostFrequent1, mostFrequent2);
			}
			return count1 > count2;
		}
		case "yellow": {
			// Most of one color
			const {mostFrequent: mostFrequent1, count: count1} =
				getColorsWithMostOccurences(panel1);
			const {mostFrequent: mostFrequent2, count: count2} =
				getColorsWithMostOccurences(panel2);
			if (count1 === count2) {
				return isHighestComparedToOpponent(mostFrequent1, mostFrequent2);
			}
			return count1 > count2;
		}
		case "green": {
			// Most even cards
			const evens1 = panel1.filter((card) => card.number % 2 === 0);
			const evens2 = panel2.filter((card) => card.number % 2 === 0);
			if (evens1.length === evens2.length) {
				return isHighestComparedToOpponent(evens1, evens2);
			}
			return evens1.length > evens2.length;
		}
		case "blue": {
			// Most of different colors
			const colorMap1 = countCardsBy(panel1, "color");
			const colorMap2 = countCardsBy(panel2, "color");
			const counts1 = Object.keys(colorMap1).length;
			const counts2 = Object.keys(colorMap2).length;
			if (counts1 === counts2) {
				return isHighestComparedToOpponent(panel1, panel2);
			}
			return counts1 > counts2;
		}
		case "indigo": {
			// Most cards in a row
			const sequence1 = findLongestSequence(panel1);
			const sequence2 = findLongestSequence(panel2);
			if (sequence1.length === sequence2.length) {
				return isHighestComparedToOpponent(sequence1, sequence2);
			}
			return sequence1.length > sequence2.length;
		}
		case "violet": {
			// Most below four
			const belowFour1 = panel1.filter((card) => card.number < 4);
			const belowFour2 = panel2.filter((card) => card.number < 4);
			if (belowFour1.length === belowFour2.length) {
				return isHighestComparedToOpponent(belowFour1, belowFour2);
			}
			return belowFour1.length > belowFour2.length;
		}
		default: {
			return false;
		}
	}
};

export const isHighestComparedToOpponent = (
	cards1: Card[],
	cards2: Card[]
): boolean => {
	if (!cards1.length) return false;
	if (!cards2.length) return true;
	const highestCardP1 = getHighestInPanel(cards1);
	const highestCardP2 = getHighestInPanel(cards2);
	const highest = higherCard(highestCardP1, highestCardP2);
	return areCardsEqual(highestCardP1, highest);
};

export const getHighestInPanel = (panel: Card[]): Card =>
	panel.reduce((a, b) => {
		if (a.number === b.number) {
			return COLOR_TO_SCORE[a.color] > COLOR_TO_SCORE[b.color] ? a : b;
		}
		return a.number > b.number ? a : b;
	});

export const getNumbersWithMostOccurences = (
	panel: Card[]
): {mostFrequent: Card[]; count: number} => {
	const counts = countCardsBy(panel, "number");
	const maxCount = Math.max(0, ...Object.values(counts));
	const mostFrequent = panel.filter((card) => counts[card.number] === maxCount);
	return {mostFrequent, count: maxCount};
};

export const getColorsWithMostOccurences = (
	panel: Card[]
): {mostFrequent: Card[]; count: number} => {
	const counts = countCardsBy(panel, "color");
	const maxCount = Math.max(0, ...Object.values(counts));
	const mostFrequent = panel.filter((card) => counts[card.color] === maxCount);
	return {mostFrequent, count: maxCount};
};

export const higherCard = (a: Card, b: Card): Card => {
	if (a.number === b.number) {
		return COLOR_TO_SCORE[a.color] > COLOR_TO_SCORE[b.color] ? a : b;
	}
	return a.number > b.number ? a : b;
};

export const countCardsBy = (
	cards: Card[],
	field: "number" | "color"
): Record<string | number, number> =>
	cards.reduce<Record<string | number, number>>((acc, card) => {
		const key = card[field];
		acc[key] = (acc[key] || 0) + 1;
		return acc;
	}, {});

export const findLongestSequence = (cards: Card[]): Card[] => {
	const chunks: Card[][] = [[]];
	let prev = 0;

	const sortedCards = cards.slice().sort((a, b) => (a.number > b.number ? 1 : -1));

	sortedCards.forEach((card) => {
		if (card.number - prev !== 1) chunks.push([]);
		chunks[chunks.length - 1]!.push(card);
		prev = card.number;
	});

	const sortedChunks = chunks.slice().sort((a, b) => (b.length > a.length ? 1 : -1));
	return sortedChunks[0] ?? [];
};
