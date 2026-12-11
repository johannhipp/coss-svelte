<script lang="ts">
import Composer from "../src/components/Composer.svelte";
import ComposerActionGroup from "../src/components/ComposerActionGroup.svelte";
import ComposerActions from "../src/components/ComposerActions.svelte";
import ComposerInput from "../src/components/ComposerInput.svelte";
import ComposerItem from "../src/components/ComposerItem.svelte";
import ComposerList from "../src/components/ComposerList.svelte";
import ComposerPopup from "../src/components/ComposerPopup.svelte";
import ComposerStatus from "../src/components/ComposerStatus.svelte";
import ComposerSubmit from "../src/components/ComposerSubmit.svelte";
import {
	type ComposerTrigger,
	type ComposerValue,
	getComposerContext,
	getComposerText,
} from "../src/composer-utils.js";

let {
	mode = "editable" as "editable" | "textarea",
	layout = "stacked" as "stacked" | "adaptive",
	disabled = false,
	readOnly = false,
	submitDisabled = false,
	allowEmpty = false,
}: {
	mode?: "editable" | "textarea";
	layout?: "stacked" | "adaptive";
	disabled?: boolean;
	readOnly?: boolean;
	submitDisabled?: boolean;
	allowEmpty?: boolean;
} = $props();

let value = $state<ComposerValue>([]);
let submitted = $state<string[]>([]);
let triggeredAction = $state<string>("none");
let lastQuery = $state<string>("none");

const triggers: ComposerTrigger[] = [
	{
		character: "@",
		items: [
			{ id: "maya", label: "maya", description: "Maya Chen" },
			{ id: "blocked", label: "blocked", disabled: true },
			{ id: "jordan", label: "jordan", description: "Jordan Lee" },
		],
	},
	{
		character: "/",
		items: [
			{ id: "pin", label: "pin", description: "Pin message", type: "action" },
			{ id: "shrug", label: "shrug", type: "text", text: "¯\\_(ツ)_/¯" },
		],
	},
];
</script>

<form
	data-testid="outer-form"
	onsubmit={(event) => {
		event.preventDefault();
	}}
>
	<Composer
		as="div"
		name="message"
		bind:value
		{layout}
		{triggers}
		{disabled}
		{readOnly}
		{submitDisabled}
		{allowEmpty}
		onQueryChange={(query) => {
			lastQuery = query ? `${query.character}${query.text}` : "none";
		}}
		onAction={(item) => {
			triggeredAction = item.id;
		}}
		onSubmit={(draft) => {
			submitted = [...submitted, getComposerText(draft)];
			value = [];
		}}
	>
		<ComposerInput {mode} aria-label="Composer fixture input" placeholder="Write a message" />
		<ComposerPopup portalProps={{ disabled: true }}>
			<ComposerStatus>Suggestions</ComposerStatus>
			<ComposerList>
				{#snippet children(items)}
					{#each items as item (item.id)}
						<ComposerItem value={item}>{item.label}</ComposerItem>
					{/each}
				{/snippet}
			</ComposerList>
		</ComposerPopup>
		<ComposerActions>
			<ComposerActionGroup align="start">
				<button
					type="button"
					data-testid="insert-mention"
					onclick={() => {
						const ctx = getComposerContext();
						ctx.insertTrigger("@");
					}}
				>
					Mention
				</button>
			</ComposerActionGroup>
			<ComposerActionGroup align="end">
				<ComposerSubmit aria-label="Send message" />
			</ComposerActionGroup>
		</ComposerActions>
	</Composer>
	<button type="reset" data-testid="reset-form">Reset</button>
</form>

<output data-testid="composer-text">{getComposerText(value)}</output>
<output data-testid="composer-submitted">{JSON.stringify(submitted)}</output>
<output data-testid="composer-action">{triggeredAction}</output>
<output data-testid="composer-query">{lastQuery}</output>
