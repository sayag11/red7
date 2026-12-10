import {useCallback, useEffect, useMemo} from "react";
import {computeDeckBlockError, takeCardFromDeck} from "../../game/moves";
import {useGameStatusState} from "../../store/gameStore";
import {useGameStatus} from "./useGameStatus";
export const useDeckActions = () => {
	const [gameStatus, setGameStatus] = useGameStatusState();
	const {lastCardMovedToPanel, deckBlockError, playerHand, playerPanel, deck} = gameStatus || {};

	const {endTurn} = useGameStatus();

	// indicates if the deck is blocked
	const deckError = useMemo(
		() => computeDeckBlockError({lastCardMovedToPanel, playerPanel, deck}),
		[deck, lastCardMovedToPanel, playerPanel]
	);

	// this effect is triggered when a card is moved to the panel by the player
	useEffect(() => {
		if (lastCardMovedToPanel && Object.keys(lastCardMovedToPanel).length) {
			// TODO Yehonatan make autoTakeCard default behavior after animation is implemented
			if (deckError) { // if made a move but cannot take card,
				endTurn();
			}
			else { // else, nullify deckBlockError
				takeCard({auto:true});

			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [lastCardMovedToPanel]);

	const takeCard = useCallback((options) => {
		if (!deckBlockError || options?.auto) {
			const gameStatusToUpdate = takeCardFromDeck({deck, playerHand});
			endTurn(gameStatusToUpdate);
		}
		else {
			setGameStatus(_gameStatus => ({
				..._gameStatus,
				error: deckBlockError,
			}));
		}
	}, [
		deck,
		playerHand,
		setGameStatus,
		deckBlockError,
		endTurn,
	]);

	return {shouldTakeCard: !deckBlockError};
};
