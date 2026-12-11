import AxeBuilder from "@axe-core/playwright";

async function waitForFiniteAnimations(page) {
	await page.evaluate(async () => {
		const animations = document.getAnimations().filter((animation) => {
			const iterations = animation.effect?.getTiming().iterations;
			return typeof iterations === "number" && Number.isFinite(iterations);
		});
		await Promise.allSettled(animations.map((animation) => animation.finished));
	});
}

export async function blockingAxeViolations(page, { include } = {}) {
	await waitForFiniteAnimations(page);
	let builder = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]);
	if (include) builder = builder.include(include);
	const accessibility = await builder.analyze();
	return accessibility.violations.filter((violation) =>
		["critical", "serious"].includes(violation.impact)
	);
}

export function assertNoBlockingAxeViolations(violations, label) {
	if (violations.length === 0) return;
	throw new Error(
		`${label} accessibility violations:\n${violations
			.map(
				(violation) =>
					`${violation.id}: ${violation.nodes.map((node) => node.target.join(", ")).join("; ")}`
			)
			.join("\n")}`
	);
}

async function assertPreviewCodeTabs(page, baseUrl, { slug, importName }) {
	await page.goto(`${baseUrl}/docs/components/${slug}`, { waitUntil: "networkidle" });
	const preview = page.locator(`[data-preview-slug="${slug}"]`);
	await preview.waitFor();

	const frame = page.locator(`[data-preview-tabs="${slug}"] .docs-preview-frame`);
	const previewBounds = await frame.boundingBox();
	if (!previewBounds || previewBounds.height < 440 || previewBounds.height > 460) {
		throw new Error(`${slug} preview frame should remain approximately 450px tall.`);
	}

	const codeTab = page.getByRole("tab", { name: "Code" });
	await codeTab.click();
	const codeSurface = page.locator(`[data-code-preview="${slug}"]`);
	await codeSurface.waitFor();
	const code = await codeSurface.textContent();
	if (!code?.includes(importName) || !code.includes('from "coss-svelte"')) {
		throw new Error(`${slug} Code tab is not showing its clean public Svelte example.`);
	}

	const codeBounds = await frame.boundingBox();
	if (!codeBounds || Math.abs(codeBounds.height - previewBounds.height) > 1) {
		throw new Error(`${slug} Code tab changed the fixed preview frame height.`);
	}

	await page.getByRole("tab", { name: "Preview" }).click();
	await preview.waitFor();
}

async function introductionShell({ page, baseUrl }) {
	await page.goto(`${baseUrl}/docs/introduction`, { waitUntil: "networkidle" });
	await page.getByRole("heading", { name: "Introduction" }).waitFor();

	try {
		const toggle = page.getByRole("button", { name: /Switch to (dark|light) theme/ });
		const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
		if (!isDark) await toggle.click();
		await page.waitForFunction(() => document.documentElement.classList.contains("dark"));

		await page.keyboard.press("ControlOrMeta+K");
		await page.locator("#docs-search-input").waitFor();
		await page.keyboard.press("Escape");
		await page.locator("#docs-search-input").waitFor({ state: "hidden" });

		assertNoBlockingAxeViolations(await blockingAxeViolations(page), "Introduction");
	} finally {
		await page.evaluate(() => {
			document.documentElement.classList.toggle("dark", false);
			try {
				localStorage.removeItem("coss-svelte-theme");
			} catch {
				// Ignore storage access failures during cleanup.
			}
		});
	}
}

async function particlesSearch({ page, baseUrl }) {
	await page.goto(`${baseUrl}/particles`, { waitUntil: "networkidle" });
	await page.getByRole("heading", { name: "Browse Particles" }).waitFor();

	const particleCards = page.locator('section[aria-label="Local particles"] > article');
	await particleCards.first().waitFor();
	const initialCount = await particleCards.count();

	const search = page.getByRole("combobox", { name: "Search particles" });
	if ((await search.count()) !== 1) {
		throw new Error("The particle search should expose one searchable multi-select combobox.");
	}

	await search.click();
	const popup = page.locator("[data-particle-filter-popup]");
	await popup.waitFor();

	const totalOptions = await popup.getByRole("option").count();
	if (initialCount === 0 || initialCount !== totalOptions) {
		throw new Error(
			`Expected all ${totalOptions} particles to render by default, found ${initialCount}.`
		);
	}

	if ((await page.getByRole("button", { name: "Filter particles" }).count()) !== 0) {
		throw new Error("The particle search still exposes a separate tag-icon trigger.");
	}

	await search.fill("auto");
	const autocompleteOption = popup.getByRole("option", { name: "Autocomplete", exact: true });
	if ((await popup.getByRole("option").count()) !== 1 || (await autocompleteOption.count()) !== 1) {
		throw new Error("Typing in the particle search did not filter the available tags.");
	}
	await autocompleteOption.click();
	await page.waitForURL(`${baseUrl}/particles?tags=autocomplete`);
	await popup.waitFor();
	if ((await particleCards.count()) !== 1) {
		throw new Error("Selecting Autocomplete should narrow rendered particles to 1.");
	}
	await page.getByRole("heading", { name: "Autocomplete particle", exact: true }).waitFor();

	const avatarOption = popup.getByRole("option", { name: "Avatar", exact: true });
	if ((await avatarOption.count()) !== 1) {
		throw new Error("Selecting a particle did not clear the query for continued multi-selection.");
	}
	await avatarOption.click();
	await page.waitForURL(`${baseUrl}/particles?tags=autocomplete%2Cavatar`);
	if ((await particleCards.count()) !== 2) {
		throw new Error("Selecting Avatar as a second filter should render 2 particles.");
	}

	await page.getByRole("heading", { name: "Browse Particles" }).click();
	await popup.waitFor({ state: "hidden" });

	await search.click();
	await search.press("Backspace");
	await page.waitForURL(`${baseUrl}/particles?tags=autocomplete`);
	await search.press("Delete");
	await page.waitForURL(`${baseUrl}/particles`);
	if ((await particleCards.count()) !== initialCount) {
		throw new Error(`Clearing all particle filters should restore all ${initialCount} particles.`);
	}

	await search.click();
	await popup.waitFor();
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "Particle search");
}

async function routeMotion({ browser, page, baseUrl }) {
	await page.goto(`${baseUrl}/docs/introduction`, { waitUntil: "networkidle" });
	await page.getByRole("link", { name: "Get Started", exact: true }).click();
	await page.waitForURL(`${baseUrl}/docs/getting-started`);
	await page.getByRole("heading", { name: "Getting Started" }).waitFor();

	const motion = await page
		.locator(".docs-page-flow > *")
		.first()
		.evaluate((element) =>
			element.getAnimations().map((animation) => ({
				duration: animation.effect?.getTiming().duration,
				name: "animationName" in animation ? animation.animationName : "",
			}))
		);
	if (
		!motion.some((animation) => animation.duration === 220 && animation.name === "docs-intro-enter")
	) {
		throw new Error("Sidebar navigation did not replay the Introduction entrance motion.");
	}

	await page.locator(".docs-page-flow").evaluate(async (element) => {
		await Promise.all(
			element.getAnimations({ subtree: true }).map((animation) => animation.finished)
		);
	});
	const finalStyle = await page
		.locator(".docs-page-flow > *")
		.first()
		.evaluate((element) => {
			const style = getComputedStyle(element);
			return { opacity: style.opacity, transform: style.transform };
		});
	if (
		finalStyle.opacity !== "1" ||
		!["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(finalStyle.transform)
	) {
		throw new Error(`Page motion did not settle visibly: ${JSON.stringify(finalStyle)}`);
	}

	await page.getByRole("link", { name: "Button", exact: true }).first().click();
	await page.getByRole("heading", { name: "Button", exact: true, level: 1 }).waitFor();
	const buttonMotion = await page
		.locator(".docs-page-flow > *")
		.first()
		.evaluate((element) =>
			element
				.getAnimations()
				.some(
					(animation) =>
						"animationName" in animation &&
						animation.animationName === "docs-intro-enter" &&
						animation.effect?.getTiming().duration === 220
				)
		);
	if (!buttonMotion) {
		throw new Error("Button route mount did not run the tightened page entrance.");
	}

	await page.getByRole("tab", { name: "Code" }).click();
	await page.locator('[data-code-preview="button"]').waitFor();
	await page.getByRole("link", { name: "Context Menu", exact: true }).first().click();
	await page.getByRole("heading", { name: "Context Menu", exact: true, level: 1 }).waitFor();
	await page.locator('[data-preview-slug="context-menu"]').waitFor();

	const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
	try {
		const reducedPage = await reducedContext.newPage();
		await reducedPage.goto(`${baseUrl}/docs/introduction`, { waitUntil: "networkidle" });
		await reducedPage.getByRole("link", { name: "Get Started", exact: true }).click();
		await reducedPage.getByRole("heading", { name: "Getting Started" }).waitFor();
		const reducedAnimations = await reducedPage
			.locator(".docs-page-flow")
			.evaluate(
				(element) =>
					element
						.getAnimations({ subtree: true })
						.filter(
							(animation) =>
								"animationName" in animation && animation.animationName === "docs-intro-enter"
						).length
			);
		if (reducedAnimations !== 0) {
			throw new Error("Reduced-motion navigation still runs the page entrance.");
		}
	} finally {
		await reducedContext.close();
	}
}

async function installScrollProbe(page) {
	await page.evaluate(() => {
		const original = Element.prototype.scrollIntoView;
		window.__cossScrollCalls = [];
		Element.prototype.scrollIntoView = function scrollIntoView(options) {
			window.__cossScrollCalls.push({
				id: this.id,
				options,
			});
			return original.call(this, options);
		};
	});
}

async function tocNavigation({ browser, page, baseUrl }) {
	await page.goto(`${baseUrl}/docs/introduction`, { waitUntil: "networkidle" });
	await installScrollProbe(page);

	const firstLink = page.getByRole("complementary", { name: "On this page" }).getByRole("link", {
		name: "Why?",
	});
	const secondLink = page
		.getByRole("complementary", { name: "On this page" })
		.getByRole("link", { name: "Built on Bits UI" });

	await firstLink.click();
	await page.waitForFunction(() => window.location.hash === "#why");
	await page.waitForFunction(() => {
		const target = document.getElementById("why");
		if (!target) return false;
		const top = target.getBoundingClientRect().top;
		return top >= 56 && top < window.innerHeight;
	});

	await secondLink.click();
	await page.waitForFunction(() => window.location.hash === "#built-on-bits-ui");
	await page.waitForFunction(() => {
		const target = document.getElementById("built-on-bits-ui");
		if (!target) return false;
		const top = target.getBoundingClientRect().top;
		return top >= 56 && top < window.innerHeight;
	});

	const calls = await page.evaluate(() => window.__cossScrollCalls);
	if (
		calls.length < 2 ||
		calls[0].options?.behavior !== "smooth" ||
		calls[1].options?.behavior !== "smooth" ||
		calls.some((call) => call.options?.block !== "start")
	) {
		throw new Error(`TOC did not request minimal smooth scrolling: ${JSON.stringify(calls)}`);
	}

	const historyBefore = await page.evaluate(() => history.length);
	await secondLink.click();
	await page.waitForFunction((expectedLength) => history.length === expectedLength, historyBefore);

	const modifierResult = await secondLink.evaluate((link) => {
		const event = new MouseEvent("click", {
			bubbles: true,
			cancelable: true,
			ctrlKey: true,
			button: 0,
		});
		link.dispatchEvent(event);
		return event.defaultPrevented;
	});
	if (modifierResult) {
		throw new Error("Modified TOC clicks should retain native anchor behavior.");
	}

	const reducedContext = await browser.newContext({
		reducedMotion: "reduce",
		viewport: { width: 1440, height: 900 },
	});
	try {
		const reducedPage = await reducedContext.newPage();
		await reducedPage.goto(`${baseUrl}/docs/introduction`, { waitUntil: "networkidle" });
		await installScrollProbe(reducedPage);
		await reducedPage
			.getByRole("complementary", { name: "On this page" })
			.getByRole("link", { name: "Why?" })
			.click();
		const reducedCall = await reducedPage.evaluate(() => window.__cossScrollCalls.at(-1));
		if (reducedCall?.options?.behavior !== "auto") {
			throw new Error("Reduced-motion TOC navigation did not request immediate scrolling.");
		}
	} finally {
		await reducedContext.close();
	}
}

async function previewAndCode({ page, baseUrl }) {
	for (const component of [
		{ slug: "button", importName: "Button" },
		{ slug: "chat", importName: "Chat" },
		{ slug: "composer", importName: "Composer" },
		{ slug: "number-field", importName: "NumberField" },
		{ slug: "context-menu", importName: "ContextMenu" },
	]) {
		await assertPreviewCodeTabs(page, baseUrl, component);
	}
}

async function chatShowcase({ page, baseUrl }) {
	await page.goto(`${baseUrl}/chat`, { waitUntil: "networkidle" });
	await page.getByRole("heading", { name: /Make room for conversation/ }).waitFor();

	const initialOverflow = await page.evaluate(() => ({
		clientWidth: document.documentElement.clientWidth,
		scrollWidth: document.documentElement.scrollWidth,
	}));
	if (initialOverflow.scrollWidth > initialOverflow.clientWidth) {
		throw new Error("/chat has horizontal overflow on initial desktop render.");
	}

	// Switch hero Direct message -> Group chat tab and confirm Group header appears
	const previewTabs = page.getByRole("tablist", { name: "Preview mode" });
	await previewTabs.getByRole("tab", { name: "Group chat" }).click();
	await page.getByRole("region", { name: "Live chat preview" }).getByText("Launch week").waitFor();

	// Open the full 15-scenario ChatDemo drawer
	await page.getByRole("button", { name: "Open the full demo" }).click();
	const drawer = page.getByRole("dialog", { name: "The studio" });
	await drawer.waitFor();

	// Compose & send a message in ChatDemo
	const composer = drawer.getByRole("combobox", { name: "Message" });
	await composer.click();
	await composer.pressSequentially("Hello from Playwright");
	await drawer.getByRole("button", { name: "Send message" }).click();
	await drawer.getByRole("log").getByText("Hello from Playwright").waitFor();

	// Toggle reaction chip and test focused reply overlay + Escape dismissal
	const reactionChip = drawer.getByRole("button", { name: /thumbs|❤️|👍/i }).first();
	if ((await reactionChip.count()) > 0) {
		await reactionChip.click();
	}

	const replyBtn = drawer.getByRole("button", { name: /^Reply to / }).first();
	await replyBtn.click();
	const cancelReplyBtn = drawer.getByRole("button", { name: "Cancel reply" }).last();
	await cancelReplyBtn.waitFor();
	await cancelReplyBtn.click();
	await cancelReplyBtn.waitFor({ state: "hidden" });

	// Open nested Group members drawer and return cleanly
	await drawer.getByRole("button", { name: /^View group members/ }).click();
	const membersDrawer = page.getByRole("dialog", { name: "Group members" });
	await membersDrawer.waitFor();
	await membersDrawer.getByRole("button", { name: "Back to conversation" }).click();
	await membersDrawer.waitFor({ state: "hidden" });

	await drawer.getByRole("button", { name: "Close chat drawer" }).click();
	await drawer.waitFor({ state: "hidden" });

	// Test conversation states & layout tabs
	const stateTabs = page.getByRole("tablist", { name: "Conversation states" });
	await stateTabs.getByRole("tab", { name: "Empty" }).click();
	await page.getByRole("button", { name: "Join chat" }).click();
	await page.getByText("A little hello goes a long way").waitFor();

	const layoutTabs = page.getByRole("tablist", { name: "Chat layouts" });
	await layoutTabs.getByRole("tab", { name: "Side panel" }).click();
	await page.getByRole("region", { name: "Design review" }).last().waitFor();
	await layoutTabs.getByRole("tab", { name: "Full page" }).click();
	await page.getByRole("region", { name: "Product team" }).waitFor();

	// Axe accessibility check in light & dark modes on /chat and /docs/chat
	try {
		assertNoBlockingAxeViolations(await blockingAxeViolations(page), "Chat showcase (light)");
		const toggle = page.getByRole("button", { name: /Switch to (dark|light) theme/ });
		await toggle.click();
		await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
		assertNoBlockingAxeViolations(await blockingAxeViolations(page), "Chat showcase (dark)");
	} finally {
		await page.evaluate(() => {
			document.documentElement.classList.toggle("dark", false);
			try {
				localStorage.removeItem("coss-svelte-theme");
			} catch {
				// Ignore storage access failures during cleanup.
			}
		});
	}

	await page.goto(`${baseUrl}/docs/chat`, { waitUntil: "networkidle" });
	await page.getByRole("heading", { name: "Chat", exact: true }).waitFor();
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "Chat docs guide");
}

async function codeCopyRail({ page, context, baseUrl }) {
	await context.grantPermissions(["clipboard-read", "clipboard-write"], {
		origin: baseUrl,
	});
	await page.goto(`${baseUrl}/docs/components/context-menu`, { waitUntil: "networkidle" });
	await page.getByRole("tab", { name: "Code" }).click();

	const codeSurface = page.locator('[data-code-preview="context-menu"]');
	const pre = codeSurface.locator("pre");
	const copy = codeSurface.getByRole("button", { name: "Copy code" });
	const rail = codeSurface.locator(".docs-code-copy-rail");
	await pre.waitFor();

	const initial = await pre.evaluate((element) => ({
		clientWidth: element.clientWidth,
		scrollWidth: element.scrollWidth,
	}));
	if (initial.scrollWidth <= initial.clientWidth) {
		throw new Error("The deterministic Context Menu source does not exercise horizontal overflow.");
	}

	const copyBefore = await copy.boundingBox();
	await pre.evaluate((element) => {
		element.scrollLeft = Math.max(1, element.scrollWidth - element.clientWidth);
	});
	await page.waitForFunction((element) => element.scrollLeft > 0, await pre.elementHandle());
	const copyAfter = await copy.boundingBox();
	if (
		!copyBefore ||
		!copyAfter ||
		Math.abs(copyBefore.x - copyAfter.x) > 0.5 ||
		Math.abs(copyBefore.y - copyAfter.y) > 0.5
	) {
		throw new Error("The copy control moved with the horizontally scrolled source.");
	}

	const surfaces = await Promise.all([
		copy.evaluate((element) => getComputedStyle(element).backgroundColor),
		rail.evaluate((element) => getComputedStyle(element).backgroundImage),
	]);
	if (surfaces[0] === "rgba(0, 0, 0, 0)" || surfaces[1] === "none") {
		throw new Error(`The copy button rail is not opaque: ${JSON.stringify(surfaces)}`);
	}

	const expectedSource = await page.evaluate(async (url) => {
		const response = await fetch(url);
		return response.text();
	}, `${baseUrl}/docs/components/context-menu.md`);
	await copy.click();
	const copied = await page.evaluate(() => navigator.clipboard.readText());
	if (!expectedSource.includes(copied) || !copied.includes('from "coss-svelte"')) {
		throw new Error("Copy code did not preserve the full unmodified component source.");
	}

	const overflow = await page.evaluate(() => ({
		clientWidth: document.documentElement.clientWidth,
		scrollWidth: document.documentElement.scrollWidth,
	}));
	if (overflow.scrollWidth > overflow.clientWidth) {
		throw new Error("The embedded long line creates document-level horizontal overflow.");
	}
}

export const docsShellCaseHandlers = Object.freeze({
	introductionShell,
	particlesSearch,
	routeMotion,
	tocNavigation,
	previewAndCode,
	codeCopyRail,
	chatShowcase,
});

export async function runDocsShellCases({ browser, baseUrl }) {
	const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
	try {
		const page = await context.newPage();
		for (const [name, handler] of Object.entries(docsShellCaseHandlers)) {
			await handler({ browser, context, page, baseUrl });
			console.log(`browser:docs:${name} passed`);
		}
	} finally {
		await context.close();
	}
}
