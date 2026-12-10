import styled from "styled-components";
import React from "react";
import {generateCardId} from "../../../mainGame/utils/utils";
import GameCard from "../Card/GameCard";

const PanelWrapper = styled.div`
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	align-items: center;
	gap: clamp(3px, 0.8vw, 8px);
	min-height: 8px;
	max-width: min(92vw, 720px);
`;

const Panel = ({panel, id, size = "md"}) => {
	return (
		<PanelWrapper>
			{panel.map((card) => (
				<GameCard
					key={generateCardId(card, `panel_${id}`)}
					card={card}
					size={size}
				/>
			))}
		</PanelWrapper>
	);
};

export default Panel;
