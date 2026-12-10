import styled from "styled-components";
import React, {useCallback, useEffect} from "react";
import {useOnlineStatus} from "../mainGame/hooks/useOnlineStatus";
import {shortenId} from "../mainGame/utils/utils";
import {Input} from "../shared/components/ui";

const Field = styled.label`
	display: flex;
	flex-direction: column;
	gap: 8px;
`;

const Label = styled.span`
	font-size: 13px;
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: ${({theme}) => theme.colors.textMuted};
`;

export const UserSection = () => {
	const {onlineStatus, updateOnlineStatus} = useOnlineStatus();
	const {socketId, userName} = onlineStatus || {};

	useEffect(() => {
		updateOnlineStatus({userName: `Player #${shortenId(socketId, 1)}`});
	}, [updateOnlineStatus, socketId]);

	const onNameChange = useCallback(
		(e) => {
			updateOnlineStatus({userName: e.target.value});
		},
		[updateOnlineStatus]
	);

	return (
		<Field>
			<Label>Your name</Label>
			<Input
				value={userName || ""}
				onChange={onNameChange}
				placeholder="Enter your name"
				maxLength={24}
			/>
		</Field>
	);
};
