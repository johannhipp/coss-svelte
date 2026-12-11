import { render } from "svelte/server";
import { describe, expect, test } from "vitest";
import ComposerFixture from "./ComposerFixture.svelte";

describe("Composer SSR", () => {
	test("[ssr:composer] renders structured composer and actions deterministically", () => {
		const first = render(ComposerFixture);
		const second = render(ComposerFixture);

		const normalize = (html: string) => html.replace(/bits-(?:s)?\d+/g, "bits-id");
		expect(normalize(first.body)).toBe(normalize(second.body));
		expect(first.body).toContain('data-slot="composer"');
		expect(first.body).toContain('data-slot="composer-input"');
		expect(first.body).toContain('data-slot="composer-submit"');
		expect(first.body).toContain('name="message"');
		expect(first.body).not.toContain('data-slot="composer-popup"');
	});
});
