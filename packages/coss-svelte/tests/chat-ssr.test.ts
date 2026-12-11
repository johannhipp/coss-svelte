import { render } from "svelte/server";
import { describe, expect, test } from "vitest";
import ChatFixture from "./ChatFixture.svelte";

describe("Chat SSR", () => {
	test("[ssr:chat] renders conversation, messages, and delivery metadata deterministically", () => {
		const normalize = (html: string) => html.replace(/bits-(?:s)?\d+/g, "bits-id");
		const first = render(ChatFixture);
		const second = render(ChatFixture);

		expect(normalize(first.body)).toBe(normalize(second.body));
		expect(first.body).toContain('data-slot="chat"');
		expect(first.body).toContain('data-slot="chat-conversation"');
		expect(first.body).toContain('data-slot="chat-message"');
		expect(first.body).toContain('data-slot="chat-delivery-indicator"');
	});
});
