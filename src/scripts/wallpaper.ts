type Images = { desktop: string[]; mobile: string[] };

// 同一时刻只运行一个轮播。跨断点、切换模式或页面隐藏时取消上一个任务。
export function initWallpaper() {
	const banner = document.querySelector<HTMLElement>("#banner-carousel");
	const fullscreen = document.querySelector<HTMLElement>("[data-fullscreen-wallpaper]");
	if (!banner || !fullscreen) return;

	const wrapper = document.getElementById("banner-wrapper")!;
	const navbar = document.getElementById("navbar");
	const transparency = navbar?.dataset.transparentMode || "semi";
	const motion = matchMedia("(prefers-reduced-motion: reduce)");
	let inView = true;

	function applyMode() {
		const enabled = document.body.classList.contains("enable-banner");
		const full = document.body.classList.contains("wallpaper-transparent");
		wrapper.style.display = enabled ? "block" : "none";
		fullscreen!.style.display = full ? "block" : "none";
		document.querySelector<HTMLElement>(".absolute.w-full.z-30.pointer-events-none")?.style.removeProperty("top");
		if (!navbar) return;
		if (enabled) {
			delete navbar.dataset.dynamicTransparent;
			navbar.dataset.transparentMode = transparency;
			window.initSemifullScrollDetection?.();
		} else {
			delete navbar.dataset.transparentMode;
			navbar.dataset.dynamicTransparent = full ? "semi" : "none";
		}
	}

	const desktop = matchMedia("(min-width: 1280px)");
	const images: Images = JSON.parse(banner.dataset.images!);
	const wallpapers: Images = fullscreen.dataset.images
		? JSON.parse(fullscreen.dataset.images)
		: images;
	let stop: (() => void) | undefined;

	const sync = () => {
		stop?.();
		stop = undefined;
		const visible = !document.hidden && inView && document.body.classList.contains("enable-banner")
			&& (desktop.matches || !wrapper.classList.contains("mobile-hide-banner"));
		wrapper.toggleAttribute("data-paused", !visible || motion.matches);
		if (document.hidden || !navigator.onLine) return;

		const device = desktop.matches ? "desktop" : "mobile";
		if (document.body.classList.contains("wallpaper-transparent")) {
			stop = startCarousel(fullscreen, wallpapers[device], true, motion.matches);
		} else if (visible) {
			stop = startCarousel(banner, images[device], false, motion.matches);
		}
	};

	desktop.addEventListener("change", sync);
	motion.addEventListener("change", sync);
	window.addEventListener("wallpaper-mode-change", () => {
		applyMode();
		sync();
	});
	applyMode();
	new IntersectionObserver(([entry]) => {
		if (entry.isIntersecting === inView) return;
		inView = entry.isIntersecting;
		if (document.body.classList.contains("enable-banner")) sync();
	}).observe(wrapper);
	window.addEventListener("offline", sync);
	window.addEventListener("online", sync);
	document.addEventListener("visibilitychange", sync);
	sync();
}

function startCarousel(root: HTMLElement, sources: string[], fullscreen: boolean, reducedMotion: boolean) {
	if (!sources.length) return;
	const layers = root.querySelectorAll<HTMLElement>("[data-slide]");
	const interval = Number(root.dataset.interval) * 1000;
	const key = "mizuki_wallpaper_index";
	const saved = Number(root.dataset.index ?? (fullscreen ? sessionStorage.getItem(key) : 0));
	const initial = !interval && !fullscreen ? Math.floor(Math.random() * sources.length)
		: Number.isInteger(saved) && saved >= 0 && saved < sources.length ? saved : 0;
	const listeners = new AbortController();
	const failed = new Set<number>();
	let current = -1;
	let active = layers[1].classList.contains("opacity-100") ? 1 : 0;
	let timer: number;
	let pending: HTMLImageElement | undefined;
	let paused = false;

	function cancel() {
		clearTimeout(timer);
		// 只中止未展示的图片，已显示的图保留到另一张解码成功。
		if (pending && !pending.isConnected) pending.removeAttribute("src");
		pending = undefined;
	}

	function advance(direction: number, lead = 0) {
		for (let step = 1; step <= sources.length; step++) {
			const index = (current + direction * step + sources.length) % sources.length;
			if (index !== current && !failed.has(index)) {
				load(index, lead);
				return;
			}
		}
	}

	function schedule() {
		if (reducedMotion || paused || !interval || sources.length < 2 || current < 0) return;
		// 在切换前约四分之一周期开始下载，慢连接也不会先清空当前画面。
		const lead = Math.min(1000, interval / 4);
		timer = window.setTimeout(() => advance(1, lead), interval - lead);
	}

	async function load(index: number, lead = 0) {
		cancel();
		const due = performance.now() + lead;
		const visible = layers[active].querySelector("img");
		const src = sources[index];
		const image = visible?.getAttribute("src") === src ? visible : new Image();
		pending = image;
		if (image !== visible) {
			image.alt = "";
			image.className = "h-full w-full object-cover";
			image.style.objectPosition = root.style.objectPosition;
			image.fetchPriority = current < 0 ? "high" : "low";
			image.src = src;
		}

		try {
			await image.decode();
		} catch {
			if (pending !== image) return;
			pending = undefined;
			failed.add(index);
			if (image === visible) image.remove();
			advance(1);
			return;
		}
		if (pending !== image) return;

		const show = () => {
			pending = undefined;
			if (image !== visible) {
				const next = visible ? 1 - active : active;
				layers[next].replaceChildren(image);
				layers.forEach((layer, i) => {
					layer.classList.toggle("opacity-100", i === next);
					layer.classList.toggle("opacity-0", i !== next);
					layer.classList.toggle("scale-100", !fullscreen && i === next);
					layer.classList.toggle("scale-110", !fullscreen && i !== next);
				});
				active = next;
			}
			current = index;
			root.dataset.index = String(index);
			if (fullscreen) sessionStorage.setItem(key, String(index));
			schedule();
		};
		if (due > performance.now()) timer = window.setTimeout(show, due - performance.now());
		else show();
	}

	if (!fullscreen && interval && sources.length > 1) {
		// 标题和波浪在图片之上，监听共同的父元素才能接收到这些区域的手势。
		const wrapper = root.closest<HTMLElement>("#banner-wrapper") ?? root;
		const options = { signal: listeners.signal, passive: true };
		const pause = () => {
			paused = true;
			if (current >= 0) cancel();
		};
		const resume = () => {
			paused = false;
			if (!pending) {
				clearTimeout(timer);
				schedule();
			}
		};
		let start: Touch | undefined;
		if (matchMedia("(hover: hover)").matches) {
			wrapper.addEventListener("mouseenter", pause, options);
			wrapper.addEventListener("mouseleave", resume, options);
		}
		wrapper.addEventListener("touchstart", event => {
			start = event.touches.length === 1 ? event.touches[0] : undefined;
			pause();
		}, options);
		wrapper.addEventListener("touchcancel", resume, options);
		wrapper.addEventListener("touchend", event => {
			const end = event.changedTouches[0];
			if (current >= 0 && start && end) {
				const dx = start.clientX - end.clientX;
				if (Math.abs(dx) > Math.max(50, Math.abs(start.clientY - end.clientY))) {
					advance(Math.sign(dx));
				}
			}
			start = undefined;
			resume();
		}, options);
	}

	load(initial);
	return () => {
		listeners.abort();
		cancel();
	};
}
