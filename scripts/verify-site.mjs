import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "node-html-parser";

const read = path => readFileSync(join("dist", path), "utf8");
const html = readdirSync("dist", { recursive: true }).filter(file => file.endsWith(".html"));
const home = parse(read("index.html"));
const site = new URL(home.querySelector('link[rel="canonical"]').getAttribute("href"));
assert.equal(site.pathname, "/");
assert.equal(site.protocol, "https:");
assert.ok(read("robots.txt").includes(`Sitemap: ${site}sitemap-index.xml`));
assert.ok(existsSync("dist/pagefind/pagefind.js"));

function checkLocal(href, source) {
	const url = new URL(href, site);
	if (url.origin !== site.origin) return;
	const path = decodeURIComponent(url.pathname);
	assert.ok(!path.includes("//"), `${source}: ${href}`);
	assert.ok(existsSync(join("dist", path, path.endsWith("/") ? "index.html" : "")), `${source}: ${href}`);
}

const expected = new Set();
for (const file of html) {
	const source = read(file);
	const head = parse(source.split("</head>", 1)[0]);
	const meta = key => head.querySelector(`meta[name="${key}"],meta[property="${key}"]`)?.getAttribute("content");
	const excluded = meta("robots")?.includes("noindex");
	if (file === "404.html") {
		assert.ok(excluded);
		continue;
	}
	const [link, extra] = head.querySelectorAll('link[rel="canonical"]');
	assert.ok(link && !extra, file);
	const canonical = link.getAttribute("href");
	assert.equal(new URL(canonical).origin, site.origin);
	checkLocal(canonical, file);
	assert.equal(meta("og:url"), canonical, file);
	assert.equal(meta("twitter:url"), canonical, file);
	const preview = meta("og:image");
	assert.ok(preview && preview === meta("twitter:image"), file);
	checkLocal(preview, file);
	for (const feed of ["atom.xml", "rss.xml"]) {
		assert.ok(head.querySelector(`link[rel="alternate"][href="${site}${feed}"]`), file);
	}
	if (!excluded) expected.add(canonical);
	for (const [, href] of source.matchAll(/<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
		checkLocal(href, file);
	}
}

const locations = name => Array.from(read(name).matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]);
const pages = locations("sitemap-index.xml").flatMap(url => locations(new URL(url).pathname));
assert.equal(pages.length, expected.size, "sitemap size");
assert.deepEqual(new Set(pages), expected, "sitemap URLs");

const rss = Array.from(read("rss.xml").matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g), m => m[1]);
const atom = Array.from(read("atom.xml").matchAll(/<entry>[\s\S]*?<id>([^<]+)<\/id>/g), m => m[1]);
assert.ok(rss.length && new Set(rss).size === rss.length);
assert.deepEqual(rss, atom, "RSS and Atom article URLs");
for (const link of rss) assert.ok(expected.has(link), link);
console.log(`Verified ${html.length} pages, ${pages.length} sitemap entries, ${rss.length} articles in each feed.`);
