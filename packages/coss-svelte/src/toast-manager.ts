import { get, writable } from "svelte/store";

export type ToastOptions = {
	id?: string;
	title: string;
	description?: string;
	duration?: number;
	dismissible?: boolean;
};

export type ToastData = {
	id: string;
	title: string;
	description?: string;
	duration: number;
	dismissible: boolean;
};

let toastId = 0;
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const toasts = writable<ToastData[]>([]);
// Larger delays overflow signed 32-bit timeout implementations and may fire
// immediately. Schedule them in supported chunks instead.
const MAX_TIMEOUT = 2_147_483_647;

function close(id: string) {
	const timer = timers.get(id);
	if (timer) {
		clearTimeout(timer);
		timers.delete(id);
	}
	toasts.update((current) => current.filter((toast) => toast.id !== id));
}

function scheduleClose(id: string, remaining: number) {
	const delay = Math.min(remaining, MAX_TIMEOUT);
	timers.set(
		id,
		setTimeout(() => {
			if (remaining <= MAX_TIMEOUT) close(id);
			else scheduleClose(id, remaining - delay);
		}, delay)
	);
}

function add(options: ToastOptions) {
	let id = options.id;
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
	};

	toasts.update((current) => [...current.filter((item) => item.id !== id), toast]);

	const existingTimer = timers.get(id);
	if (existingTimer) clearTimeout(existingTimer);
	timers.delete(id);
	if (toast.duration > 0) {
		scheduleClose(id, toast.duration);
	}

	return id;
}

export const toastManager = {
	subscribe: toasts.subscribe,
	add,
	close,
};
