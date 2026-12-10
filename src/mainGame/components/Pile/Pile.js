import styled from "styled-components";
import React from "react";
import GameCard from "../../../shared/components/Card/GameCard.js";
import {useGameStatusStore} from "../../../store/gameStore";
import {usePileActions} from "../../hooks/usePileActions";
import {generateCardId} from "../../utils/utils";

const Slot = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
`;

const Caption = styled.span`
	font-size: 11px;
	letter-spacing: 0.16em;
	text-transform: uppercase;
	color: ${({theme}) => theme.colors.textFaint};
	font-weight: ${({theme}) => theme.fontWeights.semibold};
`;

// All pile cards occupy the same grid cell so they stack; only the top shows.
const Stack = styled.div`
	display: grid;
`;

const PileCard = styled(GameCard)`
	grid-column: 1;
	grid-row: 1;
	cursor: ${({$blocked}) => ($blocked ? "not-allowed" : "pointer")};
	transition: transform ${({theme}) => theme.transition};

	&:not([data-blocked="true"]):hover {
		transform: translateY(-4px);
	}
`;

const Pile = () => {
	const gameStatus = useGameStatusStore();
	const {pile} = gameStatus;

	const {revertCardFromPile, canRevertCard} = usePileActions();

	return (
		<Slot>
			<Caption>Rule pile</Caption>
			<Stack>
				{pile.map((pileCard, index) => (
					<PileCard
						onClick={index === pile.length - 1 ? revertCardFromPile : null}
						$blocked={!canRevertCard}
						data-blocked={!canRevertCard}
						key={generateCardId(pileCard, "pile")}
						card={pileCard}
						size="md"
					/>
				))}
			</Stack>
		</Slot>
	);
};

export default Pile;
