import type { APIContext } from "astro";
import { profileConfig, siteConfig } from "@/config";
import { feedItems } from "@/utils/feed";

function xml(value: string) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export async function GET({ site }: APIContext) {
	if (!site) throw new Error("site not set");
	const items = await feedItems(site);
	const updated = items.length ? new Date(Math.max(...items.map(item => item.updated.getTime()))) : new Date();
	const entries = items.map(item => `  <entry>
    <title>${xml(item.title)}</title>
    <link href="${xml(item.link)}" rel="alternate" type="text/html"/>
    <id>${xml(item.link)}</id>
    <published>${item.pubDate.toISOString()}</published>
    <updated>${item.updated.toISOString()}</updated>
    <summary>${xml(item.description)}</summary>
    <content type="html">${xml(item.content)}</content>
    ${item.category ? `<category term="${xml(item.category)}"/>` : ""}
  </entry>`);
	const feed = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${siteConfig.lang.replace("_", "-")}">
  <title>${xml(siteConfig.title)}</title>
  <subtitle>${xml(siteConfig.subtitle || siteConfig.title)}</subtitle>
  <author><name>${xml(profileConfig.name)}</name></author>
  <link href="${site.href}" rel="alternate" type="text/html"/>
  <link href="${new URL("atom.xml", site)}" rel="self" type="application/atom+xml"/>
  <id>${site.href}</id>
  <updated>${updated.toISOString()}</updated>
${entries.join("\n")}
</feed>`;
	return new Response(feed, {
		headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
	});
}
