// Pure domain types for Red7. No React, no DOM, no Three — safe to import
// from anywhere (server, client, tests, tooling) without dragging in a UI.

export type CardColor =
	| "red"
	| "orange"
	| "yellow"
	| "green"
	| "blue"
	| "indigo"
	| "violet";

export interface Card {
	number: number;
	color: CardColor;
}

// The bottom-most pile card is a synthetic starting marker (see
// gameStatusInitialState in the existing Recoil atom) that carries a color
// but no number — it only ever sits at pile[0].
export interface InitialPileCard {
	color: CardColor;
	initial: true;
}

export type PileCard = Card | InitialPileCard;

export interface Opponent {
	playerId: string;
	index: number;
	userName?: string;
	opponentHandCount: number;
	opponentPanel: Card[];
}

export type HandActionType = "toPanel" | "toPile" | "toPileAndContinue";

export interface CheckMoveInput {
	hand: Card[];
	card: Card;
	actionType: HandActionType;
	pile: PileCard[];
	playerPanel: Card[];
	opponents: Opponent[];
}

export interface CheckTurnInput {
	pile: PileCard[];
	playerPanel: Card[];
	opponents: Opponent[];
	addedToPanel?: Card;
	addedToPile?: PileCard;
}

// The subset of gameStatusState that the pure move reducers read/write.
export interface TurnState {
	playerHand: Card[];
	playerPanel: Card[];
	pile: PileCard[];
	opponents: Opponent[];
	deck: Card[];
	movedToPanelCount: number;
	movedToPileCount: number;
}

export interface MoveLegality {
	type: HandActionType;
	show: boolean;
	blocked: boolean;
}
