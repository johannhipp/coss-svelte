<script lang="ts">
import { CircleAlert } from "@lucide/svelte";
import {
	Button,
	ChatEmptyState,
	ChatLoadingState,
	ChatStatusBar,
	ScrollArea,
	ScrollAreaScrollbar,
	ScrollAreaThumb,
	ScrollAreaViewport,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "coss-svelte";
import ChatDemoComposer from "../chat-demo/ChatDemoComposer.svelte";
import ChatTimelineState from "../chat-demo/ChatTimelineState.svelte";
import ChatWindow from "./ChatWindow.svelte";
import SampleConversation from "./SampleConversation.svelte";

const STATES = [
	{ value: "loading", label: "Loading" },
	{ value: "empty", label: "Empty" },
	{ value: "reconnecting", label: "Reconnecting" },
	{ value: "error", label: "Error" },
	{ value: "no-access", label: "No access" },
] as const;

let activeTab = $state<string>("loading");
let loadedFromLoading = $state(false);
let joinedEmpty = $state(false);
let connectionPhase = $state<"offline" | "retrying" | "online">("offline");
let errorPhase = $state<"error" | "retrying" | "loaded">("error");
let accessRestored = $state(false);

let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
let errorTimer: ReturnType<typeof setTimeout> | undefined;

$effect(() => {
	return () => {
		clearTimeout(reconnectTimer);
		clearTimeout(errorTimer);
	};
});

function triggerReconnect() {
	connectionPhase = "retrying";
	clearTimeout(reconnectTimer);
	reconnectTimer = setTimeout(() => {
		connectionPhase = "online";
	}, 1200);
}

function triggerRetryLoad() {
	errorPhase = "retrying";
	clearTimeout(errorTimer);
	errorTimer = setTimeout(() => {
		errorPhase = "loaded";
	}, 1000);
}
</script>

<Tabs bind:value={activeTab} class="flex w-full max-w-full flex-col items-center gap-6">
	<TabsList aria-label="Conversation states" class="w-fit max-w-full overflow-x-auto">
		{#each STATES as item (item.value)}
			<TabsTrigger value={item.value}>{item.label}</TabsTrigger>
		{/each}
	</TabsList>

	<div class="w-full max-w-md">
		<TabsContent value="loading">
			<ChatWindow class="h-[32rem] rounded-2xl border shadow-lg/5">
				{#if loadedFromLoading}
					<SampleConversation focusComposer />
				{:else}
					<div class="min-h-0 flex-1">
						<ScrollArea class="h-full">
							<ScrollAreaViewport class="h-full">
								<div class="px-4">
									<ChatLoadingState label="Loading conversation">
										<Button
											variant="outline"
											size="sm"
											onclick={() => {
												loadedFromLoading = true;
											}}
										>
											Finish loading preview
										</Button>
									</ChatLoadingState>
								</div>
							</ScrollAreaViewport>
							<ScrollAreaScrollbar orientation="vertical">
								<ScrollAreaThumb />
							</ScrollAreaScrollbar>
						</ScrollArea>
					</div>
					<ChatDemoComposer
						mentionMembers={["maya", "jordan", "alex"]}
						disabled
						onSend={() => {}}
					/>
				{/if}
			</ChatWindow>
		</TabsContent>

		<TabsContent value="empty">
			<ChatWindow class="h-[32rem] rounded-2xl border shadow-lg/5">
				{#if joinedEmpty}
					<SampleConversation empty focusComposer />
				{:else}
					<div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
						<ChatTimelineState
							scenario="empty"
							joined={false}
							memberCount={3}
							onRecover={() => {}}
							onJoin={() => {
								joinedEmpty = true;
							}}
						/>
					</div>
				{/if}
			</ChatWindow>
		</TabsContent>

		<TabsContent value="reconnecting">
			<ChatWindow class="h-[32rem] rounded-2xl border shadow-lg/5">
				<SampleConversation
					disabled={connectionPhase !== "online"}
					focusComposer={connectionPhase === "online"}
					notice={connectionPhase === "online" ? "Connected" : ""}
				>
					{#snippet banner()}
						{#if connectionPhase !== "online"}
							<ChatStatusBar
								title={connectionPhase === "offline" ? "You’re offline" : "Reconnecting…"}
								description="Your draft is saved here. Sending will resume when connected."
							>
								{#snippet action()}
									<Button
										variant="outline"
										size="xs"
										loading={connectionPhase === "retrying"}
										onclick={triggerReconnect}
									>
										Reconnect
									</Button>
								{/snippet}
							</ChatStatusBar>
						{/if}
					{/snippet}
				</SampleConversation>
			</ChatWindow>
		</TabsContent>

		<TabsContent value="error">
			<ChatWindow class="h-[32rem] rounded-2xl border shadow-lg/5">
				{#if errorPhase === "loaded"}
					<SampleConversation focusComposer />
				{:else}
					<div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
						<ChatEmptyState
							title="Couldn’t load the conversation"
							description="Your draft is safe. Try loading the messages again."
						>
							{#snippet icon()}
								<CircleAlert aria-hidden="true" />
							{/snippet}
							<Button
								variant="outline"
								size="sm"
								loading={errorPhase === "retrying"}
								onclick={triggerRetryLoad}
							>
								Try again
							</Button>
						</ChatEmptyState>
					</div>
				{/if}
			</ChatWindow>
		</TabsContent>

		<TabsContent value="no-access">
			<ChatWindow class="h-[32rem] rounded-2xl border shadow-lg/5">
				{#if accessRestored}
					<SampleConversation focusComposer />
				{:else}
					<div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
						<ChatTimelineState
							scenario="removed"
							onRecover={() => {
								accessRestored = true;
							}}
							joined={false}
							memberCount={3}
							onJoin={() => {}}
						/>
					</div>
				{/if}
			</ChatWindow>
		</TabsContent>
	</div>
</Tabs>
