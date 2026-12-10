import {useCallback} from "react";
import {socket} from "../../connection/socket";
import {socketEvents} from "../../connection/socketEvents";
import {gameStatusInitialState, setGameStatus} from "../../store/gameStore";
import {setOnlineStatus} from "../../store/onlineStore";

const {LEAVE_ROOM} = socketEvents;

/** Leaves the current room on the server and resets local state back to the main menu */
export const useLeaveGame = () => {
	return useCallback((roomId) => {
		if (roomId) socket.emit(LEAVE_ROOM, roomId);

		setOnlineStatus(_onlineStatus => ({
			..._onlineStatus,
			gameStarted: false,
			roomId: null,
			activePlayerId: null,
		}));
		setGameStatus(gameStatusInitialState);
	}, []);
};
