import { getCollection } from "astro:content";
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

// 生产构建只整理一次。开发环境每次重新读取，确保新增文章能即时显示。
let cachedPosts: ReturnType<typeof loadPosts> | undefined;
function getRawSortedPosts() {
	if (import.meta.env.DEV) return loadPosts();
	return cachedPosts ??= loadPosts();
}

async function loadPosts() {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	// 动态注入 project 字段
	for (const post of allBlogPosts) {
		post.data.project ||= extractProject(post.id);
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

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].id;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].id;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	initPostIdMap(sorted);
	return sorted;
}
export const getSortedPosts = getRawSortedPosts;

export async function getFeedPosts() {
	return (await getSortedPosts())
		.filter(({ data }) => !data.draft && !data.encrypted)
		.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}

// 仅公开归档与卡片所用字段。不要将正文、密码和渲染缓存序列化到页面。
export async function getArchivePosts() {
	const posts = await getRawSortedPosts();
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

export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = await getRawSortedPosts();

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
	const allBlogPosts = await getRawSortedPosts();
	const counts = new Map<string, number>();
	for (const { data } of allBlogPosts) {
		const name = data.category.trim() || i18n(I18nKey.uncategorized);
		counts.set(name, (counts.get(name) || 0) + 1);
	}
	const preferred = ["技术", "踩坑", "指南", "AI Agent"];
	const names = [...new Set([...preferred.filter(name => counts.has(name)), ...counts.keys()])];
	return names.map(name => ({ name, count: counts.get(name)!, url: getCategoryUrl(name) }));
}

export type Project = {
	name: string;
	count: number;
	url: string;
};

export async function getProjectList(): Promise<Project[]> {
	const allBlogPosts = await getRawSortedPosts();

	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post) => {
		const project = post.data.project;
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
