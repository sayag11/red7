import {createGlobalStyle} from "styled-components";

// Global reset + base typography + the table backdrop.
export const GlobalStyle = createGlobalStyle`
	*, *::before, *::after {
		box-sizing: border-box;
	}

	html, body, #root {
		margin: 0;
		height: 100%;
	}

	body {
		font-family: ${({theme}) => theme.fonts.body};
		color: ${({theme}) => theme.colors.text};
		background: ${({theme}) => theme.colors.bg};
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
		overscroll-behavior: none;
	}

	#root {
		/* Layered table backdrop: a soft spotlight over a deep gradient,
		   with a faint rainbow wash along the bottom edge. */
		background:
			radial-gradient(120% 80% at 50% -10%, ${({theme}) => theme.colors.bgRadial} 0%, transparent 60%),
			radial-gradient(80% 60% at 50% 120%, rgba(91, 108, 255, 0.10) 0%, transparent 55%),
			linear-gradient(180deg, #0a0e1a 0%, #070a14 100%);
		background-attachment: fixed;
	}

	button, input, select, textarea {
		font-family: inherit;
	}

	h1, h2, h3, h4, p {
		margin: 0;
	}

	/* Slim, themed scrollbars */
	* {
		scrollbar-width: thin;
		scrollbar-color: ${({theme}) => theme.colors.borderStrong} transparent;
	}
	*::-webkit-scrollbar {
		width: 8px;
		height: 8px;
	}
	*::-webkit-scrollbar-thumb {
		background: ${({theme}) => theme.colors.borderStrong};
		border-radius: 999px;
	}
	*::-webkit-scrollbar-track {
		background: transparent;
	}
`;

export default GlobalStyle;
