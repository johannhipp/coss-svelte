import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { extname } from "node:path";
import { pathToFileURL } from "node:url";

const BIOME_EXTENSIONS = new Set([
	".js",
	".mjs",
	".cjs",
	".ts",
	".mts",
	".cts",
	".json",
	".jsonc",
	".css",
	".svelte",
	".html",
]);

const IGNORED_PATH_PATTERN = /(^|\/)(dist|build|\.svelte-kit|node_modules)(\/|$)/;

function isBiomeSupported(file) {
	if (file === "pnpm-lock.yaml") return false;
	if (IGNORED_PATH_PATTERN.test(file)) return false;
	return BIOME_EXTENSIONS.has(extname(file).toLowerCase());
}

function normalizeFiles(files) {
	return [...new Set(files.map((file) => file.replace(/\\/g, "/").trim()).filter(Boolean))].sort();
}

export function planChecksForFiles(changedFiles, options = {}) {
	const files = normalizeFiles(changedFiles);
	if (files.length === 0) return [];

	const existingSet = options.existingFiles
		? new Set(normalizeFiles([...options.existingFiles]))
		: new Set(files.filter((file) => existsSync(file)));
	const hasPackageDist = options.hasPackageDist ?? existsSync("packages/coss-svelte/dist/index.js");

	const existingChanged = files.filter((file) => existingSet.has(file));
	const hasAny = (predicate) => files.some(predicate);

	const checks = [];
	const seenCommands = new Set();
	const queuedTests = new Set();

	function addCheck(label, command, args) {
		const key = `${command}\0${args.join("\0")}`;
		if (seenCommands.has(key)) return;
		seenCommands.add(key);
		checks.push({ label, command, args });
	}

	function addTests(...testFiles) {
		for (const testFile of testFiles) {
			queuedTests.add(testFile);
		}
	}

	const biomeFiles = existingChanged.filter(isBiomeSupported);
	if (biomeFiles.length > 0) {
		addCheck("Biome (changed files)", "pnpm", [
			"exec",
			"biome",
			"check",
			"--no-errors-on-unmatched",
			...biomeFiles,
		]);
	}

	if (hasAny((file) => file.startsWith("packages/coss-svelte/"))) {
		addCheck("Prepare coss-svelte package", "pnpm", ["package:prepare"]);
		addCheck("Typecheck coss-svelte", "pnpm", ["--filter", "coss-svelte", "check"]);

		const relatedPackageFiles = existingChanged
			.filter(
				(file) =>
					file.startsWith("packages/coss-svelte/") && !file.startsWith("packages/coss-svelte/dist/")
			)
			.map((file) => file.slice("packages/coss-svelte/".length));

		if (relatedPackageFiles.length > 0) {
			addCheck("Related coss-svelte tests", "pnpm", [
				"--filter",
				"coss-svelte",
				"exec",
				"vitest",
				"related",
				"--run",
				"--passWithNoTests",
				...relatedPackageFiles,
			]);
		}

		if (hasAny((file) => file.startsWith("packages/coss-svelte/src/components/"))) {
			addCheck("Validate cn-* theme classes", "node", ["scripts/validate-cn-classes.mjs"]);
		}

		if (
			hasAny((file) =>
				[
					"packages/coss-svelte/src/metadata.js",
					"packages/coss-svelte/src/index.js",
					"packages/coss-svelte/package.json",
				].includes(file)
			)
		) {
			addCheck("Check package index", "pnpm", ["package:index:check"]);
			addTests(
				"tests/catalog-completeness.test.mjs",
				"tests/component-contract.test.mjs",
				"tests/package-contract.test.mjs",
				"tests/registry-metadata.test.mjs"
			);
		}
	}

	if (hasAny((file) => file.startsWith("packages/theme/"))) {
		addCheck("Check theme CSS", "pnpm", ["theme:check"]);
		addCheck("Validate cn-* theme classes", "node", ["scripts/validate-cn-classes.mjs"]);
		addTests("tests/theme-class-map.test.mjs", "tests/dark-mode.test.mjs");
	}

	if (
		hasAny(
			(file) =>
				file.startsWith("packages/registry/") ||
				file.startsWith("apps/registry/") ||
				file === "scripts/build-registry.mjs"
		)
	) {
		addCheck("Check registry output", "pnpm", ["registry:check"]);
		addTests(
			"tests/registry-build.test.mjs",
			"tests/registry-closure.test.mjs",
			"tests/registry-metadata.test.mjs"
		);
	}

	if (hasAny((file) => file.startsWith("apps/www/"))) {
		if (!hasPackageDist) {
			addCheck("Prepare coss-svelte package", "pnpm", ["package:prepare"]);
		}
		addCheck("Typecheck docs app", "pnpm", ["--filter", "@coss-svelte/www", "check"]);

		if (hasAny((file) => file.startsWith("apps/www/src/lib/examples/"))) {
			addCheck("Check docs examples", "pnpm", ["examples:check"]);
		}

		if (
			hasAny(
				(file) =>
					file.startsWith("apps/www/src/routes/particles/") ||
					file === "apps/www/src/lib/components/docs/particles-browser.svelte"
			)
		) {
			addTests("tests/particles-page.test.mjs", "tests/design-polish.test.mjs");
		}

		if (
			hasAny(
				(file) =>
					file.startsWith("apps/www/src/lib/docs/") ||
					file.startsWith("apps/www/src/routes/docs/") ||
					(file.startsWith("apps/www/src/lib/components/docs/") &&
						file !== "apps/www/src/lib/components/docs/particles-browser.svelte")
			)
		) {
			addTests(
				"tests/design-polish.test.mjs",
				"tests/header-search.test.mjs",
				"tests/agent-docs.test.mjs"
			);
		}

		if (
			hasAny(
				(file) =>
					file === "apps/www/src/lib/docs/api-reference.generated.js" ||
					file === "apps/www/src/lib/docs/api-reference.curated.js"
			)
		) {
			addCheck("Check API reference", "pnpm", ["api:check"]);
		}
	}

	if (
		hasAny(
			(file) =>
				file.startsWith(".github/") ||
				file.startsWith(".githooks/") ||
				file === "package.json" ||
				file === "scripts/setup-githooks.mjs"
		)
	) {
		addTests("tests/publication-readiness.test.mjs", "tests/tooling-policy.test.mjs");
	}

	if (hasAny((file) => file === "scripts/check-changed.mjs" || file === ".githooks/pre-commit")) {
		addTests("tests/check-changed.test.mjs");
	}

	if (hasAny((file) => file === "scripts/validate-cn-classes.mjs")) {
		addCheck("Validate cn-* theme classes", "node", ["scripts/validate-cn-classes.mjs"]);
	}
	if (hasAny((file) => file === "scripts/check-examples.mjs")) {
		addCheck("Check docs examples", "pnpm", ["examples:check"]);
	}
	if (hasAny((file) => file === "scripts/check-theme.mjs")) {
		addCheck("Check theme CSS", "pnpm", ["theme:check"]);
	}
	if (hasAny((file) => file === "scripts/build-api-reference.mjs")) {
		addCheck("Check API reference", "pnpm", ["api:check"]);
	}

	for (const file of existingChanged) {
		if (/^tests\/[^/]+\.test\.mjs$/.test(file)) {
			addTests(file);
		}
	}

	if (queuedTests.size > 0) {
		addCheck("Targeted repository tests", "node", ["--test", ...[...queuedTests].sort()]);
	}

	return checks;
}

function runGit(args) {
	const result = spawnSync("git", args, { encoding: "utf8" });
	if (result.status !== 0) {
		throw new Error(result.stderr?.trim() || `git ${args.join(" ")} failed`);
	}
	return result.stdout.trim();
}

function resolveBaseRef(explicitBase) {
	if (explicitBase) return explicitBase;
	for (const candidate of ["origin/main", "main"]) {
		const verify = spawnSync("git", ["rev-parse", "--verify", "--quiet", candidate], {
			encoding: "utf8",
		});
		if (verify.status === 0) return candidate;
	}
	throw new Error("Could not find origin/main or main to diff PR changes against.");
}

function getStagedChangedFiles() {
	const output = runGit(["diff", "--cached", "--name-only", "--diff-filter=ACMRD"]);
	return normalizeFiles(output ? output.split("\n") : []);
}

function getPrChangedFiles(baseRef) {
	const resolvedBase = resolveBaseRef(baseRef);
	const mergeBase = runGit(["merge-base", resolvedBase, "HEAD"]);
	const committed = runGit(["diff", "--name-only", "--diff-filter=ACMRD", `${mergeBase}...HEAD`]);
	const staged = runGit(["diff", "--cached", "--name-only", "--diff-filter=ACMRD"]);
	const unstaged = runGit(["diff", "--name-only", "--diff-filter=ACMRD"]);
	return normalizeFiles([
		...(committed ? committed.split("\n") : []),
		...(staged ? staged.split("\n") : []),
		...(unstaged ? unstaged.split("\n") : []),
	]);
}

function parseCliArgs(argv) {
	let mode = "staged";
	let baseRef;
	let dryRun = false;

	for (let index = 0; index < argv.length; index += 1) {
		const arg = argv[index];
		if (arg === "--staged") {
			mode = "staged";
			continue;
		}
		if (arg === "--pr") {
			mode = "pr";
			continue;
		}
		if (arg === "--base") {
			mode = "pr";
			baseRef = argv[index + 1];
			index += 1;
			if (!baseRef) {
				throw new Error("--base requires a git ref.");
			}
			continue;
		}
		if (arg === "--dry-run") {
			dryRun = true;
			continue;
		}
		throw new Error(`Unknown option: ${arg}`);
	}

	return { baseRef, dryRun, mode };
}

function main() {
	const { baseRef, dryRun, mode } = parseCliArgs(process.argv.slice(2));
	const changedFiles = mode === "pr" ? getPrChangedFiles(baseRef) : getStagedChangedFiles();

	if (changedFiles.length === 0) {
		console.log(`No ${mode === "pr" ? "PR" : "staged"} changes to check.`);
		return;
	}

	const checks = planChecksForFiles(changedFiles);
	console.log(
		`Checking ${changedFiles.length} ${mode === "pr" ? "PR" : "staged"} file(s): ${changedFiles.join(", ")}`
	);

	if (checks.length === 0) {
		console.log("No targeted checks required for these changes.");
		return;
	}

	if (dryRun) {
		for (const check of checks) {
			console.log(`- [${check.label}] ${check.command} ${check.args.join(" ")}`);
		}
		return;
	}

	for (const check of checks) {
		console.log(`\n==> ${check.label}: ${check.command} ${check.args.join(" ")}`);
		const result = spawnSync(check.command, check.args, { stdio: "inherit" });
		if (result.status !== 0) {
			process.exit(result.status ?? 1);
		}
	}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	main();
}
