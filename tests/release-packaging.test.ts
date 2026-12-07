import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const REPO_ROOT = join(import.meta.dir, "..");

interface WorkflowStep {
	name?: string;
	run?: string;
	uses?: string;
}

interface WorkflowJob {
	needs?: string | string[];
	permissions?: Record<string, string>;
	steps?: WorkflowStep[];
}

interface ReleaseWorkflow {
	jobs: Record<string, WorkflowJob>;
}

function readBytes(relPath: string): Buffer {
	return readFileSync(join(REPO_ROOT, relPath));
}

function readText(relPath: string): string {
	return readFileSync(join(REPO_ROOT, relPath), "utf8");
}

function extractImageUrls(markdown: string): string[] {
	const urls: string[] = [];
	for (const match of markdown.matchAll(
		/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
	)) {
		if (match[1]) urls.push(match[1]);
	}
	for (const match of markdown.matchAll(
		/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi,
	)) {
		if (match[1]) urls.push(match[1]);
	}
	return urls;
}

describe("VS Code packaging readiness", () => {
	test("themes/vscode/LICENSE exists and byte-matches root LICENSE", () => {
		expect(existsSync(join(REPO_ROOT, "themes/vscode/LICENSE"))).toBe(true);
		expect(readBytes("themes/vscode/LICENSE")).toEqual(readBytes("LICENSE"));
	});

	test("themes/vscode/icon.png exists and byte-matches assets/icon.png", () => {
		expect(existsSync(join(REPO_ROOT, "themes/vscode/icon.png"))).toBe(true);
		expect(readBytes("themes/vscode/icon.png")).toEqual(
			readBytes("assets/icon.png"),
		);
	});

	test("themes/vscode/package.json includes Marketplace metadata", () => {
		const pkg = JSON.parse(readText("themes/vscode/package.json")) as {
			icon?: string;
			homepage?: string;
			bugs?: { url?: string };
			galleryBanner?: { color?: string; theme?: string };
		};

		expect(pkg.icon).toBe("icon.png");
		expect(pkg.homepage).toBe("https://github.com/slowdini/synthpunk#readme");
		expect(pkg.bugs).toEqual({
			url: "https://github.com/slowdini/synthpunk/issues",
		});
		expect(pkg.galleryBanner).toEqual({
			color: "#1E1028",
			theme: "dark",
		});
	});

	test("themes/vscode/.vscodeignore does not exclude README.md, LICENSE, or icon.png", () => {
		const rules = readText("themes/vscode/.vscodeignore")
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter((line) => line.length > 0 && !line.startsWith("#"));

		for (const file of ["README.md", "LICENSE", "icon.png"]) {
			const glob = new Bun.Glob("*");
			const matchesAnyRule = rules.some((rule) => {
				if (rule.startsWith("!")) return false;
				const ruleGlob = new Bun.Glob(rule);
				return (
					rule === file ||
					ruleGlob.match(file) ||
					(glob.match(file) && rule === "*")
				);
			});
			expect(matchesAnyRule).toBe(false);
		}
	});

	test("themes/vscode/README.md is an evergreen listing with https image URLs", () => {
		const readme = readText("themes/vscode/README.md");
		expect(readme).not.toContain("~/.vscode/extensions/");

		const imageUrls = extractImageUrls(readme);
		expect(imageUrls.length).toBeGreaterThan(0);
		for (const url of imageUrls) {
			expect(url.startsWith("https://")).toBe(true);
		}
	});
});

describe("Neovim packaging readiness", () => {
	test("themes/neovim/LICENSE exists and byte-matches root LICENSE", () => {
		expect(existsSync(join(REPO_ROOT, "themes/neovim/LICENSE"))).toBe(true);
		expect(readBytes("themes/neovim/LICENSE")).toEqual(readBytes("LICENSE"));
	});

	test("themes/neovim/README.md documents slowdini/synthpunk.nvim installation", () => {
		const readme = readText("themes/neovim/README.md");
		expect(readme).toContain("slowdini/synthpunk.nvim");
		expect(readme.toLowerCase()).not.toContain("not published yet");
	});
});

describe(".github/workflows/release.yml", () => {
	const workflow = Bun.YAML.parse(
		readText(".github/workflows/release.yml"),
	) as ReleaseWorkflow;

	test("build-artifacts builds VSIX before gh release upload and uploads it", () => {
		const steps = workflow.jobs["build-artifacts"]?.steps ?? [];
		const vsixIndex = steps.findIndex((step) =>
			(step.run ?? "").includes("@vscode/vsce package"),
		);
		const uploadIndex = steps.findIndex((step) =>
			(step.run ?? "").includes("gh release upload"),
		);

		expect(vsixIndex).toBeGreaterThanOrEqual(0);
		expect(uploadIndex).toBeGreaterThan(vsixIndex);

		const uploadRun = steps[uploadIndex]?.run ?? "";
		const uploadsVsix =
			uploadRun.includes("synthpunk-$TAG.vsix") ||
			/synthpunk-\$\{\{\s*needs\.tag-and-release\.outputs\.tag\s*\}\}\.vsix/.test(
				uploadRun,
			);
		expect(uploadsVsix).toBe(true);
	});

	test("publish-vscode uses OIDC trusted publishing with --packagePath", () => {
		const job = workflow.jobs["publish-vscode"];
		expect(job?.permissions).toEqual({
			contents: "read",
			"id-token": "write",
		});

		const publishRun =
			job?.steps?.find((step) => (step.run ?? "").includes("@vscode/vsce"))
				?.run ?? "";

		expect(publishRun).toContain("--packagePath");
		expect(publishRun).toContain("--oidc");
		expect(publishRun).not.toContain("--package-path");
		expect(publishRun).not.toContain("VS_MARKETPLACE_TOKEN");
	});

	test("publish-openvsx supports OIDC trusted publishing with PAT fallback for initial creation", () => {
		const job = workflow.jobs["publish-openvsx"];
		expect(job?.permissions).toEqual({
			contents: "read",
			"id-token": "write",
		});

		const publishRun =
			job?.steps?.find((step) => (step.run ?? "").includes("ovsx"))?.run ?? "";

		expect(publishRun).toContain("--trusted-publishing");
		expect(publishRun).toContain("OVSX_PAT");
	});

	test("publish-neovim checks out main and guards git commit against empty index", () => {
		const steps = workflow.jobs["publish-neovim"]?.steps ?? [];
		const pushRun =
			steps.find((step) => (step.run ?? "").includes("git commit"))?.run ?? "";

		const checkoutIndex = pushRun.indexOf("git checkout -B main");
		const commitIndex = pushRun.indexOf("git commit");
		expect(checkoutIndex).toBeGreaterThanOrEqual(0);
		expect(commitIndex).toBeGreaterThan(checkoutIndex);
		expect(pushRun).toMatch(/git diff --(?:cached|staged) --quiet/);
	});

	test("publish-wezterm checks out main and guards git commit against empty index", () => {
		const steps = workflow.jobs["publish-wezterm"]?.steps ?? [];
		const pushRun =
			steps.find((step) => (step.run ?? "").includes("git commit"))?.run ?? "";

		expect(steps.length).toBeGreaterThan(0);
		const checkoutIndex = pushRun.indexOf("git checkout -B main");
		const commitIndex = pushRun.indexOf("git commit");
		expect(checkoutIndex).toBeGreaterThanOrEqual(0);
		expect(commitIndex).toBeGreaterThan(checkoutIndex);
		expect(pushRun).toContain("themes/wezterm/.");
		expect(pushRun).toMatch(/git diff --(?:cached|staged) --quiet/);
	});
});
