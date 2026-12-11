<script lang="ts">
import { Separator } from "coss-svelte";
</script>

<div class="max-w-72">
	<div class="flex flex-col gap-1">
		<h4 class="font-medium text-sm">coss-svelte</h4>
		<p class="text-muted-foreground text-sm">
			Accessible Svelte 5 primitives for fast product UI and design systems.
		</p>
	</div>
	<Separator class="my-4" />
	<div class="flex h-4 items-center gap-4 text-sm">
		<div>Blog</div>
		<Separator orientation="vertical" />
		<div>Docs</div>
		<Separator orientation="vertical" />
		<div>Source</div>
		<Separator orientation="vertical" />
		<div>Releases</div>
	</div>
</div>
