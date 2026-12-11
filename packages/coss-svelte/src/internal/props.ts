import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

export type DataAttributes = {
	[key: `data-${string}`]: string | null | undefined;
	[key: `aria-${string}`]: string | null | undefined;
};

export type PrimitiveAttributes = DataAttributes & {
	class?: string;
	id?: string;
	style?: string;
	role?: string;
	dir?: "ltr" | "rtl";
	tabindex?: number;
};

export type NativeProps<Element extends EventTarget = HTMLElement> = Omit<
	HTMLAttributes<Element>,
	"id"
> & {
	class?: string;
	id?: string;
	children?: Snippet;
};

export type Option =
	| string
	| {
			value?: string;
			label?: string;
			disabled?: boolean;
	  };

export type NormalizedOption = {
	value: string;
	label: string;
	disabled: boolean;
};

export function normalizeOption(option: Option): NormalizedOption {
	if (typeof option === "string") {
		return { value: option, label: option, disabled: false };
	}

	return {
		value: option.value ?? option.label ?? "",
		label: option.label ?? option.value ?? "",
		disabled: option.disabled ?? false,
	};
}

export function normalizeOptions(options: Option[]): NormalizedOption[] {
	return options.map(normalizeOption);
}

export function clampPercentage(value: number | null | undefined, min = 0, max = 100): number {
	if (value === null || value === undefined) return 100;
	if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
		return 0;
	}

	return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

export type TriggerPropsRecord = Record<string, unknown>;

/**
 * Merges Bits UI `child({ props })` attribute bags without clobbering
 * shared event handlers, `class`, or `style`.
 */
export function mergeTriggerProps(
	...sources: readonly (TriggerPropsRecord | undefined)[]
): TriggerPropsRecord {
	const merged: TriggerPropsRecord = {};
	const classParts: string[] = [];
	const eventMap = new Map<string, Array<(...args: never[]) => unknown>>();

	for (const source of sources) {
		if (!source) continue;
		for (const [key, value] of Object.entries(source)) {
			if (value === undefined) continue;
			if (key === "class" && typeof value === "string") {
				if (value.trim()) classParts.push(value);
				continue;
			}
			if (key.startsWith("on") && typeof value === "function") {
				const list = eventMap.get(key) ?? [];
				list.push(value as (...args: never[]) => unknown);
				eventMap.set(key, list);
				continue;
			}
			merged[key] = value;
		}
	}

	if (classParts.length > 0) {
		merged.class = classParts.join(" ");
	}
	for (const [key, handlers] of eventMap) {
		merged[key] =
			handlers.length === 1
				? handlers[0]
				: (...args: never[]) => {
						for (const handler of handlers) {
							handler(...args);
						}
					};
	}
	return merged;
}
