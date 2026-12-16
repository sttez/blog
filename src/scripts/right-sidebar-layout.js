// 所有页面共用布局状态，窄屏不沿用桌面的隐藏侧栏样式。
const grid = document.getElementById("main-grid");
const sidebar = document.querySelector(".right-sidebar-container");
const posts = document.getElementById("post-list-container");
const defaultMode = grid?.dataset.layoutMode || "list";
const wide = matchMedia("(min-width: 769px)");

function applyLayout() {
	const mode = localStorage.getItem("postListLayout") || defaultMode;
	const useGrid = wide.matches && mode === "grid";
	if (grid) grid.dataset.layoutMode = useGrid ? "grid" : "list";
	sidebar?.classList.toggle("hidden-in-grid-mode", useGrid);
	posts?.classList.toggle("grid-mode", useGrid);
	posts?.classList.toggle("list-mode", !useGrid);
	posts?.classList.add("js-initialized");
}

applyLayout();
wide.addEventListener("change", applyLayout);
window.addEventListener("layoutChange", applyLayout);
window.addEventListener("storage", event => {
	if (event.key === "postListLayout") applyLayout();
});
