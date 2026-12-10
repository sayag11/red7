const {randomUUID} = require('crypto');
const {
	ROOM_MAX_PLAYERS,
	ROOM_MIN_PLAYERS,
	MAX_USERNAME_LENGTH,
	ROOM_INACTIVE_TTL_MS,
	ROOM_SWEEP_INTERVAL_MS
} = require("./constants");
const {initListener} = require("./onlineUtils");
const {socketEvents} = require("./socketEvents");
const {getPlayersStr, getNextPlayerId} = require("./utils/gameUtils");
const {initGameCards, pickStartingPlayer} = require("./utils/initUtils");
const {
	CREATE_ROOM,
	DISCONNECT,
	JOIN_ROOM,
	LEAVE_ROOM,
	GAME_STATUS_UPDATE,
	ONLINE_STATUS_UPDATE,
	END_TURN,
	PLAYER_LOST
} = socketEvents;

let io;

const activeUsers = {};
const rooms = {};

// TODO Yehonatan separate functions to files and folders

const sanitizeUserName = (userName) =>
	String(userName ?? "").trim().slice(0, MAX_USERNAME_LENGTH) || "Player";

const touchRoom = (roomId) => {
	if (rooms[roomId]) rooms[roomId].lastActivityAt = Date.now();
};

const initializeGame = (sio, socket) => {
	/**
   * initializeGame sets up all the socket event listeners.
   */

	// initialize global variables.
	io = sio;

	// pushes this socket to an array which stores all the active sockets.
	activeUsers[socket.id] = socket;
	console.log("player initiated connection -  ", getPlayersStr(activeUsers));

	const {listenToEvent} = initListener(io, socket);

	// Run code when the client disconnects from their socket session.
	listenToEvent(DISCONNECT, onDisconnect);

	// // Sends new move to the other socket session in the same room.
	// gameSocket.on("new move", newMove)

	// User creates new game room after clicking 'Create Game' on the frontend
	listenToEvent(CREATE_ROOM, createNewRoom);

	// User joins gameRoom
	listenToEvent(JOIN_ROOM, playerJoinsRoom);
	listenToEvent(LEAVE_ROOM, playerLeavesRoom);
	listenToEvent(END_TURN, playerEndTurn);
	listenToEvent(PLAYER_LOST, playerLost);

	io.sockets.emit(ONLINE_STATUS_UPDATE, {
		rooms,
		connectedToServer: true
	});
};

function playerEndTurn({roomId, socketId, playerPanel, playerHand, deck, pile}) {

	// TODO Yehonatan - Add validation to the move! to make sure it fits the cards in hand in server,
	//  and different from all cards of opponents and deck

	const room = rooms[roomId];
	const playerObj = room?.players?.[socketId];

	// stale/invalid turn (e.g. the room was swept or the sender isn't in it) - ignore
	if (!playerObj || socketId !== this.id) return;

	touchRoom(roomId);
	const opponents = playerObj.opponents;

	// update the opponent's game status
	opponents.forEach(({playerId: otherId, index, opponentHandCount, opponentPanel}) => {
		// update online and game status for each of the opponents (will be named "others" in this scope)

		const otherObj = room.players[otherId];

		// define the other player
		const othersOpponents = otherObj.opponents.map(opp => opp.playerId === socketId ? {
			...opp,
			opponentHandCount: playerHand.length,
			opponentPanel: playerPanel
		} : opp);

		updatePlayerAndGameStatus(roomId, otherId, {
			opponents: othersOpponents,
			deck,
			pile,
		});
	});

	updateRoomAndOnlineStatus(roomId, {
		activePlayerId: getNextPlayerId(room.players, playerObj),
		loading: false
	});
}

function getWinnerId(room) {
	const playersArr = Object.values(room.players);

	let losingPlayersCount = 0;
	playersArr.forEach(player => player.lost && losingPlayersCount++);

	if (losingPlayersCount === playersArr.length - 1) {
		return playersArr.find(player => !player.lost).id;
	}
}

function playerLost({roomId, playerId}) {
	// players may only report their own loss, and only in a room they're part of
	if (playerId !== this.id || !rooms[roomId]?.players?.[playerId]) return;

	touchRoom(roomId);
	rooms[roomId].players[playerId] = {
		...rooms[roomId].players[playerId],
		lost: true
	};

	const winnerId = getWinnerId(rooms[roomId]);

	if (winnerId) {
		rooms[roomId].players[winnerId] = {
			...rooms[roomId].players[winnerId],
			winner: true
		};
	}

	updateRoomAndOnlineStatus(roomId, {
		activePlayerId: getNextPlayerId(rooms[roomId].players, rooms[roomId].players[playerId]),
	});

	io.sockets.emit(ONLINE_STATUS_UPDATE, {
		rooms,
	});
}

// TODO Create separate event emitting for start game. check that the amount of connected players is between defined minimum and maximum
// organize logic of when player joins room
function playerJoinsRoom(player, roomId) {
	/**
   * Joins the given socket to a session with it's roomId
   */

	const userName = sanitizeUserName(player?.userName);

	// A reference to the player's Socket.IO socket object

	// Look up the room ID in the Socket.IO manager object.
	const room = rooms[roomId];

	// If the room doesn't exist, emit error
	if (room === undefined) {
		this.emit(GAME_STATUS_UPDATE, {
			error: "This game session does not exist.",
		});
		return;
	}
	// if the room is already full, emit error
	if (Object.keys(room.players).length === room.maxPlayers) {
		this.emit(GAME_STATUS_UPDATE, {
			error: `There are already ${room.maxPlayers} people playing in this room.`,
		});
		return;
	}
	this.join(roomId);
	rooms[roomId].players[this.id] = {userName, id: this.id, roomId};
	touchRoom(roomId);

	// update on the new rooms status after a player joined to a room
	io.sockets
		.emit(ONLINE_STATUS_UPDATE, {rooms});


	// TODO: confirm the client still reads `roomId` from this ONLINE_STATUS_UPDATE; remove if unused
	if (Object.keys(room.players).length === 1) {
		io.sockets
			.in(roomId)
			.emit(ONLINE_STATUS_UPDATE, {roomId});
	}

	// if the player that joined filled the room to ${maxPlayers}.
	if (Object.keys(room.players).length === room.maxPlayers) {
		startGame.call(this, roomId);
	}
}

function startGame(roomId) {
	rooms[roomId] = {
		...rooms[roomId],
		gameStarted: true
	};
	// update all rooms that game started at room with roomId
	io.sockets.emit(ONLINE_STATUS_UPDATE, {rooms});

	let roomPlayers = rooms[roomId].players;
	console.log("Game Started - Connected Players: ", getPlayersStr(roomPlayers));

	// init game cards
	const {handsToDeal, initialPanelMap, deck} = initGameCards(roomPlayers);

	handsToDeal.forEach(({index, playerId, hand}) => {
		// initialize opponents for player
		const opponents = handsToDeal.filter(handObj => handObj.playerId !== playerId).map((oppObj) => ({
			index: oppObj.index,
			userName: oppObj.userName,
			playerId: oppObj.playerId,
			opponentHandCount: oppObj.hand.length,
			opponentPanel: [initialPanelMap[oppObj.playerId].card]
		}));

		// initial player's cards
		const newPlayerState = {
			index,
			deck,
			playerHand: hand,
			playerPanel: [initialPanelMap[playerId].card],
			opponents
		};

		updatePlayerAndGameStatus(roomId, playerId, newPlayerState);
	});

	const initialHighestCardPlayerId = pickStartingPlayer(initialPanelMap);
	const activePlayerId = getNextPlayerId(roomPlayers, roomPlayers[initialHighestCardPlayerId]);

	io.sockets
		.in(roomId)
		.emit(ONLINE_STATUS_UPDATE, {
			gameStarted: true,
			activePlayerId,
			roomId,
		});

}

function createNewRoom(player, options = {}) {

	// if the player already created a room they're still in, return an error
	// (a room they've already left shouldn't block them from starting a new one)
	const existingPlayerRoom = Object.values(rooms).find(
		room => room.creatorId === this.id && room.players[this.id]
	);
	if (existingPlayerRoom) {
		this.emit(GAME_STATUS_UPDATE, {
			error: `User already created a room: id: ${existingPlayerRoom.roomId}`
		});
		return;
	}

	const newRoomId = randomUUID();

	rooms[newRoomId] = {
		creatorName: sanitizeUserName(player?.userName),
		roomId: newRoomId,
		creatorId: this.id,
		lastActivityAt: Date.now(),
		players: {},
		// TODO Yehonatan change to param decided by room creator (at least the max value)
		maxPlayers: ROOM_MAX_PLAYERS,
		minPlayers: ROOM_MIN_PLAYERS
	};
	io.sockets.emit(ONLINE_STATUS_UPDATE, {
		rooms
	});

	// Join the Room and wait for the other player
	if (options?.enter) {
		this.join(newRoomId);
		playerJoinsRoom.call(this, player, newRoomId);
	}
}

function onDisconnect(err) {
	delete activeUsers[this.id];

	// delete room if last player
	const currentRoom = Object.values(rooms).find(room => !!room.players[this.id]);

	if (!currentRoom) return; // if current room doesn't exist, return

	playerLeavesRoom.call(this, currentRoom.roomId);

	console.log(`${this.id} disconnected`);
	console.log(`disconnect reason: ${err}`);
	console.log("remaining connected users ", getPlayersStr(activeUsers));

}

function playerLeavesRoom(roomId) {
	const roomPlayers = rooms[roomId]?.players;
	if (!roomPlayers) return; // room already gone (e.g. swept or deleted)

	delete roomPlayers[this.id]; // delete player from room

	if (!Object.keys(roomPlayers).length) {
		delete rooms[roomId];
	}
	else if (Object.keys(roomPlayers).length >= 1) { // if more than one player are left after player with this.id disconnects
		console.log('left alone! should disconnect');
	}

	io.sockets.emit(ONLINE_STATUS_UPDATE, {
		rooms
	});
}

/** Updates the player and game status*/
function updatePlayerAndGameStatus(roomId, playerId, newState) {
	rooms[roomId].players[playerId] = {
		...rooms[roomId].players[playerId],
		...newState
	};
	io.sockets.in(playerId).emit(GAME_STATUS_UPDATE, newState);
}

function updateRoomAndOnlineStatus(roomId, newState, options = {}) {
	rooms[roomId] = {
		...rooms[roomId],
		...newState
	};
	io.sockets.in(roomId).emit(ONLINE_STATUS_UPDATE, newState);
}

/** Deletes rooms with no activity for ROOM_INACTIVE_TTL_MS and notifies all clients */
function sweepStaleRooms() {
	const now = Date.now();
	let sweptCount = 0;

	Object.values(rooms).forEach(room => {
		if (now - (room.lastActivityAt || 0) > ROOM_INACTIVE_TTL_MS) {
			delete rooms[room.roomId];
			sweptCount++;
		}
	});

	if (sweptCount && io) {
		console.log(`swept ${sweptCount} stale room(s), ${Object.keys(rooms).length} remaining`);
		io.sockets.emit(ONLINE_STATUS_UPDATE, {rooms});
	}
}

/** Starts the periodic stale-room cleanup. Call once at server startup. */
function startRoomSweeper(sio) {
	io = sio;
	const interval = setInterval(sweepStaleRooms, ROOM_SWEEP_INTERVAL_MS);
	interval.unref?.();
	return interval;
}

exports.initializeGame = initializeGame;
exports.startRoomSweeper = startRoomSweeper;
exports.sweepStaleRooms = sweepStaleRooms;
