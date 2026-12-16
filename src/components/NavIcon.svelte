<script lang="ts">
	declare const __NAV_ICONS__: Record<string, { width: number; height: number; body: string }>;
	export let icon: string;
	let className = "";
	export { className as class };
	const icons = __NAV_ICONS__;
	$: data = icons[icon];
</script>

{#if data}
	<svg class={className} data-icon={icon} aria-hidden="true" width="1em" height="1em"
		viewBox={`0 0 ${data.width} ${data.height}`}>
		<!-- 仅使用构建时从依赖包提取的 SVG。 -->
		{@html data.body}
	</svg>
{/if}
