import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const collections = {
	"material-symbols": [
		"wb-sunny-outline-rounded", "dark-mode-outline-rounded", "format-list-bulleted",
		"close", "article-outline", "search", "image-outline", "wallpaper", "hide-image-outline",
	],
	"fa6-solid": ["arrow-rotate-left", "chevron-right"],
	mdi: ["pin"],
};

// 只提取导航使用的本地图标，避免把整个图标库发送给浏览器。
export const navIcons = {};
for (const [prefix, names] of Object.entries(collections)) {
	const set = require(`@iconify-json/${prefix}/icons.json`);
	for (const name of names) {
		const { width = set.width, height = set.height, body } = set.icons[name];
		navIcons[`${prefix}:${name}`] = { width, height, body };
	}
}
