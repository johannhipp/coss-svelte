<script lang="ts">
import type { Snippet } from "svelte";
import { type ToastData, toastManager } from "../toast-manager.js";
import Toast from "./Toast.svelte";

type Props = {
	children?: Snippet;
};

let { children }: Props = $props();
let toasts = $state<ToastData[]>([]);
let viewport = $state<HTMLDivElement>();

$effect(() => toastManager.subscribe((current) => (toasts = current)));

$effect(() => {
	if (toasts.length === 0 || !viewport) return;
	requestAnimationFrame(() => {
		if (viewport) viewport.scrollTop = viewport.scrollHeight;
	});
});

$effect(() => {
	if (typeof document === "undefined") return;

	function handleVisibilityChange() {
		if (document.hidden) {
			toastManager.pauseAll("visibility");
		} else {
			toastManager.resumeAll("visibility");
		}
	}

	document.addEventListener("visibilitychange", handleVisibilityChange);
	return () => {
		document.removeEventListener("visibilitychange", handleVisibilityChange);
	};
});
</script>

{@render children?.()}

<div
	bind:this={viewport}
	class="cn-toast-viewport"
	data-slot="toast-viewport"
	role="region"
	aria-label="Notifications"
>
	{#each toasts as toast (toast.id)}
		<Toast
			title={toast.title}
			description={toast.description}
			dismissible={toast.dismissible}
			politeness={toast.politeness}
			action={toast.action}
			ondismiss={() => toastManager.close(toast.id)}
			onmouseenter={() => toastManager.pause(toast.id, "hover")}
			onmouseleave={() => toastManager.resume(toast.id, "hover")}
			onfocusin={() => toastManager.pause(toast.id, "focus")}
			onfocusout={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
					toastManager.resume(toast.id, "focus");
				}
			}}
		/>
	{/each}
</div>
