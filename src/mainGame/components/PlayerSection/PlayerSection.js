import styled from "styled-components";
import React from "react";
import Panel from "../../../shared/components/Panel/Panel";
import {HandLayout, Overlay, StatusBadge} from "../../../shared/components/styles";
import {useGameStatusStore} from "../../../store/gameStore";
import {usePlayerStatus} from "../../hooks/usePlayerStatus";
import PlayerHand from "./PlayerHand";

const Section = styled(HandLayout)`
	gap: 10px;
	padding-top: 6px;
`;

const TurnBanner = styled.div`
	display: inline-flex;
	align-items: center;
	gap: 8px;
	padding: 5px 16px;
	border-radius: ${({theme}) => theme.radii.pill};
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid ${({theme}) => theme.colors.success};
	color: ${({theme}) => theme.colors.success};
	font-size: 13px;
	font-weight: ${({theme}) => theme.fontWeights.bold};
	letter-spacing: 0.04em;
	box-shadow: 0 0 18px rgba(34, 197, 94, 0.25);

	&::before {
		content: "";
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: ${({theme}) => theme.colors.success};
		box-shadow: 0 0 10px ${({theme}) => theme.colors.success};
	}
`;

const PlayerSection = () => {
	const {status} = usePlayerStatus();
	const gameStatus = useGameStatusStore();
	const {playerHand, playerPanel} = gameStatus || {};

	return (
		<Section $blocked={status}>
			{status && (
				<Overlay color={status.color}>
					<StatusBadge>{status.text}</StatusBadge>
				</Overlay>
			)}
			{!status && <TurnBanner>Your turn</TurnBanner>}
			<Panel panel={playerPanel} id="player" size="sm" />
			<PlayerHand hand={playerHand} />
		</Section>
	);
};

export default PlayerSection;
