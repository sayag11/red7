export const INITIAL_CARDS_COUNT = 7;

export const colorsMap = {
	red: "#a41d21",
	orange: "#d55428",
	yellow: "#ceb62c",
	green: "#2a9d47",
	blue: "#0eabc6",
	indigo: "#20409a",
	violet: "#642f95",
};

export const STATUS = {
	loading: {
		type: 'loading',
		color: 'white',
		text: '...'
	},
	disconnected: {
		type: 'disconnected',
		color: 'rgba(151,151,151,0.17)',
		text: 'Disconnected'
	},
	notTurn: {
		type: 'notTurn',
		color: 'rgba(151,151,151,0.17)',
		text: 'Not Your Turn'
	},
	active: {
		type: 'active',
		color: 'rgba(66,255,0,0.11)',
		text: 'Active Player'
	},
	lost: {
		type: 'lost',
		color: 'rgba(145,145,145,0.34)',
		text: 'Player Lost'
	},
	winner: {
		type: 'winner',
		color: 'rgba(66,255,0,0.3)',
		text: 'Winner'
	}
};

export const colors = {
	notTurn: 'rgba(151,151,151,0.46)',
	lost: '#919191',
	winner: 'rgba(66,255,0,0.3)'
};

export const COLOR_TO_SCORE = {
	red: 7,
	orange: 6,
	yellow: 5,
	green: 4,
	blue: 3,
	indigo: 2,
	violet: 1,
};

export const COLOR_TO_RULE = {
	red: 'Highest Card',
	orange: 'Most of one number',
	yellow: 'Most of one color',
	green: 'Most even cards',
	blue: 'Most of different colors',
	indigo: 'Most cards in a row',
	violet: 'Most below four'
};

// TODO Yehonatan  move all color metadata to one object!