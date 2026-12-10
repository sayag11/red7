import styled, {keyframes} from "styled-components";
import React, {useCallback} from "react";
import {useGameStatusState} from "../../../store/gameStore";

const slideIn = keyframes`
	from { opacity: 0; transform: translate(-50%, -12px); }
	to { opacity: 1; transform: translate(-50%, 0); }
`;

const Toast = styled.div`
	position: fixed;
	top: 24px;
	left: 50%;
	transform: translateX(-50%);
	z-index: ${({theme}) => theme.z.toast};
	display: flex;
	align-items: center;
	gap: 12px;
	max-width: min(92vw, 460px);
	padding: 14px 18px;
	border-radius: ${({theme}) => theme.radii.md};
	background: rgba(40, 12, 12, 0.92);
	border: 1px solid ${({theme}) => theme.colors.danger};
	color: ${({theme}) => theme.colors.text};
	box-shadow: ${({theme}) => theme.shadows.lg};
	backdrop-filter: blur(10px);
	font-size: 15px;
	font-weight: ${({theme}) => theme.fontWeights.medium};
	cursor: pointer;
	user-select: none;
	animation: ${slideIn} 0.25s ease;

	&::before {
		content: "⚠";
		font-size: 18px;
		color: ${({theme}) => theme.colors.danger};
	}
`;

const Hint = styled.span`
	margin-left: auto;
	font-size: 12px;
	color: ${({theme}) => theme.colors.textFaint};
	white-space: nowrap;
`;

const ErrorPanel = () => {
	const [gameStatus, setGameStatus] = useGameStatusState();
	const {error} = gameStatus || {};

	const onDismiss = useCallback(() => {
		setGameStatus((_gameStatus) => ({
			..._gameStatus,
			error: null,
			info: null,
		}));
	}, [setGameStatus]);

	return (
		error && (
			<Toast onClick={onDismiss}>
				<span>{error}</span>
				<Hint>tap to dismiss</Hint>
			</Toast>
		)
	);
};

export default ErrorPanel;
