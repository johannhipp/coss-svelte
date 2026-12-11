import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = ["style-coss.css", "tokens.css", "components.css"];
const forbidden = [
	{ label: "@source directive", pattern: /@source/ },
	{ label: "docs-only class (.docs-)", pattern: /\.docs-/ },
	{ label: "top-level body/* selector", pattern: /^\s*(?:body|\*)\s*\{/m },
];

const violations = [];
for (const file of files) {
	const source = await readFile(join(root, "packages/theme/src", file), "utf8");
	for (const rule of forbidden) {
		if (rule.pattern.test(source)) {
			violations.push(`${file}: ${rule.label}`);
		}
	}
}

if (violations.length > 0) {
	console.error(`Consumer theme contains app-only CSS markers:\n- ${violations.join("\n- ")}`);
	process.exitCode = 1;
} else {
	console.log("Consumer theme boundary is clean.");
}
