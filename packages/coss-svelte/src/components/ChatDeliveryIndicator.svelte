<script lang="ts">
import type { ChatDeliveryStatus } from "../chat-utils.js";
import { cn } from "../utils.js";

type Props = {
	status: ChatDeliveryStatus;
	label: string;
	class?: string;
};

let { status, label, class: className = "" }: Props = $props();
</script>

<span
	role="img"
	aria-label={label}
	title={label}
	data-slot="chat-delivery-indicator"
	data-status={status}
	class={cn("cn-chat-delivery-indicator", className)}
>
	{#if status === "sending"}
		<svg
			aria-hidden="true"
			width="12"
			height="12"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="cn-chat-delivery-icon"
		>
			<circle cx="12" cy="12" r="10" />
			<polyline points="12 6 12 12 16 14" />
		</svg>
	{:else if status === "sent"}
		<svg
			aria-hidden="true"
			width="12"
			height="12"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="cn-chat-delivery-icon"
		>
			<path d="M20 6 9 17l-5-5" />
		</svg>
	{:else if status === "delivered" || status === "read"}
		<svg
			aria-hidden="true"
			width="12"
			height="12"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class={cn("cn-chat-delivery-icon", status === "read" && "cn-chat-delivery-read")}
		>
			<path d="M18 6 7 17l-5-5" />
			<path d="m22 10-7.5 7.5L13 16" />
		</svg>
	{:else}
		<svg
			aria-hidden="true"
			width="12"
			height="12"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="cn-chat-delivery-icon cn-chat-delivery-failed"
		>
			<circle cx="12" cy="12" r="10" />
			<line x1="12" x2="12" y1="8" y2="12" />
			<line x1="12" x2="12.01" y1="16" y2="16" />
		</svg>
	{/if}
</span>
