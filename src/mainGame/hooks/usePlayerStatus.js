import {useOnlineStatusStore} from "../../store/onlineStore";
import {STATUS} from "../constants/constants";

export const usePlayerStatus = (playerId) => {
	const onlineStatus = useOnlineStatusStore();
	const {activePlayerId, loading, socketId, rooms, roomId} = onlineStatus || {};
	const _playerId = playerId || socketId;

	const room = rooms?.[roomId];
	const playerObj = room?.players?.[_playerId];

	let statusType;
	if (!playerObj) statusType = 'disconnected';
	else if (loading) statusType ='loading';
	else if (playerObj.lost) statusType ='lost';
	else if (playerObj.winner) statusType ='winner';
	// if it's an opponent and is active, reflect this in the status
	else if (activePlayerId === _playerId && activePlayerId !== socketId) statusType ='active';
	else if (activePlayerId !== socketId) statusType = 'notTurn';

	return {loading, playerObj, status: STATUS[statusType]};
};
