import assert from "node:assert/strict";
import { test } from "node:test";
import { EMOJI, searchEmoji } from "../apps/www/src/lib/components/chat-demo/chat-demo-emoji.js";
import {
	DELIVERY_LABELS,
	getMessageDelivery,
	getMessageReceipts,
	groupMessageReceipts,
} from "../apps/www/src/lib/components/chat-demo/chat-demo-receipts.js";
import {
	CHAT_SCENARIOS,
	deleteChatMessage,
	getMessageDeletionReason,
	getMessagePreview,
	getScenarioMessages,
	getTypingLabel,
	groupMessagesByDate,
	INITIAL_CHAT_MESSAGES,
	toggleReaction,
} from "../apps/www/src/lib/components/chat-demo/chat-demo-state.js";

test("chat-demo covers all 15 scenarios cleanly", () => {
	assert.equal(CHAT_SCENARIOS.length, 15);
	const emptyScenarios = new Set([
		"empty",
		"loading",
		"error",
		"access-lost",
		"removed",
		"banned",
		"left",
	]);

	for (const entry of CHAT_SCENARIOS) {
		const msgs = getScenarioMessages(entry.value);
		if (emptyScenarios.has(entry.value)) {
			assert.equal(msgs.length, 0, `${entry.value} should start empty`);
		} else {
			assert.ok(msgs.length > 0, `${entry.value} should seed messages`);
		}
	}

	const longMsgs = getScenarioMessages("long-message");
	assert.equal(longMsgs.length, INITIAL_CHAT_MESSAGES.length + 1);

	const receiptMsgs = getScenarioMessages("receipts");
	assert.deepEqual(
		receiptMsgs.slice(1).map((m) => m.delivery),
		["sending", "sent", "delivered", "read", "failed"]
	);
});

test("chat-demo state helpers toggle reactions, delete messages, and format typing labels", () => {
	const added = toggleReaction([], "🎉");
	assert.deepEqual(added, [{ emoji: "🎉", members: ["you"] }]);
	const removed = toggleReaction(added, "🎉");
	assert.deepEqual(removed, []);

	const ownMessage = INITIAL_CHAT_MESSAGES.find((m) => m.author === "you");
	assert.ok(ownMessage);
	assert.equal(getMessageDeletionReason(ownMessage), "sender");
	const deletedOwn = deleteChatMessage(ownMessage);
	assert.equal(deletedOwn.deletedReason, "sender");
	assert.equal(getMessagePreview(deletedOwn), "Message deleted");

	const guestMessage = INITIAL_CHAT_MESSAGES.find((m) => m.author === "alex");
	assert.ok(guestMessage);
	assert.equal(getMessageDeletionReason(guestMessage), "moderator");
	assert.equal(getMessagePreview(deleteChatMessage(guestMessage)), "Removed by a host");

	assert.equal(getTypingLabel([]), "");
	assert.equal(getTypingLabel(["maya"]), "Maya is typing");
	assert.equal(getTypingLabel(["maya", "jordan"]), "Maya and Jordan are typing");
	assert.equal(getTypingLabel(["maya", "jordan", "alex"]), "Maya and 2 others are typing");

	const grouped = groupMessagesByDate(INITIAL_CHAT_MESSAGES);
	assert.deepEqual(
		grouped.map((g) => g.dateLabel),
		["Thursday, September 10", "Friday, September 11", "Today"]
	);
});

test("chat-demo receipts and emoji search rank matches deterministically", () => {
	const partialMsg = INITIAL_CHAT_MESSAGES.find((m) => m.id === 6);
	assert.ok(partialMsg);
	assert.equal(getMessageDelivery(partialMsg), "sent");
	const groups = groupMessageReceipts(partialMsg);
	assert.equal(groups.read.length, 1);
	assert.equal(groups.delivered.length, 1);
	assert.equal(groups.pending.length, 1);

	const readMsg = INITIAL_CHAT_MESSAGES.find((m) => m.id === 4);
	assert.ok(readMsg);
	assert.equal(getMessageDelivery(readMsg), "read");
	assert.equal(DELIVERY_LABELS.read, "Read by everyone");
	assert.equal(getMessageReceipts(readMsg).length, 3);

	assert.equal(searchEmoji("a").length, 0);
	const rock = searchEmoji("rock");
	assert.ok(rock.length > 0);
	assert.equal(rock[0]?.id, "rocket");
	assert.ok(EMOJI.length > 100);
});
