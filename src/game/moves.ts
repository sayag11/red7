// Pure state-transition reducers, extracted from the hooks that used to
// inline them (useHandActions, useDeckActions, usePileActions,
// useInitActions). Each function takes a plain data slice and returns a
// plain data patch — no Recoil/Zustand, no socket calls, no React. The hooks
// become thin dispatchers: call the reducer, merge the patch into the store,
// do the side effect (socket emit, etc).

import {
	CANNOT_REVERT_TURN_FINISHED,
	DECK_NOT_ELIGBLE,
	EMPTY_DECK,
	NO_MOVE_TO_REVERT,
	NO_PANEL_MOVE,
	TOOK_FROM_DECK,
} from "../mainGame/constants/errors";
import {areCardsEqual, filterDifferent} from "../mainGame/utils/utils";
import {checkMove} from "./rules";
import type {Card, HandActionType, MoveLegality, Opponent, PileCard, TurnState} from "./types";

const isEmptyCard = (card: Card | Record<string, never> | undefined): boolean =>
	!card || Object.keys(card).length === 0;

export interface MoveToPanelPatch {
	playerPanel: Card[];
	playerHand: Card[];
	movedToPanelCount: number;
	lastCardMovedToPanel: Card;
}

export const moveCardToPanel = (
	state: Pick<TurnState, "playerHand" | "playerPanel" | "movedToPanelCount">,
	card: Card
): MoveToPanelPatch => ({
	playerPanel: [...state.playerPanel, card],
	playerHand: state.playerHand.filter(filterDifferent(card)),
	movedToPanelCount: state.movedToPanelCount + 1,
	lastCardMovedToPanel: card,
});

export interface MoveToPilePatch {
	pile: PileCard[];
	playerHand: Card[];
	movedToPileCount: number;
	lastCardMovedToPile: Card;
}

export const moveCardToPile = (
	state: Pick<TurnState, "playerHand" | "pile" | "movedToPileCount">,
	card: Card
): MoveToPilePatch => ({
	pile: [...state.pile, card],
	playerHand: state.playerHand.filter(filterDifferent(card)),
	movedToPileCount: state.movedToPileCount + 1,
	lastCardMovedToPile: card,
});

/**
 * Mirrors useDeckActions' `deckError` memo: null means the deck may be taken
 * from freely; any other value is the reason it's currently blocked.
 */
export const computeDeckBlockError = ({
	lastCardMovedToPanel,
	playerPanel,
	deck,
}: {
	lastCardMovedToPanel: Card | Record<string, never> | undefined;
	playerPanel: Card[];
	deck: Card[];
}): string | null => {
	if (isEmptyCard(lastCardMovedToPanel) || !playerPanel.length) {
		return NO_PANEL_MOVE;
	}
	if (!deck.length) {
		return EMPTY_DECK;
	}
	const panelCard = lastCardMovedToPanel as Card;
	if (panelCard.number <= playerPanel.length - 1) {
		return DECK_NOT_ELIGBLE;
	}
	return null;
};

export interface TakeCardPatch {
	deck: Card[];
	playerHand: Card[];
	deckBlockError: string;
}

export const takeCardFromDeck = (
	state: Pick<TurnState, "deck" | "playerHand">
): TakeCardPatch => {
	const newCard = state.deck[state.deck.length - 1];
	if (!newCard) throw new Error("deck is empty");
	return {
		deck: state.deck.slice(0, state.deck.length - 1),
		playerHand: [...state.playerHand, newCard],
		deckBlockError: TOOK_FROM_DECK,
	};
};

export interface RevertPilePatch {
	pile: PileCard[];
	playerHand: Card[];
	movedToPileCount: number;
}

export type RevertPileResult =
	| {ok: true; patch: RevertPilePatch}
	| {ok: false; error: string};

/**
 * Mirrors usePileActions' revertCardFromPile. `shouldTakeCard` is whether the
 * deck is currently un-blocked (i.e. the turn hasn't been "finished" by
 * taking from the deck yet) — matches the existing hook's guard exactly.
 */
export const revertCardFromPile = (
	state: Pick<TurnState, "pile" | "playerHand" | "movedToPileCount">,
	shouldTakeCard: boolean
): RevertPileResult => {
	if (state.movedToPileCount === 0) {
		return {ok: false, error: NO_MOVE_TO_REVERT};
	}
	if (shouldTakeCard) {
		return {ok: false, error: CANNOT_REVERT_TURN_FINISHED};
	}
	const topPileCard = state.pile[state.pile.length - 1];
	if (!topPileCard || !("number" in topPileCard)) {
		return {ok: false, error: NO_MOVE_TO_REVERT};
	}
	return {
		ok: true,
		patch: {
			pile: state.pile.filter(filterDifferent(topPileCard)),
			playerHand: [...state.playerHand, topPileCard],
			movedToPileCount: state.movedToPileCount - 1,
		},
	};
};

export interface RevertPanelPatch {
	playerPanel: Card[];
	playerHand: Card[];
	movedToPanelCount: number;
	lastCardMovedToPanel: Record<string, never>;
}

export const revertCardFromPanel = (
	state: Pick<TurnState, "playerPanel" | "playerHand" | "movedToPanelCount">,
	card: Card
): RevertPanelPatch => ({
	playerPanel: state.playerPanel.filter(filterDifferent(card)),
	playerHand: [...state.playerHand, card],
	movedToPanelCount: state.movedToPanelCount - 1,
	lastCardMovedToPanel: {},
});

export const canRevertFromPanel = (
	movedToPanelCount: number,
	lastCardMovedToPanel: Card | Record<string, never> | undefined,
	card: Card
): boolean =>
	movedToPanelCount === 1 &&
	!isEmptyCard(lastCardMovedToPanel) &&
	areCardsEqual(lastCardMovedToPanel as Card, card);

/**
 * The three actions available for a hand card, and whether each is
 * currently legal — mirrors useHandActions' getHandOptions, minus the
 * UI-only `text`/`callback` fields (those stay in the hook).
 */
export const getMoveLegality = (
	card: Card,
	state: Pick<
		TurnState,
		"playerHand" | "playerPanel" | "pile" | "opponents" | "movedToPanelCount" | "movedToPileCount"
	>
): MoveLegality[] => {
	const {playerHand, playerPanel, pile, opponents, movedToPanelCount, movedToPileCount} = state;

	const legalityFor = (actionType: HandActionType): boolean =>
		checkMove({hand: playerHand, card, actionType, pile, playerPanel, opponents});

	return [
		{
			type: "toPile",
			show: movedToPileCount === 0,
			blocked: !legalityFor("toPile"),
		},
		{
			type: "toPanel",
			show: movedToPanelCount === 0,
			blocked: !legalityFor("toPanel"),
		},
		{
			type: "toPileAndContinue",
			show: movedToPileCount === 0 && movedToPanelCount === 0,
			blocked: !legalityFor("toPileAndContinue"),
		},
	];
};

/** Does at least one card in `hand` have a legal move right now? */
export const hasLegalMove = (
	hand: Card[],
	state: Pick<
		TurnState,
		"playerHand" | "playerPanel" | "pile" | "opponents" | "movedToPanelCount" | "movedToPileCount"
	>
): boolean => hand.some((card) => getMoveLegality(card, state).some((option) => !option.blocked));

/**
 * A player is eliminated when it's their turn, they have no legal move, and
 * at least one opponent has already made a panel move (mirrors
 * useInitActions' elimination check — the "some opponents made a move
 * already" guard exists so a player isn't eliminated on the very first turn
 * of the game before anyone has a panel card to compare against).
 */
export const isEliminated = (
	hand: Card[],
	state: Pick<
		TurnState,
		"playerHand" | "playerPanel" | "pile" | "opponents" | "movedToPanelCount" | "movedToPileCount"
	>,
	opponents: Opponent[]
): boolean =>
	!hasLegalMove(hand, state) && opponents.some((opp) => opp.opponentPanel.length > 0);
