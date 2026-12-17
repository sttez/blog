const button = document.querySelector<HTMLButtonElement>("[data-copy-feed]");
button?.addEventListener("click", async () => {
	const url = button.dataset.url;
	if (!url) return;
	const label = button.textContent;
	button.disabled = true;
	try {
		await navigator.clipboard.writeText(url);
		button.textContent = "链接已复制";
	} catch {
		button.textContent = "请手动复制订阅链接";
	}
	setTimeout(() => {
		button.textContent = label;
		button.disabled = false;
	}, 2000);
});
