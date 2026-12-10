import {useCallback} from "react";
import {socket} from "../../connection/socket";
import {socketEvents} from "../../connection/socketEvents";
const {LEAVE_ROOM, JOIN_ROOM, CREATE_ROOM} = socketEvents;


export const useMenuActions = () => {

	const enterExistingRoom = useCallback((roomId, userName = 'Player') => {
		socket.emit(JOIN_ROOM, {userName}, roomId);
	}, []);

	const leaveRoom = useCallback((roomId) => {
		socket.emit(LEAVE_ROOM, roomId);
	}, []);

	const createNewRoom = useCallback((userName = 'Player', options) => {
		socket.emit(CREATE_ROOM, {userName}, options);
	}, []);

	return {enterExistingRoom, leaveRoom, createNewRoom};
};
