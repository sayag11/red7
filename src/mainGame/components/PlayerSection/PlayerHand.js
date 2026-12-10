import styled from "styled-components";
import React from "react";
import ActionsPopper from "../../../shared/components/Card/ActionsPopper.js";
import GameCard from "../../../shared/components/Card/GameCard.js";
import {generateCardId} from "../../utils/utils";

const Wrapper = styled.div`
	display: flex;
	justify-content: center;
	align-items: flex-end;
	gap: clamp(4px, 1vw, 10px);
	padding: 8px 12px 4px;
	max-width: 100%;
	overflow-x: auto;
	overflow-y: visible;
	scroll-snap-type: x proximity;

	${({theme}) => theme.media.maxTablet} {
		justify-content: flex-start;
	}
`;

const CardSlot = styled.div`
	flex: 0 0 auto;
	scroll-snap-align: center;
	transition: transform ${({theme}) => theme.transition};

	&:hover {
		transform: translateY(-12px);
		z-index: 3;
	}
`;

const StyledGameCard = styled(GameCard)`
	cursor: pointer;
	&:hover {
		box-shadow: ${({theme}) => theme.shadows.cardHover};
	}
`;

const PlayerHand = ({hand}) => {
	const handCount = hand?.length;

	if (!hand || !handCount) return null;

	return (
		<Wrapper>
			{hand.map((card) => (
				<CardSlot key={generateCardId(card, "hand_bottom")}>
					<ActionsPopper card={card}>
						<StyledGameCard card={card} size="sm" />
					</ActionsPopper>
				</CardSlot>
			))}
		</Wrapper>
	);
};

export default PlayerHand;
