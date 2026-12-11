<script lang="ts">
import { Check, Copy, SquareTerminal } from "@lucide/svelte";
import { onDestroy } from "svelte";

type CodeBlockMode = "standalone" | "embedded";

let {
	code,
	language = "svelte",
	mode = "standalone",
}: {
	code: string;
	language?: string;
	mode?: CodeBlockMode;
} = $props();

const packageManagers = ["bun", "npm", "pnpm", "yarn"] as const;
const packageCommandPattern = /^(pnpm|npm|yarn|bun)\s+(add|dlx)\s+(.+)$/;

let selectedPackageManager = $state<(typeof packageManagers)[number]>("npm");
let copied = $state(false);
let timeoutId: ReturnType<typeof setTimeout> | undefined;
let tabButtons = $state<Array<HTMLButtonElement | undefined>>([]);

let isShell = $derived(["bash", "sh", "shell", "zsh"].includes(language));
let hasPackageTabs = $derived(isShell && packageCommandPattern.test(code.trim()));
let displayedCode = $derived(hasPackageTabs ? getShellCommand(code, selectedPackageManager) : code);
let highlightedCode = $derived(isShell ? escapeHtml(displayedCode) : highlightCode(displayedCode));

function getShellCommand(value: string, manager: (typeof packageManagers)[number]) {
	const trimmed = value.trim();
	const match = trimmed.match(packageCommandPattern);

	if (!match) {
		return trimmed;
	}

	const [, , action, packages] = match;

	if (action === "dlx") {
		switch (manager) {
			case "bun":
				return `bunx ${packages}`;
			case "pnpm":
				return `pnpm dlx ${packages}`;
			case "yarn":
				return `yarn dlx ${packages}`;
			default:
				return `npx ${packages}`;
		}
	}

	switch (manager) {
		case "bun":
			return `bun add ${packages}`;
		case "pnpm":
			return `pnpm add ${packages}`;
		case "yarn":
			return `yarn add ${packages}`;
		default:
			return `npm install ${packages}`;
	}
}

function escapeHtml(value: string) {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

const tokenPattern =
	/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(import|from|const|let|export|return|function|type|interface|await|async|if|else|switch|case|default)\b|\b([A-Z][A-Za-z0-9_]*)\b/g;

function highlightCode(value: string) {
	let output = "";
	let lastIndex = 0;

	for (const match of value.matchAll(tokenPattern)) {
		const index = match.index ?? 0;
		if (index > lastIndex) {
			output += escapeHtml(value.slice(lastIndex, index));
		}

		const [fullMatch, commentToken, stringToken, keywordToken, symbolToken] = match;
		if (commentToken) {
			output += `<span class="docs-code-token-comment">${escapeHtml(commentToken)}</span>`;
		} else if (stringToken) {
			output += `<span class="docs-code-token-string">${escapeHtml(stringToken)}</span>`;
		} else if (keywordToken) {
			output += `<span class="docs-code-token-keyword">${escapeHtml(keywordToken)}</span>`;
		} else if (symbolToken) {
			output += `<span class="docs-code-token-symbol">${escapeHtml(symbolToken)}</span>`;
		} else {
			output += escapeHtml(fullMatch);
		}

		lastIndex = index + fullMatch.length;
	}

	if (lastIndex < value.length) {
		output += escapeHtml(value.slice(lastIndex));
	}

	return output;
}

function handleTabKeydown(event: KeyboardEvent, index: number) {
	const dir = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
	if (!dir) return;
	event.preventDefault();
	const nextIndex = (index + dir + packageManagers.length) % packageManagers.length;
	const nextManager = packageManagers[nextIndex];
	if (!nextManager) return;
	selectedPackageManager = nextManager;
	tabButtons[nextIndex]?.focus();
}

async function copyCode() {
	try {
		await navigator.clipboard.writeText(displayedCode);
		copied = true;
		clearTimeout(timeoutId);
		timeoutId = setTimeout(() => {
			copied = false;
		}, 2200);
	} catch {
		copied = false;
	}
}

onDestroy(() => {
	clearTimeout(timeoutId);
});
</script>

<figure class="docs-code-block" data-mode={mode}>
	{#if hasPackageTabs}
		<div class="docs-code-toolbar">
			<SquareTerminal size={16} strokeWidth={2.1} aria-hidden="true" />
			<div class="docs-code-tabs" role="tablist" aria-label="Package manager">
				{#each packageManagers as manager, index (manager)}
					<button
						bind:this={tabButtons[index]}
						type="button"
						role="tab"
						aria-selected={selectedPackageManager === manager}
						tabindex={selectedPackageManager === manager ? 0 : -1}
						class:active={selectedPackageManager === manager}
						onkeydown={(event) => handleTabKeydown(event, index)}
						onclick={() => {
							selectedPackageManager = manager;
						}}
					>
						{manager}
					</button>
				{/each}
			</div>
		</div>
	{/if}
	<div class="docs-code-body">
		<span class="docs-code-copy-rail" aria-hidden="true"></span>
		<button
			class="docs-code-copy"
			type="button"
			aria-label={copied ? "Code copied" : "Copy code"}
			onclick={copyCode}
		>
			<span class="docs-copy-icon-stack" aria-hidden="true">
				<span class="docs-copy-icon" data-visible={copied ? "false" : "true"}>
					<Copy size={16} strokeWidth={2.1} aria-hidden="true" />
				</span>
				<span class="docs-copy-icon" data-visible={copied ? "true" : "false"}>
					<Check size={16} strokeWidth={2.1} aria-hidden="true" />
				</span>
			</span>
		</button>
		<span class="sr-only" aria-live="polite">{copied ? "Copied code to clipboard" : ""}</span>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users need to focus and scroll overflowing code.) -->
		<pre
			class="m-0 overflow-x-auto"
			tabindex="0"
			aria-label={`${language} code`}
		><code>{@html highlightedCode}</code></pre>
	</div>
</figure>
