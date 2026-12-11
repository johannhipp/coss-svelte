<script lang="ts">
import type { Snippet } from "svelte";
import ComposerToken from "../components/ComposerToken.svelte";
import type { ComposerTokenPart, ComposerTokenVariant } from "./composer-document.js";

let {
	token,
	variant = "default",
	renderToken,
}: {
	token: ComposerTokenPart;
	variant?: ComposerTokenVariant;
	renderToken?: Snippet<[ComposerTokenPart]>;
} = $props();
</script>

{#if renderToken}
	{@render renderToken(token)}
{:else}
	<ComposerToken {token} {variant} />
{/if}
