#!/usr/bin/env node
/**
 * Deterministic 1200x630 PNG Open Graph card generator for witty-terminal.github.io.
 * Uses local headless Chromium via CDP with zero external network dependencies.
 *
 * Usage:
 *   node scripts/generate-og.mjs
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(REPO_ROOT, 'public', 'og');

const CARDS = [
	{
		slug: 'home',
		path: 'witty-terminal.github.io',
		badge: 'RELEASE 0.0.16',
		title: 'The fast native terminal for humans and AI agents',
		subtitle: 'Native Metal, OpenGL 4.3, and Wayland wl_shm for developers. Headless PTY, diffs, and local MCP for agents.',
		pills: ['11.2 ms startup', '33.1 MiB (1M lines)', '247 MiB/s PTY', '0.0% idle CPU'],
		layout: 'home',
	},
	{
		slug: 'install',
		path: 'witty-terminal.github.io/install',
		badge: 'INSTALL & UPDATE',
		title: 'Install Witty Terminal',
		subtitle: 'SHA-256 verified one-line installer with desktop entry, icons, xterm-witty terminfo, and idempotent updates.',
		command: 'curl -fsSL https://witty-terminal.github.io/install.sh | sh',
		pills: ['Linux', 'macOS', 'Windows', 'AUR', 'Homebrew', 'WinGet', 'Scoop', 'NixOS'],
		layout: 'command',
	},
	{
		slug: 'benchmarks',
		path: 'witty-terminal.github.io/benchmarks',
		badge: 'BENCHMARKS',
		title: 'Verified 3-OS Benchmarks',
		subtitle: 'Reproducible Schema 4.0.0 CI measurements across Linux Wayland, Linux Xvfb, macOS Apple Silicon, and Windows.',
		pills: ['247 MiB/s Wayland PTY', '76x leaner than Foot', '137x leaner than Kitty', '0.0% Idle CPU'],
		stat: { value: '247', unit: 'MiB/s', label: 'Live PTY (Wayland)', sub: '2.27x Foot · 2.29x Ghostty' },
	},
	{
		slug: 'ecosystem',
		path: 'witty-terminal.github.io/ecosystem',
		badge: 'ECOSYSTEM',
		title: 'Linux & Desktop Ecosystem',
		subtitle: 'Core emulator, multi-OS benchmarks, official package repos, and first-class desktop integrations.',
		pills: ['HorneroOS', 'Omarchy', 'Hyprland', 'Pacstall', 'WinGet', 'MCP Registry'],
		stat: { value: '6', unit: 'repos', label: 'Official org repos', sub: 'MIT licensed · Built in V' },
	},
	{
		slug: 'docs',
		path: 'witty-terminal.github.io/docs',
		badge: 'DOCUMENTATION',
		title: 'Witty Terminal Documentation',
		subtitle: 'Practical guides, compositor recipes, side-by-side migration tables, MCP configs, and C11 ABI references.',
		pills: ['16 Guides', '6 Migration Guides', 'AI Agents & MCP', 'CLI & Recipes'],
		stat: { value: '16', unit: 'guides', label: 'Grounded in 0.0.16', sub: 'Instant / search & mobile ready' },
	},
	{
		slug: 'docs-getting-started',
		path: 'witty-terminal.github.io/docs/getting-started',
		badge: 'START HERE',
		title: 'Getting Started with Witty',
		subtitle: 'Install with the one-liner, run +init-config, hot-reload live, browse themes and fonts, and connect with +ssh.',
		pills: ['One-line installer', 'witty +init-config', 'Ctrl+Shift+, reload', 'witty +ssh'],
		stat: { value: '0.0.16', unit: 'ready', label: 'First run in seconds', sub: 'Linux · macOS · Windows' },
	},
	{
		slug: 'docs-cli-and-recipes',
		path: 'witty-terminal.github.io/docs/cli-and-recipes',
		badge: 'START HERE',
		title: 'CLI Actions & Recipes',
		subtitle: 'Full +action subcommand reference plus copy-paste configs for Hyprland, Niri, Sway, HorneroOS, GNOME, and systemd.',
		pills: ['17 +action commands', 'Hyprland / Niri / Sway', 'xdg-terminal-exec', 'wittyclient daemon'],
		stat: { value: '6.99', unit: 'ms', label: 'wittyclient window', sub: '28.4 MiB daemon RSS' },
	},
	{
		slug: 'docs-configuration',
		path: 'witty-terminal.github.io/docs/configuration',
		badge: 'CORE GUIDE',
		title: 'Configuration Reference',
		subtitle: 'config.witty syntax, optional includes, fonts, themes, SIGUSR2 reload, scrollback limits, and hardening.',
		pills: ['config-file includes', 'SIGUSR2 live reload', 'window-save-state', 'harden-graphics-protocol'],
		stat: { value: 'key=val', unit: 'plain', label: 'No scripting runtime', sub: 'Ghostty-compatible syntax' },
	},
	{
		slug: 'docs-keybindings-and-modes',
		path: 'witty-terminal.github.io/docs/keybindings-and-modes',
		badge: 'CORE GUIDE',
		title: 'Keybindings & Modes',
		subtitle: 'Multi-key chord hints, Vi copy mode, keyboard hints, regex scrollback search, broadcast input, and Quick Terminal.',
		pills: ['Vi copy mode', 'Keyboard hints', 'Broadcast input', 'Quick Terminal'],
		stat: { value: '5', unit: 'modes', label: 'Keyboard-first UX', sub: 'Zero mouse required' },
	},
	{
		slug: 'docs-ssh-and-shell-integration',
		path: 'witty-terminal.github.io/docs/ssh-and-shell-integration',
		badge: 'CORE GUIDE',
		title: 'SSH & Shell Integration',
		subtitle: 'Automatic xterm-witty terminfo setup via witty +ssh, 6 shell integrations, OSC 133 prompts, and tmux -CC.',
		pills: ['witty +ssh', 'Bash/Zsh/Fish/pwsh', 'OSC 133 prompts', 'tmux -CC'],
		stat: { value: '6', unit: 'shells', label: 'Out of the box', sub: 'Auto-cached remote terminfo' },
	},
	{
		slug: 'docs-ai-agents',
		path: 'witty-terminal.github.io/docs/ai-agents',
		badge: 'AI AGENTS & MCP',
		title: 'Witty for AI Coding Agents',
		subtitle: 'Local stdio MCP server, ready configs for Claude Code, Codex, OpenCode, Cursor, and Windsurf, plus .cast replay.',
		pills: ['MCP Registry', '11.5x fewer tokens', '11 MCP Tools', 'Headless PTY + .cast'],
		stat: { value: '11.5x', unit: 'fewer', label: '530 vs 6,120 tokens', sub: 'Incremental text diff mode' },
	},
	{
		slug: 'docs-migrating-from-ghostty',
		path: 'witty-terminal.github.io/docs/migrating-from-ghostty',
		badge: 'MIGRATION GUIDE',
		title: 'Switching from Ghostty',
		subtitle: 'Reuse your config and themes directly while moving to V + FastC builds and verified 0.0.16 Wayland speed.',
		pills: ['Ghostty -> Witty', '13.6x faster dev build', '23.6x faster startup', 'V UI (no GTK)'],
		stat: { value: '2.32', unit: 'sec', label: '1-line rebuild', sub: '11.5x faster than Ghostty' },
	},
	{
		slug: 'docs-migrating-from-kitty',
		path: 'witty-terminal.github.io/docs/migrating-from-kitty',
		badge: 'MIGRATION GUIDE',
		title: 'Switching from Kitty',
		subtitle: 'Kitty Graphics and Keyboard protocol parity, OSC 66/72/99/5522, witty +ssh, Vi mode, and keyboard hints.',
		pills: ['kitty.conf -> config.witty', '137x leaner (1M lines)', '52.5x faster startup', 'witty +ssh'],
		stat: { value: '33.1', unit: 'MiB', label: 'vs 4,530 MiB Kitty', sub: '1M-line Wayland scrollback' },
	},
	{
		slug: 'docs-migrating-from-foot',
		path: 'witty-terminal.github.io/docs/migrating-from-foot',
		badge: 'MIGRATION GUIDE',
		title: 'Switching from Foot',
		subtitle: 'Native Wayland wl_shm + wittyclient daemon with built-in splits, tabs, Sixel, Kitty Graphics, and search.',
		pills: ['foot.ini -> config.witty', '76x leaner (1M lines)', '2.27x live PTY', 'Sixel + Kitty'],
		stat: { value: '76x', unit: 'leaner', label: '33.1 vs 2,533 MiB', sub: '1M-line Wayland scrollback' },
	},
	{
		slug: 'docs-migrating-from-alacritty',
		path: 'witty-terminal.github.io/docs/migrating-from-alacritty',
		badge: 'MIGRATION GUIDE',
		title: 'Switching from Alacritty',
		subtitle: 'Translate alacritty.toml and gain built-in tabs, splits, Quick Terminal, Vi mode, hints, Kitty Graphics, and Sixel.',
		pills: ['alacritty.toml -> config.witty', '4.7x faster startup', '4.9x live PTY', 'No forced tmux'],
		stat: { value: '14.8x', unit: 'leaner', label: '31.4 vs 464.5 MiB', sub: 'Post-100k Wayland RSS' },
	},
	{
		slug: 'docs-migrating-from-wezterm',
		path: 'witty-terminal.github.io/docs/migrating-from-wezterm',
		badge: 'MIGRATION GUIDE',
		title: 'Switching from WezTerm',
		subtitle: 'Plain config.witty without Lua runtime overhead, keeping native splits, tabs, witty +ssh, Sixel, and cross-OS parity.',
		pills: ['wezterm.lua -> config.witty', 'window-save-state', 'Sixel + Kitty', 'macOS · Linux · Windows'],
		stat: { value: '24.7', unit: 'MiB', label: 'Wayland idle RSS', sub: '17.3 MiB idle PSS' },
	},
	{
		slug: 'docs-migrating-from-iterm2',
		path: 'witty-terminal.github.io/docs/migrating-from-iterm2',
		badge: 'MIGRATION GUIDE',
		title: 'Switching from iTerm2',
		subtitle: 'Native Apple Silicon Metal + Display P3 terminal with Quick Terminal visor, tmux -CC, Option-as-Alt, and OSC 52.',
		pills: ['iTerm2 -> Native Metal', '26.7 MiB binary', 'tmux -CC', 'Quick Terminal visor'],
		stat: { value: '26.7', unit: 'MiB', label: 'Native macOS binary', sub: 'Metal + Display P3 + CoreText' },
	},
	{
		slug: 'docs-architecture',
		path: 'witty-terminal.github.io/docs/architecture',
		badge: 'ENGINEERING',
		title: 'Architecture & Renderers',
		subtitle: 'V + FastC build pipeline, Metal P3, OpenGL 4.3, Wayland wl_shm, optional Vulkan foundation, and SIMD VT core.',
		pills: ['V + FastC', 'Metal / GL 4.3 / wl_shm', '466.5 MiB/s SIMD width', '750.7 MiB/s VT core'],
		stat: { value: '751', unit: 'MiB/s', label: 'Internal VT stream', sub: '64 KiB batched PTY reader' },
	},
	{
		slug: 'docs-embedding-libwitty-vt',
		path: 'witty-terminal.github.io/docs/embedding-libwitty-vt',
		badge: 'ENGINEERING',
		title: 'Embedding libwitty-vt',
		subtitle: 'C11 ABI (include/witty/vt.h), shared and static libraries, wasm32_emscripten zero-GC build, and FFI examples.',
		pills: ['C11 ABI (vt.h)', 'C / C++ / Rust / Go / Zig', 'wasm32 zero-GC', '.so / .dylib / .dll'],
		stat: { value: 'C11', unit: 'ABI', label: 'include/witty/vt.h', sub: 'Native & WebAssembly targets' },
	},
	{
		slug: 'docs-security',
		path: 'witty-terminal.github.io/docs/security',
		badge: 'ENGINEERING',
		title: 'Security & Verification',
		subtitle: 'SHA256SUMS, keyless Sigstore Cosign bundles, SLSA provenance, CycloneDX 1.5 SBOMs, and runtime hardening.',
		pills: ['SHA256SUMS', 'Cosign OIDC', 'SLSA Provenance', 'CycloneDX 1.5 SBOM'],
		stat: { value: '100%', unit: 'signed', label: 'Zero-trust releases', sub: 'Fail-closed Cosign + SLSA' },
	},
	{
		slug: 'docs-contributing',
		path: 'witty-terminal.github.io/docs/contributing',
		badge: 'ENGINEERING',
		title: 'Contributing to Witty',
		subtitle: 'Pinned V toolchain, 2.32 s FastC incremental rebuild loop, test targets, Vinix cross-builds, and roadmap.',
		pills: ['2.32 s FastC loop', 'make patch-v', 'Vinix cross-build', 'Schema 4.0.0 bench'],
		stat: { value: '2.32', unit: 'sec', label: 'Incremental rebuild', sub: 'TinyCC debug / Clang release' },
	},
];

function esc(s) {
	return String(s)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function renderCardHtml(card) {
	const pillsHtml = card.pills
		.map((p, i) => `<span class="pill${i === 0 ? ' pill-accent' : ''}">${esc(p)}</span>`)
		.join('');

	let rightPanel = '';
	if (card.layout === 'home') {
		rightPanel = `
		<div class="mini-term">
			<div class="term-chrome">
				<span class="dot red"></span><span class="dot yel"></span><span class="dot grn"></span>
				<span class="term-title">witty</span>
			</div>
			<div class="term-body">
				<div><span class="t-prompt">~</span> <span class="t-chev">&gt;</span> witty --version</div>
				<div class="t-bright">Witty 0.0.16</div>
				<div class="t-gap"></div>
				<div class="t-key">renderer  <span class="t-val">Metal / GL 4.3 / wl_shm</span></div>
				<div class="t-key">backend   <span class="t-val">V + FastC + SIMD VT</span></div>
				<div class="t-key">wayland   <span class="t-val">17.3 MiB idle PSS</span></div>
				<div class="t-key">mcp       <span class="t-val">witty-mcp (stdio)</span></div>
				<div class="t-key">security  <span class="t-val">Cosign + SLSA + SBOM</span></div>
				<div class="t-gap"></div>
				<div><span class="t-prompt">~</span> <span class="t-chev">&gt;</span> <span class="cursor"></span></div>
			</div>
		</div>`;
	} else if (card.stat) {
		rightPanel = `
		<div class="stat-panel">
			<div class="stat-value">${esc(card.stat.value)}<span>${esc(card.stat.unit)}</span></div>
			<div class="stat-label">${esc(card.stat.label)}</div>
			<div class="stat-sub">${esc(card.stat.sub)}</div>
		</div>`;
	}

	const commandHtml = card.command
		? `<div class="cmd-box"><span class="cmd-prompt">$</span> ${esc(card.command)}</div>`
		: '';

	const hasRight = Boolean(rightPanel);
	const titleSize = card.title.length > 36 ? 50 : card.title.length > 26 ? 56 : 62;

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
	* { box-sizing: border-box; margin: 0; padding: 0; }
	html, body {
		width: 1200px;
		height: 630px;
		overflow: hidden;
		background: #0b0d1b;
		color: #f3f5ff;
		font-family: "Noto Sans", system-ui, -apple-system, sans-serif;
		-webkit-font-smoothing: antialiased;
	}
	.canvas {
		position: relative;
		width: 1200px;
		height: 630px;
		padding: 52px 60px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		background:
			radial-gradient(680px 420px at 88% 12%, rgba(113, 81, 245, 0.34), transparent 70%),
			radial-gradient(520px 380px at 10% 95%, rgba(35, 93, 227, 0.22), transparent 70%),
			radial-gradient(rgba(148, 163, 224, 0.10) 1px, transparent 1.2px) 0 0 / 26px 26px,
			linear-gradient(145deg, #0b0d1b 0%, #10142a 55%, #0d1124 100%);
	}
	.frame {
		position: absolute;
		inset: 16px;
		border: 1px solid rgba(132, 107, 255, 0.28);
		border-radius: 22px;
		pointer-events: none;
	}
	.top {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 14px;
	}
	.brand-badge {
		background: linear-gradient(135deg, #7940ed, #235de3);
		color: #fff;
		border-radius: 12px;
		padding: 9px 11px;
		font: 700 22px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		box-shadow: 0 8px 24px rgba(101, 70, 239, 0.35);
	}
	.brand-name {
		font-size: 30px;
		font-weight: 700;
		letter-spacing: -0.04em;
		color: #f6f7ff;
	}
	.cat-badge {
		font: 700 15px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		letter-spacing: 0.1em;
		color: #c9beff;
		background: rgba(132, 107, 255, 0.16);
		border: 1px solid rgba(168, 148, 255, 0.42);
		padding: 10px 16px;
		border-radius: 999px;
	}
	.mid {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 44px;
		margin: 18px 0;
	}
	.copy {
		flex: 1;
		min-width: 0;
	}
	h1 {
		font-size: ${titleSize}px;
		font-weight: 800;
		line-height: 1.07;
		letter-spacing: -0.04em;
		color: #ffffff;
		margin-bottom: 18px;
	}
	.subtitle {
		font-size: 23px;
		line-height: 1.42;
		color: #b8c0e0;
		max-width: ${hasRight ? '590px' : '940px'};
	}
	.cmd-box {
		margin-top: 26px;
		display: inline-flex;
		align-items: center;
		gap: 14px;
		background: #070914;
		border: 1px solid rgba(132, 107, 255, 0.45);
		border-radius: 14px;
		padding: 18px 24px;
		font: 600 22px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		color: #eef1ff;
		box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
	}
	.cmd-prompt { color: #76e0bf; font-weight: 700; }
	.pills {
		margin-top: 26px;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.pill {
		font: 600 15px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		color: #d6dcf5;
		background: rgba(255, 255, 255, 0.06);
		border: 1px solid rgba(255, 255, 255, 0.14);
		padding: 9px 14px;
		border-radius: 10px;
	}
	.pill-accent {
		color: #e4ddff;
		background: rgba(101, 70, 239, 0.28);
		border-color: rgba(149, 128, 255, 0.6);
	}
	.mini-term {
		width: 400px;
		flex-shrink: 0;
		background: #0a0c18;
		border: 1px solid rgba(132, 107, 255, 0.32);
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 22px 50px rgba(0, 0, 0, 0.55);
	}
	.term-chrome {
		display: flex;
		align-items: center;
		gap: 7px;
		padding: 11px 15px;
		background: #14172a;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}
	.dot { width: 11px; height: 11px; border-radius: 50%; }
	.red { background: #ff5f57; }
	.yel { background: #febc2e; }
	.grn { background: #28c840; }
	.term-title {
		margin-left: 8px;
		font: 600 13px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		color: #9ba3c4;
	}
	.term-body {
		padding: 18px 20px;
		font: 500 15px/1.62 "Liberation Mono", "DejaVu Sans Mono", monospace;
		color: #c8d0ed;
	}
	.t-prompt { color: #76e0bf; font-weight: 700; }
	.t-chev { color: #9580ff; font-weight: 700; }
	.t-bright { color: #ffffff; font-weight: 700; }
	.t-key { color: #8c96bd; }
	.t-val { color: #dce3ff; }
	.t-gap { height: 10px; }
	.cursor {
		display: inline-block;
		width: 9px;
		height: 17px;
		background: #846bff;
		vertical-align: -3px;
	}
	.stat-panel {
		width: 300px;
		flex-shrink: 0;
		padding: 34px 30px;
		border-radius: 22px;
		background: linear-gradient(160deg, rgba(101, 70, 239, 0.24), rgba(20, 24, 49, 0.85));
		border: 1px solid rgba(149, 128, 255, 0.45);
		box-shadow: 0 20px 44px rgba(0, 0, 0, 0.45);
		text-align: left;
	}
	.stat-value {
		font: 800 66px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		letter-spacing: -0.05em;
		color: #ffffff;
	}
	.stat-value span {
		display: block;
		margin-top: 6px;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: #a894ff;
		text-transform: uppercase;
	}
	.stat-label {
		margin-top: 16px;
		font-size: 19px;
		font-weight: 700;
		color: #eef1ff;
	}
	.stat-sub {
		margin-top: 6px;
		font: 500 14px/1.4 "Liberation Mono", "DejaVu Sans Mono", monospace;
		color: #b4bce0;
	}
	.bottom {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 18px;
		border-top: 1px solid rgba(255, 255, 255, 0.10);
		font: 500 16px/1 "Liberation Mono", "DejaVu Sans Mono", monospace;
		color: #9ba3c7;
	}
	.url { color: #d0d6f2; }
	.meta { color: #9fa7cc; }
</style>
</head>
<body>
<div class="canvas">
	<div class="frame"></div>
	<div class="top">
		<div class="brand">
			<span class="brand-badge">&gt;_</span>
			<span class="brand-name">Witty</span>
		</div>
		<span class="cat-badge">${esc(card.badge)}</span>
	</div>
	<div class="mid">
		<div class="copy">
			<h1>${esc(card.title)}</h1>
			<p class="subtitle">${esc(card.subtitle)}</p>
			${commandHtml}
			<div class="pills">${pillsHtml}</div>
		</div>
		${rightPanel}
	</div>
	<div class="bottom">
		<span class="url">${esc(card.path)}</span>
		<span class="meta">MIT License · Built in V</span>
	</div>
</div>
</body>
</html>`;
}

function findChromium() {
	const candidates = ['/usr/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium-browser'];
	for (const c of candidates) {
		if (fs.existsSync(c)) return c;
	}
	throw new Error('Could not find chromium/google-chrome binary.');
}

async function launchChromium(bin) {
	const userDataDir = fs.mkdtempSync('/tmp/witty-og-');
	const proc = spawn(
		bin,
		[
			'--headless=new',
			'--disable-gpu',
			'--no-sandbox',
			'--disable-dev-shm-usage',
			'--disable-background-networking',
			'--no-first-run',
			'--remote-debugging-port=0',
			`--user-data-dir=${userDataDir}`,
			'about:blank',
		],
		{ stdio: ['ignore', 'ignore', 'pipe'] },
	);
	const wsUrl = await new Promise((resolve, reject) => {
		let buf = '';
		const timer = setTimeout(() => reject(new Error('Chromium startup timeout')), 15000);
		proc.stderr.on('data', (chunk) => {
			buf += chunk.toString();
			const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
			if (m) {
				clearTimeout(timer);
				resolve(m[1]);
			}
		});
		proc.on('exit', (code) => {
			clearTimeout(timer);
			reject(new Error(`Chromium exited (${code}): ${buf}`));
		});
	});
	return { proc, wsUrl, userDataDir };
}

class CDP {
	constructor(url) {
		this.ws = new WebSocket(url);
		this.id = 0;
		this.pending = new Map();
	}
	async connect() {
		await new Promise((res, rej) => {
			this.ws.addEventListener('open', res, { once: true });
			this.ws.addEventListener('error', rej, { once: true });
		});
		this.ws.addEventListener('message', (ev) => {
			const msg = JSON.parse(ev.data);
			if (msg.id && this.pending.has(msg.id)) {
				const { resolve, reject } = this.pending.get(msg.id);
				this.pending.delete(msg.id);
				if (msg.error) reject(new Error(JSON.stringify(msg.error)));
				else resolve(msg.result);
			}
		});
	}
	send(method, params = {}) {
		const id = ++this.id;
		return new Promise((resolve, reject) => {
			this.pending.set(id, { resolve, reject });
			this.ws.send(JSON.stringify({ id, method, params }));
		});
	}
	close() {
		this.ws.close();
	}
}

async function main() {
	fs.mkdirSync(OUT_DIR, { recursive: true });
	const chromiumBin = findChromium();
	let activeHtml = '';
	const srv = http.createServer((_, res) => {
		res.setHeader('Content-Type', 'text/html; charset=utf-8');
		res.end(activeHtml);
	});
	await new Promise((r) => srv.listen(0, '127.0.0.1', r));
	const httpPort = srv.address().port;
	const { proc, wsUrl, userDataDir } = await launchChromium(chromiumBin);

	try {
		const browser = new CDP(wsUrl);
		await browser.connect();
		const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank' });
		const port = wsUrl.match(/:(\d+)\//)[1];
		const page = new CDP(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
		await page.connect();

		await page.send('Page.enable');
		await page.send('Emulation.setDeviceMetricsOverride', {
			width: 1200,
			height: 630,
			deviceScaleFactor: 1,
			mobile: false,
		});

		for (const card of CARDS) {
			activeHtml = renderCardHtml(card);
			await page.send('Page.navigate', { url: `http://127.0.0.1:${httpPort}/${card.slug}` });
			await new Promise((r) => setTimeout(r, 80));
			const shot = await page.send('Page.captureScreenshot', { format: 'png' });
			const outPath = path.join(OUT_DIR, `${card.slug}.png`);
			fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
		}

		page.close();
		browser.close();
		console.log(`Generated ${CARDS.length} bespoke 1200x630 PNG OG cards in ${path.relative(REPO_ROOT, OUT_DIR)}/`);
	} finally {
		proc.kill('SIGKILL');
		srv.close();
		fs.rmSync(userDataDir, { recursive: true, force: true });
	}
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
