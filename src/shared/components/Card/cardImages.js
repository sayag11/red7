// Resolve card art to hashed/served URLs via Vite so it works in both dev and
// production builds (the previous hardcoded "/src/assets/..." path only worked
// in dev). Maps a bare image name (e.g. "red_7") to its URL.
const modules = import.meta.glob("/src/assets/cards/*.png", {
	eager: true,
	query: "?url",
	import: "default",
});

const cardImageMap = Object.entries(modules).reduce((acc, [path, url]) => {
	const name = path.split("/").pop().replace(".png", "");
	acc[name] = url;
	return acc;
}, {});

export const getCardImage = (imageName) => cardImageMap[imageName];

export default cardImageMap;
