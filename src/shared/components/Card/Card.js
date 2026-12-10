import styled from "styled-components";
import React from "react";
import {motion} from "framer-motion";

// Fluid card widths — scale with the viewport so the same components work on
// phones and desktops. Cards keep the true 5:7 playing-card aspect ratio.
// Scale with the smaller viewport dimension (vmin) so cards shrink on short
// screens too — keeps the whole board visible without vertical overlap.
const sizeWidths = {
	mini: "clamp(20px, 4.5vmin, 34px)",
	sm: "clamp(38px, 8vmin, 58px)",
	md: "clamp(46px, 9.5vmin, 72px)",
	lg: "clamp(52px, 10.5vmin, 80px)",
};

const Wrapper = styled(motion.div)`
	position: relative;
	container-type: inline-size;
	width: ${({$size}) => sizeWidths[$size] || sizeWidths.md};
	aspect-ratio: 5 / 7;
	border-radius: clamp(6px, 1.1vw, 12px);
	background-color: #161d30;
	background-image: ${({$image}) => ($image ? `url(${$image})` : "none")};
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	box-shadow: ${({theme}) => theme.shadows.card};
	border: 1px solid rgba(255, 255, 255, 0.08);
	user-select: none;
	-webkit-user-drag: none;
	transition: transform ${({theme}) => theme.transition},
		box-shadow ${({theme}) => theme.transition};
`;

const Card = React.forwardRef(
	(
		{image, onClick, onContextMenu, className, size, layoutId, id, children},
		ref
	) => {
		return (
			<Wrapper
				$image={image}
				$size={size}
				onClick={onClick}
				onContextMenu={onContextMenu}
				className={className}
				layoutId={layoutId}
				id={id}
				style={{originX: "50%", originY: "50%"}}
				ref={ref}
			>
				{children}
			</Wrapper>
		);
	}
);

Card.displayName = "Card";

export default Card;
