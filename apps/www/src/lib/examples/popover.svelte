<script lang="ts">
import {
	Button,
	Field,
	Form,
	Popover,
	PopoverDescription,
	PopoverPopup,
	PopoverTitle,
	PopoverTrigger,
	Textarea,
} from "coss-svelte";

let open = $state(false);
</script>

<Popover bind:open>
	<PopoverTrigger>Open Popover</PopoverTrigger>
	<PopoverPopup class="w-80">
		<div class="mb-4">
			<PopoverTitle class="text-base">Send us feedback</PopoverTitle>
			<PopoverDescription>Let us know how we can improve.</PopoverDescription>
		</div>
		<Form
			class="flex w-full flex-col gap-4"
			onsubmit={(event) => {
				event.preventDefault();
				open = false;
			}}
		>
			<Field>
				<Textarea aria-label="Send feedback" placeholder="How can we improve?" />
			</Field>
			<Button type="submit">Send feedback</Button>
		</Form>
	</PopoverPopup>
</Popover>
