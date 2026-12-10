import {describe, expect, it} from "vitest";
import {
	checkMove,
	checkTurn,
	checkTurnComparedToOpponent,
	findLongestSequence,
	getHighestInPanel,
	isHighestComparedToOpponent,
} from "../rules";
import type {Card, Opponent} from "../types";

const c = (number: number, color: Card["color"]): Card => ({number, color});

const opponentWith = (panel: Card[]): Opponent => ({
	playerId: "opp",
	index: 1,
	opponentHandCount: 7,
	opponentPanel: panel,
});

describe("checkTurnComparedToOpponent — per-rule behavior", () => {
	describe("red: highest card", () => {
		it("higher number wins", () => {
			expect(checkTurnComparedToOpponent("red", [c(5, "violet")], [c(3, "red")])).toBe(true);
			expect(checkTurnComparedToOpponent("red", [c(3, "red")], [c(5, "violet")])).toBe(false);
		});

		it("equal number breaks the tie by color score (red > orange > ... > violet)", () => {
			expect(checkTurnComparedToOpponent("red", [c(4, "red")], [c(4, "blue")])).toBe(true);
			expect(checkTurnComparedToOpponent("red", [c(4, "blue")], [c(4, "red")])).toBe(false);
		});

		it("an exact tie (identical highest card on both sides) favors the acting player", () => {
			// This is the actual behavior of isHighestComparedToOpponent, not a
			// documented Red7 rule choice: comparing a panel against itself
			// resolves to true, so a genuine tie is a win for whoever is moving.
			expect(checkTurnComparedToOpponent("red", [c(7, "red")], [c(7, "red")])).toBe(true);
		});

		it("an opponent with an empty panel always loses, regardless of rule", () => {
			expect(checkTurnComparedToOpponent("red", [c(1, "violet")], [])).toBe(true);
		});

		it("a panel with no cards never wins", () => {
			expect(checkTurnComparedToOpponent("red", [], [c(1, "violet")])).toBe(false);
		});
	});

	describe("orange: most of one number", () => {
		it("more repeats of a single number wins even against a higher lone card", () => {
			const mine = [c(2, "green"), c(2, "blue")]; // two 2's
			const theirs = [c(7, "red")]; // one 7
			expect(checkTurnComparedToOpponent("orange", mine, theirs)).toBe(true);
		});

		it("equal max-count ties break by the highest card within each side's most-frequent group", () => {
			const mine = [c(2, "green"), c(2, "red")]; // pair of 2s, highest is red 2
			const theirs = [c(5, "blue"), c(5, "green")]; // pair of 5s, highest is green 5
			expect(checkTurnComparedToOpponent("orange", mine, theirs)).toBe(false); // 5 > 2
			expect(checkTurnComparedToOpponent("orange", theirs, mine)).toBe(true);
		});
	});

	describe("yellow: most of one color", () => {
		it("more cards of a single color wins", () => {
			const mine = [c(1, "blue"), c(2, "blue"), c(3, "blue")];
			const theirs = [c(7, "red"), c(6, "red")];
			expect(checkTurnComparedToOpponent("yellow", mine, theirs)).toBe(true);
		});

		it("equal max-count ties break by highest card within each side's most-frequent color group", () => {
			const mine = [c(1, "blue"), c(2, "blue")]; // pair of blue, highest = blue 2
			const theirs = [c(7, "red"), c(6, "red")]; // pair of red, highest = red 7
			expect(checkTurnComparedToOpponent("yellow", mine, theirs)).toBe(false);
		});
	});

	describe("green: most even cards", () => {
		it("more even-numbered cards wins", () => {
			const mine = [c(2, "green"), c(4, "green")];
			const theirs = [c(6, "red")];
			expect(checkTurnComparedToOpponent("green", mine, theirs)).toBe(true);
		});

		it("equal even-count ties break by the highest even card", () => {
			const mine = [c(2, "red")];
			const theirs = [c(6, "violet")];
			expect(checkTurnComparedToOpponent("green", mine, theirs)).toBe(false);
			expect(checkTurnComparedToOpponent("green", theirs, mine)).toBe(true);
		});

		it("odd cards don't count toward the total at all", () => {
			const mine = [c(1, "red"), c(3, "red"), c(5, "red")]; // all odd
			const theirs = [c(2, "violet")]; // one even
			expect(checkTurnComparedToOpponent("green", mine, theirs)).toBe(false);
		});
	});

	describe("blue: most distinct colors", () => {
		it("more distinct colors wins, even with fewer total cards", () => {
			const mine = [c(1, "red"), c(1, "blue"), c(1, "green")]; // 3 distinct colors
			const theirs = [c(7, "violet"), c(6, "violet")]; // 1 distinct color, higher cards
			expect(checkTurnComparedToOpponent("blue", mine, theirs)).toBe(true);
		});

		it("equal distinct-color counts tie-break on the highest card in the FULL panel", () => {
			const mine = [c(1, "red"), c(2, "blue")]; // 2 distinct colors, highest = blue 2
			const theirs = [c(7, "green"), c(6, "violet")]; // 2 distinct colors, highest = green 7
			expect(checkTurnComparedToOpponent("blue", mine, theirs)).toBe(false);
			expect(checkTurnComparedToOpponent("blue", theirs, mine)).toBe(true);
		});
	});

	describe("indigo: most cards in a row (regression test for the length-comparison fix)", () => {
		it("a longer consecutive run wins even when the shorter run has a higher card", () => {
			const mine = [c(1, "red"), c(2, "red"), c(3, "red")]; // run of 3
			const theirs = [c(7, "red")]; // run of 1, but the highest single card overall
			expect(checkTurnComparedToOpponent("indigo", mine, theirs)).toBe(true);
			expect(checkTurnComparedToOpponent("indigo", theirs, mine)).toBe(false);
		});

		it("non-consecutive numbers don't form a run", () => {
			const mine = [c(1, "red"), c(3, "red"), c(5, "red")]; // no two consecutive
			const theirs = [c(4, "red"), c(5, "blue")]; // run of 2
			expect(checkTurnComparedToOpponent("indigo", mine, theirs)).toBe(false);
		});

		it("equal run length ties break via isHighestComparedToOpponent on the two runs", () => {
			const mine = [c(1, "red"), c(2, "red")]; // run of 2, highest = red 2
			const theirs = [c(4, "violet"), c(5, "violet")]; // run of 2, highest = violet 5
			expect(checkTurnComparedToOpponent("indigo", mine, theirs)).toBe(false); // 5 > 2
		});

		it("findLongestSequence picks the longest contiguous run, not just the count of any run", () => {
			const cards = [c(1, "red"), c(2, "red"), c(5, "blue"), c(6, "blue"), c(7, "blue")];
			expect(findLongestSequence(cards).map((card) => card.number)).toEqual([5, 6, 7]);
		});
	});

	describe("violet: most cards below four (regression test for the length-comparison fix)", () => {
		it("more low cards wins even against a higher single card", () => {
			const mine = [c(1, "red"), c(2, "red"), c(3, "red")]; // three below 4
			const theirs = [c(7, "red")]; // zero below 4
			expect(checkTurnComparedToOpponent("violet", mine, theirs)).toBe(true);
		});

		it("equal below-four counts tie-break on the highest card within each side's below-four group", () => {
			const mine = [c(1, "red")];
			const theirs = [c(3, "red")];
			expect(checkTurnComparedToOpponent("violet", mine, theirs)).toBe(false);
			expect(checkTurnComparedToOpponent("violet", theirs, mine)).toBe(true);
		});
	});
});

describe("isHighestComparedToOpponent", () => {
	it("an empty panel never wins", () => {
		expect(isHighestComparedToOpponent([], [c(1, "violet")])).toBe(false);
	});

	it("any non-empty panel beats an empty one", () => {
		expect(isHighestComparedToOpponent([c(1, "violet")], [])).toBe(true);
	});

	it("both empty: no cards to be highest, so false", () => {
		expect(isHighestComparedToOpponent([], [])).toBe(false);
	});
});

describe("getHighestInPanel", () => {
	it("picks the highest number, breaking ties by color score", () => {
		const panel = [c(3, "red"), c(7, "violet"), c(7, "orange")];
		expect(getHighestInPanel(panel)).toEqual(c(7, "orange"));
	});
});

describe("checkTurn", () => {
	it("is false if the resulting panel would be empty", () => {
		expect(
			checkTurn({
				pile: [{color: "red", initial: true}],
				playerPanel: [],
				opponents: [],
			})
		).toBe(false);
	});

	it("uses the top pile card's color as the active rule when nothing is added to the pile", () => {
		const opponents = [opponentWith([c(3, "red")])];
		expect(
			checkTurn({
				pile: [{color: "red", initial: true}],
				playerPanel: [c(5, "blue")],
				opponents,
				addedToPanel: c(6, "green"),
			})
		).toBe(true); // red rule: highest card — 6 beats 3
	});

	it("uses addedToPile's color as the new active rule instead of the pile's current top", () => {
		const opponents = [opponentWith([c(1, "red"), c(2, "red")])]; // 1 even card
		expect(
			checkTurn({
				pile: [{color: "red", initial: true}],
				playerPanel: [c(2, "blue"), c(4, "orange")], // 2 even cards
				opponents,
				addedToPile: c(1, "green"), // switches active rule to green: most evens
			})
		).toBe(true);
	});

	it("requires beating every opponent, not just one", () => {
		const opponents = [opponentWith([c(1, "violet")]), opponentWith([c(5, "red")])];
		expect(
			checkTurn({
				pile: [{color: "red", initial: true}],
				playerPanel: [c(3, "blue")],
				opponents,
			})
		).toBe(false); // beats the first opponent but loses to the second's red 5
	});
});

describe("checkMove", () => {
	const pile = [{color: "red" as const, initial: true as const}];

	it("toPanel: legal exactly when the resulting panel would beat every opponent under the current rule", () => {
		const opponents = [opponentWith([c(2, "red")])];
		expect(
			checkMove({
				hand: [c(5, "blue")],
				card: c(5, "blue"),
				actionType: "toPanel",
				pile,
				playerPanel: [],
				opponents,
			})
		).toBe(true);
	});

	it("toPile: legal exactly when the CURRENT (unchanged) panel would beat every opponent under the played card's color", () => {
		const opponents = [opponentWith([c(6, "red")])]; // 1 even card
		expect(
			checkMove({
				hand: [c(4, "green")],
				card: c(4, "green"), // green = most evens
				actionType: "toPile",
				pile,
				playerPanel: [c(2, "blue"), c(4, "orange")], // 2 even cards on our side
				opponents,
			})
		).toBe(true);
	});

	it("toPileAndContinue: legal if ANY other hand card would then form a legal toPanel move under the new rule", () => {
		const opponents = [opponentWith([c(1, "red")])];
		const changeRuleCard = c(3, "green"); // switches rule to green (most evens)
		const followUpCard = c(2, "blue"); // even card, beats an opponent with 0 evens

		expect(
			checkMove({
				hand: [changeRuleCard, followUpCard],
				card: changeRuleCard,
				actionType: "toPileAndContinue",
				pile,
				playerPanel: [],
				opponents,
			})
		).toBe(true);
	});

	it("toPileAndContinue: illegal if no remaining hand card would produce a legal follow-up", () => {
		const opponents = [opponentWith([c(7, "red")])]; // unbeatable under red (highest card)
		const changeRuleCard = c(3, "red"); // rule stays "highest card"
		const uselessFollowUp = c(1, "violet");

		expect(
			checkMove({
				hand: [changeRuleCard, uselessFollowUp],
				card: changeRuleCard,
				actionType: "toPileAndContinue",
				pile,
				playerPanel: [],
				opponents,
			})
		).toBe(false);
	});
});
