import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { siteConfig } from "@/config";
import { feedItems } from "@/utils/feed";

export async function GET({ site }: APIContext) {
	if (!site) throw new Error("site not set");
	const items = await feedItems(site);
	return rss({
		title: siteConfig.title,
		description: siteConfig.subtitle || siteConfig.title,
		site,
		items: items.map(({ title, description, link, content, pubDate }) =>
			({ title, description, link, content, pubDate })),
		customData: `<language>${siteConfig.lang.replace("_", "-")}</language>`,
	});
}
