import { OTHER_MEMBERS } from "./chat-demo-state.js";

/**
 * @typedef {"sending" | "sent" | "delivered" | "read" | "failed"} MessageDelivery
 * @typedef {import("./chat-demo-state.js").ChatDemoMessageItem} ChatDemoMessageItem
 * @typedef {import("./chat-demo-state.js").ChatReceipt} ChatReceipt
 * @typedef {import("./chat-demo-state.js").MemberId} MemberId
 */

/** @type {Record<MessageDelivery, string>} */
export const DELIVERY_LABELS = {
	sending: "Sending",
	sent: "Sent",
	delivered: "Delivered to everyone",
	read: "Read by everyone",
	failed: "Not sent",
};

/**
 * @param {ChatDemoMessageItem} message
 * @param {readonly MemberId[]} recipients
 * @returns {ChatReceipt[]}
 */
export function getMessageReceipts(message, recipients = OTHER_MEMBERS) {
	if (message.receipts) {
		const receiptsByMember = new Map(message.receipts.map((receipt) => [receipt.member, receipt]));
		return recipients.map((member) => receiptsByMember.get(member) ?? { member });
	}
	return recipients.map((member) => ({
		member,
		deliveredAt:
			message.delivery === "delivered" || message.delivery === "read" ? message.time : undefined,
		readAt: message.delivery === "read" ? message.time : undefined,
	}));
}

/**
 * @param {ChatDemoMessageItem} message
 * @param {readonly MemberId[]=} recipients
 * @returns {MessageDelivery}
 */
export function getMessageDelivery(message, recipients) {
	if (message.delivery === "sending" || message.delivery === "failed") {
		return message.delivery;
	}
	const receipts = getMessageReceipts(message, recipients);
	if (receipts.length > 0 && receipts.every((receipt) => receipt.readAt)) {
		return "read";
	}
	if (receipts.length > 0 && receipts.every((receipt) => receipt.deliveredAt || receipt.readAt)) {
		return "delivered";
	}
	return "sent";
}

/**
 * @param {ChatDemoMessageItem} message
 * @param {readonly MemberId[]=} recipients
 * @returns {{ read: ChatReceipt[]; delivered: ChatReceipt[]; pending: ChatReceipt[] }}
 */
export function groupMessageReceipts(message, recipients) {
	/** @type {{ read: ChatReceipt[]; delivered: ChatReceipt[]; pending: ChatReceipt[] }} */
	const groups = {
		read: [],
		delivered: [],
		pending: [],
	};
	for (const receipt of getMessageReceipts(message, recipients)) {
		if (receipt.readAt) groups.read.push(receipt);
		else if (receipt.deliveredAt) groups.delivered.push(receipt);
		else groups.pending.push(receipt);
	}
	return groups;
}
