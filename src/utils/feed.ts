import { posix } from "node:path";
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import MarkdownIt from "markdown-it";
import { parse } from "node-html-parser";
import sanitizeHtml from "sanitize-html";
import { getFeedPosts } from "./content-utils";
import { getPostUrl } from "./url-utils";

const markdown = new MarkdownIt();
const images = import.meta.glob<ImageMetadata>("/src/content/**/*.{jpeg,jpg,png,gif,webp,avif}", {
	import: "default",
});

async function renderItems(site: URL) {
	const posts = await getFeedPosts();
	return Promise.all(posts.map(async (post) => {
		const link = new URL(getPostUrl(post), site).href;
		const html = parse(markdown.render(post.body ?? ""));
		const path = post.filePath?.replaceAll("\\", "/") || "";
		const root = path.lastIndexOf("src/content/");
		const dir = posix.dirname(root < 0 ? "/src/content/posts/" + post.id : "/" + path.slice(root));
		for (const img of html.querySelectorAll("img")) {
			const src = img.getAttribute("src");
			if (!src) continue;
			const load = images[posix.resolve(dir, src)];
			const url = load ? (await getImage({ src: await load() })).src : src;
			img.setAttribute("src", new URL(url, link).href);
		}
		for (const a of html.querySelectorAll("a[href]")) {
			const href = a.getAttribute("href");
			if (href) a.setAttribute("href", new URL(href, link).href);
		}
		const content = sanitizeHtml(html.toString(), {
			allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
		});
		const { title, description, published, updated, category } = post.data;
		return { title, description, link, content, pubDate: published, updated: updated || published, category };
	}));
}

// 两种订阅格式共享一次 Markdown 解析，开发时随内容变化刷新。
let items: ReturnType<typeof renderItems> | undefined;
export function feedItems(site: URL) {
	if (import.meta.env.DEV) return renderItems(site);
	return items ??= renderItems(site);
}
