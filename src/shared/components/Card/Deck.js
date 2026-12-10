import styled from "styled-components";
import React from "react";
import {useDeckActions} from "../../../mainGame/hooks/useDeckActions";
import {generateCardId} from "../../../mainGame/utils/utils.js";
import {useGameStatusStore} from "../../../store/gameStore";
import GameCard from "./GameCard";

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

const Stack = styled.div`
	position: relative;
	display: grid;
`;

const DeckCard = styled(GameCard)`
	grid-column: 1;
	grid-row: 1;

	/* Only the top card casts a shadow; 30+ stacked shadows pile up into a
	   black blob around the deck. (The count badge is the last child.) */
	&:not(:nth-last-child(2)) {
		box-shadow: none;
	}
`;

const Count = styled.div`
	position: absolute;
	left: 50%;
	bottom: 8px;
	transform: translateX(-50%);
	padding: 4px 12px;
	border-radius: ${({theme}) => theme.radii.pill};
	background: ${({theme}) => theme.colors.scrim};
	border: 1px solid ${({theme}) => theme.colors.borderStrong};
	font-size: 13px;
	font-weight: ${({theme}) => theme.fontWeights.bold};
	white-space: nowrap;
	backdrop-filter: blur(4px);
`;

const EmptySlot = styled.div`
	width: clamp(46px, 9.5vmin, 72px);
	aspect-ratio: 5 / 7;
	border-radius: clamp(6px, 1.1vw, 12px);
	border: 2px dashed ${({theme}) => theme.colors.border};
	display: flex;
	align-items: center;
	justify-content: center;
	text-align: center;
	color: ${({theme}) => theme.colors.textFaint};
	font-size: 12px;
	padding: 8px;
`;

const Deck = () => {
	const gameStatus = useGameStatusStore();
	const {deck} = gameStatus;
	useDeckActions();

	const count = deck.length;

	return (
		<Slot>
			<Caption>Deck</Caption>
			{count ? (
				<Stack>
					{deck.map((card) => (
						<DeckCard
							key={generateCardId(card, "deck")}
							size="md"
							card={{...card, hidden: true}}
						/>
					))}
					<Count>{count} cards</Count>
				</Stack>
			) : (
				<EmptySlot>Deck empty</EmptySlot>
			)}
		</Slot>
	);
};

export default Deck;
