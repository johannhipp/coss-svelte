<script lang="ts">
import { GitBranch, X } from "@lucide/svelte";
import { tick } from "svelte";
import { cubicOut } from "svelte/easing";
import { fade, fly } from "svelte/transition";
import { page } from "$app/state";
import DocsSidebar from "$lib/components/docs/docs-sidebar.svelte";
import { sidebarGroups } from "$lib/docs/navigation.js";

let { open = $bindable(false) }: { open?: boolean } = $props();

const mobileBackdropTransition = { duration: 140, easing: cubicOut };
const mobileDrawerTransition = { duration: 180, easing: cubicOut, x: -28 };

let panelEl = $state<HTMLDivElement | null>(null);
let closeButtonEl = $state<HTMLButtonElement | null>(null);
let returnFocusEl: HTMLElement | null = null;

let homeActive = $derived(page.url.pathname === "/");
let docsActive = $derived(page.url.pathname.startsWith("/docs"));
let particlesActive = $derived(page.url.pathname.startsWith("/particles"));
let chatActive = $derived(page.url.pathname.startsWith("/chat"));

function prefersReducedMotion() {
	return (
		typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}

function getBackdropTransition() {
	return prefersReducedMotion() ? { duration: 1, easing: cubicOut } : mobileBackdropTransition;
}

function getDrawerTransition() {
	return prefersReducedMotion() ? { duration: 1, easing: cubicOut, x: 0 } : mobileDrawerTransition;
}

function closeMenu() {
	open = false;
}

function handleWindowKeydown(event: KeyboardEvent) {
	if (open && event.key === "Escape") {
		event.preventDefault();
		closeMenu();
	}
}

$effect(() => {
	if (!open || typeof document === "undefined") {
		return;
	}

	returnFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
	const previousOverflow = document.body.style.overflow;
	document.body.style.overflow = "hidden";

	void tick().then(() => {
		closeButtonEl?.focus();
	});

	return () => {
		document.body.style.overflow = previousOverflow;
		if (returnFocusEl?.isConnected) {
			returnFocusEl.focus();
		}
		returnFocusEl = null;
	};
});
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#if open}
	<div
		class="fixed inset-0 z-50 bg-foreground/35 backdrop-blur-[3px] md:hidden"
		role="presentation"
		onclick={closeMenu}
		transition:fade={getBackdropTransition()}
	></div>
	<div
		bind:this={panelEl}
		class="docs-mobile-menu-scroll fixed top-0 bottom-0 left-0 z-50 w-[min(42rem,88vw)] overflow-y-auto border-border border-r bg-background px-8 py-8 shadow-[10px_0_32px_rgb(0_0_0_/_0.08)] dark:shadow-[10px_0_40px_rgb(0_0_0_/_0.45)] md:hidden sm:px-10 sm:py-10"
		role="dialog"
		aria-modal="true"
		aria-label="Menu"
		tabindex="-1"
		transition:fly={getDrawerTransition()}
	>
		<div class="mb-8 flex items-center justify-between gap-4">
			<h2 class="font-semibold text-xl leading-none">Menu</h2>
			<button
				bind:this={closeButtonEl}
				class="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
				type="button"
				aria-label="Close menu"
				onclick={closeMenu}
			>
				<X size={20} strokeWidth={2.1} aria-hidden="true" />
			</button>
		</div>
		<nav
			class="mb-12 flex flex-col gap-6 text-xl leading-tight"
			aria-label="Primary mobile navigation"
		>
			<a
				class={[
					"rounded-md no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					homeActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
				]}
				href="/"
				aria-current={homeActive ? "page" : undefined}
				onclick={closeMenu}
			>
				Home
			</a>
			<a
				class={[
					"rounded-md no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					docsActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
				]}
				href="/docs/introduction"
				aria-current={docsActive ? "page" : undefined}
				onclick={closeMenu}
			>
				Docs
			</a>
			<a
				class={[
					"rounded-md no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					particlesActive
						? "font-medium text-foreground"
						: "text-muted-foreground hover:text-foreground",
				]}
				href="/particles"
				aria-current={particlesActive ? "page" : undefined}
				onclick={closeMenu}
			>
				Particles
			</a>
			<a
				class={[
					"rounded-md no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
					chatActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
				]}
				href="/chat"
				aria-current={chatActive ? "page" : undefined}
				onclick={closeMenu}
			>
				Chat UI
			</a>
			<a
				class="inline-flex items-center gap-2 rounded-md text-muted-foreground no-underline transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				href="https://github.com/johannhipp/coss-svelte"
				rel="noopener noreferrer"
				target="_blank"
				onclick={closeMenu}
			>
				<GitBranch size={18} strokeWidth={2.1} aria-hidden="true" />
				<span>GitHub</span>
			</a>
		</nav>
		<DocsSidebar
			groups={sidebarGroups}
			class="block bg-transparent p-0"
			onNavigate={closeMenu}
			variant="mobile"
		/>
	</div>
{/if}
