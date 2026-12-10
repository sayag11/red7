import styled, {css} from "styled-components";

const variants = {
	primary: css`
		background: linear-gradient(180deg, ${({theme}) => theme.colors.primaryHover}, ${({theme}) => theme.colors.primary});
		color: ${({theme}) => theme.colors.primaryText};
		box-shadow: ${({theme}) => theme.shadows.sm};
		&:hover:not(:disabled) {
			filter: brightness(1.08);
			box-shadow: ${({theme}) => theme.shadows.md};
		}
	`,
	success: css`
		background: linear-gradient(180deg, ${({theme}) => theme.colors.successHover}, ${({theme}) => theme.colors.success});
		color: #04210f;
		&:hover:not(:disabled) {
			filter: brightness(1.06);
		}
	`,
	danger: css`
		background: linear-gradient(180deg, ${({theme}) => theme.colors.dangerHover}, ${({theme}) => theme.colors.danger});
		color: #fff;
		&:hover:not(:disabled) {
			filter: brightness(1.06);
		}
	`,
	ghost: css`
		background: ${({theme}) => theme.colors.surface};
		color: ${({theme}) => theme.colors.text};
		border-color: ${({theme}) => theme.colors.border};
		&:hover:not(:disabled) {
			background: ${({theme}) => theme.colors.surfaceStrong};
			border-color: ${({theme}) => theme.colors.borderStrong};
		}
	`,
};

const sizes = {
	sm: css`
		padding: 8px 14px;
		font-size: 14px;
	`,
	md: css`
		padding: 11px 20px;
		font-size: 15px;
	`,
	lg: css`
		padding: 15px 30px;
		font-size: 17px;
	`,
};

export const Button = styled.button`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	border: 1px solid transparent;
	border-radius: ${({theme}) => theme.radii.pill};
	font-weight: ${({theme}) => theme.fontWeights.semibold};
	letter-spacing: 0.01em;
	cursor: pointer;
	white-space: nowrap;
	user-select: none;
	transition: ${({theme}) => theme.transition};
	${({$size = "md"}) => sizes[$size]};
	${({$variant = "primary"}) => variants[$variant]};
	${({$fullWidth}) => $fullWidth && "width: 100%;"};

	&:active:not(:disabled) {
		transform: translateY(1px);
	}
	&:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	&:focus-visible {
		outline: none;
		box-shadow: ${({theme}) => theme.shadows.glow};
	}
`;

export default Button;
