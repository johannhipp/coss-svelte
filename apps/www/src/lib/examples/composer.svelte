<script lang="ts">
import {
	Composer,
	ComposerActionGroup,
	ComposerActions,
	ComposerInput,
	ComposerItem,
	ComposerList,
	ComposerPopup,
	ComposerStatus,
	ComposerSubmit,
	type ComposerTrigger,
	type ComposerValue,
	getComposerText,
} from "coss-svelte";

let draft = $state<ComposerValue>([]);
let sentMessages = $state<string[]>([]);

const triggers: ComposerTrigger[] = [
	{
		character: "@",
		items: [
			{ id: "maya", label: "maya", description: "Maya Chen" },
			{ id: "jordan", label: "jordan", description: "Jordan Lee" },
			{ id: "alex", label: "alex", description: "Alex Rivera" },
		],
	},
	{
		character: "/",
		items: [
			{ id: "summarize", label: "summarize", description: "Summarize thread", type: "action" },
			{ id: "assign", label: "assign", description: "Assign owner", type: "action" },
		],
	},
];

function handleSubmit(value: ComposerValue) {
	const text = getComposerText(value).trim();
	if (!text) return;
	sentMessages = [...sentMessages, text];
	draft = [];
}
</script>

<div class="flex w-full max-w-lg flex-col gap-3">
	<Composer
		bind:value={draft}
		{triggers}
		onSubmit={handleSubmit}
		onAction={(item) => {
			sentMessages = [...sentMessages, `Ran /${item.label}`];
		}}
	>
		<ComposerInput aria-label="Message" placeholder="Write a message, @mention, or /command..." />
		<ComposerPopup>
			<ComposerStatus>Suggestions</ComposerStatus>
			<ComposerList>
				{#snippet children(items)}
					{#each items as item (item.id)}
						<ComposerItem value={item}>
							<span class="font-medium">{item.label}</span>
							{#if item.description}
								<span class="text-xs text-muted-foreground">{item.description}</span>
							{/if}
						</ComposerItem>
					{/each}
				{/snippet}
			</ComposerList>
		</ComposerPopup>
		<ComposerActions>
			<ComposerActionGroup align="start">
				<span class="px-1.5 text-xs text-muted-foreground">Type @ or /</span>
			</ComposerActionGroup>
			<ComposerActionGroup align="end">
				<ComposerSubmit aria-label="Send message" size="icon-sm" />
			</ComposerActionGroup>
		</ComposerActions>
	</Composer>
	{#if sentMessages.length > 0}
		<ul class="m-0 list-none space-y-1 p-0 text-xs text-muted-foreground">
			{#each sentMessages as message, index (index)}
				<li>Sent: {message}</li>
			{/each}
		</ul>
	{/if}
</div>
