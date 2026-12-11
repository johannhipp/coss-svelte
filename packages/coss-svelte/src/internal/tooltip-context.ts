import { getContext, setContext } from "svelte";

const TOOLTIP_PROVIDER_KEY = Symbol("coss-tooltip-provider");

export function setTooltipProviderContext(): void {
	setContext(TOOLTIP_PROVIDER_KEY, true);
}

export function hasTooltipProviderContext(): boolean {
	return getContext<boolean | undefined>(TOOLTIP_PROVIDER_KEY) === true;
}
