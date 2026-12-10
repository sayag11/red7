import {useCallback} from "react";
import {socket} from "../../connection/socket";
import {socketEvents} from "../../connection/socketEvents";
import {newTurnInitialState, setGameStatus, useGameStatusStore} from "../../store/gameStore";
import {useOnlineStatusStore} from "../../store/onlineStore";
const {END_TURN, PLAYER_LOST} = socketEvents;

export const useGameStatus = () => {
	const onlineStatus = useOnlineStatusStore();
	const gameStatus = useGameStatusStore();
	const {roomId, socketId} = onlineStatus || {};

	const endTurn = useCallback((gameStatusToUpdate = {}) => {
		const newGameStatus = {
			...gameStatus,
			...gameStatusToUpdate,
			...newTurnInitialState,
			loading: true
		};
		const {playerPanel, playerHand, deck, pile} = newGameStatus;
		setGameStatus(_gameStatus => ({..._gameStatus, ...newGameStatus}));

		socket.emit(END_TURN, {roomId, socketId, playerPanel, playerHand, deck, pile});
	}, [roomId, socketId, gameStatus]);

	const playerLost = useCallback(socketId => {
		socket.emit(PLAYER_LOST, {roomId, playerId: socketId});
	}, [roomId]);


	return {endTurn, playerLost};
};
