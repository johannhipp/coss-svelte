import { describe, expect, test } from "vitest";
import {
	COMPOSER_CLIPBOARD_TYPE,
	parseComposerClipboard,
} from "../src/internal/composer-clipboard.js";
import {
	type ComposerValue,
	equalValue,
	filterComposerItem,
	getComposerText,
} from "../src/internal/composer-document.js";
import { continuesPastQuery, getComposerQuery } from "../src/internal/composer-query.js";

describe("composer helpers", () => {
	test("getComposerQuery detects trigger at start or after whitespace", () => {
		expect(getComposerQuery("@ma", 3, ["@", "/"])).toEqual({
			character: "@",
			text: "ma",
			start: 0,
			end: 3,
			spaceAfter: false,
		});
		expect(getComposerQuery("hello @jo", 9, ["@", "/"])).toEqual({
			character: "@",
			text: "jo",
			start: 6,
			end: 9,
			spaceAfter: false,
		});
		expect(getComposerQuery("email@domain", 12, ["@", "/"])).toBeNull();
		expect(getComposerQuery("hello @ ", 8, ["@", "/"])).toBeNull();
	});

	test("continuesPastQuery normalizes accents and whitespace", () => {
		expect(continuesPastQuery("José García", "jose")).toBe(true);
		expect(continuesPastQuery("Maya Chen", "maya")).toBe(true);
		expect(continuesPastQuery("Maya", "maya")).toBe(false);
	});

	test("getComposerText and equalValue handle text and tokens", () => {
		const value: ComposerValue = [
			{ type: "text", text: "Hi " },
			{ type: "mention", id: "1", label: "maya", trigger: "@" },
			{ type: "text", text: "!" },
		];
		expect(getComposerText(value)).toBe("Hi @maya!");
		expect(
			equalValue(
				[
					{ type: "text", text: "Hi " },
					{ type: "text", text: "there" },
				],
				[{ type: "text", text: "Hi there" }]
			)
		).toBe(true);
	});

	test("filterComposerItem matches label or description", () => {
		expect(filterComposerItem({ id: "1", label: "maya", description: "Maya Chen" }, "chen")).toBe(
			true
		);
		expect(filterComposerItem({ id: "1", label: "maya" }, "alex")).toBe(false);
	});

	test("parseComposerClipboard validates structure and bounds", () => {
		expect(COMPOSER_CLIPBOARD_TYPE).toBe("application/x-coss-composer");
		const payload = JSON.stringify([
			{ type: "text", text: "Ping " },
			{ type: "mention", id: "u1", label: "maya", trigger: "@", kind: "person" },
		]);
		expect(parseComposerClipboard(payload)).toEqual([
			{ type: "text", text: "Ping " },
			{ type: "mention", id: "u1", label: "maya", trigger: "@", kind: "person" },
		]);
		expect(parseComposerClipboard("not-json")).toBeNull();
		expect(parseComposerClipboard(JSON.stringify([{ type: "mention", id: 123 }]))).toBeNull();
		expect(parseComposerClipboard("x".repeat(100_001))).toBeNull();
		const tooMany = Array.from({ length: 1_001 }, () => ({ type: "text", text: "a" }));
		expect(parseComposerClipboard(JSON.stringify(tooMany))).toBeNull();
	});
});
