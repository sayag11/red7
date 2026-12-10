import {beforeEach, describe, expect, it} from "vitest";
import {onlineStatusInitialState, resetOnlineStatus, setOnlineStatus, useOnlineStatusStore} from "../onlineStore";

describe("onlineStore", () => {
	beforeEach(() => {
		resetOnlineStatus();
	});

	it("starts empty", () => {
		expect(useOnlineStatusStore.getState()).toEqual(onlineStatusInitialState);
	});

	it("setOnlineStatus merges a plain object patch", () => {
		setOnlineStatus({socketId: "abc"});
		expect(useOnlineStatusStore.getState().socketId).toBe("abc");
	});

	it("setOnlineStatus merges the object returned by an updater function, preserving other fields", () => {
		setOnlineStatus({socketId: "abc"});
		setOnlineStatus((prev) => ({...prev, gameStarted: true}));
		expect(useOnlineStatusStore.getState()).toEqual({socketId: "abc", gameStarted: true});
	});

	it("resetOnlineStatus clears back to empty", () => {
		setOnlineStatus({socketId: "abc", gameStarted: true});
		resetOnlineStatus();
		expect(useOnlineStatusStore.getState()).toEqual({});
	});
});
