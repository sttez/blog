import { type CollectionEntry, getCollection } from "astro:content";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getCategoryUrl, getPostUrl, getProjectUrl } from "@utils/url-utils";
import { initPostIdMap } from "@utils/permalink-utils";

/**
 * 从文章 ID（文件路径）中提取第一级目录作为项目名
 * 例如 "MindHub/项目初始化.md" → "MindHub"
 */
function extractProject(id: string): string {
	const segments = id.split("/");
	return segments.length > 1 ? segments[0].trim() : "";
}

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts() {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	// 动态注入 project 字段
	for (const post of allBlogPosts) {
		(post.data as any).project = extractProject(post.id);
	}

	const sorted = allBlogPosts.sort((a, b) => {
		// 首先按置顶状态排序，置顶文章在前
		if (a.data.pinned && !b.data.pinned) return -1;
		if (!a.data.pinned && b.data.pinned) return 1;

		// 如果置顶状态相同，优先按 Priority 排序（数值越小越靠前）
		if (a.data.pinned && b.data.pinned) {
			const priorityA = a.data.priority;
			const priorityB = b.data.priority;
			if (priorityA !== undefined && priorityB !== undefined) {
				if (priorityA !== priorityB) return priorityA - priorityB;
			} else if (priorityA !== undefined) {
				return -1;
			} else if (priorityB !== undefined) {
				return 1;
			}
		}

		// 同时发布的系列文章按文件名中的序号排列，避免构建时读取顺序影响目录。
		return b.data.published.getTime() - a.data.published.getTime()
			|| a.id.localeCompare(b.id);
	});
	return sorted;
}

export async function getSortedPosts() {
	const sorted = await getRawSortedPosts();

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].id;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].id;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	return sorted;
}
export type PostForList = {
	id: string;
	data: CollectionEntry<"posts">["data"] & { project: string };
	url?: string; // 预计算的文章 URL
};

// 仅公开归档与卡片所用字段。不要将正文、密码和渲染缓存序列化到页面。
export async function getArchivePosts() {
	const posts = await getRawSortedPosts();
	initPostIdMap(posts);
	return posts.map((post) => {
		const { title, tags, category, project, published, description, pinned, image, encrypted } = post.data;
		const meta = post.rendered?.metadata?.frontmatter as
			| { words?: number; excerpt?: string }
			| undefined;
		return {
			url: getPostUrl(post),
			title, tags, category, project, pinned,
			published: published.toISOString().slice(0, 10),
			description: description || (!encrypted && meta?.excerpt) || "",
			words: meta?.words,
			image,
			filePath: post.filePath,
		};
	});
}
export async function getSortedPostsList(): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts();

	// 初始化文章 ID 映射（用于 permalink 功能）
	initPostIdMap(sortedFullPosts);

	// delete post.body，并预计算 URL
	const sortedPostsList = sortedFullPosts.map((post) => ({
		id: post.id,
		data: post.data,
		url: getPostUrl(post),
	}));

	return sortedPostsList;
}
export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++;
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};

export async function getCategoryList(): Promise<Category[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { id: string; data: { category: string | null } }) => {
		if (!post.data.category) {
			// 从文件路径提取第一级目录作为项目分类
			const segments = post.id.split("/");
			if (segments.length > 1) {
				const projectName = segments[0].trim();
				count[projectName] = count[projectName] ? count[projectName] + 1 : 1;
			} else {
				const ucKey = i18n(I18nKey.uncategorized);
				count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
			}
			return;
		}

		const categoryName =
			typeof post.data.category === "string"
				? post.data.category.trim()
				: String(post.data.category).trim();

		count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
	});

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c),
		});
	}
	return ret;
}

export type Project = {
	name: string;
	count: number;
	url: string;
};

export async function getProjectList(): Promise<Project[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post) => {
		const project = extractProject(post.id);
		if (project) {
			count[project] = count[project] ? count[project] + 1 : 1;
		}
	});

	const lst = Object.keys(count).sort((a, b) => {
		return count[b] - count[a]; // 按文章数降序
	});

	const ret: Project[] = [];
	for (const p of lst) {
		ret.push({
			name: p,
			count: count[p],
			url: getProjectUrl(p),
		});
	}
	return ret;
}
