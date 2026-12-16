import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import type { SiteConfig } from "../types/config";

// 仅用于构建页面。原图留在 src，客户端只收到优化后的资源 URL。
const images = import.meta.glob<ImageMetadata>("/src/assets/**/*.{png,jpg,jpeg,webp,avif}", {
	import: "default",
});

export async function siteImage(path: string, width: number, quality: number) {
	const load = images[`/src/${path}`];
	if (!load) {
		if (path.startsWith("assets/")) throw new Error(`找不到图片 src/${path}`);
		return path;
	}
	// 直接传入导入的图片。读取原图元数据会让 Astro 将原图也保留在 dist 中。
	const image = await getImage({ src: await load(), width, format: "webp", quality });
	return image.src;
}

type Sources = SiteConfig["banner"]["src"];

export async function wallpaperImages(src: Sources) {
	const list = (value?: string | string[]) =>
		Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
	const split = typeof src === "object" && !Array.isArray(src);
	const desktop = list(split ? src.desktop : src);
	const mobile = list(split ? src.mobile : src);
	return {
		desktop: await Promise.all((desktop.length ? desktop : mobile).map(path => siteImage(path, 1920, 85))),
		mobile: await Promise.all((mobile.length ? mobile : desktop).map(path => siteImage(path, 960, 84))),
	};
}
