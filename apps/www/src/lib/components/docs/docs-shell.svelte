<script lang="ts">
import type { Snippet } from "svelte";
import DocsHeader from "$lib/components/docs/docs-header.svelte";
import DocsMobileMenu from "$lib/components/docs/docs-mobile-menu.svelte";
import DocsSidebar from "$lib/components/docs/docs-sidebar.svelte";
import { sidebarGroups } from "$lib/docs/navigation.js";

let { children }: { children?: Snippet } = $props();

let mobileNavOpen = $state(false);
</script>

<div class="min-h-svh bg-muted/30 text-foreground">
	<a
		class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:border focus:border-border focus:bg-background focus:px-3 focus:py-2 focus:font-medium focus:text-foreground focus:text-sm focus:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
		href="#main-content"
	>
		Skip to content
	</a>
	<DocsHeader onMenu={() => (mobileNavOpen = true)} />
	<DocsMobileMenu bind:open={mobileNavOpen} />
	<div
		class="mx-auto flex w-full max-w-[1440px] flex-1 items-start px-3 md:grid md:grid-cols-[208px_minmax(0,1fr)] md:gap-0 lg:px-10"
	>
		<DocsSidebar
			groups={sidebarGroups}
			class="docs-sidebar-scroll sticky top-14 z-30 hidden h-[calc(100svh-3.5rem)] shrink-0 overflow-y-auto bg-transparent px-4 py-8 md:block"
		/>
		<main id="main-content" class="min-w-0 flex-1 focus:outline-none" tabindex="-1">
			{@render children?.()}
		</main>
	</div>
</div>
