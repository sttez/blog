import type I18nKey from "./i18nKey";

export type Translation = {
	[K in I18nKey]: string;
};

// 由 astro.config.mjs 按站点语言注入，客户端与构建端使用同一份文字。
declare const __BLOG_MESSAGES__: Translation;
const messages = __BLOG_MESSAGES__;

export function i18n(key: I18nKey): string {
	return messages[key];
}
