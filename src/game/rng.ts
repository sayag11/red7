// A tiny seedable PRNG so deck shuffling can be deterministic in tests and in
// any future local-simulation/bot mode. The live server keeps its own
// non-seeded shuffle (server/utils/initUtils.js) unchanged — this is not a
// replacement for it, just a pure, testable alternative for client-side code.

export type Rng = () => number;

/** mulberry32 — small, fast, decent-quality 32-bit PRNG. */
export const createRng = (seed: number): Rng => {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};
