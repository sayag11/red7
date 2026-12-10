import styled from "styled-components";
import React from "react";
import Deck from "../../../shared/components/Card/Deck";
import {Button} from "../../../shared/components/ui";
import {useGameStatusStore} from "../../../store/gameStore";
import {useOnlineStatusStore} from "../../../store/onlineStore";
import {colorRule} from "../../../theme/theme";
import {useLeaveGame} from "../../hooks/useLeaveGame";
import {usePlayerStatus} from "../../hooks/usePlayerStatus";
import Opponents from "../Opponents/Opponents";
import Pile from "../Pile/Pile";
import PlayerSection from "../PlayerSection/PlayerSection";

// Grid pins the opponent row to the top and the player row to the bottom (both
// content-sized and always fully visible); the center row absorbs the slack and
// scrolls only if it can't fit.
const Board = styled.div`
	width: 100%;
	height: 100%;
	display: grid;
	grid-template-rows: auto minmax(0, 1fr) auto;
	gap: clamp(6px, 1.5vh, 16px);
	padding: clamp(8px, 2vh, 20px) clamp(10px, 3vw, 36px);
	overflow: hidden;
`;

const Region = styled.div`
	width: 100%;
	display: flex;
	justify-content: center;
`;

const CenterStage = styled(Region)`
	align-items: center;
	gap: clamp(16px, 5vw, 56px);
	flex-wrap: wrap;
	overflow: auto;
`;

const RuleIndicator = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	min-width: 120px;
`;

const RuleLabel = styled.span`
	font-size: 11px;
	letter-spacing: 0.16em;
	text-transform: uppercase;
	color: ${({theme}) => theme.colors.textFaint};
	font-weight: ${({theme}) => theme.fontWeights.semibold};
`;

const RuleChip = styled.div`
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 16px;
	border-radius: ${({theme}) => theme.radii.pill};
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid ${({theme, $color}) => theme.colors.rainbow[$color] || theme.colors.border};
	box-shadow: 0 0 22px ${({theme, $color}) => `${theme.colors.rainbow[$color]}55`};
`;

const Swatch = styled.span`
	width: 16px;
	height: 16px;
	border-radius: 5px;
	background: ${({theme, $color}) => theme.colors.rainbow[$color]};
	box-shadow: 0 0 10px ${({theme, $color}) => theme.colors.rainbow[$color]};
`;

const RuleText = styled.div`
	display: flex;
	flex-direction: column;
	line-height: 1.15;
`;

const RuleColorName = styled.span`
	font-weight: ${({theme}) => theme.fontWeights.bold};
	font-size: 14px;
	text-transform: capitalize;
`;

const RuleDesc = styled.span`
	font-size: 12px;
	color: ${({theme}) => theme.colors.textMuted};
`;

const Tableau = styled.div`
	display: flex;
	align-items: center;
	gap: clamp(12px, 3vw, 28px);
`;

const GameOverPanel = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12px;
	padding: 16px 24px;
	border-radius: ${({theme}) => theme.radii.pill};
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid ${({theme}) => theme.colors.border};
`;

const GameOverTitle = styled.span`
	font-size: 16px;
	font-weight: ${({theme}) => theme.fontWeights.bold};
	color: ${({theme}) => theme.colors.text};
`;

const GameOverBar = () => {
	const {status} = usePlayerStatus();
	const onlineStatus = useOnlineStatusStore();
	const leaveGame = useLeaveGame();

	const isGameOver = status?.type === "winner" || status?.type === "lost";
	if (!isGameOver) return null;

	return (
		<GameOverPanel>
			<GameOverTitle>
				{status.type === "winner" ? "You won! 🎉" : "You lost"}
			</GameOverTitle>
			<Button $size="lg" onClick={() => leaveGame(onlineStatus?.roomId)}>
				Back to menu
			</Button>
		</GameOverPanel>
	);
};

const GameScreen = () => {
	const gameStatus = useGameStatusStore();
	const {pile = []} = gameStatus || {};
	const ruleColor = pile.length ? pile[pile.length - 1].color : "red";

	return (
		<Board>
			<Region>
				<Opponents />
			</Region>

			<CenterStage>
				<RuleIndicator>
					<RuleLabel>Active rule</RuleLabel>
					<RuleChip $color={ruleColor}>
						<Swatch $color={ruleColor} />
						<RuleText>
							<RuleColorName>{ruleColor}</RuleColorName>
							<RuleDesc>{colorRule[ruleColor]}</RuleDesc>
						</RuleText>
					</RuleChip>
				</RuleIndicator>

				<Tableau>
					<Deck />
					<Pile />
				</Tableau>

				<GameOverBar />
			</CenterStage>

			<Region>
				<PlayerSection />
			</Region>
		</Board>
	);
};

export default GameScreen;
