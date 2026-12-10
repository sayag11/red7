import styled, {keyframes} from "styled-components";
import React from "react";
import {Surface} from "../shared/components/ui";
import {useOnlineStatusStore} from "../store/onlineStore";
import {ActiveRoomSection} from "./ActiveRoomSection";
import {RoomsTable} from "./Rooms/RoomsTable";
import {UserSection} from "./UserSection";

const RAINBOW = [
	"red",
	"orange",
	"yellow",
	"green",
	"blue",
	"indigo",
	"violet",
];

const Page = styled.div`
	flex: 1;
	width: 100%;
	display: flex;
	justify-content: center;
	align-items: flex-start;
	overflow-y: auto;
	padding: clamp(24px, 6vh, 72px) 16px 48px;
`;

const Container = styled.div`
	width: 100%;
	max-width: 540px;
	display: flex;
	flex-direction: column;
	gap: 22px;
`;

const Brand = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12px;
	text-align: center;
`;

const Wordmark = styled.h1`
	font-size: clamp(44px, 12vw, 76px);
	font-weight: ${({theme}) => theme.fontWeights.black};
	letter-spacing: -0.03em;
	line-height: 1;
	background: linear-gradient(
		90deg,
		${({theme}) => theme.colors.rainbow.red},
		${({theme}) => theme.colors.rainbow.orange},
		${({theme}) => theme.colors.rainbow.yellow},
		${({theme}) => theme.colors.rainbow.green},
		${({theme}) => theme.colors.rainbow.blue},
		${({theme}) => theme.colors.rainbow.indigo},
		${({theme}) => theme.colors.rainbow.violet}
	);
	-webkit-background-clip: text;
	background-clip: text;
	color: transparent;
	filter: drop-shadow(0 4px 18px rgba(91, 108, 255, 0.25));
`;

const Dots = styled.div`
	display: flex;
	gap: 9px;
`;

const Dot = styled.span`
	width: 11px;
	height: 11px;
	border-radius: 999px;
	background: ${({theme, $color}) => theme.colors.rainbow[$color]};
	box-shadow: 0 0 12px ${({theme, $color}) => theme.colors.rainbow[$color]};
`;

const Tagline = styled.p`
	color: ${({theme}) => theme.colors.textMuted};
	font-size: 15px;
	letter-spacing: 0.04em;
`;

const pulse = keyframes`
	0%, 100% { opacity: 1; }
	50% { opacity: 0.35; }
`;

const StatusChip = styled.div`
	display: inline-flex;
	align-items: center;
	gap: 8px;
	align-self: center;
	padding: 6px 14px;
	border-radius: ${({theme}) => theme.radii.pill};
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid ${({theme}) => theme.colors.border};
	color: ${({theme}) => theme.colors.textMuted};
	font-size: 13px;
	font-weight: ${({theme}) => theme.fontWeights.medium};

	&::before {
		content: "";
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: ${({theme}) => theme.colors.success};
		box-shadow: 0 0 10px ${({theme}) => theme.colors.success};
		animation: ${pulse} 1.8s ease-in-out infinite;
	}
`;

const Panel = styled(Surface)`
	padding: 22px;
	display: flex;
	flex-direction: column;
	gap: 18px;
`;

const Disconnected = styled(Surface)`
	margin: auto;
	padding: 40px 32px;
	text-align: center;
	color: ${({theme}) => theme.colors.textMuted};
	font-size: 16px;
	max-width: 380px;
`;

const MainMenuScreen = () => {
	const onlineStatus = useOnlineStatusStore();
	const {socketId} = onlineStatus || {};

	if (!socketId) {
		return (
			<Page>
				<Disconnected>Connecting to server…</Disconnected>
			</Page>
		);
	}

	return (
		<Page>
			<Container>
				<Brand>
					<Wordmark>RED 7</Wordmark>
					<Dots>
						{RAINBOW.map((c) => (
							<Dot key={c} $color={c} />
						))}
					</Dots>
					<Tagline>Online card duel</Tagline>
				</Brand>

				<StatusChip>Connected</StatusChip>

				<Panel>
					<UserSection />
					<ActiveRoomSection />
				</Panel>

				<RoomsTable />
			</Container>
		</Page>
	);
};

export default MainMenuScreen;
