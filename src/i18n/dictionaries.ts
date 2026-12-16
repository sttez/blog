import type { Translation } from "./translation";
import { en } from "./languages/en";
import { ja } from "./languages/ja";
import { zh_CN } from "./languages/zh_CN";
import { zh_TW } from "./languages/zh_TW";

const dictionaries: Record<string, Translation> = {
	en, zh_cn: zh_CN, zh_tw: zh_TW, ja, ja_jp: ja,
};

export function getTranslation(lang: string): Translation {
	return dictionaries[lang.toLowerCase().replace("-", "_")] || en;
}
