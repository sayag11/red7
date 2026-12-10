// Lobby/connection state, migrated from the Recoil `onlineStatusState` atom.
// See gameStore.ts for the migration rationale — same drop-in-replacement
// pattern is used here.

import {create} from "zustand";

export interface Room {
	roomId: string;
	creatorId: string;
	creatorName: string;
	lastActivityAt: number;
	players: Record<string, {id: string; userName: string; roomId: string; lost?: boolean; winner?: boolean}>;
	maxPlayers: number;
	minPlayers: number;
	gameStarted?: boolean;
}

export interface OnlineStatusState {
	socketId?: string;
	userName?: string;
	rooms?: Record<string, Room>;
	roomId?: string | null;
	activePlayerId?: string | null;
	gameStarted?: boolean;
	connectedToServer?: boolean;
	loading?: boolean;
	error?: string | null;
}

export type OnlineStatusUpdater =
	| Partial<OnlineStatusState>
	| ((prev: OnlineStatusState) => Partial<OnlineStatusState>);

export const onlineStatusInitialState: OnlineStatusState = {};

export const useOnlineStatusStore = create<OnlineStatusState>(() => ({...onlineStatusInitialState}));

export const setOnlineStatus = (updater: OnlineStatusUpdater): void => {
	useOnlineStatusStore.setState((state) => (typeof updater === "function" ? updater(state) : updater));
};

export const resetOnlineStatus = (): void => useOnlineStatusStore.setState(onlineStatusInitialState, true);

/** Drop-in replacement for `useRecoilState(onlineStatusState)`. */
export const useOnlineStatusState = (): [OnlineStatusState, typeof setOnlineStatus] => {
	const onlineStatus = useOnlineStatusStore();
	return [onlineStatus, setOnlineStatus];
};
