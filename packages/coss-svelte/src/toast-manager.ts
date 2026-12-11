import { get, writable } from "svelte/store";

export type ToastOptions = {
	id?: string;
	title: string;
	description?: string;
	duration?: number;
	dismissible?: boolean;
	politeness?: "polite" | "assertive";
	action?: ToastAction;
};

export type ToastAction = {
	label: string;
	onClick: () => void;
};

export type ToastMessage = Pick<ToastOptions, "title"> &
	Partial<Pick<ToastOptions, "description" | "duration" | "dismissible" | "politeness" | "action">>;

export type ToastPromiseOptions<T> = {
	loading: ToastMessage;
	success: ToastMessage | ((value: T) => ToastMessage);
	error: ToastMessage | ((error: unknown) => ToastMessage);
};

export type ToastData = {
	id: string;
	title: string;
	description?: string;
	duration: number;
	dismissible: boolean;
	politeness: "polite" | "assertive";
	action?: ToastAction;
};

let toastId = 0;
type ToastTimer = {
	handle: ReturnType<typeof setTimeout>;
	remaining: number;
	startedAt: number;
};
const timers = new Map<string, ToastTimer>();
const pausedTimers = new Map<string, { remaining: number; reasons: Set<string> }>();
const toasts = writable<ToastData[]>([]);
const isBrowser = typeof window !== "undefined";
// Larger delays overflow signed 32-bit timeout implementations and may fire
// immediately. Schedule them in supported chunks instead.
const MAX_TIMEOUT = 2_147_483_647;

function close(id: string) {
	if (!isBrowser) return;
	const timer = timers.get(id);
	if (timer) {
		clearTimeout(timer.handle);
		timers.delete(id);
	}
	pausedTimers.delete(id);
	toasts.update((current) => current.filter((toast) => toast.id !== id));
}

function closeAll() {
	if (!isBrowser) return;
	for (const timer of timers.values()) {
		clearTimeout(timer.handle);
	}
	timers.clear();
	pausedTimers.clear();
	toasts.set([]);
}

function scheduleClose(id: string, remaining: number) {
	if (!Number.isFinite(remaining) || remaining <= 0) return;
	const delay = Math.min(remaining, MAX_TIMEOUT);
	const timer: ToastTimer = {
		handle: setTimeout(onTimeout, delay),
		remaining,
		startedAt: Date.now(),
	};
	timers.set(id, timer);
	function onTimeout() {
		if (remaining <= MAX_TIMEOUT) close(id);
		else scheduleClose(id, remaining - delay);
	}
}

function pause(id: string, reason = "default") {
	if (!isBrowser) return;
	const timer = timers.get(id);
	if (timer) {
		clearTimeout(timer.handle);
		timers.delete(id);
		pausedTimers.set(id, {
			remaining: Math.max(0, timer.remaining - (Date.now() - timer.startedAt)),
			reasons: new Set([reason]),
		});
		return;
	}
	pausedTimers.get(id)?.reasons.add(reason);
}

function resume(id: string, reason = "default") {
	if (!isBrowser) return;
	const paused = pausedTimers.get(id);
	if (!paused) return;
	paused.reasons.delete(reason);
	if (paused.reasons.size > 0) return;
	pausedTimers.delete(id);
	if (paused.remaining > 0) scheduleClose(id, paused.remaining);
	else close(id);
}

function pauseAll(reason = "all") {
	if (!isBrowser) return;
	const ids = new Set([...timers.keys(), ...pausedTimers.keys()]);
	for (const id of ids) {
		pause(id, reason);
	}
}

function resumeAll(reason = "all") {
	if (!isBrowser) return;
	for (const id of [...pausedTimers.keys()]) {
		resume(id, reason);
	}
}

function add(options: ToastOptions) {
	let id = options.id;
	if (!isBrowser) return id ?? "toast-ssr";
	if (id === undefined) {
		const current = get(toasts);
		do {
			id = `toast-${++toastId}`;
		} while (current.some((toast) => toast.id === id));
	}
	const toast: ToastData = {
		id,
		title: options.title,
		description: options.description,
		duration: options.duration ?? 5000,
		dismissible: options.dismissible ?? true,
		politeness: options.politeness ?? "polite",
		action: options.action,
	};

	toasts.update((current) => [...current.filter((item) => item.id !== id), toast]);

	const existingTimer = timers.get(id);
	if (existingTimer) clearTimeout(existingTimer.handle);
	timers.delete(id);
	pausedTimers.delete(id);
	if (Number.isFinite(toast.duration) && toast.duration > 0) {
		scheduleClose(id, toast.duration);
	}

	return id;
}

function update(
	id: string,
	options: Partial<
		Pick<
			ToastOptions,
			"title" | "description" | "duration" | "dismissible" | "politeness" | "action"
		>
	>
) {
	if (!isBrowser) return false;
	const current = get(toasts);
	const existing = current.find((toast) => toast.id === id);
	if (!existing) return false;

	const next = { ...existing, ...options };
	toasts.set(current.map((toast) => (toast.id === id ? next : toast)));

	if (options.duration !== undefined) {
		const timer = timers.get(id);
		if (timer) clearTimeout(timer.handle);
		timers.delete(id);
		const paused = pausedTimers.get(id);
		if (Number.isFinite(next.duration) && next.duration > 0) {
			if (paused) paused.remaining = next.duration;
			else scheduleClose(id, next.duration);
		} else {
			pausedTimers.delete(id);
		}
	}

	return true;
}

function promise<T>(value: PromiseLike<T>, options: ToastPromiseOptions<T>): Promise<T> {
	const id = add({ ...options.loading, duration: options.loading.duration ?? 0 });
	return Promise.resolve(value).then(
		(result) => {
			const message =
				typeof options.success === "function" ? options.success(result) : options.success;
			update(id, { ...message, duration: message.duration ?? 5000 });
			return result;
		},
		(reason: unknown) => {
			const message = typeof options.error === "function" ? options.error(reason) : options.error;
			update(id, { ...message, duration: message.duration ?? 5000 });
			throw reason;
		}
	);
}

export const toastManager = {
	subscribe: toasts.subscribe,
	add,
	update,
	promise,
	close,
	closeAll,
	pause,
	resume,
	pauseAll,
	resumeAll,
};
