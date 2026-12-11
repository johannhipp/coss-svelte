import { render as renderSSR } from "svelte/server";
import { expect, test } from "vitest";
import SidebarFixture from "./SidebarFixture.svelte";

test("SidebarProvider persistence does not change server-rendered default state", () => {
	const { body } = renderSSR(SidebarFixture, {
		props: { storageKey: "coss-svelte-sidebar-ssr", defaultOpen: true },
	});

	expect(body).toContain('data-sidebar-state="expanded"');
	expect(body).toContain('data-state="expanded"');
});
