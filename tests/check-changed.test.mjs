import assert from "node:assert/strict";
import { test } from "node:test";
import { planChecksForFiles } from "../scripts/check-changed.mjs";

function formatCommands(checks) {
	return checks.map((check) => `${check.command} ${check.args.join(" ")}`);
}

test("returns no checks when nothing or only markdown files changed", () => {
	assert.deepEqual(planChecksForFiles([]), []);
	assert.deepEqual(planChecksForFiles(["README.md", "docs/release.md"]), []);
});

test("runs biome and only the changed root test file", () => {
	const files = ["tests/header-search.test.mjs"];
	const checks = planChecksForFiles(files, {
		existingFiles: files,
		hasPackageDist: true,
	});

	assert.deepEqual(formatCommands(checks), [
		"pnpm exec biome check --no-errors-on-unmatched tests/header-search.test.mjs",
		"node --test tests/header-search.test.mjs",
	]);
});

test("routes particles browser changes to docs check and particles tests", () => {
	const files = ["apps/www/src/lib/components/docs/particles-browser.svelte"];
	const checks = planChecksForFiles(files, {
		existingFiles: files,
		hasPackageDist: true,
	});

	assert.deepEqual(formatCommands(checks), [
		"pnpm exec biome check --no-errors-on-unmatched apps/www/src/lib/components/docs/particles-browser.svelte",
		"pnpm --filter @coss-svelte/www check",
		"node --test tests/design-polish.test.mjs tests/particles-page.test.mjs",
	]);
});

test("routes docs example changes to docs check and examples check", () => {
	const files = ["apps/www/src/lib/examples/otp-field.svelte"];
	const checks = planChecksForFiles(files, {
		existingFiles: files,
		hasPackageDist: false,
	});

	assert.deepEqual(formatCommands(checks), [
		"pnpm exec biome check --no-errors-on-unmatched apps/www/src/lib/examples/otp-field.svelte",
		"pnpm package:prepare",
		"pnpm --filter @coss-svelte/www check",
		"pnpm examples:check",
	]);
});

test("routes component changes to package prepare, check, related vitest, and cn validation", () => {
	const files = ["packages/coss-svelte/src/components/Button.svelte"];
	const checks = planChecksForFiles(files, {
		existingFiles: files,
		hasPackageDist: true,
	});

	assert.deepEqual(formatCommands(checks), [
		"pnpm exec biome check --no-errors-on-unmatched packages/coss-svelte/src/components/Button.svelte",
		"pnpm package:prepare",
		"pnpm --filter coss-svelte check",
		"pnpm --filter coss-svelte exec vitest related --run --passWithNoTests src/components/Button.svelte",
		"node scripts/validate-cn-classes.mjs",
	]);
});

test("routes theme changes to theme checks, cn validation, and theme tests", () => {
	const files = ["packages/theme/src/components.css"];
	const checks = planChecksForFiles(files, {
		existingFiles: files,
		hasPackageDist: true,
	});

	assert.deepEqual(formatCommands(checks), [
		"pnpm exec biome check --no-errors-on-unmatched packages/theme/src/components.css",
		"pnpm theme:check",
		"node scripts/validate-cn-classes.mjs",
		"node --test tests/dark-mode.test.mjs tests/theme-class-map.test.mjs",
	]);
});

test("skips deleted files in biome while running structural checks for workflow deletion", () => {
	const checks = planChecksForFiles([".github/workflows/ci.yml", ".githooks/pre-commit"], {
		existingFiles: [".githooks/pre-commit"],
		hasPackageDist: true,
	});

	assert.deepEqual(formatCommands(checks), [
		"node --test tests/check-changed.test.mjs tests/publication-readiness.test.mjs tests/tooling-policy.test.mjs",
	]);
});
