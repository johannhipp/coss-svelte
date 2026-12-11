<script lang="ts">
import { cn } from "coss-svelte";
import type { Snippet } from "svelte";

let {
	title = "Design review",
	subtitle = "Maya, Jordan, Alex, and you",
	class: className = "",
	children,
}: {
	title?: string;
	subtitle?: string;
	class?: string;
	children?: Snippet;
} = $props();
</script>

<section
	aria-label={title}
	class={cn("flex min-h-0 min-w-0 flex-col overflow-hidden bg-popover", className)}
>
	<div class="shrink-0 border-border/60 border-b px-4 py-3">
		<h3 class="font-medium text-sm">{title}</h3>
		<p class="mt-0.5 text-muted-foreground text-xs">{subtitle}</p>
	</div>
	{@render children?.()}
</section>
