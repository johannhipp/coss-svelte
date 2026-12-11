export interface ChatPopupDismissalOptions {
	isActive: () => boolean;
	getTrigger: () => HTMLElement | null;
	onDismiss: () => void;
}

const scrollKeys = new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"PageUp",
	"PageDown",
	"Home",
	"End",
	" ",
]);

export function createChatPopupDismissal(options: ChatPopupDismissalOptions): void {
	$effect(() => {
		if (typeof window === "undefined") return;
		const active = options.isActive();
		const trigger = options.getTrigger();
		if (!active || !trigger) return;

		const ownerDocument = trigger.ownerDocument;
		const isScrollable = (element: Element): boolean => {
			const style = getComputedStyle(element);
			const page = element === ownerDocument.scrollingElement;
			return (
				(element.scrollHeight > element.clientHeight &&
					(page || /auto|scroll/.test(style.overflowY))) ||
				(element.scrollWidth > element.clientWidth && (page || /auto|scroll/.test(style.overflowX)))
			);
		};

		const onScrollInput = (event: Event): void => {
			if (!(event.target instanceof Element)) return;
			if (event.target.closest('[role="menu"], [data-slot="popover-popup"]')) return;
			if (event instanceof KeyboardEvent) {
				if (
					event.defaultPrevented ||
					!scrollKeys.has(event.key) ||
					event.altKey ||
					event.ctrlKey ||
					event.metaKey ||
					event.target.closest(
						"input, textarea, select, button, a, [contenteditable], [role=menu], [role=listbox], [role=combobox], [role=slider], [role=tablist]"
					)
				) {
					return;
				}
			}

			for (let element: Element | null = event.target; element; element = element.parentElement) {
				if (!isScrollable(element)) continue;
				if (element.contains(trigger)) options.onDismiss();
				return;
			}

			let point: { clientX: number; clientY: number } | undefined;
			if (typeof WheelEvent !== "undefined" && event instanceof WheelEvent) {
				point = event;
			} else if (typeof TouchEvent !== "undefined" && event instanceof TouchEvent) {
				point = event.touches[0];
			}
			if (!point) return;

			for (let element = trigger.parentElement; element; element = element.parentElement) {
				if (!isScrollable(element)) continue;
				const bounds = element.getBoundingClientRect();
				if (
					point.clientX >= bounds.left &&
					point.clientX <= bounds.right &&
					point.clientY >= bounds.top &&
					point.clientY <= bounds.bottom
				) {
					options.onDismiss();
					return;
				}
			}
		};

		const scrollInputs = ["wheel", "touchmove", "keydown"] as const;
		for (const type of scrollInputs) {
			ownerDocument.addEventListener(type, onScrollInput, { passive: true });
		}
		return () => {
			for (const type of scrollInputs) {
				ownerDocument.removeEventListener(type, onScrollInput);
			}
		};
	});
}
