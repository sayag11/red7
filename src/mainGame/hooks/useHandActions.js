import {useCallback} from "react";
import {getMoveLegality, moveCardToPanel as moveCardToPanelPure, moveCardToPile as moveCardToPilePure} from "../../game/moves";
import {useGameStatusState} from "../../store/gameStore";
import {useGameStatus} from "./useGameStatus";

const CHANGE_RULE_TEXT = "Change rule with card - finish turn";
const TO_PANEL_TEXT = "Play card in panel - finish turn";
const CHANGE_RULE_AND_CONTINUE_TEXT = "Change rule with card - continue turn";

const TEXT_BY_TYPE = {
	toPile: CHANGE_RULE_TEXT,
	toPanel: TO_PANEL_TEXT,
	toPileAndContinue: CHANGE_RULE_AND_CONTINUE_TEXT,
};

export const useHandActions = () => {
	const [gameStatus, setGameStatus] = useGameStatusState();
	const {movedToPanelCount, movedToPileCount, playerHand, playerPanel, opponents, pile} = gameStatus || {};

	const {endTurn} = useGameStatus();

	// change rule
	const moveCardToPile = useCallback(
		({card, shouldEnd}) => {
			const gameStatusToUpdate = moveCardToPilePure({playerHand, pile, movedToPileCount}, card);
			setGameStatus(_gameStatus => ({..._gameStatus, ...gameStatusToUpdate}));
			shouldEnd && endTurn(gameStatusToUpdate);
		},
		[
			endTurn,
			pile,
			movedToPileCount,
			playerHand,
			setGameStatus,
		]
	);
	const moveCardToPanel = useCallback(
		({card}) => {
			const gameStatusToUpdate = moveCardToPanelPure({playerHand, playerPanel, movedToPanelCount}, card);
			setGameStatus(_gameStatus => ({..._gameStatus, ...gameStatusToUpdate}));
		},
		[
			playerHand,
			playerPanel,
			movedToPanelCount,
			setGameStatus,
		]
	);

	const getHandOptions = useCallback(card => {
		const legality = getMoveLegality(card, {playerHand, playerPanel, pile, opponents, movedToPanelCount, movedToPileCount});
		const callbackByType = {
			toPile: () => moveCardToPile({card, shouldEnd: true}),
			toPanel: () => moveCardToPanel({card}),
			toPileAndContinue: () => moveCardToPile({card}),
		};

		return legality.map(option => ({
			...option,
			text: TEXT_BY_TYPE[option.type],
			callback: callbackByType[option.type],
		}));
	}, [moveCardToPanel, movedToPileCount, moveCardToPile, movedToPanelCount, pile, playerPanel, playerHand, opponents]);

	return {getHandOptions};
};
