// Derives the join/leave action state for a room row in the lobby list.
// Returns {id, label, variant, disabled} for rendering an action Button.
export const getRoomStatus = (room, playerId, alreadyInRoom) => {
	const {maxPlayers, players, gameStarted} = room;
	const playersCount = Object.keys(players || {}).length;
	const playerInCurrentRoom = Object.values(players || {}).find(
		(p) => p.id === playerId
	);

	let status;
	if (playerInCurrentRoom) {
		status = {id: "inRoom", label: "Leave room", variant: "danger"};
	}
	else if (gameStarted) {
		status = {id: "gameStarted", label: "Game started", variant: "ghost"};
	}
	else if (playersCount >= maxPlayers) {
		status = {id: "roomFull", label: "Room full", variant: "ghost"};
	}
	else {
		status = {id: "available", label: "Join room", variant: "success"};
	}

	// Disable joining if the player is already in a different room, or if the
	// room can't be joined (full / already started).
	status.disabled =
		(!!alreadyInRoom && status.id !== "inRoom") ||
		["gameStarted", "roomFull"].includes(status.id);

	return status;
};
