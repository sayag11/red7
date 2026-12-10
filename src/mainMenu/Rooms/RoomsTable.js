import styled from "styled-components";
import React, {useMemo} from "react";
import {Button, Surface} from "../../shared/components/ui";
import {useMenuActions} from "../../shared/hooks/useMenuActions";
import {useOnlineStatusStore} from "../../store/onlineStore";
import {getRoomStatus} from "./cellRenderers";

const Section = styled.div`
	display: flex;
	flex-direction: column;
	gap: 12px;
`;

const Heading = styled.div`
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	padding: 0 4px;
`;

const Title = styled.h2`
	font-size: 13px;
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: ${({theme}) => theme.colors.textMuted};
`;

const Count = styled.span`
	font-size: 13px;
	color: ${({theme}) => theme.colors.textFaint};
`;

const List = styled.div`
	display: flex;
	flex-direction: column;
	gap: 10px;
	max-height: 42vh;
	overflow-y: auto;
	padding-right: 2px;
`;

const RoomCard = styled(Surface)`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 14px 16px;
	border-radius: ${({theme}) => theme.radii.md};
`;

const RoomInfo = styled.div`
	display: flex;
	flex-direction: column;
	gap: 4px;
	min-width: 0;
`;

const RoomName = styled.span`
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	font-size: 15px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
`;

const RoomMeta = styled.span`
	font-size: 13px;
	color: ${({theme}) => theme.colors.textMuted};
`;

const Empty = styled(Surface)`
	padding: 28px;
	text-align: center;
	color: ${({theme}) => theme.colors.textMuted};
	font-size: 15px;
	border-style: dashed;
`;

export const RoomsTable = () => {
	const onlineStatus = useOnlineStatusStore();
	const {rooms = {}, userName, socketId} = onlineStatus || {};

	const roomsList = useMemo(() => Object.values(rooms), [rooms]);

	const alreadyInRoom = useMemo(
		() =>
			roomsList.find((room) =>
				Object.values(room.players).find((p) => p.id === socketId)
			),
		[roomsList, socketId]
	);

	const {enterExistingRoom, leaveRoom} = useMenuActions();

	return (
		<Section>
			<Heading>
				<Title>Open rooms</Title>
				{!!roomsList.length && <Count>{roomsList.length}</Count>}
			</Heading>

			{roomsList.length ? (
				<List>
					{roomsList.map((room) => {
						const {creatorName, roomId, players, maxPlayers} = room;
						const status = getRoomStatus(room, socketId, alreadyInRoom);
						const onClick = () => {
							if (status.disabled) return;
							if (status.id === "inRoom") return leaveRoom(roomId);
							if (status.id === "available") {return enterExistingRoom(roomId, userName);}
						};

						return (
							<RoomCard key={roomId}>
								<RoomInfo>
									<RoomName>{creatorName}&apos;s room</RoomName>
									<RoomMeta>
										{Object.keys(players).length} / {maxPlayers} players
									</RoomMeta>
								</RoomInfo>
								<Button
									$variant={status.variant}
									$size="sm"
									disabled={status.disabled}
									onClick={onClick}
								>
									{status.label}
								</Button>
							</RoomCard>
						);
					})}
				</List>
			) : (
				<Empty>No open rooms yet — create one to start playing!</Empty>
			)}
		</Section>
	);
};
