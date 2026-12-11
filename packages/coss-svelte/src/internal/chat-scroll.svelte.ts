export type ChatScrollValue<T> = T | (() => T);

export interface ChatScrollOptions {
	active?: ChatScrollValue<boolean>;
	paused?: ChatScrollValue<boolean>;
	itemCount: ChatScrollValue<number>;
	layoutKey?: ChatScrollValue<string | number>;
	onReachEnd?: () => void;
}

function readOption<T>(value: ChatScrollValue<T>): T {
	return typeof value === "function" ? (value as () => T)() : value;
}

export class ChatScrollController {
	viewportRef = $state<HTMLElement | null>(null);
	showJump = $state(false);
	atBottomRef: { current: boolean } = { current: true };
	#options: ChatScrollOptions;

	constructor(options: ChatScrollOptions) {
		this.#options = options;

		$effect(() => {
			const active = readOption(this.#options.active ?? true);
			const paused = readOption(this.#options.paused ?? false);
			void readOption(this.#options.itemCount);
			void (this.#options.layoutKey !== undefined
				? readOption(this.#options.layoutKey)
				: undefined);
			const viewport = this.viewportRef;
			if (!active || paused || !viewport) return;

			if (this.atBottomRef.current) {
				viewport.scrollTop = viewport.scrollHeight;
				this.showJump = false;
			} else {
				this.showJump = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > 64;
			}
		});

		$effect(() => {
			if (typeof window === "undefined" || typeof ResizeObserver === "undefined") return;
			const active = readOption(this.#options.active ?? true);
			const paused = readOption(this.#options.paused ?? false);
			const viewport = this.viewportRef;
			if (!active || paused || !viewport) return;

			let observer: ResizeObserver | undefined;
			const frame = requestAnimationFrame(() => {
				observer = new ResizeObserver(() => {
					if (this.atBottomRef.current) {
						viewport.scrollTop = viewport.scrollHeight;
					}
				});
				observer.observe(viewport);
				if (viewport.firstElementChild) {
					observer.observe(viewport.firstElementChild);
				}
			});

			return () => {
				cancelAnimationFrame(frame);
				observer?.disconnect();
			};
		});
	}

	get atBottom(): boolean {
		return this.atBottomRef.current;
	}

	set atBottom(value: boolean) {
		this.atBottomRef.current = value;
	}

	updatePosition = (): void => {
		const viewport = this.viewportRef;
		this.atBottomRef.current = Boolean(
			viewport && viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 64
		);
	};

	onScroll = (_event?: Event): void => {
		const paused = readOption(this.#options.paused ?? false);
		if (paused) return;
		this.updatePosition();
		this.showJump = !this.atBottomRef.current;
		if (this.atBottomRef.current) {
			this.#options.onReachEnd?.();
		}
	};

	resetScroll = (atBottom = true): void => {
		this.atBottomRef.current = atBottom;
		this.showJump = !atBottom;
		if (typeof requestAnimationFrame === "undefined") return;
		requestAnimationFrame(() => {
			const viewport = this.viewportRef;
			if (viewport) {
				viewport.scrollTop = atBottom ? viewport.scrollHeight : 0;
			}
		});
	};

	scrollToLatest = (): void => {
		this.atBottomRef.current = true;
		this.showJump = false;
		const viewport = this.viewportRef;
		if (!viewport || typeof window === "undefined") return;
		const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
			? "auto"
			: "smooth";
		if (typeof viewport.scrollTo === "function") {
			viewport.scrollTo({ top: viewport.scrollHeight, behavior });
		} else {
			viewport.scrollTop = viewport.scrollHeight;
		}
	};
}

export function createChatScroll(options: ChatScrollOptions): ChatScrollController {
	return new ChatScrollController(options);
}
