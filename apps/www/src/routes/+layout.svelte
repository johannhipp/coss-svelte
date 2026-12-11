<script lang="ts">
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "../app.css";
import type { Snippet } from "svelte";

let { children }: { children?: Snippet } = $props();
</script>

<svelte:head>
	<meta
		name="description"
		content="Svelte 5 component primitives for SvelteKit and Vite, inspired by COSS UI and built on Bits UI."
	/>
</svelte:head>

{@render children?.()}
