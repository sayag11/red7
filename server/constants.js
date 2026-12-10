const INITIAL_CARDS_COUNT = 7;
const DEBUG_DECK_COUNT = 49; // 49;
const ROOM_MIN_PLAYERS = 2;
const ROOM_MAX_PLAYERS = 2;
const MAX_USERNAME_LENGTH = 20;
const ROOM_INACTIVE_TTL_MS = 60 * 60 * 1000; // rooms idle longer than this get swept
const ROOM_SWEEP_INTERVAL_MS = 10 * 60 * 1000;

const colorsMap = {
	red: "#a41d21",
	orange: "#d55428",
	yellow: "#ceb62c",
	green: "#2a9d47",
	blue: "#0eabc6",
	indigo: "#20409a",
	violet: "#642f95",
};

// TODO Yehonatan this is duplicate from client
const COLOR_TO_SCORE = {
	red: 7,
	orange: 6,
	yellow: 5,
	green: 4,
	blue: 3,
	indigo: 2,
	violet: 1,
};

exports.colorsMap = colorsMap;
exports.INITIAL_CARDS_COUNT = INITIAL_CARDS_COUNT;
exports.ROOM_MIN_PLAYERS = ROOM_MIN_PLAYERS;
exports.ROOM_MAX_PLAYERS = ROOM_MAX_PLAYERS;
exports.COLOR_TO_SCORE = COLOR_TO_SCORE;
exports.DEBUG_DECK_COUNT = DEBUG_DECK_COUNT;
exports.MAX_USERNAME_LENGTH = MAX_USERNAME_LENGTH;
exports.ROOM_INACTIVE_TTL_MS = ROOM_INACTIVE_TTL_MS;
exports.ROOM_SWEEP_INTERVAL_MS = ROOM_SWEEP_INTERVAL_MS;