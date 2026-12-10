import styled from "styled-components";
import React, {useMemo} from "react";
import {COLOR_TO_RULE} from "../../../mainGame/constants/constants";
import {useHandActions} from "../../../mainGame/hooks/useHandActions";
import Popper from "../Popper/Popper";
import ActionButton from "./ActionButton";

const Wrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 12px;
	min-width: 220px;
`;

const RuleHeader = styled.div`
	display: flex;
	align-items: center;
	gap: 8px;
	padding-bottom: 8px;
	margin-bottom: 2px;
	border-bottom: 1px solid ${({theme}) => theme.colors.border};
`;

const Swatch = styled.span`
	width: 12px;
	height: 12px;
	border-radius: 4px;
	background: ${({theme, $color}) => theme.colors.rainbow[$color]};
	box-shadow: 0 0 8px ${({theme, $color}) => theme.colors.rainbow[$color]};
`;

const RuleName = styled.span`
	font-size: 13px;
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	color: ${({theme}) => theme.colors.text};
`;

const ActionsContent = ({card}) => {
	const {getHandOptions} = useHandActions();

	const filteredActions = useMemo(
		() => getHandOptions(card).filter((action) => action.show),
		[card, getHandOptions]
	);

	return (
		<Wrapper>
			<RuleHeader>
				<Swatch $color={card.color} />
				<RuleName>{COLOR_TO_RULE[card.color]}</RuleName>
			</RuleHeader>
			{filteredActions.map((action, index) => (
				<ActionButton key={`action_${index}`} action={action} card={card} />
			))}
		</Wrapper>
	);
};

const ActionsPopper = ({card, children, ...props}) => {
	return (
		<Popper
			content={<ActionsContent card={card} />}
			placement="top"
			trigger="mouseenter focus click"
			interactive
			appendTo={() => document.body}
			{...props}
		>
			<div>{children}</div>
		</Popper>
	);
};

export default ActionsPopper;
