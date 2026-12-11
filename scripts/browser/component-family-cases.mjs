import { componentMetadata } from "../../packages/coss-svelte/src/metadata.js";
import { assertNoBlockingAxeViolations, blockingAxeViolations } from "./docs-shell-cases.mjs";

const fixturePath = "/__test__/component-families";
const catalogEntries = Object.values(componentMetadata).map(({ slug, title }) => ({ slug, title }));
const NUMBER_FIELD_PRESS_DELAY_MS = 400;
const NUMBER_FIELD_REPEAT_INTERVAL_MS = 80;
const NUMBER_FIELD_REPEAT_MARGIN_MS = 120;

function assert(condition, message) {
	if (!condition) throw new Error(message);
}

async function gotoFixture(page, baseUrl) {
	await page.goto(`${baseUrl}${fixturePath}`, { waitUntil: "networkidle" });
	await page.getByTestId("component-family-fixture").waitFor();
}

async function waitForFixtureState(page, testId, expected) {
	await page.waitForFunction(
		({ testId, expected }) =>
			document.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() === expected,
		{ testId, expected }
	);
}

async function runWorkers(items, workerCount, work) {
	let nextIndex = 0;
	const failures = [];

	async function worker() {
		while (nextIndex < items.length) {
			const item = items[nextIndex];
			nextIndex += 1;
			try {
				await work(item);
			} catch (error) {
				failures.push(
					`${item.slug ?? item}: ${error instanceof Error ? error.message : String(error)}`
				);
			}
		}
	}

	await Promise.all(Array.from({ length: Math.min(workerCount, items.length) }, () => worker()));
	if (failures.length > 0) {
		throw new Error(failures.join("\n"));
	}
}

async function assertNoDocumentOverflow(page, label) {
	const dimensions = await page.evaluate(() => ({
		clientWidth: document.documentElement.clientWidth,
		scrollWidth: document.documentElement.scrollWidth,
	}));
	assert(
		dimensions.scrollWidth <= dimensions.clientWidth,
		`${label} overflows the document: ${JSON.stringify(dimensions)}`
	);
}

async function assertIntersectsViewport(page, locator, label) {
	const bounds = await locator.boundingBox();
	const viewport = page.viewportSize();
	assert(bounds && viewport, `${label} has no viewport geometry.`);
	assert(
		bounds.x + bounds.width > 0 &&
			bounds.y + bounds.height > 0 &&
			bounds.x < viewport.width &&
			bounds.y < viewport.height,
		`${label} does not intersect the viewport.`
	);
}

async function waitForAnimations(locator) {
	await locator.evaluate(async (element) => {
		await Promise.all(
			element.getAnimations({ subtree: true }).map((animation) => animation.finished)
		);
	});
}

async function assertThumbContained(track, thumbSelector, label) {
	await waitForAnimations(track);
	const geometry = await track.evaluate((element, selector) => {
		const root = element.getBoundingClientRect();
		const thumb = element.querySelector(selector).getBoundingClientRect();
		return { left: root.left, right: root.right, thumbLeft: thumb.left, thumbRight: thumb.right };
	}, thumbSelector);
	assert(
		geometry.thumbLeft >= geometry.left - 0.5 && geometry.thumbRight <= geometry.right + 0.5,
		`${label} thumb escapes its track: ${JSON.stringify(geometry)}`
	);
}

async function exerciseContextSwitch(page, name) {
	const item = page.getByTestId(`context-switch-${name}`);
	const track = item.locator(".cn-context-menu-switch");
	assert(
		(await track.evaluate((element) => getComputedStyle(element, "::before").content)) === "none",
		"Context switch renders a duplicate pseudo-element thumb."
	);
	for (const checked of [true, false]) {
		assert(
			(await item.getAttribute("aria-checked")) === String(checked),
			`${name} context switch state mismatch.`
		);
		await assertThumbContained(track, ".cn-context-menu-switch-thumb", `${name} context switch`);
		const offset = await track.evaluate((element) => {
			const thumb = element.querySelector(".cn-context-menu-switch-thumb");
			return new DOMMatrix(getComputedStyle(thumb).transform).m41;
		});
		const expectedOffset = checked ? (name === "rtl" ? -10 : 10) : 0;
		assert(
			offset === expectedOffset,
			`${name} context switch thumb position does not reflect checked=${checked}.`
		);
		await item.click();
	}
}

async function catalogSsr({ context, baseUrl }) {
	await runWorkers(catalogEntries, 8, async ({ slug }) => {
		const response = await context.request.get(`${baseUrl}/docs/components/${slug}`);
		assert(response.ok(), `${slug} returned ${response.status()}.`);
		const html = await response.text();
		assert(html.includes(`data-preview-slug="${slug}"`), `${slug} is absent from SSR HTML.`);
		assert(!html.includes("could not be loaded"), `${slug} SSR emitted an example error.`);
	});
}

async function catalogHydrate({ browser, baseUrl }) {
	await runWorkers(catalogEntries, 4, async ({ slug }) => {
		const context = await browser.newContext({ reducedMotion: "reduce" });
		const page = await context.newPage();
		try {
			await page.goto(`${baseUrl}/docs/components/${slug}`, { waitUntil: "networkidle" });
			await page.locator(`[data-preview-slug="${slug}"]`).waitFor();
			const codeTab = page.getByRole("tab", { name: "Code" });
			await codeTab.click();
			assert((await codeTab.getAttribute("aria-selected")) === "true", `${slug} did not hydrate.`);
			await page.getByRole("tab", { name: "Preview" }).click();
		} finally {
			await context.close();
		}
	});
}

async function catalogAxe({ page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "component-family fixture");
	assertNoBlockingAxeViolations(
		await blockingAxeViolations(page, { include: '[data-testid="native-form-family"]' }),
		"form-control fixture group"
	);
	assertNoBlockingAxeViolations(
		await blockingAxeViolations(page, {
			include: '[data-testid="number-field-a11y-states"]',
		}),
		"Number Field invalid, disabled, and Field-labelled states"
	);

	await page.getByTestId("dialog-trigger").click();
	const dialogPopup = page.locator('[data-slot="dialog-popup"]');
	await dialogPopup.waitFor();
	await waitForAnimations(dialogPopup);
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "open modal fixture");
	await page.keyboard.press("Escape");
	await dialogPopup.waitFor({ state: "hidden" });

	await page.getByTestId("menu-trigger").click();
	const menuPopup = page.getByRole("menu").first();
	await menuPopup.waitFor();
	await waitForAnimations(menuPopup);
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "open Menu fixture");
	await page.keyboard.press("Escape");
	await menuPopup.waitFor({ state: "hidden" });

	const contextTrigger = page.getByTestId("context-menu-trigger");
	await contextTrigger.focus();
	await page.keyboard.press("ContextMenu");
	const contextMenu = page.locator('[data-slot="context-menu-popup"]');
	await contextMenu.waitFor();
	await waitForAnimations(contextMenu);
	const contextSubTrigger = page.getByRole("menuitem", { name: "Context choices" });
	await contextSubTrigger.focus();
	assert(
		await contextSubTrigger.evaluate((element) => element === document.activeElement),
		"Context Menu root autofocus did not settle before the submenu canary."
	);
	await page.keyboard.press("ArrowLeft");
	const contextSubmenu = page.getByRole("menu").nth(1);
	await contextSubmenu.waitFor();
	await waitForAnimations(contextSubmenu);
	assertNoBlockingAxeViolations(
		await blockingAxeViolations(page),
		"open Context Menu submenu fixture"
	);
	await page.keyboard.press("Escape");
	await page.keyboard.press("Escape");

	await page.evaluate(() => document.documentElement.classList.add("dark"));
	await page.evaluate(async () => {
		const finiteAnimations = document
			.getAnimations()
			.filter((animation) => animation.effect?.getTiming().iterations !== Infinity);
		await Promise.allSettled(finiteAnimations.map((animation) => animation.finished));
	});
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "dark component-family fixture");
	await page.evaluate(() => document.documentElement.classList.remove("dark"));
}

const modalConfigurations = Object.freeze({
	dialog: {
		popupSlot: "dialog-popup",
		overlaySlot: "dialog-overlay",
		portal: "selector",
		cancellable: true,
	},
	"alert-dialog": {
		popupSlot: "alert-dialog-popup",
		overlaySlot: "alert-dialog-overlay",
		portal: "body",
		cancellable: false,
	},
	sheet: {
		popupSlot: "sheet-popup",
		overlaySlot: "sheet-overlay",
		portal: "element",
		cancellable: true,
	},
	drawer: {
		popupSlot: "drawer-popup",
		overlaySlot: "drawer-overlay",
		portal: "inline",
		cancellable: true,
	},
	"command-dialog": {
		popupSlot: "command-dialog-popup",
		overlaySlot: "command-dialog-overlay",
		portal: "body",
		cancellable: true,
	},
});

async function assertModalPortal(page, name, popup, portal) {
	if (portal === "selector") {
		assert(
			(await page
				.getByTestId("selector-portal-host")
				.locator(`[data-slot="${name}-popup"]`)
				.count()) === 1,
			`${name} did not use its selector portal target.`
		);
		return;
	}
	if (portal === "element") {
		assert(
			(await page
				.getByTestId("element-portal-host")
				.locator(`[data-slot="${name}-popup"]`)
				.count()) === 1,
			`${name} did not use its Element portal target.`
		);
		return;
	}
	if (portal === "inline") {
		const isInline = await popup.evaluate(
			(element, fixtureName) => Boolean(element.closest(`[data-testid="${fixtureName}-fixture"]`)),
			name
		);
		assert(isInline, `${name} portalProps.disabled did not render inline.`);
		return;
	}
	const isOutsideFixture = await popup.evaluate(
		(element, fixtureName) => !element.closest(`[data-testid="${fixtureName}-fixture"]`),
		name
	);
	assert(isOutsideFixture, `${name} did not use the default body portal.`);
}

async function modalTransition(
	page,
	name,
	trigger,
	popup,
	expectedOpenChanges,
	expectedCompletedChanges
) {
	await trigger.click();
	await popup.waitFor();
	await waitForFixtureState(
		page,
		`${name}-state`,
		`open:${expectedOpenChanges}:${expectedCompletedChanges}`
	);
}

async function exerciseModal({ browser, page, baseUrl }, name) {
	const configuration = modalConfigurations[name];
	await gotoFixture(page, baseUrl);
	const trigger = page.getByTestId(`${name}-trigger`);
	const popup = page.locator(`[data-slot="${configuration.popupSlot}"]`);
	const overlay = page.locator(`[data-slot="${configuration.overlaySlot}"]`);
	let openChanges = 0;
	let completedChanges = 0;

	if (configuration.cancellable) {
		await page.getByTestId(`${name}-prevent-outside`).click();
		openChanges += 1;
		await modalTransition(page, name, trigger, popup, openChanges, completedChanges);
		await assertModalPortal(page, name, popup, configuration.portal);
		await popup.click({ position: { x: 20, y: name === "drawer" ? 56 : 20 } });
		await waitForFixtureState(page, `${name}-state`, `open:${openChanges}:${completedChanges}`);
		await overlay.click({ position: { x: 6, y: 6 } });
		await waitForFixtureState(page, `${name}-state`, `open:${openChanges}:${completedChanges}`);
		await page.keyboard.press("Escape");
		await popup.waitFor({ state: "hidden" });
		openChanges += 1;
		completedChanges += 1;
		await waitForFixtureState(page, `${name}-state`, `closed:${openChanges}:${completedChanges}`);
		assert(
			await trigger.evaluate((element) => element === document.activeElement),
			`${name} did not restore focus after Escape.`
		);
		await page.getByTestId(`${name}-prevent-outside`).click();
	}

	openChanges += 1;
	await modalTransition(page, name, trigger, popup, openChanges, completedChanges);
	await assertModalPortal(page, name, popup, configuration.portal);
	await popup.click({ position: { x: 20, y: name === "drawer" ? 56 : 20 } });
	await waitForFixtureState(page, `${name}-state`, `open:${openChanges}:${completedChanges}`);
	await overlay.click({ position: { x: 6, y: 6 } });
	await popup.waitFor({ state: "hidden" });
	openChanges += 1;
	completedChanges += 1;
	await waitForFixtureState(page, `${name}-state`, `closed:${openChanges}:${completedChanges}`);
	assert(
		await trigger.evaluate((element) => element === document.activeElement),
		`${name} did not restore focus after backdrop dismissal.`
	);

	openChanges += 1;
	await modalTransition(page, name, trigger, popup, openChanges, completedChanges);
	await page.keyboard.press("Escape");
	await popup.waitFor({ state: "hidden" });
	openChanges += 1;
	completedChanges += 1;
	await waitForFixtureState(page, `${name}-state`, `closed:${openChanges}:${completedChanges}`);
	assert(
		await trigger.evaluate((element) => element === document.activeElement),
		`${name} did not restore focus after its final Escape.`
	);

	const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
	try {
		const mobilePage = await mobileContext.newPage();
		await gotoFixture(mobilePage, baseUrl);
		const mobileTrigger = mobilePage.getByTestId(`${name}-trigger`);
		await mobileTrigger.click();
		const mobilePopup = mobilePage.locator(`[data-slot="${configuration.popupSlot}"]`);
		await mobilePopup.waitFor();
		await waitForAnimations(mobilePopup);
		await assertIntersectsViewport(mobilePage, mobilePopup, `${name} mobile popup`);
		await mobilePage
			.locator(`[data-slot="${configuration.overlaySlot}"]`)
			.click({ position: { x: 4, y: 4 } });
		await mobilePopup.waitFor({ state: "hidden" });
		assert(
			await mobileTrigger.evaluate((element) => element === document.activeElement),
			`${name} mobile backdrop dismissal did not restore focus.`
		);
		await assertNoDocumentOverflow(mobilePage, `${name} mobile path`);
	} finally {
		await mobileContext.close();
	}
}

async function dialogModal(arguments_) {
	await exerciseModal(arguments_, "dialog");
	const { browser, page, baseUrl } = arguments_;
	await gotoFixture(page, baseUrl);
	await page.getByTestId("dialog-trigger").click();
	const dialogPopup = page.locator('[data-slot="dialog-popup"]');
	await dialogPopup.waitFor();
	await waitForAnimations(dialogPopup);
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "open Dialog");
	await page.keyboard.press("Escape");

	const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
	try {
		const reducedPage = await reducedContext.newPage();
		await gotoFixture(reducedPage, baseUrl);
		const trigger = reducedPage.getByTestId("dialog-trigger");
		await trigger.click();
		await reducedPage.locator('[data-slot="dialog-popup"]').waitFor();
		await reducedPage.keyboard.press("Escape");
		await reducedPage.locator('[data-slot="dialog-popup"]').waitFor({ state: "hidden" });
		assert(
			await trigger.evaluate((element) => element === document.activeElement),
			"Reduced-motion Dialog did not close and restore focus."
		);
	} finally {
		await reducedContext.close();
	}
}

async function alertDialogModal(arguments_) {
	await exerciseModal(arguments_, "alert-dialog");
}

async function sheetModal(arguments_) {
	await exerciseModal(arguments_, "sheet");
}

async function drawerModal(arguments_) {
	await exerciseModal(arguments_, "drawer");
	const { browser, page, baseUrl } = arguments_;
	const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
	try {
		const reducedPage = await reducedContext.newPage();
		await gotoFixture(reducedPage, baseUrl);
		await reducedPage.getByTestId("drawer-trigger").click();
		const reducedDrawer = reducedPage.locator('[data-slot="drawer-popup"]');
		await reducedDrawer.waitFor();
		const reducedTransition = await reducedDrawer.evaluate(
			(element) => getComputedStyle(element).transitionProperty
		);
		assert(
			reducedTransition === "none",
			`Drawer retained transitions under reduced motion: ${reducedTransition}`
		);
		await reducedPage.keyboard.press("Escape");
		await reducedDrawer.waitFor({ state: "hidden" });
	} finally {
		await reducedContext.close();
	}

	await gotoFixture(page, baseUrl);
	await page.getByTestId("drawer-trigger").click();
	const drawer = page.locator('[data-slot="drawer-popup"]');
	const handle = page.getByTestId("drawer-handle");
	const settleDrawer = () =>
		drawer.evaluate((element) =>
			Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => {})))
		);
	await drawer.waitFor();
	await settleDrawer();
	const bounds = await handle.boundingBox();
	assert(bounds, "Drawer handle has no browser geometry.");
	await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
	await page.mouse.down();
	await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 24);
	await handle.evaluate((element) => {
		element.dispatchEvent(
			new PointerEvent("pointercancel", { bubbles: true, pointerId: 1, pointerType: "mouse" })
		);
	});
	await page.mouse.up();
	assert(
		(await drawer.getAttribute("data-state")) === "open",
		"Canceling a Drawer drag unexpectedly closed it."
	);
	const handleBounds = await handle.boundingBox();
	assert(handleBounds, "Drawer handle has no browser geometry after cancellation.");
	const handleX = handleBounds.x + handleBounds.width / 2;
	const handleY = handleBounds.y + handleBounds.height / 2;
	await page.mouse.move(handleX, handleY);
	await page.mouse.down();
	await page.mouse.move(handleX, handleY + 12);
	await page.mouse.up();
	assert(
		(await drawer.getAttribute("data-state")) === "open",
		"A short, fast Drawer gesture was mistaken for a dismissal flick."
	);
	const wrongAxisHandleBounds = await handle.boundingBox();
	assert(wrongAxisHandleBounds, "Drawer handle has no browser geometry before cross-axis drag.");
	const wrongAxisX = wrongAxisHandleBounds.x + wrongAxisHandleBounds.width / 2;
	const wrongAxisY = wrongAxisHandleBounds.y + wrongAxisHandleBounds.height / 2;
	await page.mouse.move(wrongAxisX, wrongAxisY);
	await page.mouse.down();
	await page.mouse.move(wrongAxisX + 100, wrongAxisY);
	const crossAxisTransform = await drawer.evaluate((element) => element.style.transform);
	assert(
		crossAxisTransform === "translateY(0px)",
		`A bottom Drawer tracked cross-axis movement instead of staying on its vertical axis: ${crossAxisTransform}`
	);
	await page.mouse.up();
	assert(
		(await drawer.getAttribute("data-state")) === "open",
		"A horizontal cross-axis gesture unexpectedly dismissed a bottom Drawer."
	);
	const settledHandleBounds = await handle.boundingBox();
	assert(settledHandleBounds, "Drawer handle has no browser geometry before dismissal drag.");
	const dismissX = settledHandleBounds.x + settledHandleBounds.width / 2;
	const dismissY = settledHandleBounds.y + settledHandleBounds.height / 2;
	await page.mouse.move(dismissX, dismissY);
	await page.mouse.down();
	await page.mouse.move(dismissX, dismissY + 100);
	await page.mouse.up();
	await drawer.waitFor({ state: "hidden" });
	await page.getByTestId("drawer-trigger").click();
	await drawer.waitFor({ state: "visible" });
	await settleDrawer();
	const reopenedHandleBounds = await handle.boundingBox();
	assert(reopenedHandleBounds, "Drawer handle has no browser geometry after reopening.");
	const reopenedHandleX = reopenedHandleBounds.x + reopenedHandleBounds.width / 2;
	const reopenedHandleY = reopenedHandleBounds.y + reopenedHandleBounds.height / 2;
	await page.mouse.move(reopenedHandleX, reopenedHandleY);
	await page.mouse.down();
	await page.mouse.move(reopenedHandleX, reopenedHandleY + 24);
	await page.keyboard.press("Escape");
	await page.mouse.up();
	await drawer.waitFor({ state: "hidden" });

	await page.getByTestId("right-drawer-trigger").click();
	const rightDrawer = page.getByTestId("right-drawer-popup");
	const rightHandle = page.getByTestId("right-drawer-handle");
	await rightDrawer.waitFor({ state: "visible" });
	await waitForAnimations(rightDrawer);
	const rightHandleBounds = await rightHandle.boundingBox();
	assert(rightHandleBounds, "Right Drawer handle has no browser geometry.");
	const rightHandleX = rightHandleBounds.x + rightHandleBounds.width / 2;
	const rightHandleY = rightHandleBounds.y + rightHandleBounds.height / 2;
	await page.mouse.move(rightHandleX, rightHandleY);
	await page.mouse.down();
	await page.mouse.move(rightHandleX - 100, rightHandleY);
	const inwardRightDragState = await rightDrawer.evaluate((element) => ({
		dragging: element.hasAttribute("data-dragging"),
		transform: element.style.transform,
	}));
	assert(
		inwardRightDragState.dragging &&
			inwardRightDragState.transform.startsWith("translateX(-") &&
			inwardRightDragState.transform !== "translateX(-100px)",
		`Right Drawer did not damp inward horizontal movement: ${JSON.stringify(inwardRightDragState)}`
	);
	await page.mouse.up();
	assert(
		(await rightDrawer.getAttribute("data-state")) === "open",
		"Dragging a right Drawer inward unexpectedly dismissed it."
	);

	const outwardHandleBounds = await rightHandle.boundingBox();
	assert(outwardHandleBounds, "Right Drawer handle has no browser geometry before outward drag.");
	const outwardHandleX = outwardHandleBounds.x + outwardHandleBounds.width / 2;
	const outwardHandleY = outwardHandleBounds.y + outwardHandleBounds.height / 2;
	await page.mouse.move(outwardHandleX, outwardHandleY);
	await page.mouse.down();
	await page.mouse.move(outwardHandleX + 100, outwardHandleY);
	const outwardRightDragState = await rightDrawer.evaluate((element) => element.style.transform);
	assert(
		outwardRightDragState === "translateX(100px)",
		`Right Drawer did not track outward horizontal movement: ${outwardRightDragState}`
	);
	await page.mouse.up();
	await rightDrawer.waitFor({ state: "hidden" });

	await page.getByTestId("right-drawer-trigger").click();
	await rightDrawer.waitFor({ state: "visible" });
	await waitForAnimations(rightDrawer);
	await rightDrawer.evaluate((element) => {
		element.style.width = "10rem";
	});
	const narrowRightHandleBounds = await rightHandle.boundingBox();
	assert(narrowRightHandleBounds, "Narrow right Drawer handle has no browser geometry.");
	const narrowRightHandleX = narrowRightHandleBounds.x + narrowRightHandleBounds.width / 2;
	const narrowRightHandleY = narrowRightHandleBounds.y + narrowRightHandleBounds.height / 2;
	await page.mouse.move(narrowRightHandleX, narrowRightHandleY);
	await page.mouse.down();
	await page.mouse.move(narrowRightHandleX + 60, narrowRightHandleY, { steps: 6 });
	await page.waitForTimeout(125);
	await page.mouse.up();
	await rightDrawer.waitFor({ state: "hidden" });

	await page.evaluate(() => {
		document.documentElement.dir = "rtl";
	});
	await page.getByTestId("right-drawer-trigger").click();
	await rightDrawer.waitFor({ state: "visible" });
	await waitForAnimations(rightDrawer);
	const rtlRightBounds = await rightDrawer.boundingBox();
	assert(rtlRightBounds, "RTL right Drawer has no browser geometry.");
	assert(
		rtlRightBounds.x + rtlRightBounds.width > 1440 * 0.65,
		`A physical right Drawer moved to the left in RTL: ${JSON.stringify(rtlRightBounds)}`
	);
	const rtlHandleBounds = await rightHandle.boundingBox();
	assert(rtlHandleBounds, "RTL right Drawer handle has no browser geometry.");
	const rtlHandleX = rtlHandleBounds.x + rtlHandleBounds.width / 2;
	const rtlHandleY = rtlHandleBounds.y + rtlHandleBounds.height / 2;
	await page.mouse.move(rtlHandleX, rtlHandleY);
	await page.mouse.down();
	await page.mouse.move(rtlHandleX + 100, rtlHandleY);
	const rtlOutwardTransform = await rightDrawer.evaluate((element) => element.style.transform);
	assert(
		rtlOutwardTransform === "translateX(100px)",
		`RTL right Drawer did not track physical outward movement: ${rtlOutwardTransform}`
	);
	await page.mouse.up();
	await rightDrawer.waitFor({ state: "hidden" });
	await page.evaluate(() => {
		document.documentElement.dir = "ltr";
	});

	const scrollContext = await browser.newContext({
		viewport: { width: 390, height: 844 },
		deviceScaleFactor: 1,
		hasTouch: true,
		isMobile: true,
	});
	try {
		const scrollPage = await scrollContext.newPage();
		await gotoFixture(scrollPage, baseUrl);
		await scrollPage.getByTestId("drawer-trigger").click();
		const scrollDrawer = scrollPage.locator('[data-slot="drawer-popup"]');
		await scrollDrawer.waitFor({ state: "visible" });
		await waitForAnimations(scrollDrawer);
		const scrollRegion = scrollPage.getByTestId("drawer-scroll-region");
		const scrollBounds = await scrollRegion.boundingBox();
		assert(scrollBounds, "Drawer scroll region has no mobile-sized browser geometry.");
		const x = scrollBounds.x + scrollBounds.width / 2;
		const startY = scrollBounds.y + scrollBounds.height * 0.75;
		await scrollPage.mouse.move(x, startY);
		await scrollPage.mouse.wheel(0, 160);
		await scrollPage.waitForFunction(
			() => document.querySelector('[data-testid="drawer-scroll-region"]')?.scrollTop > 0
		);
		assert(
			(await scrollDrawer.getAttribute("data-state")) === "open",
			"Scrolling Drawer content started a dismiss gesture."
		);
		await scrollRegion.evaluate((element) => {
			element.scrollTop = 0;
		});
		await scrollPage.waitForFunction(
			() => document.querySelector('[data-testid="drawer-scroll-region"]')?.scrollTop === 0
		);
		const touch = await scrollContext.newCDPSession(scrollPage);
		const touchX = Math.round(scrollBounds.x + scrollBounds.width / 2);
		const touchStartY = Math.round(scrollBounds.y + scrollBounds.height * 0.75);
		await touch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: touchX, y: touchStartY, id: 1 }],
		});
		for (let step = 1; step <= 6; step += 1) {
			await touch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: touchX, y: touchStartY - step * 24, id: 1 }],
			});
		}
		await touch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await touch.detach();
		await scrollPage.waitForFunction(
			() => document.querySelector('[data-testid="drawer-scroll-region"]')?.scrollTop > 0
		);
		assert(
			(await scrollDrawer.getAttribute("data-state")) === "open",
			"Touch-scrolling Drawer content dismissed the Drawer."
		);
		await scrollRegion.evaluate(async (element) => {
			let previous = element.scrollTop;
			let stableFrames = 0;
			for (let frame = 0; frame < 120 && stableFrames < 5; frame += 1) {
				await new Promise(requestAnimationFrame);
				const current = element.scrollTop;
				stableFrames = Math.abs(current - previous) < 0.5 ? stableFrames + 1 : 0;
				previous = current;
			}
		});
		const scrolledOffset = await scrollRegion.evaluate((element) => {
			element.scrollTop = 200;
			return element.scrollTop;
		});
		assert(
			scrolledOffset > 0,
			"Drawer content did not reach a scrollable offset for reverse scrolling."
		);
		const reverseScrollTouch = await scrollContext.newCDPSession(scrollPage);
		const reverseTouchX = Math.round(scrollBounds.x + scrollBounds.width / 2);
		const reverseTouchStartY = Math.round(scrollBounds.y + scrollBounds.height / 2);
		await reverseScrollTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: reverseTouchX, y: reverseTouchStartY, id: 4 }],
		});
		for (let step = 1; step <= 4; step += 1) {
			await reverseScrollTouch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: reverseTouchX, y: reverseTouchStartY + step * 20, id: 4 }],
			});
		}
		await reverseScrollTouch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await reverseScrollTouch.detach();
		const reverseScrollOffset = await scrollRegion.evaluate((element) => element.scrollTop);
		assert(
			reverseScrollOffset < scrolledOffset && reverseScrollOffset >= 0,
			`Touch-scrolling back toward the top of Drawer content did not scroll normally: ${reverseScrollOffset}`
		);
		assert(
			(await scrollDrawer.getAttribute("data-state")) === "open",
			"Reverse-scrolling Drawer content started a dismiss gesture."
		);
		const touchHandle = scrollPage.getByTestId("drawer-handle");
		const touchHandleBounds = await touchHandle.boundingBox();
		assert(touchHandleBounds, "Drawer handle has no mobile touch geometry.");
		const handleTouch = await scrollContext.newCDPSession(scrollPage);
		const handleTouchX = Math.round(touchHandleBounds.x + touchHandleBounds.width / 2);
		const handleTouchStartY = Math.round(touchHandleBounds.y + touchHandleBounds.height / 2);
		await handleTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: handleTouchX, y: handleTouchStartY, id: 2 }],
		});
		for (let step = 1; step <= 6; step += 1) {
			await handleTouch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: handleTouchX + step * 20, y: handleTouchStartY, id: 2 }],
			});
		}
		const crossAxisTouchTransform = await scrollDrawer.evaluate(
			(element) => element.style.transform
		);
		assert(
			crossAxisTouchTransform === "translateY(0px)",
			`A mobile cross-axis gesture moved a bottom Drawer: ${crossAxisTouchTransform}`
		);
		await handleTouch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await scrollDrawer.waitFor({ state: "visible" });
		assert(
			(await scrollDrawer.getAttribute("data-state")) === "open",
			"A horizontal mobile touch gesture on a bottom Drawer handle triggered the close button."
		);

		await handleTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: handleTouchX, y: handleTouchStartY, id: 3 }],
		});
		for (let step = 1; step <= 6; step += 1) {
			await handleTouch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: handleTouchX, y: handleTouchStartY + step * 20, id: 3 }],
			});
		}
		await handleTouch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await handleTouch.detach();
		await scrollDrawer.waitFor({ state: "hidden" });

		await scrollPage.locator("html").evaluate((element) => {
			element.dir = "rtl";
		});
		const rightDrawerTrigger = scrollPage.getByTestId("right-drawer-trigger");
		await rightDrawerTrigger.click();
		const mobileRightDrawer = scrollPage.getByTestId("right-drawer-popup");
		await mobileRightDrawer.waitFor({ state: "visible" });
		await waitForAnimations(mobileRightDrawer);
		await mobileRightDrawer.evaluate((element) => {
			element.style.width = "280px";
		});
		const rightDrawerBounds = await mobileRightDrawer.boundingBox();
		assert(rightDrawerBounds, "Right Drawer has no mobile layout bounds in RTL.");
		assert(
			rightDrawerBounds.x + rightDrawerBounds.width >= 366 &&
				rightDrawerBounds.x + rightDrawerBounds.width <= 382,
			`RTL moved a physical right Drawer away from the right edge: ${JSON.stringify(rightDrawerBounds)}`
		);
		const mobileRightHandle = scrollPage.getByTestId("right-drawer-handle");
		const mobileRightHandleBounds = await mobileRightHandle.boundingBox();
		assert(mobileRightHandleBounds, "Right Drawer handle has no mobile touch geometry.");
		const mobileRightHandleX = Math.round(
			mobileRightHandleBounds.x + mobileRightHandleBounds.width / 2
		);
		const mobileRightHandleY = Math.round(
			mobileRightHandleBounds.y + mobileRightHandleBounds.height / 2
		);
		const rightTouch = await scrollContext.newCDPSession(scrollPage);
		await mobileRightHandle.evaluate((element) => {
			element.addEventListener(
				"gotpointercapture",
				(event) => {
					element.dataset.testCapturedPointerId = String(event.pointerId);
				},
				{ once: true }
			);
		});
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: mobileRightHandleX, y: mobileRightHandleY, id: 5 }],
		});
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchMove",
			touchPoints: [{ x: mobileRightHandleX + 30, y: mobileRightHandleY, id: 5 }],
		});
		const capturedTouchPointer = await mobileRightHandle.getAttribute(
			"data-test-captured-pointer-id"
		);
		assert(capturedTouchPointer, "Mobile Drawer did not capture the touch pointer.");
		assert(
			(await mobileRightDrawer.evaluate((element) => element.style.transform)) ===
				"translateX(30px)",
			"Mobile Drawer did not track the touch before capture loss."
		);
		await mobileRightHandle.evaluate((element, pointerId) => {
			element.dispatchEvent(
				new PointerEvent("lostpointercapture", {
					bubbles: true,
					pointerId: Number(pointerId),
					pointerType: "touch",
				})
			);
			if (element.hasPointerCapture(Number(pointerId))) {
				element.releasePointerCapture(Number(pointerId));
			}
		}, capturedTouchPointer);
		await waitForAnimations(mobileRightDrawer);
		const captureLossState = await mobileRightDrawer.evaluate((element) => ({
			state: element.getAttribute("data-state"),
			dragging: element.hasAttribute("data-dragging"),
			transform: element.style.transform,
		}));
		assert(
			captureLossState.state === "open" &&
				!captureLossState.dragging &&
				captureLossState.transform === "",
			`Losing mobile pointer capture did not reset the drag while keeping the Drawer open: ${JSON.stringify(captureLossState)}`
		);
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		assert(
			(await mobileRightDrawer.getAttribute("data-state")) === "open" &&
				!(await mobileRightDrawer.getAttribute("data-dragging")) &&
				(await mobileRightDrawer.evaluate((element) => element.style.transform)) === "",
			"Ending a touch after pointer capture loss dismissed the Drawer or left a stale drag."
		);

		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: mobileRightHandleX, y: mobileRightHandleY, id: 6 }],
		});
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchMove",
			touchPoints: [{ x: mobileRightHandleX + 30, y: mobileRightHandleY, id: 6 }],
		});
		assert(
			(await mobileRightDrawer.evaluate((element) => element.style.transform)) ===
				"translateX(30px)",
			"Mobile Drawer did not track the touch before cancellation."
		);
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchCancel",
			touchPoints: [],
		});
		await waitForAnimations(mobileRightDrawer);
		assert(
			(await mobileRightDrawer.getAttribute("data-state")) === "open" &&
				!(await mobileRightDrawer.getAttribute("data-dragging")) &&
				(await mobileRightDrawer.evaluate((element) => element.style.transform)) === "",
			"Canceling a real mobile Drawer touch did not reset the gesture while leaving the drawer open."
		);

		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: mobileRightHandleX, y: mobileRightHandleY, id: 7 }],
		});
		for (let step = 1; step <= 6; step += 1) {
			await rightTouch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: mobileRightHandleX - step * 16, y: mobileRightHandleY, id: 7 }],
			});
		}
		const inwardMobileTransform = await mobileRightDrawer.evaluate(
			(element) => element.style.transform
		);
		assert(
			inwardMobileTransform.startsWith("translateX(-") &&
				inwardMobileTransform !== "translateX(-96px)",
			`Mobile inward right-Drawer touch was not damped: ${inwardMobileTransform}`
		);
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await mobileRightDrawer.waitFor({ state: "visible" });
		assert(
			(await mobileRightDrawer.getAttribute("data-state")) === "open",
			"An inward mobile touch gesture unexpectedly dismissed the right Drawer."
		);

		const outwardMobileHandleBounds = await mobileRightHandle.boundingBox();
		assert(outwardMobileHandleBounds, "Right Drawer handle lost its mobile touch geometry.");
		const outwardMobileX = Math.round(
			outwardMobileHandleBounds.x + outwardMobileHandleBounds.width / 2
		);
		const outwardMobileY = Math.round(
			outwardMobileHandleBounds.y + outwardMobileHandleBounds.height / 2
		);
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: outwardMobileX, y: outwardMobileY, id: 8 }],
		});
		for (let step = 1; step <= 6; step += 1) {
			await rightTouch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: outwardMobileX + step * 16, y: outwardMobileY, id: 8 }],
			});
		}
		assert(
			(await mobileRightDrawer.evaluate((element) => element.style.transform)) ===
				"translateX(96px)",
			"Mobile outward right-Drawer touch did not track the physical exit direction."
		);
		await rightTouch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await rightTouch.detach();
		await mobileRightDrawer.waitFor({ state: "hidden" });
	} finally {
		await scrollContext.close();
	}

	const outerTrigger = page.getByTestId("drawer-trigger");
	const getScrollLockState = () =>
		page.evaluate(() => ({
			body: getComputedStyle(document.body).overflow,
			html: getComputedStyle(document.documentElement).overflow,
		}));
	await page.waitForFunction(() => document.body.style.overflow !== "hidden");
	const unlockedScrollState = await getScrollLockState();
	await outerTrigger.click();
	await drawer.waitFor({ state: "visible" });
	const lockedScrollState = await getScrollLockState();
	assert(
		JSON.stringify(lockedScrollState) !== JSON.stringify(unlockedScrollState),
		`Opening the modal Drawer did not lock document scrolling: ${JSON.stringify({ unlockedScrollState, lockedScrollState })}`
	);
	const nestedTrigger = page.getByTestId("nested-drawer-trigger");
	await nestedTrigger.click();
	const deeplyNestedTrigger = page.getByTestId("deeply-nested-drawer-trigger");
	await deeplyNestedTrigger.click();
	const drawerPopups = page.locator('[data-slot="drawer-popup"]');
	assert(
		(await drawerPopups.count()) === 3,
		"Opening a third-level nested Drawer did not show all three dialogs."
	);
	const drawerOverlays = page.locator('[data-slot="drawer-overlay"]');
	assert(
		(await drawerOverlays.count()) === 3,
		"Opening a third-level nested Drawer did not show all three backdrops."
	);
	await drawerOverlays.nth(2).click({ position: { x: 10, y: 10 } });
	await drawerPopups.nth(2).waitFor({ state: "hidden" });
	assert(
		(await drawerPopups.nth(0).getAttribute("data-state")) === "open" &&
			(await drawerPopups.nth(1).getAttribute("data-state")) === "open",
		"Clicking the deepest Drawer backdrop also closed a parent Drawer."
	);
	assert(
		await deeplyNestedTrigger.evaluate((element) => element === document.activeElement),
		"Deepest Drawer backdrop dismissal did not restore focus to its trigger."
	);
	assert(
		JSON.stringify(await getScrollLockState()) === JSON.stringify(lockedScrollState),
		"Closing the deepest Drawer released the parent Drawer scroll lock."
	);
	await deeplyNestedTrigger.click();
	await drawerPopups.nth(2).waitFor({ state: "visible" });
	await page.keyboard.press("Escape");
	await drawerPopups.nth(2).waitFor({ state: "hidden" });
	assert(
		(await drawerPopups.nth(0).getAttribute("data-state")) === "open" &&
			(await drawerPopups.nth(1).getAttribute("data-state")) === "open",
		"Escape from the deepest Drawer also closed a parent Drawer."
	);
	assert(
		await deeplyNestedTrigger.evaluate((element) => element === document.activeElement),
		"Closing the deepest Drawer did not restore focus to its trigger."
	);
	await page.keyboard.press("Escape");
	await drawerPopups.nth(1).waitFor({ state: "hidden" });
	assert(
		(await drawerPopups.nth(0).getAttribute("data-state")) === "open",
		"Escape from the middle Drawer also closed its parent."
	);
	assert(
		await nestedTrigger.evaluate((element) => element === document.activeElement),
		"Closing the middle Drawer did not restore focus to its trigger."
	);
	await page.keyboard.press("Escape");
	await drawer.waitFor({ state: "hidden" });
	assert(
		await outerTrigger.evaluate((element) => element === document.activeElement),
		"Closing the parent Drawer did not restore focus to its trigger."
	);
	await page.waitForFunction(
		(unlockedState) =>
			JSON.stringify({
				body: getComputedStyle(document.body).overflow,
				html: getComputedStyle(document.documentElement).overflow,
			}) === JSON.stringify(unlockedState),
		unlockedScrollState
	);
	assert(
		JSON.stringify(await getScrollLockState()) === JSON.stringify(unlockedScrollState),
		"Closing the final Drawer did not restore the original document scroll state."
	);
}

async function commandDialogModal(arguments_) {
	await exerciseModal(arguments_, "command-dialog");
}

async function floatingBehavior({ browser, page, baseUrl }) {
	await gotoFixture(page, baseUrl);

	const popoverTrigger = page.getByTestId("popover-trigger");
	await popoverTrigger.click();
	const popover = page.locator('[data-slot="popover-popup"]');
	await popover.waitFor();
	const popoverOrigin = await popover.evaluate(
		(element) => getComputedStyle(element).transformOrigin
	);
	assert(
		Boolean(popoverOrigin) && popoverOrigin !== "0px 0px",
		`Unexpected popover transform-origin: ${popoverOrigin}`
	);
	assert(
		(await page
			.getByTestId("selector-portal-host")
			.locator('[data-slot="popover-popup"]')
			.count()) === 1,
		"Popover did not use its selector portal target."
	);
	await page.getByTestId("popover-action").click();
	await waitForFixtureState(page, "popover-state", "open");
	await page.keyboard.press("Escape");
	await popover.waitFor({ state: "hidden" });
	assert(
		await popoverTrigger.evaluate((element) => element === document.activeElement),
		"Popover did not restore trigger focus."
	);

	const tooltipTrigger = page.getByTestId("tooltip-trigger");
	await tooltipTrigger.focus();
	const tooltip = page.getByRole("tooltip");
	await tooltip.waitFor();
	await page.keyboard.press("Escape");
	await tooltip.waitFor({ state: "hidden" });
	assert(
		await tooltipTrigger.evaluate((element) => element === document.activeElement),
		"Tooltip moved focus away from its trigger."
	);

	const previewTrigger = page.getByTestId("preview-card-trigger");
	await previewTrigger.focus();
	const preview = page.locator('[data-slot="preview-card-popup"]');
	await preview.waitFor();
	assert(
		(await page
			.getByTestId("element-portal-host")
			.locator('[data-slot="preview-card-popup"]')
			.count()) === 1,
		"Preview Card did not use its Element portal target."
	);
	await page.keyboard.press("Escape");
	await preview.waitFor({ state: "hidden" });

	const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
	try {
		const reducedPage = await reducedContext.newPage();
		await gotoFixture(reducedPage, baseUrl);
		await reducedPage.getByTestId("popover-trigger").click();
		const reducedPopover = reducedPage.locator('[data-slot="popover-popup"]');
		await reducedPopover.waitFor();
		const reducedMotionStyle = await reducedPopover.evaluate((element) => {
			const style = getComputedStyle(element);
			return {
				transitionProperty: style.transitionProperty,
				transform: style.transform,
			};
		});
		assert(
			reducedMotionStyle.transitionProperty === "opacity" &&
				["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(reducedMotionStyle.transform),
			`Expected reduced-motion popover opacity-only transition without transform, got ${JSON.stringify(reducedMotionStyle)}.`
		);
		await reducedPage.keyboard.press("Escape");
		await reducedPopover.waitFor({ state: "hidden" });
	} finally {
		await reducedContext.close();
	}
}

async function menuBehavior({ page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	const trigger = page.getByTestId("menu-trigger");
	await trigger.click();
	const menu = page.getByRole("menu").first();
	await menu.waitFor();
	await waitForAnimations(menu);
	assert(
		(await page.getByTestId("selector-portal-host").getByRole("menu").count()) === 1,
		"Menu did not use its selector portal target."
	);

	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("ArrowDown");
	const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
	assert(
		focusedText?.includes("Bravo action"),
		"Menu arrow navigation did not skip disabled item."
	);
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "open Menu");

	const subTrigger = page.getByRole("menuitem", { name: "More actions" });
	await subTrigger.focus();
	await page.keyboard.press("ArrowRight");
	await page.getByRole("menuitem", { name: "Nested action" }).waitFor();
	await page.keyboard.press("ArrowLeft");
	assert(
		await subTrigger.evaluate((element) => element === document.activeElement),
		"Menu submenu did not restore focus to its trigger with ArrowLeft."
	);
	await page.keyboard.press("Escape");
	await menu.waitFor({ state: "hidden" });
	assert(
		await trigger.evaluate((element) => element === document.activeElement),
		"Menu did not restore focus to its root trigger."
	);

	await trigger.click();
	await menu.waitFor();
	await waitForAnimations(menu);
	// Let the mounted focus scope finish its queued autofocus before selecting an item.
	await menu.evaluate(() => new Promise(requestAnimationFrame));
	await page.getByRole("menuitem", { name: "Bravo action" }).focus();
	await page.keyboard.press("Enter");
	await waitForFixtureState(page, "menu-state", "closed:bravo");
}

async function contextMenuBehavior({ browser, page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	await page.getByTestId("context-switch-ltr-trigger").click({ button: "right" });
	await page.getByTestId("context-switch-ltr").waitFor();
	await exerciseContextSwitch(page, "ltr");
	await page.keyboard.press("Escape");
	await page.getByTestId("context-switch-ltr").waitFor({ state: "hidden" });

	const trigger = page.getByTestId("context-menu-trigger");
	await trigger.focus();
	await page.keyboard.press("ContextMenu");
	const menu = page.getByRole("menu").first();
	await menu.waitFor();
	await waitForAnimations(menu);
	await exerciseContextSwitch(page, "rtl");
	await exerciseContextSwitch(page, "nested-ltr");
	await page.getByRole("menuitem", { name: "Alpha context action" }).focus();

	await page.keyboard.press("ArrowDown");
	const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
	assert(
		focusedText?.includes("Context flag"),
		"Context Menu keyboard navigation did not skip its disabled item."
	);

	const subTrigger = page.getByRole("menuitem", { name: "Context choices" });
	await subTrigger.focus();
	await page.keyboard.press("ArrowLeft");
	const submenu = page.getByRole("menu").nth(1);
	await submenu.waitFor();
	const triggerBounds = await subTrigger.boundingBox();
	const submenuBounds = await submenu.boundingBox();
	assert(
		triggerBounds && submenuBounds && submenuBounds.x < triggerBounds.x,
		"RTL Context Menu submenu did not open on the logical left."
	);
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "open Context Menu submenu");
	await page.keyboard.press("Escape");
	assert(
		await subTrigger.evaluate((element) => element === document.activeElement),
		"Context Menu submenu did not restore focus first."
	);
	await page.keyboard.press("Escape");
	await menu.waitFor({ state: "hidden" });
	assert(
		await trigger.evaluate((element) => element === document.activeElement),
		"Context Menu root did not restore target focus."
	);

	await trigger.click({ button: "right" });
	await menu.waitFor();
	await page.getByRole("menuitem", { name: "Context details link" }).click();
	await waitForFixtureState(page, "context-menu-state", "closed:link:false:alpha");
	assert(
		new URL(page.url()).hash === "#context-menu-state",
		"Context Menu link selection did not retain semantic navigation."
	);

	await trigger.click({ button: "right" });
	await menu.waitFor();
	await waitForAnimations(menu);
	await page.mouse.click(8, 8);
	await menu.waitFor({ state: "hidden" });

	const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
	try {
		const mobilePage = await mobileContext.newPage();
		await gotoFixture(mobilePage, baseUrl);
		const mobileTrigger = mobilePage.getByTestId("context-menu-trigger");
		await mobileTrigger.click({ button: "right" });
		const mobileMenu = mobilePage.getByRole("menu").first();
		await mobileMenu.waitFor();
		await assertIntersectsViewport(mobilePage, mobileMenu, "Context Menu mobile popup");
		await assertNoDocumentOverflow(mobilePage, "Context Menu mobile path");
	} finally {
		await mobileContext.close();
	}
}

async function listboxBehavior({ browser, page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	const select = page.getByRole("button", { name: "Select fixture", exact: true });
	await select.click();
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await waitForFixtureState(page, "listbox-state", "bravo:::");

	const multiple = page.getByRole("button", { name: "Multiple Select fixture" });
	await multiple.click();
	await page.getByRole("option", { name: "Alpha" }).click();
	await page.getByRole("option", { name: "Bravo" }).click();
	await page.keyboard.press("Escape");
	await waitForFixtureState(page, "listbox-state", "bravo:alpha,bravo::");

	const combobox = page.getByRole("combobox", { name: "Combobox fixture" });
	await combobox.pressSequentially("br");
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await page.waitForFunction(() =>
		document.querySelector('[data-testid="listbox-state"]')?.textContent?.trim().includes(":bravo:")
	);

	const autocomplete = page.getByRole("combobox", { name: "Autocomplete fixture" });
	await autocomplete.pressSequentially("ch");
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	await page.waitForFunction(() =>
		document
			.querySelector('[data-testid="listbox-state"]')
			?.textContent?.trim()
			.endsWith(":charlie")
	);

	assert(
		await page.getByRole("button", { name: "Disabled Select fixture" }).isDisabled(),
		"Disabled Select remains interactive."
	);

	const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
	try {
		const mobilePage = await mobileContext.newPage();
		await gotoFixture(mobilePage, baseUrl);
		await mobilePage.getByRole("button", { name: "Select fixture", exact: true }).click();
		const popup = mobilePage.locator('[data-slot="select-popup"]').first();
		await popup.waitFor();
		await assertIntersectsViewport(mobilePage, popup, "Select mobile popup");
		await assertNoDocumentOverflow(mobilePage, "Select mobile path");
	} finally {
		await mobileContext.close();
	}
}

async function choiceBehavior({ page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	for (const name of ["ltr", "rtl", "nested-ltr"]) {
		const root = page.getByTestId(`switch-${name}`);
		for (const checked of [true, false]) {
			assert(
				(await root.getAttribute("aria-checked")) === String(checked),
				`${name} Switch state mismatch.`
			);
			await assertThumbContained(root, '[data-slot="switch-thumb"]', `${name} Switch`);
			await root.click();
		}
	}

	const checkbox = page.getByRole("checkbox", { name: "Checkbox fixture", exact: true });
	await checkbox.focus();
	await page.keyboard.press("Space");
	assert(
		(await checkbox.getAttribute("data-state")) === "checked",
		"Checkbox Space binding failed."
	);

	const disabled = page.getByRole("checkbox", { name: "Disabled Checkbox fixture" });
	assert(await disabled.isDisabled(), "Disabled Checkbox is enabled.");

	const groupAlpha = page.getByRole("checkbox", { name: "Checkbox Group Alpha" });
	await groupAlpha.focus();
	await page.keyboard.press("Space");

	const switchControl = page.getByRole("switch", { name: "Switch fixture" });
	await switchControl.focus();
	await page.keyboard.press("Space");

	const alphaRadio = page.getByRole("radio", { name: "Alpha" });
	await alphaRadio.focus();
	await page.keyboard.press("ArrowDown");
	assert(
		(await page.evaluate(() => document.activeElement?.textContent?.trim())) === "Bravo",
		"Radio Group did not skip its disabled option."
	);

	const toggle = page.getByRole("button", { name: "Toggle fixture" });
	await toggle.focus();
	await page.keyboard.press("Space");
	const toggleAlpha = page.getByRole("button", { name: "Alpha" });
	await toggleAlpha.focus();
	await page.keyboard.press("Space");

	await page.waitForFunction(() => {
		const value = document.querySelector('[data-testid="choice-state"]')?.textContent?.trim();
		return value?.startsWith("true:alpha:true:bravo:true:alpha");
	});
}

async function disclosureBehavior({ page, baseUrl }) {
	await page.goto(baseUrl);
	await page.evaluate(() => localStorage.removeItem("coss-svelte-sidebar-browser-persistence"));
	await gotoFixture(page, baseUrl);
	const disclosure = page.getByTestId("disclosure-family");
	await page.waitForFunction(() => {
		const root = document.querySelector('[data-testid="disclosure-family"]');
		if (!root) return false;
		const accordions = [...root.querySelectorAll('[data-slot="accordion-content"]')];
		const collapsible = root.querySelector('[data-slot="collapsible-content"]');
		return (
			accordions.length === 2 &&
			accordions.every((el) => el.getBoundingClientRect().height < 1) &&
			collapsible !== null &&
			collapsible.getBoundingClientRect().height < 1
		);
	});

	const firstAccordion = disclosure.getByRole("button", { name: "First Accordion fixture" });
	await firstAccordion.click();
	await waitForFixtureState(page, "disclosure-state", "first:false:first:true");
	await page.waitForFunction(() => {
		const root = document.querySelector('[data-testid="disclosure-family"]');
		if (!root) return false;
		const accordions = [...root.querySelectorAll('[data-slot="accordion-content"]')];
		return (
			accordions.length === 2 &&
			accordions[0].getBoundingClientRect().height > 16 &&
			accordions[1].getBoundingClientRect().height < 1
		);
	});
	await firstAccordion.focus();
	await page.keyboard.press("ArrowDown");
	assert(
		(await page.evaluate(() => document.activeElement?.textContent?.trim()))?.includes(
			"Second Accordion fixture"
		),
		"Accordion arrow focus failed."
	);

	await disclosure.getByRole("button", { name: "Collapsible fixture" }).click();
	await waitForFixtureState(page, "disclosure-state", "first:true:first:true");
	await page.waitForFunction(() => {
		const root = document.querySelector('[data-testid="disclosure-family"]');
		const collapsible = root?.querySelector('[data-slot="collapsible-content"]');
		return Boolean(collapsible && collapsible.getBoundingClientRect().height > 16);
	});

	const firstTab = page.getByRole("tab", { name: "First Tab fixture" });
	await firstTab.focus();
	await page.keyboard.press("ArrowRight");
	await waitForFixtureState(page, "disclosure-state", "first:true:second:true");
	assert(
		(await page.getByRole("tab", { name: "Second Tab fixture" }).getAttribute("aria-selected")) ===
			"true",
		"Tabs arrow activation failed."
	);

	await page.getByRole("button", { name: "Toggle Sidebar" }).click();
	await waitForFixtureState(page, "disclosure-state", "first:true:second:false");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "collapsed",
		"Sidebar binding did not propagate."
	);
	assert(
		(await page.evaluate(() => localStorage.getItem("coss-svelte-sidebar-browser-persistence"))) ===
			"false",
		"Sidebar state was not persisted after a user toggle."
	);
	await page.reload({ waitUntil: "networkidle" });
	await page.waitForFunction(
		() =>
			document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
			"collapsed"
	);
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "collapsed",
		"Sidebar did not restore its persisted collapsed state after reload."
	);
	await page.evaluate(() => {
		const host = document.createElement("div");
		host.id = "sidebar-shortcut-shadow-host";
		const shadow = host.attachShadow({ mode: "open" });
		shadow.innerHTML = '<input aria-label="Shadow editor">';
		document.body.append(host);
		shadow.querySelector("input")?.focus();
	});
	await page.keyboard.press("Control+B");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "collapsed",
		"Sidebar shortcut intercepted Ctrl+B from an input inside an open Shadow DOM editor."
	);
	await page.evaluate(() => document.getElementById("sidebar-shortcut-shadow-host")?.remove());
	await page.keyboard.press("Control+B");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "expanded",
		"Sidebar shortcut stopped working after focus left the Shadow DOM editor."
	);
	await page.keyboard.press("Control+B");
	await page.evaluate(() => {
		const host = document.createElement("sidebar-shortcut-light-dom-shell");
		host.id = "sidebar-shortcut-light-dom-host";
		const button = document.createElement("button");
		button.textContent = "Regular light DOM control";
		host.append(button);
		document.body.append(host);
		button.focus();
	});
	await page.keyboard.press("Control+B");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "expanded",
		"Sidebar shortcut was suppressed by a light-DOM button inside a custom-element wrapper."
	);
	await page.evaluate(() => document.getElementById("sidebar-shortcut-light-dom-host")?.remove());
	await page.keyboard.press("Control+B");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "collapsed",
		"Sidebar shortcut did not resume after leaving the light-DOM custom-element wrapper."
	);
	await page.evaluate(() => {
		customElements.define(
			"sidebar-shortcut-closed-editor",
			class extends HTMLElement {
				constructor() {
					super();
					const shadow = this.attachShadow({ mode: "closed" });
					const input = document.createElement("input");
					shadow.append(input);
					this.focusEditor = () => input.focus();
				}
			}
		);
		const host = document.createElement("sidebar-shortcut-closed-editor");
		host.id = "sidebar-shortcut-closed-shadow-host";
		document.body.append(host);
		host.focusEditor();
	});
	assert(
		await page.evaluate(() =>
			document.getElementById("sidebar-shortcut-closed-shadow-host")?.matches(":focus-within")
		),
		"Closed Shadow DOM editor host did not report focus-within."
	);
	await page.keyboard.press("Control+B");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "collapsed",
		"Sidebar shortcut intercepted Ctrl+B from an editor inside a closed Shadow DOM root."
	);
	await page.evaluate(() =>
		document.getElementById("sidebar-shortcut-closed-shadow-host")?.remove()
	);
	await page.keyboard.press("Control+B");
	assert(
		(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "expanded",
		"Sidebar shortcut stopped working after focus left the closed Shadow DOM editor."
	);
	const peerPage = await page.context().newPage();
	try {
		await gotoFixture(peerPage, baseUrl);
		const peerSidebar = peerPage.getByLabel("Sidebar fixture");
		await peerPage.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"expanded"
		);
		for (const tab of [page, peerPage]) {
			await tab.evaluate(() => {
				const originalSetItem = Storage.prototype.setItem;
				window.__sidebarPersistenceWrites = 0;
				Storage.prototype.setItem = function (key, value) {
					if (key === "coss-svelte-sidebar-browser-persistence") {
						window.__sidebarPersistenceWrites += 1;
					}
					return originalSetItem.call(this, key, value);
				};
			});
		}
		await page.getByRole("button", { name: "Toggle Sidebar" }).click();
		await page.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"collapsed"
		);
		await peerPage.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"collapsed"
		);
		assert(
			(await peerSidebar.getAttribute("data-state")) === "collapsed",
			"Sidebar did not apply a persisted state change from another tab."
		);
		assert(
			(await page.evaluate(() => window.__sidebarPersistenceWrites)) === 1 &&
				(await peerPage.evaluate(() => window.__sidebarPersistenceWrites)) === 0,
			"A remote Sidebar state update echoed back to storage instead of applying once."
		);
		await peerPage.getByRole("button", { name: "Toggle Sidebar" }).click();
		await page.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"expanded"
		);
		assert(
			(await page.getByLabel("Sidebar fixture").getAttribute("data-state")) === "expanded",
			"Sidebar changes made in another tab were not synchronized."
		);
		assert(
			(await page.evaluate(() => window.__sidebarPersistenceWrites)) === 1 &&
				(await peerPage.evaluate(() => window.__sidebarPersistenceWrites)) === 1,
			"A remote Sidebar update caused a cross-tab storage write loop."
		);
		await page.getByRole("button", { name: "Toggle Sidebar" }).click();
		await page.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"collapsed"
		);
		await peerPage.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"collapsed"
		);
		await peerPage.evaluate(() =>
			localStorage.removeItem("coss-svelte-sidebar-browser-persistence")
		);
		await page.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"expanded"
		);
		await peerPage.waitForFunction(
			() =>
				document.querySelector('[aria-label="Sidebar fixture"]')?.getAttribute("data-state") ===
				"expanded"
		);
	} finally {
		await peerPage.close();
	}
	await page.evaluate(() => localStorage.removeItem("coss-svelte-sidebar-browser-persistence"));

	await page.setViewportSize({ width: 390, height: 844 });
	const mobileTrigger = page.getByRole("button", { name: "Toggle Sidebar" });
	await mobileTrigger.click();
	const mobileSheet = page.locator('[data-slot="sheet-popup"]');
	await mobileSheet.waitFor({ state: "visible" });
	assert(
		(await mobileSheet.getAttribute("aria-modal")) === "true",
		"The mobile Sidebar sheet did not expose modal dialog semantics."
	);
	await page.keyboard.press("Escape");
	await mobileSheet.waitFor({ state: "hidden" });
	assert(
		await mobileTrigger.evaluate((element) => element === document.activeElement),
		"Closing the mobile Sidebar with Escape did not restore focus to its trigger."
	);

	await page.keyboard.press("Control+B");
	await mobileSheet.waitFor({ state: "visible" });
	assert(
		(await mobileTrigger.getAttribute("aria-expanded")) === "true",
		"The Ctrl+B shortcut did not open the mobile Sidebar state."
	);
	await page.keyboard.press("Control+B");
	await mobileSheet.waitFor({ state: "hidden" });
	assert(
		(await mobileTrigger.getAttribute("aria-expanded")) === "false",
		"The Ctrl+B shortcut did not close the mobile Sidebar state."
	);

	await mobileTrigger.click();
	await mobileSheet.waitFor({ state: "visible" });
	await page.locator('[data-slot="sheet-overlay"]').click();
	await mobileSheet.waitFor({ state: "hidden" });
	assert(
		(await mobileTrigger.getAttribute("aria-expanded")) === "false",
		"Dismissing the mobile Sidebar backdrop did not reset the trigger's expanded state."
	);
	assert(
		await mobileTrigger.evaluate((element) => element === document.activeElement),
		"Dismissing the mobile Sidebar backdrop did not restore focus to its trigger."
	);
}

async function dateRangeBehavior({ browser, page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	for (const name of ["default", "style", "multiple", "disabled"]) {
		const root = page.getByTestId(`vertical-slider-${name}`);
		const geometry = await root.evaluate((element) => {
			const rect = element.getBoundingClientRect();
			const range = element.querySelector('[data-slot="slider-range"]').getBoundingClientRect();
			const track = getComputedStyle(element, "::before");
			return {
				width: rect.width,
				height: rect.height,
				rangeWidth: range.width,
				rangeHeight: range.height,
				trackWidth: Number.parseFloat(track.width),
				trackHeight: Number.parseFloat(track.height),
				contained: [...element.querySelectorAll('[data-slot="slider-thumb"]')].every((thumb) => {
					const bounds = thumb.getBoundingClientRect();
					return (
						bounds.left >= rect.left - 1 &&
						bounds.right <= rect.right + 1 &&
						bounds.top >= rect.top - 1 &&
						bounds.bottom <= rect.bottom + 1
					);
				}),
			};
		});
		assert(
			geometry.height > geometry.width,
			`${name} vertical Slider root is horizontal: ${JSON.stringify(geometry)}`
		);
		assert(
			geometry.rangeWidth > 0 && geometry.rangeHeight > geometry.rangeWidth,
			`${name} vertical Slider fill is collapsed: ${JSON.stringify(geometry)}`
		);
		assert(
			geometry.trackHeight > geometry.trackWidth,
			`${name} vertical Slider track is horizontal.`
		);
		assert(geometry.contained, `${name} vertical Slider thumbs escape the root.`);
		if (name === "style")
			assert(
				geometry.height === 200 && geometry.width === 24,
				"Slider style dimensions were overridden."
			);
		if (name === "multiple")
			assert(
				geometry.height === 192 && geometry.width === 24,
				"Slider utility dimensions were overridden."
			);
		const thumb = root.getByRole("slider").first();
		const value = Number(await thumb.getAttribute("aria-valuenow"));
		if (name === "disabled") {
			assert(
				(await thumb.getAttribute("tabindex")) === "-1",
				"Disabled vertical Slider is focusable."
			);
			await thumb.dispatchEvent("keydown", { key: "ArrowUp" });
			assert(
				Number(await thumb.getAttribute("aria-valuenow")) === value,
				"Disabled vertical Slider changed."
			);
		} else {
			await thumb.focus();
			await page.keyboard.press("ArrowUp");
			assert(
				Number(await thumb.getAttribute("aria-valuenow")) === value + 1,
				"Vertical Slider ArrowUp did not increase its value."
			);
			await page.keyboard.press("ArrowDown");
			assert(
				Number(await thumb.getAttribute("aria-valuenow")) === value,
				"Vertical Slider ArrowDown did not restore its value."
			);
		}
	}

	await page.getByRole("button", { name: "Datum auswählen" }).click();
	const heading = page.locator('[data-slot="date-picker-popup"] [data-slot="calendar-heading"]');
	await heading.waitFor();
	const headingText = (await heading.textContent())?.trim().toLocaleLowerCase("de-DE");
	const germanMonth = new Intl.DateTimeFormat("de-DE", { month: "long" })
		.format(new Date())
		.toLocaleLowerCase("de-DE");
	assert(headingText?.includes(germanMonth), `DatePicker heading is not German: ${headingText}`);
	await page.keyboard.press("Escape");

	const boundsNumber = page.getByTestId("bounds-number-field");
	const number = boundsNumber.getByRole("spinbutton", {
		name: "Quantity fixture",
		exact: true,
	});
	await number.focus();
	await page.keyboard.press("End");
	assert((await number.getAttribute("aria-valuenow")) === "4", "Number Field End bound failed.");
	await page.keyboard.press("ArrowUp");
	assert((await number.getAttribute("aria-valuenow")) === "4", "Number Field exceeded max.");
	assert(
		await boundsNumber.getByRole("button", { name: "Increase value" }).isDisabled(),
		"Number Field increment is enabled at max."
	);

	const deepNumber = page.getByTestId("deep-number-field");
	const deepInput = deepNumber.getByRole("spinbutton", {
		name: "Deep quantity fixture",
	});
	const deepIncrement = deepNumber.getByRole("button", {
		name: "Increase value",
	});
	const resetDeepNumber = page.getByRole("button", {
		name: "Reset deep Number Field",
	});
	const deepState = page.getByTestId("deep-number-state");

	await deepInput.focus();
	await deepInput.fill("2,");
	await deepInput.evaluate(
		() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
	);
	assert(
		(await deepInput.inputValue()) === "2,",
		"Number Field did not retain a partial localized decimal across a frame."
	);
	assert(
		(await deepInput.getAttribute("aria-valuenow")) === "2",
		"Number Field did not update its canonical binding during localized editing."
	);
	await page.keyboard.press("Tab");
	assert(
		(await deepInput.inputValue()) === "2,00",
		"Number Field did not format the localized value at blur."
	);
	assert(
		(await deepState.textContent())?.trim().endsWith(":input"),
		"Number Field did not expose its input commit reason."
	);

	const deepForm = page.getByTestId("deep-number-form");
	const nativeResetInput = page.getByRole("textbox", { name: "Native reset fixture" });
	for (const listenerTarget of ["form", "ancestor"]) {
		await nativeResetInput.fill("edited");
		const stateBeforeReset = await deepState.textContent();
		await deepForm.evaluate((form, target) => {
			const listener = target === "form" ? form : form.parentElement;
			listener.addEventListener(
				"reset",
				(event) => {
					event.preventDefault();
					form.dataset.resetTrusted = String(event.isTrusted);
				},
				{ once: true }
			);
		}, listenerTarget);
		await resetDeepNumber.click();
		// Wait beyond the queued reset task, even when its result should remain unchanged.
		await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
		assert(
			(await deepForm.getAttribute("data-reset-trusted")) === "true",
			"Reset regression requires a trusted browser event."
		);
		assert(
			(await deepInput.inputValue()) === "2,00",
			`A canceled ${listenerTarget} reset changed the visible Number Field value.`
		);
		assert(
			(await deepState.textContent()) === stateBeforeReset,
			`A canceled ${listenerTarget} reset changed the binding or emitted callbacks.`
		);
		assert(
			(await nativeResetInput.inputValue()) === "edited",
			"A canceled reset changed its native sibling."
		);
		const entries = await deepForm.evaluate((form) => [...new FormData(form).entries()]);
		assert(
			JSON.stringify(entries) ===
				JSON.stringify([
					["deep-quantity", "2"],
					["native-reset", "edited"],
				]),
			"A canceled reset changed submitted form values."
		);
	}

	await resetDeepNumber.click();
	await page.waitForFunction(
		() =>
			document
				.querySelector('[data-testid="deep-number-field"] [role="spinbutton"]')
				?.getAttribute("aria-valuenow") === "1.5"
	);

	const incrementBounds = await deepIncrement.boundingBox();
	assert(incrementBounds, "Number Field increment has no browser geometry.");
	await page.mouse.move(
		incrementBounds.x + incrementBounds.width / 2,
		incrementBounds.y + incrementBounds.height / 2
	);
	await page.mouse.down();
	await page.waitForTimeout(
		NUMBER_FIELD_PRESS_DELAY_MS + NUMBER_FIELD_REPEAT_INTERVAL_MS + NUMBER_FIELD_REPEAT_MARGIN_MS
	);
	const repeatedValue = Number(await deepInput.getAttribute("aria-valuenow"));
	assert(repeatedValue > 2, "Number Field did not repeat while held.");
	await page.mouse.up();
	const releasedValue = await deepInput.getAttribute("aria-valuenow");
	const commitsAfterRelease = Number((await deepState.textContent())?.trim().split(":")[2]);
	await page.waitForTimeout(NUMBER_FIELD_REPEAT_INTERVAL_MS * 3);
	assert(
		(await deepInput.getAttribute("aria-valuenow")) === releasedValue,
		"Number Field repeat continued after pointer release."
	);
	assert(
		Number((await deepState.textContent())?.trim().split(":")[2]) === commitsAfterRelease,
		"Number Field emitted more than one release commit."
	);

	await resetDeepNumber.click();
	await page.waitForFunction(
		() =>
			document
				.querySelector('[data-testid="deep-number-field"] [role="spinbutton"]')
				?.getAttribute("aria-valuenow") === "1.5"
	);
	await deepInput.hover();
	await page.mouse.wheel(0, -100);
	assert(
		(await deepInput.getAttribute("aria-valuenow")) === "1.5",
		"Unfocused Number Field intercepted the wheel."
	);
	await deepInput.focus();
	await deepInput.hover();
	await page.mouse.wheel(0, -100);
	await page.waitForFunction(
		() =>
			document
				.querySelector('[data-testid="deep-number-field"] [role="spinbutton"]')
				?.getAttribute("aria-valuenow") === "2"
	);

	await resetDeepNumber.click();
	await page.waitForFunction(
		() =>
			document
				.querySelector('[data-testid="deep-number-field"] [role="spinbutton"]')
				?.getAttribute("aria-valuenow") === "1.5"
	);
	const scrub = deepNumber.locator('[data-slot="number-field-scrub-area"]');
	const scrubBounds = await scrub.boundingBox();
	assert(scrubBounds, "Number Field scrub area has no browser geometry.");
	const commitsBeforeScrub = Number((await deepState.textContent())?.trim().split(":")[2]);
	await page.mouse.move(scrubBounds.x + 4, scrubBounds.y + scrubBounds.height / 2);
	await page.mouse.down();
	await page.mouse.move(scrubBounds.x + 20, scrubBounds.y + scrubBounds.height / 2);
	await page.mouse.up();
	assert(
		(await deepInput.getAttribute("aria-valuenow")) === "2.5",
		"Number Field mouse scrub did not apply retained threshold units."
	);
	assert(
		Number((await deepState.textContent())?.trim().split(":")[2]) === commitsBeforeScrub + 1,
		"Number Field scrub did not emit exactly one release commit."
	);

	await page.getByRole("button", { name: "Submit deep Number Field" }).click();
	assert(
		(await page.getByTestId("deep-number-form-state").textContent())?.includes(
			'["deep-quantity","2.5"]'
		),
		"Number Field did not submit one invariant form value."
	);
	await resetDeepNumber.click();
	await page.waitForFunction(
		() =>
			document
				.querySelector('[data-testid="deep-number-field"] [role="spinbutton"]')
				?.getAttribute("aria-valuenow") === "1.5"
	);

	const slider = page.getByRole("slider", { name: "Slider fixture" });
	await slider.focus();
	await page.keyboard.press("ArrowRight");
	assert((await slider.getAttribute("aria-valuenow")) === "30", "Slider keyboard binding failed.");

	const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
	try {
		const mobilePage = await mobileContext.newPage();
		await gotoFixture(mobilePage, baseUrl);
		const mobileNumber = mobilePage.getByTestId("bounds-number-field").getByRole("spinbutton", {
			name: "Quantity fixture",
			exact: true,
		});
		await mobileNumber.focus();
		await mobilePage.keyboard.press("Home");
		assert(
			(await mobileNumber.getAttribute("aria-valuenow")) === "0",
			"Mobile Number bound failed."
		);
		await assertNoDocumentOverflow(mobilePage, "Number Field mobile path");
	} finally {
		await mobileContext.close();
	}
}

async function nativeFormBehavior({ page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	await page.getByRole("button", { name: "Submit native fixture" }).click();
	await page.waitForFunction(() => {
		const output = document.querySelector('[data-testid="native-form-state"]')?.textContent ?? "";
		return (
			output.includes('["fixture-input","alpha"]') && output.includes('["fixture-otp","4821"]')
		);
	});
	const output = await page.getByTestId("native-form-state").textContent();
	assert(output?.includes('["fixture-textarea","notes"]'), "Textarea did not serialize.");
	assert(!output?.includes("fixture-disabled"), "Disabled native input serialized.");
}

async function managedFeedback({ browser, page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	const skeleton = page.locator('[data-slot="skeleton"]').first();
	for (const dark of [false, true]) {
		await page.evaluate((dark) => document.documentElement.classList.toggle("dark", dark), dark);
		for (const reducedMotion of ["reduce", "no-preference"]) {
			await page.emulateMedia({ reducedMotion });
			const styles = await skeleton.evaluate((element) => {
				const rootStyle = getComputedStyle(element);
				const shimmerStyle = getComputedStyle(element, "::after");
				return {
					image: shimmerStyle.backgroundImage,
					color: rootStyle.backgroundColor,
					animation: shimmerStyle.animationName,
					display: shimmerStyle.display,
				};
			});
			if (reducedMotion === "reduce") {
				assert(
					styles.display === "none" && styles.animation === "none",
					`Skeleton freezes its shimmer under reduced motion (dark=${dark}).`
				);
			} else {
				assert(
					styles.image.includes("linear-gradient") && styles.animation === "cn-shimmer",
					"Skeleton normal shimmer was removed."
				);
			}
			assert(
				styles.color !== "rgba(0, 0, 0, 0)" && styles.color !== "transparent",
				"Skeleton lost its muted surface."
			);
		}
	}
	await page.evaluate(() => document.documentElement.classList.remove("dark"));
	await page.emulateMedia({ reducedMotion: "no-preference" });

	const trigger = page.getByTestId("toast-trigger");
	await trigger.focus();
	await trigger.click();
	const toast = page.locator('[data-slot="toast"]');
	await toast.waitFor();
	assertNoBlockingAxeViolations(await blockingAxeViolations(page), "open Toast");
	const dismiss = page.getByRole("button", { name: "Dismiss notification" });
	await dismiss.focus();
	await page.keyboard.press("Enter");
	await toast.waitFor({ state: "hidden" });
	await page.getByTestId("toast-alert-trigger").click();
	const alertToast = page.getByRole("alert");
	await alertToast.waitFor();
	assert(
		(await alertToast.getAttribute("aria-live")) === "assertive",
		"Assertive Toast did not expose assertive live-region politeness."
	);
	await alertToast.getByRole("button", { name: "Dismiss notification" }).click();
	await alertToast.waitFor({ state: "hidden" });
	await page.getByTestId("toast-action-trigger").click();
	const actionToast = page.locator('[data-slot="toast"]').filter({ hasText: "Item deleted" });
	await actionToast.getByRole("button", { name: "Undo" }).click();
	assert(
		(await page.getByTestId("toast-action-count").textContent())?.trim() === "1",
		"Toast action callback did not run."
	);
	assert(await actionToast.isVisible(), "Using a Toast action unexpectedly dismissed the Toast.");
	await actionToast.getByRole("button", { name: "Dismiss notification" }).click();
	await actionToast.waitFor({ state: "hidden" });
	await page.getByTestId("toast-stack-trigger").click();
	const toastViewport = page.locator('[data-slot="toast-viewport"]');
	const stackedToasts = page.locator('[data-slot="toast"]');
	await stackedToasts.first().waitFor();
	const stackDimensions = await toastViewport.evaluate((element) => ({
		clientHeight: element.clientHeight,
		scrollHeight: element.scrollHeight,
		maxHeight: Number.parseFloat(getComputedStyle(element).maxHeight),
	}));
	assert(
		stackDimensions.clientHeight <= stackDimensions.maxHeight &&
			stackDimensions.scrollHeight > stackDimensions.clientHeight,
		`Toast stack should stay viewport-bounded and scrollable: ${JSON.stringify(stackDimensions)}`
	);
	const newestStackedToast = page.getByText("Stacked fixture 24", { exact: true });
	await page.waitForTimeout(700);
	const newestToastBox = await newestStackedToast.boundingBox();
	assert(newestToastBox, "The newest Toast should be present after opening the stack.");
	const newestToastIsVisible = await newestStackedToast.evaluate((toast) => {
		const viewport = toast.closest('[data-slot="toast-viewport"]');
		if (!(viewport instanceof HTMLElement)) return false;
		const toastRect = toast.getBoundingClientRect();
		const viewportRect = viewport.getBoundingClientRect();
		return toastRect.bottom > viewportRect.top && toastRect.top < viewportRect.bottom;
	});
	assert(newestToastIsVisible, "The newest Toast should be visible in an overflowing stack.");
	const initialScrollTop = await toastViewport.evaluate((element) => element.scrollTop);
	await page.mouse.move(
		newestToastBox.x + newestToastBox.width / 2,
		newestToastBox.y + newestToastBox.height / 2
	);
	await page.mouse.wheel(0, -1200);
	await page.waitForTimeout(100);
	const wheelScrollTop = await toastViewport.evaluate((element) => element.scrollTop);
	assert(
		wheelScrollTop !== initialScrollTop,
		`Mouse wheel should scroll the Toast viewport, which remained at ${wheelScrollTop}.`
	);
	const oldestToastIsReachable = await page
		.getByText("Stacked fixture 1", { exact: true })
		.evaluate((toast) => {
			const viewport = toast.closest('[data-slot="toast-viewport"]');
			if (!(viewport instanceof HTMLElement)) return false;
			const toastRect = toast.getBoundingClientRect();
			const viewportRect = viewport.getBoundingClientRect();
			return toastRect.bottom > viewportRect.top && toastRect.top < viewportRect.bottom;
		});
	assert(
		oldestToastIsReachable,
		"The oldest Toast should become visible after scrolling the overflowing stack with the mouse wheel."
	);
	await toastViewport
		.getByRole("button", { name: "Dismiss notification" })
		.evaluateAll((buttons) => {
			buttons.forEach((button) => {
				button.click();
			});
		});
	await stackedToasts.first().waitFor({ state: "hidden" });

	const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
	try {
		const reducedPage = await reducedContext.newPage();
		await gotoFixture(reducedPage, baseUrl);
		await reducedPage.getByTestId("toast-trigger").click();
		const reducedToast = reducedPage.locator('[data-slot="toast"]');
		await reducedToast.waitFor();
		await reducedPage.getByRole("button", { name: "Dismiss notification" }).click();
		await reducedToast.waitFor({ state: "hidden" });
	} finally {
		await reducedContext.close();
	}

	await trigger.click();
	const swipeToast = page.locator('[data-slot="toast"]');
	await swipeToast.evaluate((element) =>
		Promise.all(element.getAnimations().map((animation) => animation.finished))
	);
	const bounds = await swipeToast.boundingBox();
	assert(bounds, "Toast has no visible bounds for swipe regression.");
	const startX = bounds.x + bounds.width / 2;
	const centerY = bounds.y + bounds.height / 2;
	await swipeToast.evaluate((element) => {
		element.addEventListener(
			"pointerdown",
			(event) => {
				element.dataset.testPointerId = String(event.pointerId);
			},
			{ once: true }
		);
	});
	await page.mouse.move(startX, centerY);
	await page.mouse.down();
	await page.mouse.move(startX - 120, centerY, { steps: 4 });
	await page.waitForFunction(
		() => document.querySelector('[data-slot="toast"]')?.getAttribute("data-swiping") === "true"
	);
	const dragTransform = await swipeToast.evaluate((element) => element.style.transform);
	assert(
		dragTransform.includes("-"),
		`Toast did not follow horizontal pointer movement: ${dragTransform}`
	);
	const pointerId = await swipeToast.evaluate((element) => Number(element.dataset.testPointerId));
	await swipeToast.evaluate((element, id) => {
		element.dispatchEvent(new PointerEvent("lostpointercapture", { bubbles: true, pointerId: id }));
	}, pointerId);
	await page.waitForFunction(
		() => document.querySelector('[data-slot="toast"]')?.getAttribute("data-swiping") === "false"
	);
	assert(
		(await swipeToast.getAttribute("data-swiping")) === "false",
		"Toast continued tracking after losing pointer capture."
	);
	assert(
		(await swipeToast.evaluate((element) => element.style.transform)) === "",
		"Toast retained its drag offset after losing pointer capture."
	);
	await page.mouse.up();
	await swipeToast.waitFor({ state: "visible" });
	const retryBounds = await swipeToast.boundingBox();
	assert(retryBounds, "Toast disappeared after a canceled swipe.");
	const retryX = retryBounds.x + retryBounds.width / 2;
	const retryY = retryBounds.y + retryBounds.height / 2;
	await page.mouse.move(retryX, retryY);
	await page.mouse.down();
	await page.mouse.move(retryX - 120, retryY, { steps: 4 });
	await page.mouse.up();
	await swipeToast.waitFor({ state: "hidden" });

	const touchContext = await browser.newContext({
		viewport: { width: 390, height: 844 },
		deviceScaleFactor: 1,
		hasTouch: true,
		isMobile: true,
	});
	try {
		const touchPage = await touchContext.newPage();
		await gotoFixture(touchPage, baseUrl);
		await touchPage.getByTestId("toast-trigger").click();
		const touchToast = touchPage.locator('[data-slot="toast"]');
		await touchToast.waitFor();
		await touchToast.evaluate((element) =>
			Promise.all(element.getAnimations().map((animation) => animation.finished))
		);
		const touchBounds = await touchToast.boundingBox();
		assert(touchBounds, "Mobile Toast has no visible bounds for touch dismissal.");
		const touchStartX = Math.round(touchBounds.x + touchBounds.width * 0.75);
		const touchY = Math.round(touchBounds.y + touchBounds.height / 2);
		const touch = await touchContext.newCDPSession(touchPage);
		await touch.send("Input.dispatchTouchEvent", {
			type: "touchStart",
			touchPoints: [{ x: touchStartX, y: touchY, id: 1 }],
		});
		for (let step = 1; step <= 6; step += 1) {
			await touch.send("Input.dispatchTouchEvent", {
				type: "touchMove",
				touchPoints: [{ x: touchStartX - step * 24, y: touchY, id: 1 }],
			});
		}
		await touch.send("Input.dispatchTouchEvent", {
			type: "touchEnd",
			touchPoints: [],
		});
		await touch.detach();
		await touchToast.waitFor({ state: "hidden" });
	} finally {
		await touchContext.close();
	}

	await page.setViewportSize({ width: 1280, height: 800 });
	const originalDir = await page.locator("html").getAttribute("dir");
	try {
		await page.locator("html").evaluate((element) => element.setAttribute("dir", "rtl"));
		await trigger.click();
		const rtlToast = page.locator('[data-slot="toast"]');
		await rtlToast.waitFor();
		const rtlGeometry = await page.evaluate(() => {
			const viewport = document.querySelector('[data-slot="toast-viewport"]');
			const toast = document.querySelector('[data-slot="toast"]');
			const close = document.querySelector(".cn-toast-close");
			if (
				!(viewport instanceof HTMLElement) ||
				!(toast instanceof HTMLElement) ||
				!(close instanceof HTMLElement)
			) {
				return null;
			}
			const viewportRect = viewport.getBoundingClientRect();
			const toastRect = toast.getBoundingClientRect();
			const closeRect = close.getBoundingClientRect();
			return {
				viewportLeft: viewportRect.left,
				viewportWidth: viewportRect.width,
				toastCenter: toastRect.left + toastRect.width / 2,
				closeCenter: closeRect.left + closeRect.width / 2,
				innerWidth: window.innerWidth,
			};
		});
		assert(rtlGeometry, "RTL Toast viewport geometry was unavailable.");
		assert(
			rtlGeometry.viewportLeft + rtlGeometry.viewportWidth / 2 < rtlGeometry.innerWidth / 2,
			`RTL Toast viewport should move to the left inline end: ${JSON.stringify(rtlGeometry)}`
		);
		assert(
			rtlGeometry.closeCenter < rtlGeometry.toastCenter,
			`RTL Toast close action should remain at the inline end: ${JSON.stringify(rtlGeometry)}`
		);
		await rtlToast.getByRole("button", { name: "Dismiss notification" }).click();
		await rtlToast.waitFor({ state: "hidden" });
	} finally {
		await page.locator("html").evaluate((element, dir) => {
			if (dir === null) element.removeAttribute("dir");
			else element.setAttribute("dir", dir);
		}, originalDir);
	}
}

async function actionBehavior({ page, baseUrl }) {
	await gotoFixture(page, baseUrl);
	const actionFamily = page.getByTestId("action-family");
	const action = actionFamily.getByTestId("action-button");
	await action.focus();
	await page.keyboard.press("Enter");
	await waitForFixtureState(page, "action-state", "1:1:left");
	assert(
		await actionFamily.getByTestId("disabled-action-button").isDisabled(),
		"Disabled Button is enabled."
	);

	await actionFamily.getByRole("button", { name: "Next" }).click();
	await waitForFixtureState(page, "action-state", "1:2:left");

	const toolbarAction = actionFamily.getByRole("button", {
		name: "Toolbar action",
		exact: true,
	});
	await toolbarAction.focus();
	await page.keyboard.press("ArrowRight");
	const focusedName = await page.evaluate(
		() =>
			document.activeElement?.getAttribute("aria-label") ??
			document.activeElement?.textContent?.trim()
	);
	assert(focusedName === "Align left", "Toolbar arrows did not skip the disabled action.");
	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("Space");
	await waitForFixtureState(page, "action-state", "1:2:right");
}

export const componentFamilyCaseHandlers = Object.freeze({
	catalogSsr,
	catalogHydrate,
	catalogAxe,
	dialogModal,
	alertDialogModal,
	sheetModal,
	drawerModal,
	commandDialogModal,
	floatingBehavior,
	menuBehavior,
	contextMenuBehavior,
	listboxBehavior,
	choiceBehavior,
	disclosureBehavior,
	dateRangeBehavior,
	nativeFormBehavior,
	managedFeedback,
	actionBehavior,
});

export const componentFamilyGroups = Object.freeze({
	catalog: ["catalogSsr", "catalogHydrate", "catalogAxe"],
	modal: ["dialogModal", "alertDialogModal", "sheetModal", "drawerModal", "commandDialogModal"],
	floating: ["floatingBehavior"],
	menu: ["menuBehavior", "contextMenuBehavior"],
	listbox: ["listboxBehavior"],
	choice: ["choiceBehavior"],
	disclosure: ["disclosureBehavior"],
	"date-range": ["dateRangeBehavior"],
	"native-form": ["nativeFormBehavior"],
	"managed-feedback": ["managedFeedback"],
	action: ["actionBehavior"],
	presentational: ["catalogSsr", "catalogHydrate", "catalogAxe"],
});

export async function runComponentFamilyCases({ browser, baseUrl, family }) {
	const handlerNames = family
		? componentFamilyGroups[family]
		: [...new Set(Object.values(componentFamilyGroups).flat())];
	if (!handlerNames) {
		throw new Error(
			`Unknown component family "${family}". Expected one of: ${Object.keys(componentFamilyGroups).join(", ")}.`
		);
	}

	const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
	try {
		const page = await context.newPage();
		for (const name of handlerNames) {
			await componentFamilyCaseHandlers[name]({ browser, context, page, baseUrl });
			console.log(`browser:components:${name} passed`);
		}
	} finally {
		await context.close();
	}
}
