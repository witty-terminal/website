#!/usr/bin/env node
/**
 * Build-time llmstxt.org generator for witty-terminal.github.io.
 * Converts built Astro HTML pages under dist/ into clean Markdown mirrors,
 * /llms.txt, and /llms-full.txt so agent context never drifts from live pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(REPO_ROOT, process.argv[2] || 'dist');
const SITE_URL = 'https://witty-terminal.github.io';

const SECTIONS = [
	{
		heading: 'Main Pages',
		pages: [
			{ route: '/', md: 'index.md', title: 'Witty Terminal Home', desc: 'Overview, one-line installer, verified 0.0.17 Wayland/macOS numbers, and comparison matrix' },
			{ route: '/install/', md: 'install.md', title: 'Install Witty Terminal', desc: 'One-line installer (install.sh / install.ps1), Linux, macOS, Windows, NixOS, AUR, Homebrew, WinGet, Scoop, and Quick Start' },
			{ route: '/benchmarks/', md: 'benchmarks.md', title: 'Benchmarks', desc: 'Reproducible Schema 4.0.0 multi-OS compile, Wayland, Xvfb, macOS, Windows, and AI agent token benchmarks' },
			{ route: '/ecosystem/', md: 'ecosystem.md', title: 'Ecosystem', desc: 'Official witty-terminal repositories and Linux/desktop integrations' },
			{ route: '/docs/', md: 'docs.md', title: 'Documentation Hub', desc: 'Index of all 16 guides, recipes, migration tables, and engineering references' },
		],
	},
	{
		heading: 'Start Here',
		pages: [
			{ route: '/docs/getting-started/', md: 'docs/getting-started.md', title: 'Getting started', desc: 'One-liner install, +init-config, hot-reload, themes, fonts, and +ssh quick start' },
			{ route: '/docs/cli-and-recipes/', md: 'docs/cli-and-recipes.md', title: 'CLI and recipes', desc: 'Full +action subcommand reference plus Hyprland, Niri, Sway, HorneroOS, GNOME, and wittyclient recipes' },
		],
	},
	{
		heading: 'Core Guides',
		pages: [
			{ route: '/docs/configuration/', md: 'docs/configuration.md', title: 'Configuration', desc: 'config.witty syntax, includes, fonts, themes, SIGUSR2 reload, scrollback, and hardening flags' },
			{ route: '/docs/keybindings-and-modes/', md: 'docs/keybindings-and-modes.md', title: 'Keybindings and modes', desc: 'Default shortcuts, chords, Vi copy mode, keyboard hints, regex search, broadcast input, and Quick Terminal' },
			{ route: '/docs/ssh-and-shell-integration/', md: 'docs/ssh-and-shell-integration.md', title: 'SSH and shell integration', desc: 'witty +ssh terminfo bootstrap, 6 shell integrations, OSC 133 prompts, tmux -CC, and wittyclient daemon' },
			{ route: '/docs/ai-agents/', md: 'docs/ai-agents.md', title: 'AI agents and MCP', desc: 'Official MCP Registry io.github.witty-terminal/witty-mcp, 11-tool catalog, IDE configs, 11.5x token savings, and .cast' },
		],
	},
	{
		heading: 'Migration Guides',
		pages: [
			{ route: '/docs/migrating-from-ghostty/', md: 'docs/migrating-from-ghostty.md', title: 'Switching from Ghostty', desc: 'Config reuse, Ghostty compatibility, and verified 0.0.17 comparison' },
			{ route: '/docs/migrating-from-kitty/', md: 'docs/migrating-from-kitty.md', title: 'Switching from Kitty', desc: 'kitty.conf mapping, Kitty Graphics/Keyboard, OSC 66/72/99/5522, +ssh, Vi mode, and hints' },
			{ route: '/docs/migrating-from-foot/', md: 'docs/migrating-from-foot.md', title: 'Switching from Foot', desc: 'foot.ini mapping, Wayland sw_wayland + wittyclient daemon, Sixel, and Kitty Graphics' },
			{ route: '/docs/migrating-from-alacritty/', md: 'docs/migrating-from-alacritty.md', title: 'Switching from Alacritty', desc: 'alacritty.toml translation table, native tabs/splits/Quick Terminal, Vi mode, and hints' },
			{ route: '/docs/migrating-from-wezterm/', md: 'docs/migrating-from-wezterm.md', title: 'Switching from WezTerm', desc: 'wezterm.lua translation table, native splits/tabs, window-save-state, and +ssh' },
			{ route: '/docs/migrating-from-iterm2/', md: 'docs/migrating-from-iterm2.md', title: 'Switching from iTerm2', desc: 'macOS Apple Silicon migration: Homebrew install, Metal P3, Quick Terminal visor, tmux -CC, Option-as-Alt' },
		],
	},
	{
		heading: 'Engineering',
		pages: [
			{ route: '/docs/architecture/', md: 'docs/architecture.md', title: 'Architecture', desc: 'V + FastC pipeline, Metal/OpenGL 4.3/Wayland wl_shm/Vulkan renderers, batched PTY reader, and roadmap' },
			{ route: '/docs/embedding-libwitty-vt/', md: 'docs/embedding-libwitty-vt.md', title: 'Embedding libwitty-vt', desc: 'C11 ABI (include/witty/vt.h), shared/static libraries, wasm32 zero-GC build, and C/C++/Rust/Go/Zig snippets' },
			{ route: '/docs/security/', md: 'docs/security.md', title: 'Security and verification', desc: 'SHA256SUMS, keyless Sigstore Cosign, SLSA provenance, CycloneDX 1.5 SBOM, and runtime hardening' },
			{ route: '/docs/contributing/', md: 'docs/contributing.md', title: 'Contributing', desc: '2.32 s FastC rebuild loop, tests, Vinix cross-builds, and reproducible benchmarks' },
		],
	},
];

function decodeEntities(s) {
	return s
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&apos;/g, "'")
		.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
		.replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)))
		.replace(/[\u2013\u2014]/g, '-');
}

function stripTags(s) {
	return decodeEntities(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
}

function tableToMarkdown(tableHtml) {
	const rows = [];
	for (const trMatch of tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
		const cells = [];
		for (const cMatch of trMatch[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
			const cell = inlineToMd(cMatch[2]).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
			cells.push(cell);
		}
		if (cells.length > 0) rows.push(cells);
	}
	if (rows.length === 0) return '';
	const cols = Math.max(...rows.map((r) => r.length));
	const padRow = (r) => {
		const out = [...r];
		while (out.length < cols) out.push('');
		return `| ${out.join(' | ')} |`;
	};
	const lines = [padRow(rows[0]), `| ${Array(cols).fill('---').join(' | ')} |`];
	for (let i = 1; i < rows.length; i++) lines.push(padRow(rows[i]));
	return `\n\n${lines.join('\n')}\n\n`;
}

function inlineToMd(html) {
	let s = html;
	s = s.replace(/<a\b[^>]*class="[^"]*anchor-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');
	s = s.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner) => `\`${decodeEntities(inner.replace(/<[^>]+>/g, '')).trim()}\``);
	s = s.replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => `**${stripTags(inner)}**`);
	s = s.replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, inner) => `*${stripTags(inner)}*`);
	s = s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
		const label = stripTags(inner);
		if (!label) return '';
		const url = href.startsWith('/') ? `${SITE_URL}${href}` : href;
		return `[${label}](${url})`;
	});
	s = s.replace(/<[^>]+>/g, '');
	return decodeEntities(s).replace(/[ \t]+/g, ' ').trim();
}

function htmlToMarkdown(fullHtml, pageMeta) {
	// Extract main content (<article class="docs-article"> for docs, <main> otherwise)
	const articleMatch = fullHtml.match(/<article\b[^>]*class="[^"]*docs-article[^"]*"[^>]*>([\s\S]*?)<\/article>/i);
	const mainMatch = fullHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
	let body = articleMatch ? articleMatch[1] : mainMatch ? mainMatch[1] : fullHtml;

	// Strip interactive chrome
	body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
	body = body.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
	body = body.replace(/<nav\b[^>]*class="[^"]*(?:docs-pager|install-jump-nav)[^"]*"[^>]*>[\s\S]*?<\/nav>/gi, '');
	body = body.replace(/<div\b[^>]*class="[^"]*(?:docs-llm-bar|docs-breadcrumb|docs-hub-search|code-block-head|install-tabs)[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '');
	body = body.replace(/<button\b[^>]*>[\s\S]*?<\/button>/gi, '');
	body = body.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '');
	body = body.replace(/<a\b[^>]*class="[^"]*anchor-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '');

	// Protect <pre><code> blocks with placeholders
	const codeBlocks = [];
	body = body.replace(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, inner) => {
		const code = decodeEntities(inner.replace(/<[^>]+>/g, '')).replace(/\n$/, '');
		const idx = codeBlocks.length;
		codeBlocks.push(`\n\n\`\`\`sh\n${code}\n\`\`\`\n\n`);
		return `@@CODEBLOCK_${idx}@@`;
	});

	// Convert tables with placeholders
	body = body.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tbl) => {
		const idx = codeBlocks.length;
		codeBlocks.push(tableToMarkdown(tbl));
		return `@@CODEBLOCK_${idx}@@`;
	});

	// Convert headings
	body = body.replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner) => `\n\n# ${stripTags(inner)}\n\n`);
	body = body.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `\n\n## ${stripTags(inner)}\n\n`);
	body = body.replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `\n\n### ${stripTags(inner)}\n\n`);
	body = body.replace(/<h4\b[^>]*>([\s\S]*?)<\/h4>/gi, (_, inner) => `\n\n#### ${stripTags(inner)}\n\n`);

	// Convert list items and paragraphs
	body = body.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${inlineToMd(inner)}`);
	body = body.replace(/<\/(?:ul|ol)>/gi, '\n\n');
	body = body.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => {
		const md = inlineToMd(inner);
		return md ? `\n\n${md}\n\n` : '';
	});
	body = body.replace(/<br\s*\/?>/gi, '\n');

	// Strip remaining tags & decode
	body = body.replace(/<[^>]+>/g, ' ');
	body = decodeEntities(body);

	// Restore code blocks & tables
	body = body.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)] || '');

	// Normalize whitespace cleanly
	body = body
		.split('\n')
		.map((line) => line.replace(/[ \t]+$/g, '').replace(/^ {2,}(?=[-#|])/g, ''))
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();

	const header = `Source: ${SITE_URL}${pageMeta.route}\n\n`;
	return `${header}${body}\n`;
}

function main() {
	if (!fs.existsSync(DIST_DIR)) {
		console.error(`dist directory not found: ${DIST_DIR}`);
		process.exit(1);
	}

	const allPages = SECTIONS.flatMap((s) => s.pages);
	const fullParts = [
		`# Witty Terminal (Full Documentation Context)\n`,
		`> The fast native terminal for humans and AI agents, written in V. Release 0.0.17.\n`,
		`Canonical index: ${SITE_URL}/llms.txt\n`,
	];

	let count = 0;
	for (const p of allPages) {
		const htmlRel = p.route === '/' ? 'index.html' : `${p.route.replace(/^\/|\/$/g, '')}/index.html`;
		const htmlPath = path.join(DIST_DIR, htmlRel);
		if (!fs.existsSync(htmlPath)) {
			console.error(`Missing HTML for llms mirror: ${htmlRel}`);
			process.exit(1);
		}
		const html = fs.readFileSync(htmlPath, 'utf8');
		const md = htmlToMarkdown(html, p);
		const outPath = path.join(DIST_DIR, p.md);
		fs.mkdirSync(path.dirname(outPath), { recursive: true });
		fs.writeFileSync(outPath, md, 'utf8');
		fullParts.push(`\n---\n\n${md}`);
		count++;
	}

	// Build /llms.txt strictly following https://llmstxt.org/
	const llmsLines = [
		'# Witty Terminal',
		'',
		'> Witty is the fast native terminal emulator for humans and AI agents, written in V. On Linux it renders with OpenGL 4.3, native Wayland wl_shm + wittyclient, or optional Vulkan; on macOS Apple Silicon it renders with Metal and Display P3; on Windows it uses ConPTY and OpenGL 4.3. For AI agents it ships --headless, --agent JSON output, incremental text diffs (11.5x fewer tokens than screenshots), display-free PNG capture, asciinema .cast v2/v3 replay, and an opt-in local stdio MCP server (io.github.witty-terminal/witty-mcp).',
		'',
		`Full single-file context: [llms-full.txt](${SITE_URL}/llms-full.txt)`,
		'',
	];

	for (const sec of SECTIONS) {
		llmsLines.push(`## ${sec.heading}`);
		llmsLines.push('');
		for (const p of sec.pages) {
			llmsLines.push(`- [${p.title}](${SITE_URL}/${p.md}): ${p.desc}`);
		}
		llmsLines.push('');
	}

	llmsLines.push('## Optional');
	llmsLines.push('');
	llmsLines.push(`- [One-line installer (Linux/macOS)](${SITE_URL}/install.sh): SHA-256 verified POSIX installer and updater`);
	llmsLines.push(`- [One-line installer (Windows PowerShell)](${SITE_URL}/install.ps1): SHA-256 verified Windows installer and updater`);
	llmsLines.push('- [GitHub Repository](https://github.com/witty-terminal/witty): Core terminal emulator, libwitty-vt, and build tools');
	llmsLines.push('- [GitHub Releases](https://github.com/witty-terminal/witty/releases): Signed binaries, SHA256SUMS, Cosign bundles, SLSA provenance, CycloneDX SBOM, and .mcpb bundles');
	llmsLines.push('- [Benchmarks Repository](https://github.com/witty-terminal/benchmarks): Reproducible pure-V Schema 4.0.0 multi-OS benchmark suite');
	llmsLines.push('- [ROADMAP.md](https://github.com/witty-terminal/witty/blob/master/ROADMAP.md): Shipped 0.0.17 milestones and path to 0.1.0 / 1.0.0');
	llmsLines.push('');

	fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8');
	fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), fullParts.join('\n'), 'utf8');
	console.log(`Generated llms.txt, llms-full.txt, and ${count} clean Markdown mirrors in ${path.relative(REPO_ROOT, DIST_DIR)}/`);
}

main();
