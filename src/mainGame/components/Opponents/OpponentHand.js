import styled from "styled-components";
import React, {useMemo} from "react";
import GameCard from "../../../shared/components/Card/GameCard";

// Overlapping fan of face-down cards. Negative margin pulls each card over the
// previous one; the first child cancels it so the fan stays centered.
const Fan = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	min-height: 1px;

	& > * + * {
		margin-left: clamp(-26px, -5vw, -16px);
	}
`;

const OpponentHand = ({count}) => {
	const handCards = useMemo(() => [...Array(count).keys()], [count]);

	return (
		<Fan>
			{handCards.map((i) => (
				<GameCard key={`opponent_card_${i}`} size="mini" card={{hidden: true}} />
			))}
		</Fan>
	);
};

export default OpponentHand;
