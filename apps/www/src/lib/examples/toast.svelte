<script lang="ts">
import { Button, ToastProvider, toastManager } from "coss-svelte";
</script>

<ToastProvider>
	<Button
		variant="outline"
		onclick={() =>
			toastManager.promise(Promise.resolve(), {
				loading: { title: "Creating event" },
				success: { title: "Event has been created", description: "Monday, January 3rd at 6:00pm" },
				error: { title: "Event could not be created" },
			})}>Promise Toast</Button
	>
</ToastProvider>
