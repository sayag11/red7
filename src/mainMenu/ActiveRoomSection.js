import styled, {keyframes} from "styled-components";
import React, {useCallback} from "react";
import {Button} from "../shared/components/ui";
import {useMenuActions} from "../shared/hooks/useMenuActions";
import {useOnlineStatusStore} from "../store/onlineStore";

const Waiting = styled.div`
	display: flex;
	flex-direction: column;
	gap: 14px;
`;

const dots = keyframes`
	0%, 20% { content: ""; }
	40% { content: "."; }
	60% { content: ".."; }
	80%, 100% { content: "..."; }
`;

const WaitingLabel = styled.div`
	display: flex;
	align-items: center;
	gap: 10px;
	color: ${({theme}) => theme.colors.text};
	font-size: 15px;
	font-weight: ${({theme}) => theme.fontWeights.medium};

	&::after {
		content: "";
		animation: ${dots} 1.4s steps(1, end) infinite;
	}

	&::before {
		content: "";
		width: 9px;
		height: 9px;
		border-radius: 999px;
		background: ${({theme}) => theme.colors.warning};
		box-shadow: 0 0 10px ${({theme}) => theme.colors.warning};
	}
`;

export const ActiveRoomSection = () => {
	const onlineStatus = useOnlineStatusStore();
	const {rooms = {}, socketId, userName} = onlineStatus || {};
	const {leaveRoom, createNewRoom} = useMenuActions();

	const onCreateRoom = useCallback(() => {
		createNewRoom(userName, {enter: true});
	}, [createNewRoom, userName]);

	const myRoom = Object.values(rooms).find((room) =>
		Object.values(room.players).find((p) => p.id === socketId)
	);

	if (myRoom) {
		return (
			<Waiting>
				<WaitingLabel>Waiting for an opponent to join</WaitingLabel>
				<Button
					$variant="danger"
					$fullWidth
					onClick={() => leaveRoom(myRoom.roomId)}
				>
					Leave room
				</Button>
			</Waiting>
		);
	}

	return (
		<Button $size="lg" $fullWidth onClick={onCreateRoom}>
			Create new room
		</Button>
	);
};
