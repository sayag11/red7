// A typed event queue bridging game-state actions to the renderer. Actions in
// gameStore.ts / onlineStore.ts push events here alongside a committed state
// change; the 3D layer (Phase 2) drains it inside useFrame to drive
// animations without ever subscribing to game state via React re-renders.

import {create} from "zustand";
import type {GameEvent} from "../game/events";

interface EventQueueState {
	events: GameEvent[];
}

export const useEventQueueStore = create<EventQueueState>(() => ({events: []}));

export const pushEvent = (event: GameEvent): void => {
	useEventQueueStore.setState((state) => ({events: [...state.events, event]}));
};

/** Removes and returns all currently-queued events. Call once per frame. */
export const drainEvents = (): GameEvent[] => {
	const {events} = useEventQueueStore.getState();
	if (events.length) useEventQueueStore.setState({events: []});
	return events;
};
