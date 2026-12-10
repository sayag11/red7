export const filterDifferent = (card) => {
	return (_card) => !areCardsEqual(_card, card);
};

export const areCardsEqual = (a, b) =>
	a.number === b.number && a.color === b.color;

export const generateCardId = (card, suffix) => `card_${card.number}_${card.color}_${suffix}`;

export const getTopCard = pile => pile[pile.length - 1];

export const shortenId = (id, sliceBy = 4) => id?.slice(0, sliceBy);
