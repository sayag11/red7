
const getPlayersStr = (_players) => {
	return `${Object.keys(_players).length} players: [${Object.values(_players).map((p) => `${p.id}, `)}]`;
};

const getNextPlayer = (roomPlayers, playerObj) => {
	const {opponents, index} = playerObj;
	// if the player is the last in the array - the next index is 0;
	const nextPlayerIndex =  index === opponents.length ? 0 : index + 1;

	return Object.values(roomPlayers).find(p => p.index === nextPlayerIndex);
};

const getNextPlayerId = (roomPlayers, playerObj) => {

	let nextPlayer = getNextPlayer(roomPlayers, playerObj);
	// if next player lost, move to the next one until finding a non-losing player
	while (nextPlayer?.lost) {
		nextPlayer = getNextPlayer(roomPlayers, nextPlayer);
	}
	return nextPlayer?.id;
};

exports.getPlayersStr = getPlayersStr;
exports.getNextPlayerId = getNextPlayerId;