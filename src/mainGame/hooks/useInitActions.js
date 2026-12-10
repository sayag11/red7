import {useEffect} from "react";
import {isEliminated} from "../../game/moves";
import {gameStatusInitialState, useGameStatusState} from "../../store/gameStore";
import {useGameStatus} from "./useGameStatus";
import {useOnlineStatus} from "./useOnlineStatus";
import {usePrevious} from "./usePrevious";

export const useInitActions = () => {
	const {setSocketListeners, onlineStatus, updateOnlineStatus} = useOnlineStatus();
	const {playerLost} = useGameStatus();

	const [gameStatus, setGameStatus] = useGameStatusState();
	const {playerHand, playerPanel, pile, opponents = [], movedToPanelCount, movedToPileCount} = gameStatus || {};
	const {activePlayerId, socketId, gameStarted, connectedToServer, rooms, roomId} = onlineStatus || {};

	const isPlayerTurn = activePlayerId === socketId;
	const previousIsPlayerTurn = usePrevious(isPlayerTurn);

	// TODO Yehonatan refactor - reduce ammout of useEffects using this https://beta.reactjs.org/learn/you-might-not-need-an-effect
	useEffect(() => {
		setSocketListeners();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// if the active room no longer exists on the server (e.g. the server restarted
	// and lost its in-memory rooms), reset local state and return to the main menu
	useEffect(() => {
		if (gameStarted && rooms && !rooms[roomId]) {
			updateOnlineStatus({gameStarted: false, roomId: null, activePlayerId: null});
			setGameStatus(gameStatusInitialState);
		}
	}, [gameStarted, rooms, roomId, updateOnlineStatus, setGameStatus]);

	// effect for when a turn is changed to active - check if player lost and game is over!
	useEffect(() => {
		// if the turn just turned to the player.
		if (isPlayerTurn && previousIsPlayerTurn === false) {
			const turnState = {playerHand, playerPanel, pile, opponents, movedToPanelCount, movedToPileCount};
			if (isEliminated(playerHand, turnState, opponents)) {
				playerLost(socketId);
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isPlayerTurn, previousIsPlayerTurn]);
    
	
	return gameStarted && connectedToServer;
};
