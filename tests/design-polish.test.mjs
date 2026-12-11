import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { readThemeSource } from "./theme-source.mjs";

test("theme defines intentional motion tokens and button press feedback", async () => {
	const theme = await readThemeSource();

	assert.match(theme, /--ease-out:\s*cubic-bezier\(0\.23,\s*1,\s*0\.32,\s*1\)/);
	assert.match(theme, /--ease-in-out:\s*cubic-bezier\(0\.77,\s*0,\s*0\.175,\s*1\)/);
	assert.match(theme, /--ease-drawer:\s*cubic-bezier\(0\.32,\s*0\.72,\s*0,\s*1\)/);
	assert.match(theme, /\.cn-button:active[\s\S]*transform:\s*scale\(0\.97\)/);
	assert.match(theme, /\.cn-button[\s\S]*transition:[\s\S]*transform\s+140ms\s+var\(--ease-out\)/);
});

test("floating and overlay surfaces animate with origin-aware transform and opacity", async () => {
	const theme = await readThemeSource();

	assert.match(
		theme,
		/\.cn-dialog-overlay[\s\S]*transition:\s*opacity\s+180ms\s+var\(--ease-out\)/
	);
	assert.match(
		theme,
		/\.cn-popover-content[\s\S]*transform-origin:\s*var\(\s*--bits-popover-content-transform-origin,\s*var\(--bits-floating-transform-origin,\s*center top\)\s*\)/
	);
	assert.match(
		theme,
		/\.cn-tooltip-content[\s\S]*transform-origin:\s*var\(\s*--bits-tooltip-content-transform-origin,\s*var\(--bits-floating-transform-origin,\s*center top\)\s*\)/
	);
	assert.match(theme, /--bits-floating-transform-origin/);
	assert.doesNotMatch(theme, /--bits-floating-content-transform-origin/);
	assert.match(
		theme,
		/\.cn-tooltip-content\[data-state="instant-open"\][\s\S]*transition-duration:\s*0ms/
	);
	assert.match(theme, /\.cn-switch-thumb\s*\{[^}]*background:\s*var\(--background\)/);
	assert.match(theme, /@keyframes cn-shimmer[\s\S]*transform:\s*translateX\(/);
	assert.match(
		theme,
		/\.cn-select-popup[\s\S]*transition:[\s\S]*opacity\s+160ms\s+var\(--ease-out\)/
	);
	assert.match(theme, /\.cn-sheet-right\[data-state="open"\][\s\S]*transform:\s*translateX\(0\)/);
	assert.match(theme, /\.cn-drawer\[data-state="open"\][\s\S]*transform:\s*translateY\(0\)/);
	assert.match(theme, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*\.cn-popover-content/);
	assert.doesNotMatch(theme, /scale\(0\)/);
});

test("tooltip trigger matches the COSS outline button hover treatment", async () => {
	const theme = await readThemeSource();

	assert.match(
		theme,
		/\.cn-button-outline:hover,[\s\S]*\.cn-tooltip-trigger:hover\s*\{[\s\S]*background:\s*color-mix\(in srgb,\s*var\(--accent\)\s*50%,\s*transparent\)/
	);
});

test("keyboard command dialog is explicitly instant", async () => {
	const theme = await readThemeSource();

	assert.match(theme, /\.cn-command-dialog-popup[\s\S]*transition:\s*none/);
	assert.match(
		theme,
		/\.cn-dialog-overlay\[data-slot="command-dialog-overlay"\][\s\S]*transition:\s*none/
	);
});

test("docs search uses instant command transitions, scroll fades, and a shared results border", async () => {
	const [appCss, search] = await Promise.all([
		readFile("apps/www/src/app.css", "utf8"),
		readFile("apps/www/src/lib/components/docs/docs-search.svelte", "utf8"),
	]);

	assert.match(
		appCss,
		/\.docs-search-dialog\.cn-command-dialog-popup\s*\{[^}]*transition:\s*none;/
	);
	assert.match(
		appCss,
		/\.docs-search-list\.cn-command-list\s*\{[\s\S]*width:\s*100%[\s\S]*border-top:\s*1px\s+solid\s+var\(--border\)/
	);
	assert.match(appCss, /\.docs-search-panel\.can-scroll-up\.can-scroll-down[\s\S]*mask-image:/);
	assert.match(search, /onscroll=\{handlePanelScroll\}/);
	assert.doesNotMatch(search, /CommandSeparator/);
});

test("command dialog keeps COSS-style top and bottom bands", async () => {
	const theme = await readThemeSource();

	assert.match(theme, /\.cn-command-dialog-popup[\s\S]*width:\s*min\(36rem/);
	assert.match(theme, /\.cn-command-dialog-popup[\s\S]*max-height:\s*min\(26\.25rem/);
	assert.match(
		theme,
		/\.cn-command-dialog-popup(?::not\(\.docs-search-dialog\))?::before[\s\S]*background:\s*color-mix/
	);
	assert.match(
		theme,
		/\.cn-command-dialog-popup(?::not\(\.docs-search-dialog\))?\s*>\s*\.cn-command\s*>\s*\.cn-command-input-group[\s\S]*margin:\s*0\.375rem\s+0\.625rem/
	);
	assert.match(
		theme,
		/\.cn-command-dialog-popup(?::not\(\.docs-search-dialog\))?\s*>\s*\.cn-command\s*>\s*\.cn-command-footer[\s\S]*padding:\s*0\.75rem\s+1\.25rem/
	);
});

test("date picker trigger formats the selected date and reuses calendar states", async () => {
	const [datePicker, example, theme] = await Promise.all([
		readFile("packages/coss-svelte/src/components/DatePicker.svelte", "utf8"),
		readFile("apps/www/src/lib/examples/date-picker.svelte", "utf8"),
		readThemeSource(),
	]);

	assert.match(datePicker, /dateFormatter/);
	assert.match(datePicker, /dateLabel\s*=\s*\$derived\(formatDateValue\(value\)\s*\|\|\s*label\)/);
	assert.match(datePicker, /<span class="cn-date-picker-label">\{dateLabel\}<\/span>/);
	assert.match(example, /import \{ DatePicker \} from "coss-svelte"/);
	assert.match(example, /<DatePicker \/>/);
	assert.match(theme, /\.cn-calendar-day\[data-outside-month\]/);
	assert.match(theme, /\.cn-calendar-cell\[data-today\]::after/);
});

test("dialog uses a framed surface and separated muted action footer", async () => {
	const theme = await readThemeSource();

	assert.match(theme, /\.cn-dialog\s*{[\s\S]*padding:\s*0;[\s\S]*overflow:\s*hidden/);
	assert.match(
		theme,
		/\.cn-dialog::before\s*{[\s\S]*box-shadow:\s*inset\s+0\s+1px\s+0\s+color-mix/
	);
	assert.match(theme, /\.cn-dialog-header\s*{[\s\S]*padding:\s*1\.5rem\s+1\.5rem\s+0\.75rem/);
	assert.match(
		theme,
		/\.cn-dialog-footer\s*{[\s\S]*border-top:\s*1px\s+solid\s+var\(--cn-border\)[\s\S]*background:\s*color-mix\(in\s+srgb,\s*var\(--muted\)\s+72%/
	);
	assert.match(theme, /\.cn-dialog-footer\s*{[\s\S]*padding:\s*1rem\s+1\.5rem/);
	assert.match(theme, /\.cn-dialog-footer \.cn-dialog-close\s*{[\s\S]*border-color:\s*transparent/);
});

test("drawer uses a full-width framed surface with a draggable close handle", async () => {
	const [theme, handle, drawer] = await Promise.all([
		readThemeSource(),
		readFile("packages/coss-svelte/src/components/DrawerCreateHandle.svelte", "utf8"),
		readFile("packages/coss-svelte/src/components/Drawer.svelte", "utf8"),
	]);

	assert.match(
		theme,
		/\.cn-drawer\s*{[\s\S]*left:\s*0;[\s\S]*right:\s*0;[\s\S]*bottom:\s*0;[\s\S]*width:\s*100%;[\s\S]*overflow:\s*hidden/
	);
	assert.match(
		theme,
		/\.cn-drawer::before\s*{[\s\S]*box-shadow:\s*inset\s+0\s+1px\s+0\s+color-mix/
	);
	assert.match(theme, /\.cn-drawer\[data-dragging\]\s*{[\s\S]*transition:\s*none/);
	assert.match(handle, /popup\.style\.transform\s*=/);
	assert.match(theme, /\.cn-drawer-handle\s*{[\s\S]*cursor:\s*grab[\s\S]*touch-action:\s*none/);
	assert.match(theme, /\.cn-drawer-handle:hover::before\s*{[\s\S]*background:/);
	assert.match(handle, /DialogPrimitive\.Close/);
	assert.match(handle, /onpointerdown=\{handlePointerDown\}/);
	assert.match(handle, /onpointermove=\{handlePointerMove\}/);
	assert.match(handle, /onpointerup=\{handlePointerUp\}/);
	assert.match(handle, /distance\s*>=\s*72/);
	assert.match(drawer, /<DrawerCreateHandle\s*\/>/);
});

test("form preview validates email and exposes the invalid input state", async () => {
	const [example, input, theme] = await Promise.all([
		readFile("apps/www/src/lib/examples/form.svelte", "utf8"),
		readFile("packages/coss-svelte/src/components/Input.svelte", "utf8"),
		readThemeSource(),
	]);

	assert.match(example, /import \{[^}]*\bForm\b[^}]*\} from "coss-svelte"/);
	assert.match(input, /value\s*=\s*\$bindable\(\)/);
	assert.match(input, /bind:value/);
	assert.match(input, /aria-invalid=\{isInvalid\}/);
	assert.match(theme, /\.cn-input\[aria-invalid="true"\][\s\S]*border-color:/);
});

test("group previews use one connected control surface and destructive menu items", async () => {
	const [group, menuItem, example, theme] = await Promise.all([
		readFile("packages/coss-svelte/src/components/Group.svelte", "utf8"),
		readFile("packages/coss-svelte/src/components/MenuItem.svelte", "utf8"),
		readFile("apps/www/src/lib/examples/group.svelte", "utf8"),
		readThemeSource(),
	]);

	assert.match(group, /role="group"/);
	assert.match(menuItem, /data-variant=\{variant\}/);
	assert.match(example, /import \{[^}]*\bGroup\b[^}]*\} from "coss-svelte"/);
	assert.match(theme, /\.cn-group\s*{[\s\S]*align-items:\s*stretch[\s\S]*gap:\s*0/);
	assert.match(
		theme,
		/\.cn-group > \[data-slot\]:not\(\[data-slot="separator"\]\) \+ \[data-slot\]:not\(\[data-slot="separator"\]\)\s*\{[^}]*margin-inline-start:\s*-1px/
	);
	assert.match(
		theme,
		/\.cn-group > \[data-slot\]:not\(\[data-slot="separator"\]\):has\(\+ \[data-slot="separator"\]\)/
	);
	assert.match(theme, /\.cn-group-separator\s*{[\s\S]*min-height:\s*100%[\s\S]*margin:\s*0/);
	assert.match(
		theme,
		/\.cn-menu-item\[data-variant="destructive"\]\s*{[\s\S]*color:\s*var\(--destructive-foreground\)/
	);
});

test("docs header mirrors hover and active state treatment across primary links", async () => {
	const header = await readFile("apps/www/src/lib/components/docs/docs-header.svelte", "utf8");

	assert.match(header, /import \{ page \} from "\$app\/state"/);
	assert.match(header, /page\.url\.pathname\.startsWith\("\/docs"\)/);
	assert.match(header, /page\.url\.pathname\.startsWith\("\/particles"\)/);
	assert.match(
		header,
		/class="rounded-md px-3 py-1\.5 font-medium text-foreground no-underline hover:bg-muted[^"]*"/g
	);
	assert.match(header, /class:bg-muted=\{docsActive\}/);
	assert.match(header, /class:bg-muted=\{particlesActive\}/);
	assert.match(header, /aria-current=\{docsActive \? "page" : undefined\}/);
	assert.match(header, /aria-current=\{particlesActive \? "page" : undefined\}/);
});

test("particle filter popup aligns with the outer search bar", async () => {
	const particlesBrowser = await readFile(
		"apps/www/src/lib/components/docs/particles-browser.svelte",
		"utf8"
	);

	assert.match(particlesBrowser, /align="end"[\s\S]*!w-\[min\(42rem,calc\(100vw-2rem\)\)\]/);
	assert.doesNotMatch(particlesBrowser, /<details|<summary|absolute top-full/);
});

test("docs previews use component-specific snippets and fixed Preview/Code shells", async () => {
	const [appCss, docPage, previewTabs] = await Promise.all([
		readFile("apps/www/src/app.css", "utf8"),
		readFile("apps/www/src/lib/components/docs/component-doc-page.svelte", "utf8"),
		readFile("apps/www/src/lib/components/docs/component-preview-tabs.svelte", "utf8"),
	]);

	assert.match(docPage, /usageCode\s*=\s*\$derived\(exampleSource\s*\?\?\s*""\)/);
	assert.match(docPage, /page\.slug/);
	assert.doesNotMatch(docPage, /createFallbackUsageCode/);
	assert.doesNotMatch(docPage, /<\$\{component\.name\}\s*\/>/);
	assert.match(previewTabs, /component-preview-shell/);
	assert.match(previewTabs, /data-preview-slug=\{slug\}/);
	assert.match(previewTabs, /docs-preview-frame/);
	assert.match(previewTabs, /docs-preview-code-surface/);
	assert.match(
		appCss,
		/\.docs-preview-surface,\s*\.docs-preview-code-surface\s*\{[^}]*height:\s*min\(28\.125rem,\s*70svh\);[^}]*min-height:\s*min\(28\.125rem,\s*70svh\);/s
	);
	assert.match(
		previewTabs,
		/import \{ Tabs, TabsContent, TabsList, TabsTrigger \} from "coss-svelte"/
	);
	assert.match(previewTabs, /<Tabs\s+bind:value=\{selected\}/);
	assert.match(
		previewTabs,
		/<TabsTrigger class="docs-preview-tab" value="preview">Preview<\/TabsTrigger>/
	);
	assert.match(
		previewTabs,
		/<TabsTrigger class="docs-preview-tab" value="code">Code<\/TabsTrigger>/
	);
	assert.doesNotMatch(previewTabs, /role="tablist"/);
});

test("component routes pass executable example source into preview code tabs", async () => {
	const [docPage, route] = await Promise.all([
		readFile("apps/www/src/lib/components/docs/component-doc-page.svelte", "utf8"),
		readFile("apps/www/src/routes/docs/components/[slug]/+page.svelte", "utf8"),
	]);

	assert.match(docPage, /exampleSource\s*=\s*""/);
	assert.match(docPage, /usageCode\s*=\s*\$derived\(exampleSource\s*\?\?\s*""\)/);
	assert.match(route, /exampleSource=\{data\.exampleSource\}/);
});

test("every component docs page has an executable example source", async () => {
	const { componentDocs } = await import(pathToFileURL("apps/www/src/lib/docs/navigation.js").href);
	const pageSource = await readFile(
		"apps/www/src/routes/docs/components/[slug]/+page.server.js",
		"utf8"
	);

	assert.match(pageSource, /readExampleSource/);
	for (const component of componentDocs.filter((entry) => entry.status !== "deferred")) {
		const source = await readFile(`apps/www/src/lib/examples/${component.slug}.svelte`, "utf8");
		assert.ok(source.trim().length > 0, `${component.slug} example is not empty`);
	}
});

test("particles page gives component previews first-viewport priority", async () => {
	const [page, browser] = await Promise.all([
		readFile("apps/www/src/routes/particles/+page.svelte", "utf8"),
		readFile("apps/www/src/lib/components/docs/particles-browser.svelte", "utf8"),
	]);

	assert.match(page, /py-8/);
	assert.match(page, /lg:py-10/);
	assert.match(page, /mb-6/);
	assert.doesNotMatch(page, /lg:py-16/);
	assert.match(browser, /mb-6/);
	assert.match(browser, /min-h-44/);
});
