// The authoritative in-game state, migrated from the Recoil atom at
// src/recoil/atoms/gameState.js (now removed). Same shape, same update
// pattern (a functional-or-value updater, exactly like useRecoilState's
// setter), so every call site only needed its imports changed — see
// useGameStatusState()/setGameStatus() below for the compat shim that made
// that a mechanical migration.
//
// This store owns one thing: the live game (hand/panel/pile/deck/opponents).
// Lobby/connection state lives in onlineStore.ts; ephemeral, per-frame
// animation state (Phase 2) lives in animationStore.ts. Kept as three
// separate stores, mirroring the app's existing separation of concerns,
// rather than one mega-store.

import {create} from "zustand";
import type {Card, CardColor, Opponent, PileCard} from "../game/types";
import {NO_PANEL_MOVE} from "../mainGame/constants/errors";

export interface NewTurnState {
	movedToPanelCount: number;
	movedToPileCount: number;
	lastCardMovedToPanel: Card | Record<string, never>;
	lastCardMovedToPile: Card | Record<string, never>;
	moveMade: boolean;
	deckBlockError: string | null;
	error: string | null;
}

export interface GameStatusState extends NewTurnState {
	activeRule: CardColor;
	playerHand: Card[];
	playerPanel: Card[];
	opponents: Opponent[];
	pile: PileCard[];
	deck: Card[];
	// Set by useGameStatus.endTurn while a turn round-trips through the
	// server; nothing currently reads it back off this store (the online
	// store has its own, actually-consumed `loading` flag) — ported as-is.
	loading?: boolean;
	info?: string | null;
}

export type GameStatusUpdater = Partial<GameStatusState> | ((prev: GameStatusState) => Partial<GameStatusState>);

export const newTurnInitialState: NewTurnState = {
	movedToPanelCount: 0,
	movedToPileCount: 0,
	lastCardMovedToPanel: {},
	lastCardMovedToPile: {},
	moveMade: false,
	deckBlockError: NO_PANEL_MOVE,
	error: null,
};

export const gameStatusInitialState: GameStatusState = {
	activeRule: "red",
	playerHand: [],
	playerPanel: [],
	opponents: [],
	pile: [
		{
			color: "red",
			initial: true,
		},
	],
	deck: [],
	...newTurnInitialState,
};

/**
 * The raw Zustand hook. Called with no selector (as everywhere in this app
 * does) it subscribes to and returns the whole state object, matching
 * useRecoilValue(gameStatusState)'s behavior.
 */
export const useGameStatusStore = create<GameStatusState>(() => ({...gameStatusInitialState}));

/** Matches the updater signature of a Recoil atom's setter. */
export const setGameStatus = (updater: GameStatusUpdater): void => {
	useGameStatusStore.setState((state) => (typeof updater === "function" ? updater(state) : updater));
};

export const resetGameStatus = (): void => useGameStatusStore.setState(gameStatusInitialState, true);

/** Drop-in replacement for `useRecoilState(gameStatusState)`. */
export const useGameStatusState = (): [GameStatusState, typeof setGameStatus] => {
	const gameStatus = useGameStatusStore();
	return [gameStatus, setGameStatus];
};
