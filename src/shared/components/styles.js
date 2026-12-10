import styled from "styled-components";
import {FlexCenter, FlexColumn} from "./Flex";

export const HandLayout = styled(FlexColumn)`
	position: relative;
	width: 100%;
	justify-content: ${({$isOpponent}) =>
		$isOpponent ? "flex-start" : "flex-end"};
	align-items: center;
	${({$blocked}) => $blocked && "pointer-events: none;"}
`;

// Status veil over a player/opponent section (e.g. "Not Your Turn", "Winner").
// `color` is a translucent tint; the label is shown as a solid pill on top.
export const Overlay = styled(FlexCenter)`
	position: absolute;
	inset: 0;
	z-index: ${({theme}) => theme.z.overlay};
	border-radius: ${({theme}) => theme.radii.lg};
	backdrop-filter: blur(1.5px);
	background: ${({color}) => color || "rgba(6, 9, 18, 0.4)"};
`;

export const StatusBadge = styled.span`
	padding: 8px 20px;
	border-radius: ${({theme}) => theme.radii.pill};
	background: ${({theme}) => theme.colors.surfaceSolid};
	border: 1px solid ${({theme}) => theme.colors.borderStrong};
	box-shadow: ${({theme}) => theme.shadows.md};
	color: ${({theme}) => theme.colors.text};
	font-size: clamp(14px, 2.4vw, 20px);
	font-weight: ${({theme}) => theme.fontWeights.bold};
	letter-spacing: 0.02em;
	white-space: nowrap;
`;
