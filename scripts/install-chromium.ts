import { existsSync } from "node:fs";
// @ts-expect-error
import bundle from "playwright-core/lib/coreBundle";

const registry = bundle.registry.registry;
const executable = registry.findExecutable("chromium-headless-shell");

if (!executable) {
	console.error(
		"[install-chromium] Failed to resolve chromium-headless-shell from Playwright registry.",
	);
	process.exit(1);
}

const targetPath = executable.executablePathOrDie();
console.log(`[install-chromium] Target executable path: ${targetPath}`);

if (existsSync(targetPath)) {
	console.log(
		"[install-chromium] chromium-headless-shell is already installed and up to date.",
	);
	console.log(`\nPath for config.toml:`);
	console.log(`[server]`);
	console.log(`browserPath = "${targetPath}"`);
	process.exit(0);
}

console.log(
	"[install-chromium] Installing lightweight chromium-headless-shell via Playwright registry...",
);
try {
	await registry.install([executable], {});
	console.log("[install-chromium] Installation finished successfully!");
	console.log(`\nPath for config.toml:`);
	console.log(`[server]`);
	console.log(`browserPath = "${targetPath}"`);
} catch (err) {
	console.error("[install-chromium] Installation failed:", err);
	process.exit(1);
}
