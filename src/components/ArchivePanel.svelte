<script lang="ts">
import { PAGE_SIZE } from "../constants/constants";
import I18nKey from "../i18n/i18nKey";
import { i18n } from "../i18n/translation";
import type { getArchivePosts } from "../utils/content-utils";
import { getCategoryUrl, getProjectUrl, getTagUrl, url } from "../utils/url-utils";

type Post = Omit<Awaited<ReturnType<typeof getArchivePosts>>[number], "filePath">;
export let posts: Post[];
export let categoryNames: string[];

const params = new URLSearchParams(window.location.search);
const tags = params.getAll("tag").filter(Boolean);
const categories = params.getAll("category").filter(Boolean);
const project = params.get("project");
const uncategorized = params.get("uncategorized") === "true";
const byProject = params.get("view") === "project";
const filtered = posts.filter(post =>
	(!tags.length || post.tags.some(tag => tags.includes(tag))) &&
	(!categories.length || categories.includes(post.category)) &&
	(!uncategorized || !post.category) &&
	(!project || post.project === project)
);

const total = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
const page = Math.min(total, Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1));
const start = (page - 1) * PAGE_SIZE;
// 分页链接可直接分享，首次访问也能打开对应列表页。
let list = params.has("page") || localStorage.getItem("postsViewMode") === "list";

function changeView(showList: boolean) {
	list = showList;
	localStorage.setItem("postsViewMode", list ? "list" : "archive");
	if (params.has("page")) {
		history.replaceState(history.state, "", pageUrl(list ? page : null));
	}
}

function pageUrl(number: number | null) {
	const query = new URLSearchParams(params);
	if (number === null) query.delete("page");
	else query.set("page", String(number));
	return query.size ? `?${query}` : url("/posts/");
}

function groupPosts() {
	const groups = new Map<string, Post[]>();
	// 列表保留置顶顺序，归档按日期排列，同日文章保留系列顺序。
	const sorted = [...filtered].sort((a, b) => b.published.localeCompare(a.published));
	for (const post of sorted) {
		const key = byProject ? post.project || "未归类" : post.published.slice(0, 4);
		const group = groups.get(key);
		if (group) group.push(post);
		else groups.set(key, [post]);
	}
	const result = Array.from(groups, ([label, posts]) => ({ label, posts }));
	if (byProject) {
		result.sort((a, b) => Number(a.label === "未归类") - Number(b.label === "未归类")
			|| a.label.localeCompare(b.label));
	}
	return result;
}

const button = "btn-regular px-3 py-1.5 rounded-lg text-sm font-medium";
const all = !categories.length && !tags.length && !project && !uncategorized;
</script>

<div class="mb-4 flex flex-wrap justify-between items-center gap-2">
	<nav aria-label="文章分类" class="flex gap-2 flex-wrap">
		<a id="btn-all" class={button} aria-current={all ? "page" : undefined} href={url("/posts/")}>全部</a>
		{#each categoryNames as category}
			<a class={button + " category-btn"} data-category={category}
				aria-current={categories.includes(category) ? "page" : undefined}
				href={getCategoryUrl(category)}>{category}</a>
		{/each}
	</nav>
	<div class="flex gap-2">
		<button id="view-archive" class={button} aria-pressed={!list} on:click={() => changeView(false)}>归档视图</button>
		<button id="view-list" class={button} aria-pressed={list} on:click={() => changeView(true)}>列表视图</button>
	</div>
</div>

{#if !filtered.length}
	<p class="card-base px-8 py-6">没有符合条件的文章。<a class="link" href={url("/posts/")}>查看全部文章</a></p>
{:else if list}
	<div id="list-view" class="flex flex-col gap-4">
		{#each filtered.slice(start, start + PAGE_SIZE) as post}
			<article class="list-post-card card-base relative flex flex-col-reverse md:flex-row gap-4 p-6 md:px-9">
				<div class="flex-1 min-w-0">
					<h2 class="font-bold mb-3 text-3xl text-90 break-words">
						<a class="transition hover:text-[var(--primary)]" href={post.url}>
							{#if post.pinned}<span class="text-sm text-[var(--primary)]">置顶</span>{/if}
							{post.title}
						</a>
					</h2>
					<div class="flex flex-wrap gap-x-4 gap-y-2 text-50 text-sm mb-4">
						<time datetime={post.published}>{post.published}</time>
						<a class="link-lg" href={getCategoryUrl(post.category)}>{post.category || i18n(I18nKey.uncategorized)}</a>
						{#if post.words}<span>{post.words} {i18n(post.words === 1 ? I18nKey.wordCount : I18nKey.wordsCount)}</span>{/if}
					</div>
					<p class="text-75 mb-3.5 break-words">{post.description}</p>
					<div class="flex flex-wrap gap-2 text-xs text-50">
						{#if post.project}<a class="link-lg" href={getProjectUrl(post.project)}>{post.project}</a>{/if}
						{#each post.tags as tag}<a class="link-lg" href={getTagUrl(tag)}># {tag}</a>{/each}
					</div>
				</div>
				{#if post.image}
					<a class="md:w-[28%]" href={post.url} aria-label={post.title}>
						<img class="w-full h-full max-h-48 object-cover rounded-xl" src={post.image} loading="lazy" alt="" />
					</a>
				{:else}
					<a class="!hidden md:!flex btn-regular w-12 rounded-xl text-4xl" href={post.url} aria-label={post.title}>›</a>
				{/if}
			</article>
		{/each}
		{#if total > 1}
			<nav aria-label="文章分页" class="flex items-center justify-center gap-4 text-75">
				{#if page > 1}<a class={button} rel="prev" href={pageUrl(page - 1)}>上一页</a>{/if}
				<span>第 {page} / {total} 页</span>
				{#if page < total}<a class={button} rel="next" href={pageUrl(page + 1)}>下一页</a>{/if}
			</nav>
		{/if}
	</div>
{:else}
<div id="archive-view" class="card-base px-8 py-6">
    {#each groupPosts() as group}
        <div>
            <div class="flex flex-row w-full items-center min-h-[3.75rem]">
                <div class="min-w-[15%] md:min-w-[10%] max-w-[65%] break-words transition text-2xl font-bold text-right text-75">
                    {group.label}
                </div>
                <div class="w-[15%] md:w-[10%]">
                    <div
                            class="h-3 w-3 bg-none rounded-full outline outline-[var(--primary)] mx-auto
                  -outline-offset-[2px] z-50 outline-3"
                    ></div>
                </div>
                <div class="flex-1 transition text-left text-50">
                    {group.posts.length} {i18n(group.posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount)}
                </div>
            </div>

            {#each group.posts as post}
                <a
                        href={post.url}
                        aria-label={post.title}
                        class="group btn-plain !block h-10 w-full rounded-lg hover:text-[initial]"
                >
                    <div class="flex flex-row justify-start items-center h-full">
                        <!-- date -->
                        <div class="w-[15%] md:w-[10%] transition text-sm text-right text-50">
                            {post.published.slice(5)}
                        </div>

                        <!-- dot and line -->
                        <div class="w-[15%] md:w-[10%] relative dash-line h-full flex items-center">
                            <div
                                    class="transition-all mx-auto w-1 h-1 rounded group-hover:h-5
                       bg-[oklch(0.5_0.05_var(--hue))] group-hover:bg-[var(--primary)]
                       outline outline-4 z-50
                       outline-[var(--card-bg)]
                       group-hover:outline-[var(--btn-plain-bg-hover)]
                       group-active:outline-[var(--btn-plain-bg-active)]"
                            ></div>
                        </div>

                        <!-- post title -->
                        <div
                                class="w-[70%] md:max-w-[65%] md:w-[65%] text-left font-bold
                     group-hover:translate-x-1 transition-all group-hover:text-[var(--primary)]
                     text-75 pr-8 whitespace-nowrap overflow-ellipsis overflow-hidden"
                        >
                            {post.title}
                        </div>

                        <!-- tag list -->
                        <div
                                class="hidden md:block md:w-[15%] text-left text-sm transition
                     whitespace-nowrap overflow-ellipsis overflow-hidden text-30"
                        >
                            {post.tags.map(tag => `#${tag}`).join(" ")}
                        </div>
                    </div>
                </a>
            {/each}
        </div>
    {/each}
</div>
{/if}

<style>
	[aria-current="page"], [aria-pressed="true"] {
		background: var(--primary);
		color: white;
	}
</style>
