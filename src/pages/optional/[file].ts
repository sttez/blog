import { readFile } from "node:fs/promises";
import type { APIRoute, GetStaticPaths } from "astro";
import { commentConfig, sakuraConfig, umamiConfig } from "../../config";

// 仅从构建期清单选择文件，避免 public 无条件复制所有可选依赖。
export const getStaticPaths: GetStaticPaths = () => {
	const files: string[] = [];
	if (commentConfig.enable && commentConfig.twikoo) {
		files.push("twikoo.all.min.js", "scroll-protection.js");
	}
	if (sakuraConfig.enable) files.push("sakura.png");
	if (umamiConfig.enabled) files.push("umami-share.js");
	return files.map(file => ({ params: { file }, props: { file } }));
};

export const GET: APIRoute = async ({ props }) => {
	const file: string = props.file;
	const content = await readFile(`src/optional/${file}`);
	return new Response(new Uint8Array(content), {
		headers: { "Content-Type": file.endsWith(".png") ? "image/png" : "text/javascript" },
	});
};
