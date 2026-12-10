import styled from "styled-components";
import React from "react";
import {colorsMap, COLOR_TO_RULE} from "../../../mainGame/constants/constants";

// Drawn-in-CSS card face, used whenever the card art PNGs are not present.
// The original art lives only in local checkouts (git-ignored), so the
// public repo and any deploy built from it render these faces instead.
// Sizes use cqw: the card wrapper (Card.js) is the size container.

const Face = styled.div`
	position: absolute;
	inset: 0;
	border-radius: inherit;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	background: ${({$color}) =>
		`radial-gradient(circle at 30% 25%, rgba(255,255,255,0.18), transparent 60%), ${$color}`};
	font-weight: 800;
	line-height: 1;
	text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
`;

const Number = styled.span`
	font-size: 52cqw;
`;

const Corner = styled.span`
	position: absolute;
	top: 6cqw;
	left: 8cqw;
	font-size: 18cqw;
`;

const Rule = styled.span`
	position: absolute;
	bottom: 7cqw;
	left: 6cqw;
	right: 6cqw;
	text-align: center;
	font-size: 9cqw;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.04em;
	line-height: 1.15;
`;

const Back = styled(Face)`
	background: repeating-linear-gradient(
			45deg,
			rgba(255, 255, 255, 0.06) 0 6cqw,
			transparent 6cqw 12cqw
		),
		linear-gradient(
			135deg,
			${colorsMap.red},
			${colorsMap.orange},
			${colorsMap.yellow},
			${colorsMap.green},
			${colorsMap.blue},
			${colorsMap.indigo},
			${colorsMap.violet}
		);
`;

const BackMark = styled.span`
	font-size: 34cqw;
`;

const CardFace = ({card}) => {
	if (card.hidden) {
		return (
			<Back aria-label="Face-down card">
				<BackMark>7</BackMark>
			</Back>
		);
	}
	const color = colorsMap[card.color] || "#333";
	const rule = COLOR_TO_RULE[card.color];
	if (card.initial) {
		return (
			<Face $color={color} aria-label={`Starting rule: ${rule}`}>
				<Rule style={{position: "static", fontSize: "13cqw"}}>{rule}</Rule>
			</Face>
		);
	}
	return (
		<Face $color={color} aria-label={`${card.color} ${card.number}`}>
			<Corner>{card.number}</Corner>
			<Number>{card.number}</Number>
			<Rule>{rule}</Rule>
		</Face>
	);
};

export default CardFace;
