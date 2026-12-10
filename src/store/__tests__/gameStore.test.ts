import {beforeEach, describe, expect, it} from "vitest";
import {gameStatusInitialState, resetGameStatus, setGameStatus, useGameStatusStore} from "../gameStore";

describe("gameStore", () => {
	beforeEach(() => {
		resetGameStatus();
	});

	it("starts at gameStatusInitialState", () => {
		expect(useGameStatusStore.getState()).toEqual(gameStatusInitialState);
	});

	it("setGameStatus merges a plain object patch, like a Recoil atom setter", () => {
		setGameStatus({error: "boom"});
		expect(useGameStatusStore.getState().error).toBe("boom");
		expect(useGameStatusStore.getState().playerHand).toEqual([]); // untouched fields survive
	});

	it("setGameStatus merges the object returned by an updater function", () => {
		setGameStatus((prev) => ({...prev, playerHand: [{number: 3, color: "red"}]}));
		expect(useGameStatusStore.getState().playerHand).toEqual([{number: 3, color: "red"}]);
	});

	it("resetGameStatus restores the initial state exactly (no stale fields left over)", () => {
		setGameStatus({error: "boom", loading: true});
		resetGameStatus();
		expect(useGameStatusStore.getState()).toEqual(gameStatusInitialState);
	});
});
