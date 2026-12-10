const {DEBUG_DECK_COUNT, INITIAL_CARDS_COUNT, COLOR_TO_SCORE, colorsMap} = require("../constants");
// TODO Yehonatan unify consts

const initGameCards = roomPlayers => {
	const handsToDeal = [];
	const initialPanelMap = {};
	let deck = shuffleDeck(generateDeck());

	deck = deck.slice(0, DEBUG_DECK_COUNT);

	// deal hands
	Object.values(roomPlayers).forEach((player, index) => {
		const hand = dealCards(deck, INITIAL_CARDS_COUNT);
		handsToDeal.push({index, playerId: player.id, hand, userName: player.userName});
	});

	// deal initial panel cards
	Object.values(roomPlayers).forEach(player => initialPanelMap[player.id] = {
		id: player.id,
		card: dealCards(deck, 1)?.[0]
	}
	);

	return {handsToDeal, initialPanelMap, deck};
};

const pickStartingPlayer = (initialPanelMap = {}) => {
	const startingPlayer = Object.values(initialPanelMap).reduce((a, b) => {
		if (a.card.number === b.card.number) {
			return COLOR_TO_SCORE[a.card.color] > COLOR_TO_SCORE[b.card.color] ? a : b;
		}
		else {
			return a.card.number > b.card.number ? a : b;
		}
	});
	return startingPlayer.id;
};

const shuffleDeck = (deck) => {
	for (let i = 0; i < 2000; i++) {
		const location1 = Math.floor(Math.random() * deck.length);
		const location2 = Math.floor(Math.random() * deck.length);
		const tmp = deck[location1];

		deck[location1] = deck[location2];
		deck[location2] = tmp;
	}
	return deck;
};

const generateDeck = () => {
	const deck = [];

	const colors = Object.keys(colorsMap);

	[...Array(7).keys()].forEach((number) => {
		colors.forEach((color) => {
			const card = {number: number + 1, color};
			deck.push(card);
		});
	});
	return deck;
};

const dealCards = (deck, amount) => {
	const dealtCards = [];

	if (deck.length < 1) {
		throw Error("deck is empty");
	}

	for (let i = 0; i < amount; i++) {
		const newCard = deck.pop();
		dealtCards.push(newCard);
	}
	return dealtCards;
};


exports.initGameCards = initGameCards;
exports.pickStartingPlayer = pickStartingPlayer;
