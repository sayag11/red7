import styled, {css} from "styled-components";
import React from "react";
import Panel from "../../../shared/components/Panel/Panel";
import {Overlay, StatusBadge} from "../../../shared/components/styles";
import {usePlayerStatus} from "../../hooks/usePlayerStatus";
import OpponentHand from "./OpponentHand";

const Card = styled.div`
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 6px;
	padding: 8px 16px 10px;
	border-radius: ${({theme}) => theme.radii.lg};
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid
		${({theme, $active}) =>
		$active ? theme.colors.primary : theme.colors.border};
	transition: ${({theme}) => theme.transition};
	${({theme, $active}) =>
		$active &&
		css`
			box-shadow: ${theme.shadows.glow};
		`};
`;

const Header = styled.div`
	display: flex;
	align-items: center;
	gap: 10px;
`;

const Name = styled.span`
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	font-size: 14px;
`;

const Chip = styled.span`
	font-size: 11px;
	padding: 3px 9px;
	border-radius: ${({theme}) => theme.radii.pill};
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	background: ${({theme, $active}) =>
		$active ? theme.colors.primary : theme.colors.surfaceStrong};
	color: ${({theme}) => theme.colors.text};
`;

const OpponentSection = ({opponent = {}}) => {
	const {playerId, userName, opponentHandCount, opponentPanel = []} = opponent;
	const {status} = usePlayerStatus(playerId);

	const isActive = status?.type === "active";
	const isTerminal = status?.type === "lost" || status?.type === "winner";

	return (
		<Card $active={isActive}>
			<Header>
				<Name>{userName || "Opponent"}</Name>
				<Chip $active={isActive}>
					{isActive ? "Their turn" : `${opponentHandCount} cards`}
				</Chip>
			</Header>

			<OpponentHand count={opponentHandCount} />
			<Panel panel={opponentPanel} size="sm" />

			{isTerminal && (
				<Overlay color={status.color}>
					<StatusBadge>{status.text}</StatusBadge>
				</Overlay>
			)}
		</Card>
	);
};

export default OpponentSection;
