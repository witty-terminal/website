#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TARGET_PATH = path.resolve(__dirname, '..', 'src', 'data', 'benchmarks-runtime.json');
const AGENT_TARGET_PATH = path.resolve(__dirname, '..', 'src', 'data', 'benchmarks-agent-workloads.json');
const WAYLAND_TARGET_PATH = path.resolve(__dirname, '..', 'src', 'data', 'benchmarks-wayland.json');

const SOURCE_URL =
	process.env.WITTY_BENCHMARKS_URL ||
	'https://raw.githubusercontent.com/witty-terminal/benchmarks/main/results/latest.json';
const AGENT_SOURCE_URL =
	process.env.WITTY_AGENT_WORKLOADS_URL ||
	'https://raw.githubusercontent.com/witty-terminal/benchmarks/main/results/agent-workloads.json';
const WAYLAND_SOURCE_URL =
	process.env.WITTY_WAYLAND_BENCHMARKS_URL ||
	'https://raw.githubusercontent.com/witty-terminal/benchmarks/main/results/linux-wayland.json';

function isSupportedSchemaVersion(ver) {
	return typeof ver === 'string' && (ver.startsWith('3.') || ver.startsWith('4.'));
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const res = await fetch(url, {
			signal: controller.signal,
			headers: { 'User-Agent': 'witty-terminal-website-sync' },
		});
		if (!res.ok) {
			throw new Error(`HTTP ${res.status}`);
		}
		return JSON.parse(await res.text());
	} finally {
		clearTimeout(timer);
	}
}

async function syncMainBenchmarks() {
	try {
		const parsed = await fetchJsonWithTimeout(SOURCE_URL);
		if (
			!isSupportedSchemaVersion(parsed?.schema_version) ||
			!parsed?.platforms?.linux ||
			!parsed?.platforms?.macos
		) {
			throw new Error(`Unexpected benchmark JSON schema (${parsed?.schema_version ?? 'missing'})`);
		}
		fs.writeFileSync(TARGET_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
		const osList = ['linux', 'macos', ...(parsed.platforms.windows ? ['windows'] : [])].join(', ');
		console.log(
			`Synced benchmarks-runtime.json (schema ${parsed.schema_version}, platforms: ${osList}, generated_at ${parsed.generated_at})`,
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
	}
}

async function syncAgentWorkloads() {
	try {
		const parsed = await fetchJsonWithTimeout(AGENT_SOURCE_URL, 6000);
		if (
			parsed?.benchmark_type === 'agent_workloads' &&
			parsed?.mode_summaries &&
			parsed?.workloads
		) {
			fs.writeFileSync(AGENT_TARGET_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
			console.log(
				`Synced benchmarks-agent-workloads.json (schema ${parsed.schema_version}, generated_at ${parsed.generated_at})`,
			);
		}
	} catch {
		// Optional artifact until Schema 4.0.0 CI publishes results/agent-workloads.json; keep committed NOT_RUN fallback.
		if (fs.existsSync(AGENT_TARGET_PATH)) {
			console.log(
				'No published results/agent-workloads.json yet; keeping committed Schema 4.0.0 NOT_RUN fallback.',
			);
		}
	}
}

async function syncWaylandBenchmarks() {
	try {
		const parsed = await fetchJsonWithTimeout(WAYLAND_SOURCE_URL, 6000);
		if (isSupportedSchemaVersion(parsed?.schema_version) && parsed?.platforms?.linux) {
			fs.writeFileSync(WAYLAND_TARGET_PATH, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
			console.log(
				`Synced benchmarks-wayland.json (schema ${parsed.schema_version}, generated_at ${parsed.generated_at})`,
			);
		}
	} catch {
		if (fs.existsSync(WAYLAND_TARGET_PATH)) {
			console.log('Could not refresh results/linux-wayland.json; keeping committed snapshot.');
		}
	}
}

async function main() {
	if (process.env.SKIP_BENCHMARK_SYNC === '1') {
		console.log('SKIP_BENCHMARK_SYNC=1 set; using committed benchmark JSON files');
		return;
	}
	await syncMainBenchmarks();
	await syncWaylandBenchmarks();
	await syncAgentWorkloads();
}

main();
