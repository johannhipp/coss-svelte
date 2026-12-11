<script lang="ts">
import Button from "../src/components/Button.svelte";
import ToastProvider from "../src/components/ToastProvider.svelte";
import { toastManager } from "../src/toast-manager.js";

let actionCount = $state(0);
</script>

<ToastProvider>
	<Button
		variant="outline"
		onclick={() =>
			toastManager.add({
				title: "Event has been created",
				description: "Monday, January 3rd at 6:00pm",
			})}>Default Toast</Button
	>
	<Button
		variant="outline"
		onclick={() =>
			toastManager.add({
				title: "Connection lost",
				duration: 0,
				politeness: "assertive",
		})}>Assertive Toast</Button
	>
	<Button
		variant="outline"
		onclick={() =>
			toastManager.add({
				title: "Item deleted",
				duration: 0,
				action: { label: "Undo", onClick: () => (actionCount += 1) },
			})}>Action Toast</Button
	>
	<span data-testid="toast-action-count">{actionCount}</span>
</ToastProvider>
