import {useCallback} from "react";
import {canRevertFromPanel, revertCardFromPanel as revertCardFromPanelPure} from "../../game/moves";
import {useGameStatusState} from "../../store/gameStore";
import {NO_MOVE_TO_REVERT} from "../constants/errors";

// This code is unused - can be used in the future to implement reverting from panel by clicking on it.
// (this requires addition of "finish turn" button

export const usePanelActions = (card) => {
	const [gameStatus, setGameStatus] = useGameStatusState();
	const {lastCardMovedToPanel, movedToPanelCount, playerHand, playerPanel} =
    gameStatus || {};

	const canRevertCard = canRevertFromPanel(movedToPanelCount, lastCardMovedToPanel, card);

	const revertCardFromPanel = useCallback(
		(card) => {
			if (movedToPanelCount === 0) {
				setGameStatus(_gameStatus => ({
					..._gameStatus,
					error: NO_MOVE_TO_REVERT,
				}));
			}
			else {
				const patch = revertCardFromPanelPure({playerPanel, playerHand, movedToPanelCount}, card);
				setGameStatus(_gameStatus => ({..._gameStatus, ...patch}));
			}
		},
		[
			playerPanel,
			movedToPanelCount,
			playerHand,
			setGameStatus,
		]
	);

	return {revertCardFromPanel, canRevertCard};
};
