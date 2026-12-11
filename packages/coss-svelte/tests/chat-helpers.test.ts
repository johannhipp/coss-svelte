import { describe, expect, test } from "vitest";
import { splitChatMessagePreview } from "../src/chat-utils.js";

describe("splitChatMessagePreview", () => {
	test("returns full text with null remainder when within limit", () => {
		expect(splitChatMessagePreview("Short message", 500)).toEqual({
			preview: "Short message",
			remainder: null,
		});
	});

	test("prefers paragraph breaks after half the limit", () => {
		const first = "A".repeat(40);
		const second = "B".repeat(40);
		const text = `${first}\n\n${second}`;
		const result = splitChatMessagePreview(text, 60);
		expect(result.preview).toBe(first);
		expect(result.remainder).toBe(second);
	});

	test("splits at word boundaries without cutting surrogate pairs or graphemes", () => {
		const emojiText = "Hello 🎉🎉🎉 world from chat";
		const result = splitChatMessagePreview(emojiText, 12);
		expect(result.remainder).not.toBeNull();
		expect(result.preview.length).toBeGreaterThan(0);
		expect(`${result.preview} ${result.remainder}`).toBe(emojiText);
	});
});
