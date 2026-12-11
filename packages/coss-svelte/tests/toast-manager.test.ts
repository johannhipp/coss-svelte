import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { ToastData } from "../src/toast-manager.js";

let toastManager: typeof import("../src/toast-manager.js").toastManager;
let current: ToastData[] = [];
let unsubscribe: () => void;
beforeEach(async () => {
	vi.resetModules();
	({ toastManager } = await import("../src/toast-manager.js"));
	vi.useFakeTimers();
	unsubscribe = toastManager.subscribe((toasts) => {
		current = toasts;
	});
});
afterEach(() => {
	for (const toast of current) toastManager.close(toast.id);
	unsubscribe();
	vi.clearAllTimers();
	vi.useRealTimers();
});

test("generated IDs preserve existing custom-ID toasts and their lifetimes", () => {
	toastManager.add({ id: "toast-1", title: "Persistent", duration: 0 });
	toastManager.add({ id: "toast-2", title: "Timed", duration: 100 });
	const generatedId = toastManager.add({ title: "Automatic", duration: 200 });

	expect(generatedId).not.toBe("toast-1");
	expect(generatedId).not.toBe("toast-2");
	expect(current.map(({ title }) => title)).toEqual(["Persistent", "Timed", "Automatic"]);
	vi.advanceTimersByTime(100);
	expect(current.map(({ title }) => title)).toEqual(["Persistent", "Automatic"]);
	vi.advanceTimersByTime(100);
	expect(current.map(({ title }) => title)).toEqual(["Persistent"]);
});

test("Toast politeness defaults to polite and can be updated to assertive", () => {
	const id = toastManager.add({ id: "live-region", title: "Saved", duration: 0 });
	expect(current).toEqual([expect.objectContaining({ id, politeness: "polite" })]);

	expect(toastManager.update(id, { politeness: "assertive" })).toBe(true);
	expect(current).toEqual([expect.objectContaining({ id, politeness: "assertive" })]);
});

test("toast actions are stored and can be replaced without affecting other data", () => {
	const onClick = vi.fn();
	const id = toastManager.add({
		id: "action-toast",
		title: "Deleted",
		action: { label: "Undo", onClick },
	});
	expect(current).toEqual([
		expect.objectContaining({ id, title: "Deleted", action: { label: "Undo", onClick } }),
	]);

	const nextAction = vi.fn();
	expect(toastManager.update(id, { action: { label: "Restore", onClick: nextAction } })).toBe(true);
	expect(current[0]).toMatchObject({
		title: "Deleted",
		action: { label: "Restore", onClick: nextAction },
	});
});

test("replacing a timed toast with a persistent toast cancels its timer", () => {
	toastManager.add({ id: "same", title: "Timed", duration: 100 });
	vi.advanceTimersByTime(50);
	toastManager.add({ id: "same", title: "Persistent", duration: 0 });
	vi.advanceTimersByTime(1000);
	expect(current).toEqual([expect.objectContaining({ id: "same", title: "Persistent" })]);
	expect(vi.getTimerCount()).toBe(0);
});

test("replacement duration starts from the update", () => {
	toastManager.add({ id: "same", title: "Initial", duration: 100 });
	vi.advanceTimersByTime(50);
	toastManager.add({ id: "same", title: "Updated", duration: 200 });
	vi.advanceTimersByTime(199);
	expect(current).toHaveLength(1);
	vi.advanceTimersByTime(1);
	expect(current).toEqual([]);
});

test("manual close cancels the timer", () => {
	const id = toastManager.add({ title: "Close me", duration: 100 });
	toastManager.close(id);
	expect(current).toEqual([]);
	expect(vi.getTimerCount()).toBe(0);
	vi.advanceTimersByTime(100);
	expect(current).toEqual([]);
});

test("durations beyond the platform timeout limit do not overflow", () => {
	const id = toastManager.add({ title: "Long lived", duration: 2_147_483_648 });
	vi.advanceTimersByTime(2_147_483_647);
	expect(current).toEqual([expect.objectContaining({ id, title: "Long lived" })]);
	vi.advanceTimersByTime(1);
	expect(current).toEqual([]);
});

test("pause and resume preserve remaining time across hover and focus", () => {
	const id = toastManager.add({ title: "Pause me", duration: 100 });
	vi.advanceTimersByTime(40);
	toastManager.pause(id, "hover");
	toastManager.pause(id, "focus");
	toastManager.resume(id, "hover");
	vi.advanceTimersByTime(1000);
	expect(current).toHaveLength(1);
	toastManager.resume(id, "focus");
	vi.advanceTimersByTime(59);
	expect(current).toHaveLength(1);
	vi.advanceTimersByTime(1);
	expect(current).toEqual([]);
});

test("replacing a paused toast resets its timer and pause state", () => {
	const id = toastManager.add({ id: "paused", title: "Initial", duration: 100 });
	vi.advanceTimersByTime(25);
	toastManager.pause(id, "hover");
	toastManager.add({ id, title: "Replacement", duration: 50 });
	vi.advanceTimersByTime(50);
	expect(current).toEqual([]);
});

test("replacing one toast preserves independent timers and order", () => {
	toastManager.add({ id: "first", title: "First", duration: 100 });
	toastManager.add({ id: "second", title: "Second", duration: 200 });
	toastManager.add({ id: "first", title: "Updated", duration: 0 });
	expect(current.map(({ id }) => id)).toEqual(["second", "first"]);
	vi.advanceTimersByTime(200);
	expect(current.map(({ id }) => id)).toEqual(["first"]);
});

test("update changes visible fields without resetting an unchanged timer", () => {
	const id = toastManager.add({ id: "update-me", title: "Saving", duration: 100 });
	vi.advanceTimersByTime(60);
	expect(toastManager.update(id, { title: "Saved", description: "Changes are live" })).toBe(true);
	expect(current).toEqual([
		expect.objectContaining({ id, title: "Saved", description: "Changes are live", duration: 100 }),
	]);
	vi.advanceTimersByTime(40);
	expect(current).toEqual([]);
	expect(toastManager.update(id, { title: "Missing" })).toBe(false);
});

test("update resets duration and retains a paused interaction state", () => {
	const id = toastManager.add({ id: "paused-update", title: "Working", duration: 100 });
	vi.advanceTimersByTime(40);
	toastManager.pause(id, "hover");
	toastManager.update(id, { title: "Still working", duration: 200 });
	vi.advanceTimersByTime(1000);
	expect(current).toEqual([expect.objectContaining({ id, title: "Still working", duration: 200 })]);
	toastManager.resume(id, "hover");
	vi.advanceTimersByTime(199);
	expect(current).toHaveLength(1);
	vi.advanceTimersByTime(1);
	expect(current).toEqual([]);
});

test("promise transitions its loading toast to success and returns the original value", async () => {
	const result = await toastManager.promise(Promise.resolve("42"), {
		loading: { title: "Saving", description: "Please wait" },
		success: (value) => ({ title: "Saved", description: `Record ${value} saved` }),
		error: { title: "Save failed" },
	});
	expect(result).toBe("42");
	expect(current).toHaveLength(1);
	expect(current[0]).toMatchObject({
		title: "Saved",
		description: "Record 42 saved",
		duration: 5000,
	});
	vi.advanceTimersByTime(5000);
	expect(current).toEqual([]);
});

test("promise shows its error message and preserves the rejection", async () => {
	const error = new Error("offline");
	await expect(
		toastManager.promise(Promise.reject(error), {
			loading: { title: "Submitting" },
			success: { title: "Submitted" },
			error: (reason) => ({ title: "Submission failed", description: String(reason) }),
		})
	).rejects.toBe(error);
	expect(current).toHaveLength(1);
	expect(current[0]).toMatchObject({ title: "Submission failed", description: error.toString() });
});
