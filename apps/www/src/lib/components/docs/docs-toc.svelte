<script lang="ts">
import type { TocItem } from "$lib/docs/types.js";

let { items = [] }: { items?: TocItem[] } = $props();

let activeHref = $state("");

function getSectionId(href: string): string | null {
	if (!href.startsWith("#")) return null;
	try {
		return decodeURIComponent(href.slice(1));
	} catch {
		return null;
	}
}

$effect(() => {
	const currentItems = items;
	activeHref =
		typeof window !== "undefined" && currentItems.some((item) => item.href === window.location.hash)
			? window.location.hash
			: (currentItems[0]?.href ?? "");

	if (typeof window === "undefined" || currentItems.length === 0) {
		return;
	}

	const sections = currentItems
		.map((item) => {
			const id = getSectionId(item.href);
			const element = id ? document.getElementById(id) : null;
			return element ? { href: item.href, element } : null;
		})
		.filter((entry): entry is { href: string; element: HTMLElement } => Boolean(entry));

	if (sections.length === 0 || typeof IntersectionObserver === "undefined") {
		return;
	}

	const visible = new Set<string>();
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const matched = sections.find((section) => section.element === entry.target);
				if (!matched) continue;
				if (entry.isIntersecting) {
					visible.add(matched.href);
				} else {
					visible.delete(matched.href);
				}
			}

			const firstVisible = sections.find((section) => visible.has(section.href));
			if (firstVisible) {
				activeHref = firstVisible.href;
				return;
			}

			// Fall back to the last heading above the viewport reading line.
			const passed = sections.filter(
				(section) => section.element.getBoundingClientRect().top <= 120
			);
			if (passed.length > 0) {
				activeHref = passed[passed.length - 1].href;
			}
		},
		{ rootMargin: "-72px 0px -65% 0px", threshold: [0, 1] }
	);

	for (const section of sections) {
		observer.observe(section.element);
	}

	return () => {
		observer.disconnect();
	};
});

function scrollToSection(event: MouseEvent, href: string) {
	if (
		event.button !== 0 ||
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey ||
		!href.startsWith("#")
	) {
		return;
	}

	const sectionId = getSectionId(href);
	const section = sectionId ? document.getElementById(sectionId) : null;
	if (!section) {
		return;
	}

	event.preventDefault();
	activeHref = href;
	if (window.location.hash === href) {
		window.history.replaceState(null, "", href);
	} else {
		window.history.pushState(null, "", href);
	}
	section.scrollIntoView({
		behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
		block: "start",
	});
}
</script>

<aside
	class="sticky top-14 z-20 hidden h-[calc(100svh-3.5rem)] w-72 shrink-0 overflow-y-auto overscroll-none py-8 xl:block"
	aria-label="On this page"
>
	<div class="flex flex-col gap-1 py-2 ps-6 pe-4 text-sm">
		<p class="flex h-7 items-center font-medium text-xs">On This Page</p>
		<nav
			class="relative ms-3.5 flex flex-col gap-0.5 before:absolute before:inset-y-0 before:-left-3 before:w-px before:bg-border"
			aria-label="Table of contents"
		>
			{#each items as item (item.href)}
				{@const isCurrent = activeHref === item.href}
				<a
					class={[
						"relative rounded-sm py-1 text-[13px] leading-[1.125rem] no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring before:absolute before:inset-y-px before:-left-3 before:rounded-full",
						isCurrent
							? "font-medium text-foreground before:w-0.5 before:bg-primary"
							: "text-muted-foreground hover:text-foreground",
					]}
					href={item.href}
					aria-current={isCurrent ? "location" : undefined}
					onclick={(event) => scrollToSection(event, item.href)}
				>
					{item.title}
				</a>
			{/each}
		</nav>
	</div>
</aside>
