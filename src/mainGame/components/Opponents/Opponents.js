import styled from "styled-components";
import React from "react";
import {useGameStatusStore} from "../../../store/gameStore";
import OpponentSection from "./OpponentSection";

const Row = styled.div`
	display: flex;
	justify-content: center;
	align-items: flex-start;
	gap: clamp(12px, 3vw, 28px);
	flex-wrap: wrap;
	width: 100%;
`;

const Opponents = () => {
	const gameStatus = useGameStatusStore();
	const {opponents = []} = gameStatus;

	return (
		<Row>
			{opponents.map((opponent) => (
				<OpponentSection
					key={`opponent_${opponent.playerId}`}
					opponent={opponent}
				/>
			))}
		</Row>
	);
};

export default Opponents;
