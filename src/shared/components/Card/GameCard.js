import styled from "styled-components";
import React from "react";
import Card from "./Card";
import CardFace from "./CardFace";
import {getCardImage} from "./cardImages";

const getCardImageName = ({number, color, initial, hidden}) => {
	if (initial) {
		return "initial_card";
	}
	if (hidden) {
		return "back_of_card";
	}
	return `${color}_${number}`;
};

// `size` is one of: mini | sm | md | lg (see Card.js). Defaults to md.
const GameCardComponent = ({card, className, size = "md", children, ...props}) => {
	const imageName = getCardImageName(card);
	const layoutId =
		card.color && card.number ? `${card?.color}_${card?.number}` : null;

	const image = getCardImage(imageName);

	return (
		<Card
			className={className}
			image={image}
			size={size}
			layoutId={layoutId}
			id={layoutId}
			{...props}
		>
			{!image && <CardFace card={card} />}
			{children}
		</Card>
	);
};

const GameCard = styled(GameCardComponent)``; // to allow override styled component styling

export default GameCard;
