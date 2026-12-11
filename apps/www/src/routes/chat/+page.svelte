<script lang="ts">
import { ToastProvider, TooltipProvider } from "coss-svelte";
import ChatShowcase from "$lib/components/chat-showcase/ChatShowcase.svelte";
import DocsHeader from "$lib/components/docs/docs-header.svelte";
import DocsMobileMenu from "$lib/components/docs/docs-mobile-menu.svelte";

let mobileNavOpen = $state(false);
</script>

<svelte:head>
	<title>Chat UI - coss-svelte</title>
	<meta
		name="description"
		content="First-party Svelte 5 + Bits UI chat components, interactive drawer demos, focused replies, reactions, delivery receipts, and rich @/: composer primitives."
	/>
</svelte:head>

<ToastProvider>
	<TooltipProvider delayDuration={300}>
		<div class="min-h-svh bg-background text-foreground">
			<DocsHeader onMenu={() => (mobileNavOpen = true)} />
			<DocsMobileMenu bind:open={mobileNavOpen} />
			<main>
				<ChatShowcase />
			</main>
		</div>
	</TooltipProvider>
</ToastProvider>
