const socketEvents = {
	CREATE_ROOM: "socketCreateNewRoom",
	GAME_STATUS_UPDATE: "socketGameStatusUpdate",
	ONLINE_STATUS_UPDATE: "socketOnlineStatusUpdate",
	JOIN_ROOM: "socketJoinRoom",
	LEAVE_ROOM: "socketLeaveRoom",
	DISCONNECT: "disconnect",
	END_TURN: "socketEndTurn",
	PLAYER_LOST: "socketPlayerLost"
};

exports.socketEvents = socketEvents;
