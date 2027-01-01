#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const distDir = path.resolve(REPO_ROOT, process.argv[2] || 'dist');

const REQUIRED_ROUTES = [
	'index.html',
	'install/index.html',
	'benchmarks/index.html',
	'docs/index.html',
	'docs/getting-started/index.html',
	'docs/cli-and-recipes/index.html',
	'docs/configuration/index.html',
	'docs/keybindings-and-modes/index.html',
	'docs/ssh-and-shell-integration/index.html',
	'docs/ai-agents/index.html',
	'docs/migrating-from-ghostty/index.html',
	'docs/migrating-from-kitty/index.html',
	'docs/migrating-from-foot/index.html',
	'docs/migrating-from-alacritty/index.html',
	'docs/migrating-from-wezterm/index.html',
	'docs/migrating-from-iterm2/index.html',
	'docs/architecture/index.html',
	'docs/embedding-libwitty-vt/index.html',
	'docs/security/index.html',
	'docs/contributing/index.html',
	'ecosystem/index.html',
	'witty/index.html',
	'images/witty.png',
	'images/witty-macos.png',
	'images/icon.png',
	'images/logos/witty.svg',
	'images/logos/witty.png',
	'images/logos/ghostty.png',
	'images/logos/kitty.svg',
	'images/logos/alacritty.svg',
	'images/logos/wezterm.svg',
	'images/logos/foot.svg',
	'images/logos/xterm.svg',
	'images/logos/st.svg',
	'images/logos/vlang.svg',
	'favicon.svg',
	'favicon.png',
	'install.sh',
	'install.ps1',
	'llms.txt',
	'llms-full.txt',
	'index.md',
	'install.md',
	'benchmarks.md',
	'ecosystem.md',
	'docs.md',
	'docs/ai-agents.md',
	'docs/migrating-from-kitty.md',
	'og/home.png',
	'og/docs.png',
	'og/install.png',
	'og/benchmarks.png',
	'og/docs-ai-agents.png',
	'.nojekyll',
	'sitemap-index.xml',
];

const REDIRECT_ONLY_FILES = new Set(['witty/index.html']);

function collectFiles(dir, extFilter, results = []) {
	if (!fs.existsSync(dir)) return results;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			collectFiles(full, extFilter, results);
		} else if (entry.isFile() && extFilter(entry.name)) {
			results.push(full);
		}
	}
	return results;
}

function isExternalOrIgnored(url) {
	const t = url.trim();
	return (
		!t ||
		t.startsWith('http://') ||
		t.startsWith('https://') ||
		t.startsWith('mailto:') ||
		t.startsWith('tel:') ||
		t.startsWith('data:') ||
		t.startsWith('javascript:')
	);
}

function extractIds(html) {
	const ids = new Set();
	const idRe = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
	let m;
	while ((m = idRe.exec(html)) !== null) {
		ids.add(m[1] || m[2]);
	}
	return ids;
}

function resolveTarget(fromFile, rawUrl) {
	const [withoutHash, fragment] = rawUrl.trim().split('#', 2);
	const [cleanPath] = withoutHash.split('?', 2);

	let targetPath;
	if (!cleanPath) {
		targetPath = fromFile;
	} else if (cleanPath.startsWith('/')) {
		targetPath = path.join(distDir, cleanPath.slice(1));
	} else {
		targetPath = path.resolve(path.dirname(fromFile), cleanPath);
	}

	if (!targetPath.startsWith(distDir)) {
		return { ok: false, reason: 'escapes dist directory', targetPath, fragment };
	}

	if (fs.existsSync(targetPath)) {
		const stat = fs.statSync(targetPath);
		if (stat.isDirectory()) {
			const idx = path.join(targetPath, 'index.html');
			if (fs.existsSync(idx)) {
				return { ok: true, filePath: idx, fragment };
			}
			return { ok: false, reason: 'directory without index.html', targetPath, fragment };
		}
		return { ok: true, filePath: targetPath, fragment };
	}

	const asDirIndex = path.join(targetPath, 'index.html');
	if (fs.existsSync(asDirIndex)) {
		return { ok: true, filePath: asDirIndex, fragment };
	}

	return { ok: false, reason: 'file not found', targetPath, fragment };
}

function main() {
	const errors = [];

	if (!fs.existsSync(distDir)) {
		console.error(`dist directory not found: ${distDir}`);
		process.exit(1);
	}

	for (const rel of REQUIRED_ROUTES) {
		const full = path.join(distDir, rel);
		if (!fs.existsSync(full)) {
			errors.push(`Missing required output: ${rel}`);
		}
	}

	const htmlFiles = collectFiles(distDir, (name) => name.endsWith('.html'));
	const idCache = new Map();
	const htmlCache = new Map();
	const seenOgImages = new Set();

	for (const file of htmlFiles) {
		const content = fs.readFileSync(file, 'utf8');
		htmlCache.set(file, content);
		idCache.set(file, extractIds(content));
	}

	for (const file of htmlFiles) {
		const rel = path.relative(distDir, file);
		const html = htmlCache.get(file);

		// Each workload can have its own latest measured revision.
		if (rel === 'benchmarks/index.html') {
			for (const [table] of html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)) {
				const text = table.replace(/<[^>]+>/g, ' ');
				const revisions = new Set(Array.from(text.matchAll(/\bWitty\s+([a-f0-9]{7,40})\b/gi), m => m[1]));
				if (revisions.size > 1) {
					errors.push(`${rel}: show only the latest measured Witty revision per table (found ${[...revisions].join(', ')})`);
				}
			}
		}

		// Check forbidden typographic dashes in generated HTML
		if (html.includes('\u2014') || html.includes('&mdash;') || html.includes('&#8212;')) {
			errors.push(`${rel}: contains forbidden em-dash`);
		}
		if (html.includes('\u2013') || html.includes('&ndash;') || html.includes('&#8211;')) {
			errors.push(`${rel}: contains forbidden en-dash`);
		}

		// Metadata checks
		const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
		if (!titleMatch || !titleMatch[1].trim()) {
			errors.push(`${rel}: missing or empty <title>`);
		}
		const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
		if (!descMatch || !descMatch[1].trim()) {
			errors.push(`${rel}: missing or empty <meta name="description">`);
		}
		const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
		if (!canonicalMatch || !canonicalMatch[1].startsWith('https://witty-terminal.github.io/')) {
			errors.push(`${rel}: missing or invalid canonical link`);
		}

		// OG / Twitter / theme-color / unique 1200x630 PNG checks on content pages
		if (!REDIRECT_ONLY_FILES.has(rel)) {
			const themeColor = html.match(/<meta\s+name="theme-color"\s+content="#6366f1"/i);
			if (!themeColor) {
				errors.push(`${rel}: missing theme-color meta tag`);
			}
			const ogImgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
			const twImgMatch = html.match(/<meta\s+name="twitter:image"\s+content="([^"]+)"/i);
			const ogW = html.match(/<meta\s+property="og:image:width"\s+content="1200"/i);
			const ogH = html.match(/<meta\s+property="og:image:height"\s+content="630"/i);
			if (!ogImgMatch || !ogImgMatch[1].startsWith('https://witty-terminal.github.io/og/') || !ogImgMatch[1].endsWith('.png')) {
				errors.push(`${rel}: missing or invalid bespoke og:image (${ogImgMatch?.[1] ?? 'none'})`);
			} else {
				const ogUrl = ogImgMatch[1];
				if (seenOgImages.has(ogUrl)) {
					errors.push(`${rel}: duplicate og:image (${ogUrl})`);
				}
				seenOgImages.add(ogUrl);
				const ogRel = ogUrl.replace('https://witty-terminal.github.io/', '');
				const ogFile = path.join(distDir, ogRel);
				if (!fs.existsSync(ogFile)) {
					errors.push(`${rel}: og:image file missing in dist (${ogRel})`);
				}
				if (twImgMatch?.[1] !== ogUrl) {
					errors.push(`${rel}: twitter:image does not match og:image`);
				}
			}
			if (!ogW || !ogH) {
				errors.push(`${rel}: missing og:image:width=1200 or og:image:height=630`);
			}
			if (ogImgMatch?.[1]?.includes('witty-macos.png') || descMatch?.[1]?.includes('1.3.0-master')) {
				errors.push(`${rel}: references stale og:image or 1.3.0-master metadata`);
			}
		}

		// Check h2/h3 headings on content pages have id attributes for deep linking
		if (!REDIRECT_ONLY_FILES.has(rel)) {
			const headingRe = /<(h2|h3)(\s[^>]*)?>/gi;
			let hm;
			while ((hm = headingRe.exec(html)) !== null) {
				const attrs = hm[2] || '';
				if (!/\bid\s*=\s*["'][^"']+["']/i.test(attrs) && !/data-no-anchor/i.test(attrs)) {
					errors.push(`${rel}: <${hm[1]}> heading missing id attribute (${hm[0]})`);
				}
			}
		}

		// Check all href and src internal targets and fragment IDs
		const attrRe = /\b(?:href|src)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
		let am;
		while ((am = attrRe.exec(html)) !== null) {
			const rawUrl = am[1] || am[2];
			if (isExternalOrIgnored(rawUrl)) continue;
			const resolved = resolveTarget(file, rawUrl);
			if (!resolved.ok) {
				errors.push(`${rel}: broken link "${rawUrl}" (${resolved.reason})`);
				continue;
			}
			if (resolved.fragment) {
				const targetIds = idCache.get(resolved.filePath);
				if (!targetIds || !targetIds.has(resolved.fragment)) {
					errors.push(
						`${rel}: broken fragment "${rawUrl}" (id="#${resolved.fragment}" not found in ${path.relative(distDir, resolved.filePath)})`,
					);
				}
			}
		}
	}

	// Verify generated llms.txt, llms-full.txt, and Markdown mirrors
	const mdFiles = [
		path.join(distDir, 'llms.txt'),
		path.join(distDir, 'llms-full.txt'),
		...collectFiles(distDir, (name) => name.endsWith('.md')),
	];
	for (const file of mdFiles) {
		const rel = path.relative(distDir, file);
		if (!fs.existsSync(file)) {
			errors.push(`Missing LLM markdown artifact: ${rel}`);
			continue;
		}
		const content = fs.readFileSync(file, 'utf8');
		if (content.trim().length < 20) {
			errors.push(`${rel}: markdown artifact is unexpectedly empty`);
		}
		if (content.includes('\u2014') || content.includes('\u2013')) {
			errors.push(`${rel}: markdown artifact contains forbidden em-dash or en-dash`);
		}
	}

	// Also scan source files for forbidden em-dash / en-dash
	const srcFiles = collectFiles(
		path.join(REPO_ROOT, 'src'),
		(name) => name.endsWith('.astro') || name.endsWith('.ts') || name.endsWith('.md') || name.endsWith('.css'),
	);
	for (const file of srcFiles) {
		const content = fs.readFileSync(file, 'utf8');
		const rel = path.relative(REPO_ROOT, file);
		if (content.includes('\u2014') || content.includes('\u2013')) {
			errors.push(`${rel}: source file contains forbidden em-dash or en-dash`);
		}
	}

	if (errors.length > 0) {
		console.error(`Site verification failed with ${errors.length} error(s):`);
		for (const err of errors) {
			console.error(`  - ${err}`);
		}
		process.exit(1);
	}

	console.log(
		`Verified ${htmlFiles.length} HTML pages, ${REQUIRED_ROUTES.length} required outputs, all internal links/anchors, metadata, and zero em/en dashes.`,
	);
}

main();
