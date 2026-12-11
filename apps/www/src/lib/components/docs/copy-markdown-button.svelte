<script lang="ts">
import { Check, Copy } from "@lucide/svelte";
import { Button } from "coss-svelte";
import { onDestroy } from "svelte";

let { label = "Copy Markdown", markdown = "" }: { label?: string; markdown?: string } = $props();

let copied = $state(false);
let timeoutId: ReturnType<typeof setTimeout> | undefined;

async function copyMarkdown() {
	if (!markdown) {
		return;
	}

	try {
		await navigator.clipboard.writeText(markdown);
		copied = true;
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			copied = false;
		}, 2200);
	} catch {
		copied = false;
	}
}

onDestroy(() => {
	clearTimeout(timeoutId);
});
</script>

<Button
	size="sm"
	variant="outline"
	type="button"
	class="gap-1.5"
	onclick={copyMarkdown}
>
	<span class="docs-copy-icon-stack" aria-hidden="true">
		<span class="docs-copy-icon" data-visible={copied ? "false" : "true"}>
			<Copy size={15} strokeWidth={2.25} aria-hidden="true" />
		</span>
		<span class="docs-copy-icon" data-visible={copied ? "true" : "false"}>
			<Check size={15} strokeWidth={2.25} aria-hidden="true" />
		</span>
	</span>
	<span class="relative inline-grid">
		<span class="col-start-1 row-start-1" class:invisible={copied}>{label}</span>
		<span class="col-start-1 row-start-1 text-center" class:invisible={!copied} aria-hidden="true">
			Copied
		</span>
	</span>
	<span class="sr-only" aria-live="polite">{copied ? "Copied markdown to clipboard" : ""}</span>
</Button>
