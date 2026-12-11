import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync(".githooks/pre-commit")) {
	process.exit(0);
}

const inGitWorktree = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], {
	encoding: "utf8",
});
if (inGitWorktree.status !== 0 || inGitWorktree.stdout.trim() !== "true") {
	process.exit(0);
}

const currentHooksPath = spawnSync("git", ["config", "--get", "core.hooksPath"], {
	encoding: "utf8",
});
if (currentHooksPath.status === 0 && currentHooksPath.stdout.trim() === ".githooks") {
	process.exit(0);
}

const setResult = spawnSync("git", ["config", "core.hooksPath", ".githooks"], {
	stdio: "inherit",
});
process.exit(setResult.status ?? 0);
