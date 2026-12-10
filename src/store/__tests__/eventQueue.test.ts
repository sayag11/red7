import {beforeEach, describe, expect, it} from "vitest";
import {drainEvents, pushEvent, useEventQueueStore} from "../eventQueue";

describe("eventQueue", () => {
	beforeEach(() => {
		useEventQueueStore.setState({events: []}, true);
	});

	it("starts empty", () => {
		expect(drainEvents()).toEqual([]);
	});

	it("queues events in push order and drains them all at once", () => {
		pushEvent({type: "RULE_CHANGED", color: "blue"});
		pushEvent({type: "TURN_WON", playerId: "p1"});

		const drained = drainEvents();
		expect(drained).toEqual([
			{type: "RULE_CHANGED", color: "blue"},
			{type: "TURN_WON", playerId: "p1"},
		]);
	});

	it("draining clears the queue", () => {
		pushEvent({type: "PLAYER_ELIMINATED", playerId: "p2"});
		drainEvents();
		expect(drainEvents()).toEqual([]);
	});
});
