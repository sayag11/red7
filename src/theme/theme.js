// Red7 design system — single source of truth for visual tokens.
// Consumed via styled-components ThemeProvider as `({theme}) => theme.*`.

// The seven Red7 rule colors, as vivid UI accents (the card art keeps the
// muted print palette; these are the brighter on-screen counterparts).
export const rainbow = {
	red: "#ef4444",
	orange: "#f97316",
	yellow: "#f5c518",
	green: "#22c55e",
	blue: "#06b6d4",
	indigo: "#5b6cff",
	violet: "#a855f7",
};

// Human-readable rule for each color (mirrors mainGame/constants COLOR_TO_RULE,
// kept here so UI chrome can label the active rule without a cross-import).
export const colorRule = {
	red: "Highest card",
	orange: "Most of one number",
	yellow: "Most of one color",
	green: "Most even cards",
	blue: "Most different colors",
	indigo: "Longest run",
	violet: "Most cards below 4",
};

export const theme = {
	colors: {
		rainbow,
		colorRule,

		// Surfaces — deep "card table at night" base with glassy panels.
		bg: "#0a0e1a",
		bgRadial: "#16203a",
		surface: "rgba(255, 255, 255, 0.045)",
		surfaceStrong: "rgba(255, 255, 255, 0.08)",
		surfaceSolid: "#141b2e",

		border: "rgba(255, 255, 255, 0.10)",
		borderStrong: "rgba(255, 255, 255, 0.20)",

		text: "#f4f7fb",
		textMuted: "rgba(244, 247, 251, 0.64)",
		textFaint: "rgba(244, 247, 251, 0.38)",

		primary: "#5b6cff",
		primaryHover: "#7385ff",
		primaryText: "#ffffff",

		danger: "#ef4444",
		dangerHover: "#f26d6d",
		success: "#22c55e",
		successHover: "#41d97c",
		warning: "#f5c518",

		scrim: "rgba(6, 9, 18, 0.68)",
	},

	radii: {
		sm: "8px",
		md: "12px",
		lg: "18px",
		xl: "26px",
		pill: "999px",
	},

	space: (n) => `${n * 4}px`,

	fonts: {
		body: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
		display:
			'"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
	},

	fontWeights: {
		regular: 400,
		medium: 500,
		semibold: 600,
		bold: 700,
		black: 800,
	},

	shadows: {
		sm: "0 2px 8px rgba(0, 0, 0, 0.25)",
		md: "0 8px 24px rgba(0, 0, 0, 0.35)",
		lg: "0 18px 48px rgba(0, 0, 0, 0.45)",
		card: "0 10px 22px rgba(0, 0, 0, 0.45)",
		cardHover: "0 18px 36px rgba(0, 0, 0, 0.55)",
		glow: "0 0 0 1px rgba(91, 108, 255, 0.6), 0 0 28px rgba(91, 108, 255, 0.45)",
	},

	// min-width breakpoints
	breakpoints: {
		mobile: "480px",
		tablet: "768px",
		desktop: "1024px",
	},

	z: {
		board: 1,
		panel: 10,
		popper: 50,
		overlay: 80,
		toast: 100,
	},

	transition: "0.2s cubic-bezier(0.4, 0, 0.2, 1)",
};

// Media-query helpers: `${({theme}) => theme.media.tablet} { ... }`
theme.media = {
	mobile: `@media (min-width: ${theme.breakpoints.mobile})`,
	tablet: `@media (min-width: ${theme.breakpoints.tablet})`,
	desktop: `@media (min-width: ${theme.breakpoints.desktop})`,
	maxTablet: `@media (max-width: ${theme.breakpoints.tablet})`,
	maxMobile: `@media (max-width: ${theme.breakpoints.mobile})`,
	touch: "@media (hover: none)",
};

export default theme;
