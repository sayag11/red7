import {useCallback, useEffect} from "react";
import {useMenuActions} from "../../shared/hooks/useMenuActions";
import {useOnlineStatusStore} from "../../store/onlineStore";

const useOnlineInfo = () => {
	const onlineStatus = useOnlineStatusStore();

	useEffect(() => {
		const onlineInfo = Object.keys(onlineStatus).filter(key => typeof onlineStatus[key] !== 'object').map(key => ({
			displayName: key,
			displayValue: onlineStatus[key]
		}));
		const isConnected = onlineStatus?.connectedToServer;
		console.group("Online Status");
		console.log(`%cConnection Status: ${isConnected ? 'OK' : 'Disconnected'}`, `color: ${isConnected ? 'green' : 'red'}`);
		onlineInfo?.forEach(row => console.log(`${row.displayName} - ${row.displayValue}`));
		console.groupEnd();
	}, [onlineStatus]);

};

export const useDevStartGame = () => {
	const onlineStatus = useOnlineStatusStore();
	const {connectedToServer, rooms = {}} = onlineStatus || {};

	const {enterExistingRoom, createNewRoom} = useMenuActions();
	const roomsList = Object.values(rooms);

	const enterFirstAvailableRoom = useCallback(() => {
		enterExistingRoom(roomsList[0].roomId);
	}, [
		roomsList,
		enterExistingRoom
	]);

	useEffect(() => {
		if (!connectedToServer) return;
		if (roomsList.length === 1) {
			enterFirstAvailableRoom();
		}
		else if (roomsList.length === 0) {
			createNewRoom();
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [connectedToServer, roomsList?.length]);

	useOnlineInfo();
};
