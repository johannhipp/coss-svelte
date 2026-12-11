import { render as renderSSR } from "svelte/server";
import { expect, test } from "vitest";
import ToastProvider from "../src/components/ToastProvider.svelte";
import { toastManager } from "../src/toast-manager.js";

test("server-side Toast calls do not leak notifications into rendered requests", () => {
	const observed: unknown[][] = [];
	const unsubscribe = toastManager.subscribe((toasts) => observed.push(toasts));

	const id = toastManager.add({ title: "Request-specific secret", duration: 0 });
	const { body } = renderSSR(ToastProvider);

	expect(id).toBe("toast-ssr");
	expect(observed).toEqual([[]]);
	expect(body).not.toContain("Request-specific secret");
	unsubscribe();
});
