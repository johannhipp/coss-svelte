<script lang="ts">
import Sidebar from "../src/components/Sidebar.svelte";
import SidebarProvider from "../src/components/SidebarProvider.svelte";
import SidebarTrigger from "../src/components/SidebarTrigger.svelte";

let { defaultOpen, storageKey }: { defaultOpen?: boolean; storageKey?: string } = $props();
let activeStorageKey = $state("");
$effect(() => {
	activeStorageKey = storageKey ?? "";
});
</script>

<SidebarProvider {defaultOpen} storageKey={activeStorageKey}>
	{#snippet children()}
		<Sidebar>
			{#snippet children()}
				<nav aria-label="Primary"><a href="/">Home</a></nav>
			{/snippet}
		</Sidebar>
		<SidebarTrigger />
		<button type="button" onclick={() => (activeStorageKey = `${activeStorageKey}-next`)}>
			Switch storage key
		</button>
		<input aria-label="Search" />
		<div contenteditable="true" aria-label="Rich text editor"></div>
	{/snippet}
</SidebarProvider>
