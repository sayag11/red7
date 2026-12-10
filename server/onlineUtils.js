const {socketEvents} = require("./socketEvents");

const {
	ONLINE_STATUS_UPDATE,
	GAME_STATUS_UPDATE
} = socketEvents;

const initListener = (io, socket) => {
	const listenToEvent = (socketEvent, callback) => {
		socket.on(socketEvent, (...args) => {
			try {
				callback.call(socket, ...args);
			}
			catch (e) {
				io.sockets.in(socket.id).emit(ONLINE_STATUS_UPDATE, {
					connectedToServer: false
				});
				io.sockets.in(socket.id).emit(GAME_STATUS_UPDATE, {
					error: `Error! ${e}`
				});
				console.log(e);
			}
		});
	};
	return {listenToEvent};
};



exports.initListener = initListener;