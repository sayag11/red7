import {useCallback} from "react";
import {socket} from "../../connection/socket";
import {socketEvents} from "../../connection/socketEvents";
import {setGameStatus} from "../../store/gameStore";
import {setOnlineStatus, useOnlineStatusStore} from "../../store/onlineStore";

// Connection lifecycle logs are for development only; production consoles stay quiet.
const debugLog = import.meta.env.DEV ? console.log.bind(console) : () => {};
const {GAME_STATUS_UPDATE, ONLINE_STATUS_UPDATE, CONNECT_ERROR, CONNECT, DISCONNECT} = socketEvents;

export const useOnlineStatus = () => {
	const onlineStatus = useOnlineStatusStore();
	const updateGameStatus = useCallback(
		(gameStatusToUpdate) => {
			setGameStatus((_gameStatus) => ({
				..._gameStatus,
				...gameStatusToUpdate,
			}));
		},
		[]
	);

	const updateOnlineStatus = useCallback(
		(updatedOnlineStatus) => {
			setOnlineStatus(_onlineStatus => ({
				..._onlineStatus,
				...updatedOnlineStatus,
			}));
		},
		[]
	);

	const setSocketId = useCallback(() => {
		setOnlineStatus(_onlineStatus => ({
			..._onlineStatus,
			socketId: socket.id,
		}));
	}, []);

	const setSocketListeners = useCallback(() => {
		debugLog('trying to connect');
		socket.connect();
		socket.on(CONNECT, () => {
			setSocketId();
			debugLog('CONNECTED');
		});
		socket.on(GAME_STATUS_UPDATE, updateGameStatus);
		socket.on(ONLINE_STATUS_UPDATE, updateOnlineStatus); // update online status with server info (rooms)
		socket.on(CONNECT_ERROR, () => debugLog('CONNECT_ERROR'));
		socket.on(DISCONNECT, (reason) => debugLog('DISCONNECT', reason));
	}, [setSocketId, updateGameStatus, updateOnlineStatus]);

	// const disconnectSockets = useCallback(() => {
	// 	socket.off(CONNECT, setSocketId);
	// 	socket.off(GAME_STATUS_UPDATE, updateGameStatus);
	// }, [updateGameStatus]);


	return {setSocketListeners, onlineStatus, updateOnlineStatus};

};
