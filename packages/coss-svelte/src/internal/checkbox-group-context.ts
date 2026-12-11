import { getContext, setContext } from "svelte";

const checkboxGroupContextKey = Symbol("coss-svelte-checkbox-group");

export function setCheckboxGroupContext(): void {
	setContext(checkboxGroupContextKey, true);
}

export function isInCheckboxGroup(): boolean {
	return getContext<boolean | undefined>(checkboxGroupContextKey) === true;
}
