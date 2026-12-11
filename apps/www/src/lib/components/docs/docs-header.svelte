<script lang="ts">
import { GitBranch, Moon, Sun } from "@lucide/svelte";
import { onMount } from "svelte";
import { page } from "$app/state";
import DocsSearch from "$lib/components/docs/docs-search.svelte";

const themeStorageKey = "coss-svelte-theme";

let { onMenu }: { onMenu?: () => void } = $props();

let darkMode = $state(false);

let docsActive = $derived(page.url.pathname.startsWith("/docs"));
let particlesActive = $derived(page.url.pathname.startsWith("/particles"));
let chatActive = $derived(page.url.pathname.startsWith("/chat"));

function getStoredTheme() {
	try {
		return localStorage.getItem(themeStorageKey);
	} catch {
		return null;
	}
}

function persistTheme(nextDarkMode: boolean) {
	try {
		localStorage.setItem(themeStorageKey, nextDarkMode ? "dark" : "light");
	} catch {
		// The visual toggle should keep working even when storage is unavailable.
	}
}

function applyTheme(nextDarkMode: boolean, { persist = true }: { persist?: boolean } = {}) {
	darkMode = nextDarkMode;
	document.documentElement.classList.toggle("dark", nextDarkMode);

	if (persist) {
		persistTheme(nextDarkMode);
	}
}

function toggleTheme() {
	applyTheme(!darkMode);
}

onMount(() => {
	const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
	const storedTheme = getStoredTheme();
	const currentIsDark = document.documentElement.classList.contains("dark");

	applyTheme(storedTheme ? storedTheme === "dark" : currentIsDark || mediaQuery.matches, {
		persist: false,
	});

	function handlePreferenceChange(event: MediaQueryListEvent) {
		if (!getStoredTheme()) {
			applyTheme(event.matches, { persist: false });
		}
	}

	mediaQuery.addEventListener("change", handlePreferenceChange);

	return () => {
		mediaQuery.removeEventListener("change", handlePreferenceChange);
	};
});
</script>

<header
	class="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-border/70"
>
	<div class="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-10">
		<button
			class="-ms-1.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] md:hidden"
			type="button"
			aria-label="Open menu"
			onclick={onMenu}
		>
			<span
				class="docs-menu-toggle-icon flex h-3.5 w-[1.05rem] flex-col justify-center gap-1.5"
				aria-hidden="true"
			>
				<span class="h-0.5 w-full rounded-full bg-current"></span>
				<span class="h-0.5 w-full rounded-full bg-current"></span>
			</span>
		</button>
		<a
			class="-mt-0.5 flex min-w-0 shrink-0 items-center rounded-md px-1 py-0.5 font-heading font-semibold text-2xl text-foreground no-underline transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] sm:text-[1.625rem]"
			href="/docs/introduction"
			aria-label="coss-svelte home"
		>
			<span class="truncate">coss-svelte</span>
		</a>

		<div class="ms-auto flex items-center gap-2 md:flex-1 md:justify-end">
			<nav class="hidden items-center gap-1 text-sm md:flex" aria-label="Primary navigation">
				<a
					class="rounded-md px-3 py-1.5 font-medium text-foreground no-underline hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
					class:bg-muted={docsActive}
					class:shadow-sm={docsActive}
					href="/docs/introduction"
					aria-current={docsActive ? "page" : undefined}
				>
					Docs
				</a>
				<a
					class="rounded-md px-3 py-1.5 font-medium text-foreground no-underline hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
					class:bg-muted={particlesActive}
					class:shadow-sm={particlesActive}
					href="/particles"
					aria-current={particlesActive ? "page" : undefined}
				>
					Particles
				</a>
				<a
					class="rounded-md px-3 py-1.5 font-medium text-foreground no-underline hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
					class:bg-muted={chatActive}
					class:shadow-sm={chatActive}
					href="/chat"
					aria-current={chatActive ? "page" : undefined}
				>
					Chat UI
				</a>
			</nav>
			<DocsSearch />
			<a
				class="hidden h-8 w-8 items-center justify-center rounded-md text-muted-foreground no-underline transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] sm:inline-flex"
				href="https://github.com/johannhipp/coss-svelte"
				rel="noopener noreferrer"
				target="_blank"
				aria-label="Open coss-svelte GitHub repository"
			>
				<GitBranch size={15} strokeWidth={2.25} aria-hidden="true" />
			</a>
			<button
				class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
				type="button"
				aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}
				aria-pressed={darkMode}
				onclick={toggleTheme}
			>
				{#if darkMode}
					<Sun size={16} strokeWidth={2.25} aria-hidden="true" />
				{:else}
					<Moon size={16} strokeWidth={2.25} aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>
</header>
