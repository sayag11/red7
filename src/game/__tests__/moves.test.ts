import {describe, expect, it} from "vitest";
import {
	CANNOT_REVERT_TURN_FINISHED,
	DECK_NOT_ELIGBLE,
	EMPTY_DECK,
	NO_MOVE_TO_REVERT,
	NO_PANEL_MOVE,
	TOOK_FROM_DECK,
} from "../../mainGame/constants/errors";
import {
	canRevertFromPanel,
	computeDeckBlockError,
	getMoveLegality,
	hasLegalMove,
	isEliminated,
	moveCardToPanel,
	moveCardToPile,
	revertCardFromPanel,
	revertCardFromPile,
	takeCardFromDeck,
} from "../moves";
import type {Card, Opponent} from "../types";

const c = (number: number, color: Card["color"]): Card => ({number, color});

const opponentWith = (panel: Card[]): Opponent => ({
	playerId: "opp",
	index: 1,
	opponentHandCount: 7,
	opponentPanel: panel,
});

describe("moveCardToPanel", () => {
	it("moves the card from hand to panel and records it as the last move", () => {
		const card = c(4, "blue");
		const patch = moveCardToPanel(
			{playerHand: [card, c(1, "red")], playerPanel: [], movedToPanelCount: 0},
			card
		);
		expect(patch.playerPanel).toEqual([card]);
		expect(patch.playerHand).toEqual([c(1, "red")]);
		expect(patch.movedToPanelCount).toBe(1);
		expect(patch.lastCardMovedToPanel).toEqual(card);
	});
});

describe("moveCardToPile", () => {
	it("moves the card from hand to the pile and records it as the last pile move", () => {
		const card = c(4, "blue");
		const patch = moveCardToPile(
			{playerHand: [card], pile: [{color: "red", initial: true}], movedToPileCount: 0},
			card
		);
		expect(patch.pile).toEqual([{color: "red", initial: true}, card]);
		expect(patch.playerHand).toEqual([]);
		expect(patch.movedToPileCount).toBe(1);
		expect(patch.lastCardMovedToPile).toEqual(card);
	});
});

describe("computeDeckBlockError", () => {
	it("blocks with NO_PANEL_MOVE if no panel move has been made yet", () => {
		expect(computeDeckBlockError({lastCardMovedToPanel: {}, playerPanel: [], deck: [c(1, "red")]})).toBe(
			NO_PANEL_MOVE
		);
	});

	it("blocks with EMPTY_DECK if the deck has run out", () => {
		expect(
			computeDeckBlockError({lastCardMovedToPanel: c(5, "red"), playerPanel: [c(1, "red")], deck: []})
		).toBe(EMPTY_DECK);
	});

	it("blocks with DECK_NOT_ELIGBLE if the moved card's number doesn't exceed panel-size-minus-one", () => {
		// panel already has 2 cards (length - 1 = 1); the played card's number must be > 1 to draw
		expect(
			computeDeckBlockError({
				lastCardMovedToPanel: c(1, "red"),
				playerPanel: [c(1, "red"), c(2, "blue")],
				deck: [c(3, "green")],
			})
		).toBe(DECK_NOT_ELIGBLE);
	});

	it("is unblocked when the played card's number exceeds the panel size and cards remain", () => {
		expect(
			computeDeckBlockError({
				lastCardMovedToPanel: c(3, "red"),
				playerPanel: [c(1, "red"), c(2, "blue")],
				deck: [c(3, "green")],
			})
		).toBeNull();
	});
});

describe("takeCardFromDeck", () => {
	it("moves the top deck card into hand and marks the deck as taken-from", () => {
		const deck = [c(1, "red"), c(2, "blue"), c(3, "green")];
		const patch = takeCardFromDeck({deck, playerHand: [c(7, "violet")]});
		expect(patch.deck).toEqual([c(1, "red"), c(2, "blue")]);
		expect(patch.playerHand).toEqual([c(7, "violet"), c(3, "green")]);
		expect(patch.deckBlockError).toBe(TOOK_FROM_DECK);
	});
});

describe("revertCardFromPile", () => {
	it("errors with NO_MOVE_TO_REVERT if nothing was moved to the pile this turn", () => {
		const result = revertCardFromPile({pile: [{color: "red", initial: true}], playerHand: [], movedToPileCount: 0}, true);
		expect(result).toEqual({ok: false, error: NO_MOVE_TO_REVERT});
	});

	it("errors with CANNOT_REVERT_TURN_FINISHED once the deck is unblocked (shouldTakeCard=true means the turn is already committing)", () => {
		const state = {pile: [{color: "red" as const, initial: true as const}, c(3, "red")], playerHand: [], movedToPileCount: 1};
		const result = revertCardFromPile(state, true);
		expect(result).toEqual({ok: false, error: CANNOT_REVERT_TURN_FINISHED});
	});

	it("moves the top pile card back to hand when still reversible (deck still blocked)", () => {
		const played = c(3, "red");
		const state = {pile: [{color: "red", initial: true} as const, played], playerHand: [c(1, "blue")], movedToPileCount: 1};
		const result = revertCardFromPile(state, false);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.patch.pile).toEqual([{color: "red", initial: true}]);
			expect(result.patch.playerHand).toEqual([c(1, "blue"), played]);
			expect(result.patch.movedToPileCount).toBe(0);
		}
	});
});

describe("revertCardFromPanel / canRevertFromPanel", () => {
	it("canRevertFromPanel is true only for the single most-recently-moved card", () => {
		const card = c(4, "blue");
		expect(canRevertFromPanel(1, card, card)).toBe(true);
		expect(canRevertFromPanel(1, card, c(5, "red"))).toBe(false);
		expect(canRevertFromPanel(0, card, card)).toBe(false);
		expect(canRevertFromPanel(1, {}, card)).toBe(false);
	});

	it("moves the card back from panel to hand", () => {
		const card = c(4, "blue");
		const patch = revertCardFromPanel({playerPanel: [card], playerHand: [], movedToPanelCount: 1}, card);
		expect(patch.playerPanel).toEqual([]);
		expect(patch.playerHand).toEqual([card]);
		expect(patch.movedToPanelCount).toBe(0);
		expect(patch.lastCardMovedToPanel).toEqual({});
	});
});

describe("getMoveLegality / hasLegalMove", () => {
	const baseState = {
		playerHand: [c(5, "blue")],
		playerPanel: [] as Card[],
		pile: [{color: "red" as const, initial: true as const}],
		opponents: [opponentWith([c(2, "red")])],
		movedToPanelCount: 0,
		movedToPileCount: 0,
	};

	it("shows toPile/toPanel/toPileAndContinue only at the start of a turn", () => {
		const legality = getMoveLegality(c(5, "blue"), baseState);
		expect(legality.map((option) => option.type)).toEqual(["toPile", "toPanel", "toPileAndContinue"]);
		expect(legality.every((option) => option.show)).toBe(true);
	});

	it("hides toPanel once a panel move has already been made this turn", () => {
		const legality = getMoveLegality(c(5, "blue"), {...baseState, movedToPanelCount: 1});
		expect(legality.find((o) => o.type === "toPanel")?.show).toBe(false);
	});

	it("a legal card is not blocked", () => {
		const legality = getMoveLegality(c(5, "blue"), baseState); // 5 beats opponent's 2 under red
		expect(legality.find((o) => o.type === "toPanel")?.blocked).toBe(false);
	});

	it("an illegal card is blocked", () => {
		const state = {...baseState, opponents: [opponentWith([c(7, "red")])]};
		expect(getMoveLegality(c(5, "blue"), state).find((o) => o.type === "toPanel")?.blocked).toBe(true);
	});

	it("hasLegalMove is true if at least one card in hand has an unblocked option", () => {
		expect(hasLegalMove([c(5, "blue")], baseState)).toBe(true);
	});

	it("hasLegalMove is false if every card in hand is blocked for every action", () => {
		const state = {
			...baseState,
			playerHand: [c(1, "violet")],
			opponents: [opponentWith([c(7, "red")])],
		};
		expect(hasLegalMove([c(1, "violet")], state)).toBe(false);
	});
});

describe("isEliminated", () => {
	const state = {
		playerHand: [c(1, "violet")],
		playerPanel: [] as Card[],
		pile: [{color: "red" as const, initial: true as const}],
		opponents: [opponentWith([c(7, "red")])],
		movedToPanelCount: 0,
		movedToPileCount: 0,
	};

	it("is eliminated when there's no legal move and an opponent has already played to their panel", () => {
		expect(isEliminated(state.playerHand, state, state.opponents)).toBe(true);
	});

	it("an opponent with an empty panel is always auto-beaten, so there's no elimination while no one has played to their panel yet", () => {
		const openingOpponents = [opponentWith([])];
		expect(isEliminated(state.playerHand, {...state, opponents: openingOpponents}, openingOpponents)).toBe(false);
	});

	it("the 'no opponent has played yet' guard also covers a genuinely empty hand", () => {
		// hasLegalMove is trivially false with no cards to play; the guard stops
		// this from reading as elimination before anyone has made a panel move.
		const openingOpponents = [opponentWith([])];
		const emptyHandState = {...state, playerHand: [] as Card[], opponents: openingOpponents};
		expect(isEliminated([], emptyHandState, openingOpponents)).toBe(false);
	});

	it("is not eliminated if a legal move exists", () => {
		const state2 = {...state, playerHand: [c(6, "blue")], opponents: [opponentWith([c(1, "red")])]};
		expect(isEliminated(state2.playerHand, state2, state2.opponents)).toBe(false);
	});
});
