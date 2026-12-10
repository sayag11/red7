import {useCallback} from "react";
import {revertCardFromPile as revertCardFromPilePure} from "../../game/moves";
import {useGameStatusState} from "../../store/gameStore";
import {useDeckActions} from "./useDeckActions";

export const usePileActions = () => {
	const [gameStatus, setGameStatus] = useGameStatusState();
	const {movedToPileCount, playerHand, pile} = gameStatus || {};
	const {shouldTakeCard} = useDeckActions();

	const revertCardFromPile = useCallback(() => {
		const result = revertCardFromPilePure({pile, playerHand, movedToPileCount}, shouldTakeCard);
		if (result.ok) {
			setGameStatus(_gameStatus => ({..._gameStatus, ...result.patch}));
		}
		else {
			setGameStatus(_gameStatus => ({
				..._gameStatus,
				error: result.error,
			}));
		}
	}, [
		pile,
		movedToPileCount,
		playerHand,
		setGameStatus,
		shouldTakeCard
	]);

	return {revertCardFromPile, canRevertCard: movedToPileCount === 1};
};
