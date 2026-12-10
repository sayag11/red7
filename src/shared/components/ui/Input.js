import styled from "styled-components";

export const Input = styled.input`
	width: 100%;
	padding: 12px 16px;
	font-size: 15px;
	color: ${({theme}) => theme.colors.text};
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid ${({theme}) => theme.colors.border};
	border-radius: ${({theme}) => theme.radii.md};
	transition: ${({theme}) => theme.transition};
	outline: none;

	&::placeholder {
		color: ${({theme}) => theme.colors.textFaint};
	}
	&:hover {
		border-color: ${({theme}) => theme.colors.borderStrong};
	}
	&:focus {
		border-color: ${({theme}) => theme.colors.primary};
		box-shadow: 0 0 0 3px rgba(91, 108, 255, 0.25);
		background: ${({theme}) => theme.colors.surfaceStrong};
	}
`;

export default Input;
