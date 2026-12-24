#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TARGET_PATH = path.resolve(__dirname, '..', 'src', 'data', 'benchmarks-runtime.json');
const SOURCE_URL =
	process.env.WITTY_BENCHMARKS_URL ||
	'https://raw.githubusercontent.com/witty-terminal/benchmarks/main/results/latest.json';

async function main() {
	if (process.env.SKIP_BENCHMARK_SYNC === '1') {
		console.log('SKIP_BENCHMARK_SYNC=1 set; using committed src/data/benchmarks-runtime.json');
		return;
	}

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 8000);
	try {
		const res = await fetch(SOURCE_URL, {
			signal: controller.signal,
			headers: { 'User-Agent': 'witty-terminal-website-sync' },
		});
		if (!res.ok) {
			throw new Error(`HTTP ${res.status}`);
		}
		const text = await res.text();
		const parsed = JSON.parse(text);
		if (!parsed?.schema_version || !parsed?.platforms?.linux || !parsed?.platforms?.macos) {
			throw new Error('Unexpected benchmark JSON schema');
		}
		fs.writeFileSync(TARGET_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
		console.log(
			`Synced benchmarks-runtime.json (schema ${parsed.schema_version}, generated_at ${parsed.generated_at})`,
		);
	} catch (err) {
		if (fs.existsSync(TARGET_PATH)) {
			console.warn(
				`Warning: could not fetch live benchmarks from ${SOURCE_URL} (${err.message}); keeping committed fallback.`,
			);
			return;
		}
		console.error(`Failed to fetch benchmarks and no fallback exists at ${TARGET_PATH}: ${err.message}`);
		process.exit(1);
	} finally {
		clearTimeout(timer);
	}
}

main();
