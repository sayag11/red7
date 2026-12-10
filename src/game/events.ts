// Typed event definitions for the renderer to react to. Nothing in src/game
// emits these yet — that wiring lives in the store layer (src/store/, added
// in the Zustand migration) so an event is only ever pushed alongside an
// actual committed state change. Defined here now so both the store and any
// future renderer/animation consumer share one contract.

import type {Card, CardColor} from "./types";

export type GameEvent =
	| {type: "CARD_DEALT"; card: Card; to: "hand" | "panel"}
	| {type: "PLAYED_TO_PALETTE"; card: Card}
	| {type: "PLAYED_TO_CANVAS"; card: Card}
	| {type: "RULE_CHANGED"; color: CardColor}
	| {type: "TURN_WON"; playerId: string}
	| {type: "PLAYER_ELIMINATED"; playerId: string};

export type GameEventType = GameEvent["type"];
