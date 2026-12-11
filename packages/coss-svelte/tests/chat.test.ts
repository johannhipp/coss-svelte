import { fireEvent, render, waitFor } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import ChatFixture from "./ChatFixture.svelte";

describe("Chat", () => {
	test("renders messages, mention emphasis, delivery status, typing indicator, and member info", () => {
		const { container, getAllByText, getByRole, getByText } = render(ChatFixture);

		expect(getByRole("log", { name: "Fixture timeline" })).toBeInTheDocument();
		expect(container.querySelector(".cn-chat-mention")?.textContent).toBe("@jordan");
		expect(getByRole("img", { name: "Read by everyone" })).toHaveAttribute("data-status", "read");
		expect(getByText("Jordan is typing…")).toBeInTheDocument();
		expect(getByRole("region", { name: "Members" })).toBeInTheDocument();
		expect(getAllByText("Maya Chen")).toHaveLength(2);
		expect(getByText("Jordan Lee")).toBeInTheDocument();
	});

	test("[runtime:chat-binding] toggles reactions, expands collapsible messages, and handles reply focus", async () => {
		const { getAllByRole, getByRole, getByTestId } = render(ChatFixture);

		const chip = getByRole("button", { name: /React with 👍/ });
		await fireEvent.click(chip);
		await waitFor(() => {
			expect(getByTestId("reaction-selected").textContent).toBe("true");
			expect(getByTestId("reaction-count").textContent).toBe("2");
		});

		const showMore = getByRole("button", { name: /Show more/ });
		await fireEvent.click(showMore);
		await waitFor(() => {
			expect(getByTestId("collapsible-open").textContent).toBe("true");
			expect(getByRole("button", { name: /Show less/ })).toBeInTheDocument();
		});

		const replyTrigger = getByRole("button", { name: "Reply to Maya" });
		await fireEvent.click(replyTrigger);
		await waitFor(() => {
			expect(getByTestId("reply-active").textContent).toBe("true");
			expect(getAllByRole("button", { name: "Cancel reply" })).toHaveLength(2);
		});

		const cancelButtons = getAllByRole("button", { name: "Cancel reply" });
		const cancelButton = cancelButtons[1];
		expect(cancelButton).toBeDefined();
		if (cancelButton) {
			await fireEvent.click(cancelButton);
		}
		await waitFor(() => {
			expect(getByTestId("reply-active").textContent).toBe("false");
		});
	});

	test("renders loading and empty states cleanly", async () => {
		const { getByText, rerender } = render(ChatFixture, { showLoading: true });
		expect(getByText("Loading messages")).toBeInTheDocument();

		await rerender({ showLoading: false, showEmpty: true });
		expect(getByText("No messages")).toBeInTheDocument();
		expect(getByText("Start talking")).toBeInTheDocument();
	});
});
