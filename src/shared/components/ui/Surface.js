import styled from "styled-components";

// Frosted-glass panel used for lobby cards, HUD chrome, dialogs, etc.
export const Surface = styled.div`
	background: ${({theme}) => theme.colors.surface};
	border: 1px solid ${({theme}) => theme.colors.border};
	border-radius: ${({theme}) => theme.radii.lg};
	backdrop-filter: blur(12px) saturate(120%);
	box-shadow: ${({theme}) => theme.shadows.md};
	${({$padding}) => $padding && `padding: ${$padding};`};
`;

export default Surface;
