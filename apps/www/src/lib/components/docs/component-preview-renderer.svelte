<script lang="ts">
import { Skeleton } from "coss-svelte";
import { loadExample } from "$lib/examples/index.js";

let { slug }: { slug: string } = $props();
</script>

{#await loadExample(slug)}
	<div class="flex w-full max-w-sm flex-col items-center gap-3" aria-busy="true" aria-label="Loading preview">
		<Skeleton class="h-9 w-36 rounded-lg" />
		<Skeleton class="h-4 w-48 rounded-md" />
	</div>
{:then result}
	{#if result.kind === "component"}
		{@const Example = result.component}
		<Example />
	{:else if result.kind === "deferred"}
		<p class="text-center text-muted-foreground text-sm">This component is not implemented yet.</p>
	{:else}
		<p class="text-center text-destructive text-sm">No local example is available for “{slug}”.</p>
	{/if}
{:catch}
	<p class="text-center text-destructive text-sm">The local example for “{slug}” could not be loaded.</p>
{/await}
