import { fireEvent, render, waitFor } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import { COMPOSER_CLIPBOARD_TYPE } from "../src/composer-utils.js";
import ComposerFixture from "./ComposerFixture.svelte";

function setEditableText(input: HTMLElement, text: string) {
	input.focus();
	const node = document.createTextNode(text);
	input.replaceChildren(node);
	const selection = window.getSelection();
	selection?.collapse(node, text.length);
	input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
}

describe("Composer", () => {
	test("renders contenteditable input, enables submit when non-empty, and submits on Enter", async () => {
		const { getByRole, getByTestId } = render(ComposerFixture);
		const input = getByRole("combobox", { name: "Composer fixture input" });
		const submit = getByRole("button", { name: "Send message" }) as HTMLButtonElement;

		expect(submit.disabled).toBe(true);
		setEditableText(input, "Hello team");

		await waitFor(() => {
			expect(getByTestId("composer-text").textContent).toBe("Hello team");
			expect(submit.disabled).toBe(false);
		});

		await fireEvent.keyDown(input, { key: "Enter" });
		await waitFor(() => {
			expect(getByTestId("composer-submitted").textContent).toBe('["Hello team"]');
			expect(getByTestId("composer-text").textContent).toBe("");
			expect(submit.disabled).toBe(true);
		});
	});

	test("[runtime:composer-binding] updates value, triggers suggestions, and supports keyboard selection", async () => {
		const { getByRole, getByTestId, queryByRole } = render(ComposerFixture);
		const input = getByRole("combobox", { name: "Composer fixture input" });

		setEditableText(input, "Hi @ma");

		await waitFor(() => {
			expect(getByTestId("composer-query").textContent).toBe("@ma");
			expect(queryByRole("listbox")).not.toBeNull();
			expect(getByRole("option", { name: "maya" })).toHaveAttribute("aria-selected", "true");
		});

		await fireEvent.keyDown(input, { key: "Enter" });

		await waitFor(() => {
			expect(getByTestId("composer-text").textContent).toBe("Hi @maya ");
			expect(queryByRole("listbox")).toBeNull();
		});
	});

	test("[runtime:composer-form] serializes canonical text and resets on form reset", async () => {
		const { container, getByRole, getByTestId } = render(ComposerFixture, { mode: "textarea" });
		const input = getByRole("textbox", { name: "Composer fixture input" }) as HTMLTextAreaElement;
		const hidden = container.querySelector(
			'input[type="hidden"][name="message"]'
		) as HTMLInputElement;

		expect(hidden).not.toBeNull();
		input.value = "Draft note";
		await fireEvent.input(input);

		await waitFor(() => {
			expect(hidden.value).toBe("Draft note");
			expect(getByTestId("composer-text").textContent).toBe("Draft note");
		});

		await fireEvent.click(getByTestId("reset-form"));
		await waitFor(() => {
			expect(getByTestId("composer-text").textContent).toBe("");
			expect(hidden.value).toBe("");
		});
	});

	test("respects submitDisabled, allowEmpty, disabled, and readOnly", async () => {
		const { getByRole, getByTestId, rerender } = render(ComposerFixture, {
			allowEmpty: true,
			submitDisabled: true,
		});
		const input = getByRole("combobox", { name: "Composer fixture input" });
		const submit = getByRole("button", { name: "Send message" }) as HTMLButtonElement;

		expect(submit.disabled).toBe(true);
		await fireEvent.keyDown(input, { key: "Enter" });
		expect(getByTestId("composer-submitted").textContent).toBe("[]");

		await rerender({ allowEmpty: true, submitDisabled: false });
		expect(submit.disabled).toBe(false);
		await fireEvent.click(submit);
		await waitFor(() => {
			expect(getByTestId("composer-submitted").textContent).toBe('[""]');
		});

		await rerender({ disabled: true, submitDisabled: false });
		expect(input).toHaveAttribute("aria-disabled", "true");
		expect(submit.disabled).toBe(true);

		await rerender({ disabled: false, readOnly: true });
		expect(input).toHaveAttribute("aria-readonly", "true");
		expect(submit.disabled).toBe(true);
	});

	test("handles structured paste safely without acquiring untrusted mention IDs on plain paste", async () => {
		const { getByRole, getByTestId } = render(ComposerFixture);
		const input = getByRole("combobox", { name: "Composer fixture input" });
		input.focus();
		const selection = window.getSelection();
		selection?.collapse(input, 0);

		const clipboardData = {
			getData: (type: string) =>
				type === COMPOSER_CLIPBOARD_TYPE
					? JSON.stringify([
							{ type: "text", text: "Ping " },
							{ type: "mention", id: "jordan", label: "jordan", trigger: "@" },
						])
					: "Ping @jordan",
		};
		const event = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
		Object.defineProperty(event, "clipboardData", { value: clipboardData });
		input.dispatchEvent(event);

		await waitFor(() => {
			expect(getByTestId("composer-text").textContent).toBe("Ping @jordan");
			expect(input.querySelector('[data-composer-token="mention"]')).not.toBeNull();
		});
	});
});
