import rawRuntimeData from './benchmarks-runtime.json';
import rawAgentData from './benchmarks-agent-workloads.json';

export const SCHEMA_V4_VERSION = '4.0.0';

export const VALID_CLASSIFICATIONS = [
	'PASS',
	'FAIL',
	'REGRESSION',
	'IMPROVEMENT',
	'STATISTICALLY_EQUIVALENT',
	'BLOCKED',
	'SKIPPED',
	'UNSUPPORTED',
	'NOT_RUN',
	'INVALID_MEASUREMENT',
] as const;

export type Classification = (typeof VALID_CLASSIFICATIONS)[number];

export const ARCHITECTURE_CATEGORIES = [
	'native_desktop',
	'native_wayland',
	'headless_wayland',
	'nested_wayland',
	'x11',
	'xwayland',
	'xvfb',
	'software_rendered',
	'headless_engine',
	'embeddable_engine',
	'server_client',
	'ai_agent_workload',
	'remote_dev',
] as const;

export type ArchitectureCategory = (typeof ARCHITECTURE_CATEGORIES)[number];

export const DISPLAY_BACKEND_CATEGORIES = [
	'native_wayland',
	'headless_wayland',
	'nested_wayland',
	'xwayland',
	'xvfb',
	'native_x11',
	'native_macos',
	'native_windows',
	'none',
] as const;

export type DisplayBackendCategory = (typeof DISPLAY_BACKEND_CATEGORIES)[number];

export const TERMINAL_ORDER = [
	'witty',
	'ghostty',
	'kitty',
	'alacritty',
	'wezterm',
	'foot',
	'footclient',
	'xterm',
	'st',
] as const;

export type TerminalId = (typeof TERMINAL_ORDER)[number];

export const STANDALONE_TERMINAL_ORDER: readonly TerminalId[] = [
	'witty',
	'ghostty',
	'kitty',
	'alacritty',
	'wezterm',
	'foot',
	'xterm',
	'st',
];

export const TERMINAL_LABELS: Record<TerminalId, string> = {
	witty: 'Witty',
	ghostty: 'Ghostty',
	kitty: 'Kitty',
	alacritty: 'Alacritty',
	wezterm: 'WezTerm',
	foot: 'Foot',
	footclient: 'Foot Client',
	xterm: 'XTerm',
	st: 'suckless st',
};

export const SCROLLBACK_TIERS = ['1000', '100000', '1000000', '10000000'] as const;
export const WINDOW_SWEEP_COUNTS = ['1', '5', '10', '25'] as const;

export const AGENT_OBSERVATION_MODES = [
	{
		id: 'A_screenshot',
		label: 'A: Screenshot',
		measurementKind: 'estimated_vision_tile_model',
		isEstimated: true,
		summary: 'Full graphical framebuffer capture scored with the 512 px vision tile model (85 + 170 * tiles).',
	},
	{
		id: 'B_screenshot_ocr',
		label: 'B: Screenshot + OCR',
		measurementKind: 'hybrid_estimated_vision_plus_measured_ocr_text',
		isEstimated: true,
		summary: 'Graphical capture combined with OCR-recovered plain text tokens.',
	},
	{
		id: 'C_raw_pty',
		label: 'C: Raw PTY stream',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Unfiltered PTY byte stream including ANSI CSI/SGR escapes and carriage-return redraws.',
	},
	{
		id: 'D_direct_shell',
		label: 'D: Direct shell',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Non-PTY stdout/stderr capture; marks interactive TUI prompts as UNSUPPORTED.',
	},
	{
		id: 'E_full_plain_text_snapshot',
		label: 'E: Full plain-text snapshot',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Settled plain-text screen grid and scrollback after ANSI escape resolution.',
	},
	{
		id: 'F_structured_json_snapshot',
		label: 'F: Structured JSON snapshot',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Full structured JSON state (rows, cursor, prompts, diagnostics, events).',
	},
	{
		id: 'G_incremental_text_diff',
		label: 'G: Incremental text diff',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Line-delta plain-text diff relative to the previous observation frame.',
	},
	{
		id: 'H_event_driven_structured',
		label: 'H: Event-driven structured',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Typed JSON event stream emitting only semantic state changes and final diagnostics.',
	},
	{
		id: 'I_hybrid',
		label: 'I: Hybrid event + tail',
		measurementKind: 'measured_exact_tokens',
		isEstimated: false,
		summary: 'Compact typed event delta paired with a bounded 3-line tail snippet.',
	},
] as const;

export const AGENT_WORKLOAD_FIXTURES = [
	{
		id: 'compiler_error_parse',
		title: 'Compiler error parse',
		category: 'build_diagnostics',
		interactive: false,
		description: 'Multi-error V compiler output with ANSI color codes and file:line:col spans.',
	},
	{
		id: 'test_failure_locate',
		title: 'Test failure locate',
		category: 'testing',
		interactive: false,
		description: 'Multi-suite unit test failure log with assertion diff and backtrace.',
	},
	{
		id: 'git_diff_inspect',
		title: 'Git diff inspect',
		category: 'source_control',
		interactive: false,
		description: 'Multi-file unified diff with hunks and hunk headers.',
	},
	{
		id: 'long_build_monitor',
		title: 'Long build monitor',
		category: 'build_logs',
		interactive: false,
		description: '120-line build log with warnings, noisy progress lines, and a link failure.',
	},
	{
		id: 'dev_server_monitor',
		title: 'Dev server monitor',
		category: 'runtime_logs',
		interactive: false,
		description: 'Long-running HTTP and WebSocket server log with health pings and a runtime error.',
	},
	{
		id: 'synthetic_cli_wizard',
		title: 'Synthetic CLI wizard',
		category: 'interactive_tui',
		interactive: true,
		description: 'Interactive TUI configuration menu with CSI 2J cursor redraws.',
	},
	{
		id: 'confirmation_prompt',
		title: 'Confirmation prompt',
		category: 'interactive_prompt',
		interactive: true,
		description: 'Destructive pre-flight summary waiting on a [y/N] confirmation prompt.',
	},
	{
		id: 'progress_spinner',
		title: 'Progress spinner',
		category: 'redraw_noise',
		interactive: false,
		description: 'Heavy carriage-return and CSI 2K spinner stream collapsing to 3 semantic lines.',
	},
] as const;

export const CLASSIFICATION_DESCRIPTIONS: Record<Classification, string> = {
	PASS: 'Measured cleanly within expected bounds and environment guards.',
	FAIL: 'Benchmark execution or gate check failed.',
	REGRESSION: 'Statistically significant slowdown vs recorded baseline.',
	IMPROVEMENT: 'Statistically significant speedup vs recorded baseline.',
	STATISTICALLY_EQUIVALENT: 'Within confidence interval or below minimum effect size threshold.',
	BLOCKED: 'Host display, memory, or cgroup safety check prevented execution.',
	SKIPPED: 'Target binary or platform artifact not present on runner.',
	UNSUPPORTED: 'Feature or display backend is unsupported on this OS or terminal.',
	NOT_RUN: 'Awaiting verified Schema 4.0.0 CI run or skipped by runner flag.',
	INVALID_MEASUREMENT: 'Throttled cgroup, missing samples, or invalid artifact rejected.',
};

export interface Distribution {
	n: number;
	min_ms: number | null;
	median_ms: number | null;
	p50_ms: number | null;
	p95_ms: number | null;
	p99_ms?: number | null;
	max_ms: number | null;
	mean_ms: number | null;
	stdev_ms: number | null;
	ci95_low_ms?: number | null;
	ci95_high_ms?: number | null;
	samples_ms: number[];
}

export interface VtWorkloadEntry extends Distribution {
	bytes: number;
	mib: number;
	sha256: string;
	median_mib_per_sec: number | null;
	classification?: Classification;
}

export interface MemorySnapshot {
	status: string;
	method?: string;
	process_count?: number;
	total_pss_kb?: number | null;
	total_pss_mib?: number | null;
	total_rss_kb?: number | null;
	total_rss_mib?: number | null;
}

export interface MemoryEntry {
	status: string;
	classification?: Classification;
	skip_reason?: string | null;
	drain_ms?: number | null;
	idle?: MemorySnapshot | null;
	post_100k_scrollback?: MemorySnapshot | null;
	scrollback_delta_rss_kb?: number | null;
	scrollback_delta_pss_kb?: number | null;
}

export interface SizeEntry {
	binary_bytes?: number | null;
	binary_mib?: number | null;
	binary_sha256?: string | null;
	bundle_or_prefix_path?: string | null;
	bundle_or_prefix_source?: string | null;
	bundle_or_prefix_bytes?: number | null;
	bundle_or_prefix_mib?: number | null;
	tarball_path?: string | null;
	tarball_bytes?: number | null;
	tarball_mib?: number | null;
}

export interface FirstFrameEntry {
	status: string;
	classification?: Classification;
	method?: string;
	skip_reason?: string | null;
	distribution?: Distribution;
}

export interface FramePacingEntry {
	status: string;
	classification?: Classification;
	method?: string;
	skip_reason?: string | null;
	target_hz?: number | null;
	frame_budget_ms?: number | null;
	jank_pct?: number | null;
	frame_intervals?: Distribution;
	input_to_photon?: Distribution;
}

export interface IdlePowerEntry {
	status: string;
	classification?: Classification;
	cpu_pct?: number | null;
	wakeups_per_sec?: number | null;
	skip_reason?: string | null;
}

export interface ScrollbackTierEntry {
	lines: number;
	status: string;
	classification?: Classification;
	skip_reason?: string | null;
	drain_ms?: number | null;
	rss_mib?: number | null;
	pss_mib?: number | null;
	delta_rss_kb?: number | null;
	delta_pss_kb?: number | null;
	bytes_per_line_rss?: number | null;
	bytes_per_line_pss?: number | null;
}

export interface ServerClientRss {
	daemon_rss_kb?: number | null;
	daemon_rss_mib?: number | null;
	daemon_pss_mib?: number | null;
	clients_rss_kb?: number | null;
	clients_rss_mib?: number | null;
	clients_pss_mib?: number | null;
	total_rss_kb?: number | null;
	total_rss_mib?: number | null;
	total_pss_mib?: number | null;
	amortized_marginal_rss_kb?: number | null;
	amortized_marginal_rss_mib?: number | null;
}

export interface ServerClientSweepEntry {
	window_count: number;
	status: string;
	classification?: Classification;
	skip_reason?: string | null;
	server_total_rss?: ServerClientRss;
	spawn_latency?: Distribution;
}

export interface ServerClientEntry {
	status: string;
	classification?: Classification;
	skip_reason?: string | null;
	supports_server?: boolean;
	supports_new_window?: boolean;
	server_binary?: string | null;
	client_binary?: string | null;
	server_cold_init?: Distribution;
	client_first_window?: Distribution;
	client_subsequent_window?: Distribution;
	server_total_rss?: ServerClientRss;
	window_scalability_sweep?: Record<string, ServerClientSweepEntry>;
}

export interface TerminalEntry {
	id: string;
	name: string;
	architecture_mode?: 'standalone' | 'server_client' | string;
	architecture_category?: ArchitectureCategory | string;
	status: string;
	classification?: Classification;
	skip_reason?: string | null;
	version?: string | null;
	binary?: string | null;
	size?: SizeEntry | null;
	startup_cold?: Distribution;
	startup_warm?: Distribution;
	cold_standalone?: Distribution | null;
	warm_standalone?: Distribution | null;
	server_client?: ServerClientEntry | null;
	first_frame?: FirstFrameEntry | null;
	frame_pacing?: FramePacingEntry | null;
	vt_throughput?: Record<string, VtWorkloadEntry>;
	vt_throughput_status?: string;
	idle_power?: IdlePowerEntry | null;
	scrollback_scaling?: Record<string, ScrollbackTierEntry>;
	memory?: MemoryEntry | null;
}

export interface CgroupInfo {
	cgroup_version?: number | null;
	cgroup_path?: string | null;
	cgroup_throttled?: boolean;
	cpu_max?: string | null;
	cpu_quota?: string | null;
	memory_max?: string | null;
	memory_high?: string | null;
	pids_max?: string | null;
	throttle_reasons?: string[];
}

export interface DisplayInfo {
	available?: boolean;
	gui_window_available?: boolean;
	kind?: string | null;
	display_backend?: DisplayBackendCategory | string | null;
	display?: string | null;
	wayland_display?: string | null;
	xdg_session_type?: string | null;
	xvfb_run_available?: boolean;
	gl_renderer?: string | null;
	software_gl?: boolean;
	offscreen_metal_supported?: boolean;
	wayland_compositors?: Record<string, string | null>;
	reason?: string | null;
}

export interface EnvironmentInfo {
	timestamp_utc?: string;
	hostname?: string;
	os?: string;
	os_release?: string;
	kernel?: string;
	arch?: string;
	cpu_model?: string;
	cpu_count?: number;
	ram_total_mib?: number;
	display?: DisplayInfo;
	cgroup?: CgroupInfo;
	cgroup_throttled?: boolean;
}

export interface InternalBenchItem extends Distribution {
	status: string;
	classification?: Classification;
	median_mib_per_sec?: number | null;
}

export interface HeadlessWaylandHook {
	requested_backend?: string;
	status?: string;
	classification?: Classification;
	compositor?: string;
	reason?: string;
}

export interface ExperimentalDesign {
	order_method?: string;
	order_seed?: number;
	terminals?: string[];
	trial_schedule?: { block: number; phase: string; order: string[] }[];
}

export interface PlatformReport {
	status: string;
	classification?: Classification;
	skip_reason?: string | null;
	environment?: EnvironmentInfo;
	headless_wayland_hook?: HeadlessWaylandHook;
	experimental_design?: ExperimentalDesign;
	terminals?: Record<string, TerminalEntry>;
	witty_internal_bench?: {
		status: string;
		classification?: Classification;
		skip_reason?: string | null;
		benchmarks?: Record<string, InternalBenchItem>;
	};
	caveats?: string[];
}

export interface PayloadMeta {
	bytes: number;
	mib: number;
	sha256: string;
	seed: number;
	description: string;
}

export interface AgentModeSummary {
	mode: string;
	workloads_measured: number;
	workloads_unsupported: number;
	total_measured_text_tokens: number;
	total_measured_text_bytes: number;
	total_estimated_image_tokens: number;
	contains_estimated_vision_cost: boolean;
	live_witty_classification: Classification;
}

export interface AgentWorkloadModeResult {
	mode: string;
	status: string;
	classification: Classification;
	reason?: string;
	live_execution_status?: Classification;
	token_measurement_type?: string;
	is_estimated?: boolean;
	measured_text_bytes?: number;
	measured_text_lines?: number;
	measured_text_tokens?: number;
	estimated_image_tokens?: number;
	vision_tiles_512?: number;
	total_tokens_effective?: number;
}

export interface AgentWorkloadEntry {
	id: string;
	title: string;
	category: string;
	interactive: boolean;
	fixture_sha256?: string;
	architecture_category?: string;
	modes?: Record<string, AgentWorkloadModeResult>;
	efficiency_ratios?: {
		raw_pty_vs_event_token_ratio?: number | null;
		raw_pty_vs_diff_token_ratio?: number | null;
	};
}

export interface AgentWorkloadsReport {
	schema_version?: string;
	benchmark_type?: string;
	architecture_category?: string;
	status?: string;
	classification?: Classification;
	reason?: string;
	generated_at?: string | null;
	token_methodology?: {
		text_tokenizer?: string;
		text_measurement_kind?: string;
		vision_cost_model?: string;
		vision_measurement_kind?: string;
		viewport_width?: number;
		viewport_height?: number;
		estimated_tokens_per_screenshot?: number;
	};
	witty_agent_probe?: {
		binary_found?: boolean;
		binary_path?: string | null;
		supports_headless?: boolean;
		supports_agent_flag?: boolean;
		supports_session_cmd?: boolean;
		status?: string;
		classification?: Classification;
		reason?: string;
	};
	workloads?: Record<string, AgentWorkloadEntry>;
	mode_summaries?: Record<string, AgentModeSummary>;
}

export interface BenchmarkReport {
	schema_version: string;
	generated_at: string;
	metadata: {
		generator?: string;
		witty_repo?: string;
		witty_ref?: string;
		witty_commit?: string | null;
		witty_git_dirty?: boolean | null;
		compiler?: string | null;
		v_version?: string | null;
		payload_seed?: number;
		payload_scale?: number;
		grid?: { cols: number; rows: number };
		payloads?: Record<string, PayloadMeta>;
		experimental_design?: ExperimentalDesign;
	};
	platforms: {
		linux: PlatformReport;
		macos: PlatformReport;
		windows?: PlatformReport;
	};
	caveats: string[];
	comparisons?: Record<string, unknown>;
	agent_workloads?: AgentWorkloadsReport;
}

export function isValidClassification(value: unknown): value is Classification {
	return typeof value === 'string' && (VALID_CLASSIFICATIONS as readonly string[]).includes(value);
}

export function normalizeClassification(
	entry?: { classification?: unknown; status?: unknown } | null,
	fallback: Classification = 'NOT_RUN',
): Classification {
	if (!entry) return fallback;
	if (isValidClassification(entry.classification)) {
		return entry.classification;
	}
	const status = typeof entry.status === 'string' ? entry.status.trim().toLowerCase() : '';
	switch (status) {
		case 'ok':
		case 'pass':
			return 'PASS';
		case 'fail':
		case 'failed':
			return 'FAIL';
		case 'blocked':
			return 'BLOCKED';
		case 'skipped':
			return 'SKIPPED';
		case 'unsupported':
			return 'UNSUPPORTED';
		case 'not_run':
			return 'NOT_RUN';
		case 'invalid':
		case 'invalid_measurement':
			return 'INVALID_MEASUREMENT';
		default:
			return fallback;
	}
}

export function isSchemaV4(report: BenchmarkReport): boolean {
	return typeof report.schema_version === 'string' && report.schema_version.startsWith('4.');
}

export function resolveDisplayBackend(
	platKey: 'linux' | 'macos' | 'windows',
	display?: DisplayInfo | null,
): DisplayBackendCategory {
	if (display?.display_backend) {
		const raw = display.display_backend;
		if ((DISPLAY_BACKEND_CATEGORIES as readonly string[]).includes(raw)) {
			return raw as DisplayBackendCategory;
		}
	}
	if (platKey === 'macos') return 'native_macos';
	if (platKey === 'windows') return 'native_windows';
	if (display?.wayland_display) return 'native_wayland';
	if (display?.software_gl) return 'xvfb';
	if (display?.kind === 'x11') return 'native_x11';
	return 'none';
}

export function resolveArchitectureCategory(
	terminalId: TerminalId,
	platKey: 'linux' | 'macos' | 'windows',
	display?: DisplayInfo | null,
	explicit?: string | null,
): ArchitectureCategory {
	if (explicit && (ARCHITECTURE_CATEGORIES as readonly string[]).includes(explicit)) {
		return explicit as ArchitectureCategory;
	}
	if (terminalId === 'footclient') return 'server_client';
	const backend = resolveDisplayBackend(platKey, display);
	if (terminalId === 'xterm') {
		if (backend === 'xvfb' || backend === 'xwayland') return backend;
		return 'x11';
	}
	if (
		backend === 'native_wayland' ||
		backend === 'headless_wayland' ||
		backend === 'nested_wayland' ||
		backend === 'xvfb' ||
		backend === 'xwayland'
	) {
		return backend;
	}
	if (display?.software_gl) return 'software_rendered';
	if (platKey === 'linux' && backend === 'native_x11') return 'x11';
	return 'native_desktop';
}

export function getStandaloneMeasuredIds(plat?: PlatformReport | null): TerminalId[] {
	if (!plat?.terminals) return [];
	return STANDALONE_TERMINAL_ORDER.filter((tid) => {
		const t = plat.terminals?.[tid];
		return t && t.status === 'ok' && t.architecture_mode !== 'server_client';
	});
}

export function getSizedTerminalIds(plat?: PlatformReport | null): TerminalId[] {
	if (!plat?.terminals) return [];
	return STANDALONE_TERMINAL_ORDER.filter((tid) => {
		const t = plat.terminals?.[tid];
		return typeof t?.size?.bundle_or_prefix_mib === 'number' && Number.isFinite(t.size.bundle_or_prefix_mib);
	});
}

export function hasV4DistributionMetrics(dist?: Distribution | null): boolean {
	return (
		typeof dist?.p99_ms === 'number' ||
		(typeof dist?.ci95_low_ms === 'number' && typeof dist?.ci95_high_ms === 'number')
	);
}

export function formatMs(val?: number | null, decimals = 3): string {
	return typeof val === 'number' && Number.isFinite(val) ? val.toFixed(decimals) : 'n/a';
}

export function formatCI95(dist?: Distribution | null, decimals = 2): string | null {
	if (
		typeof dist?.ci95_low_ms === 'number' &&
		Number.isFinite(dist.ci95_low_ms) &&
		typeof dist?.ci95_high_ms === 'number' &&
		Number.isFinite(dist.ci95_high_ms)
	) {
		return `[${dist.ci95_low_ms.toFixed(decimals)}, ${dist.ci95_high_ms.toFixed(decimals)}]`;
	}
	return null;
}

export function loadBenchmarkData(): {
	report: BenchmarkReport;
	agentWorkloads: AgentWorkloadsReport;
	isV4: boolean;
	hasMeasuredAgentWorkloads: boolean;
} {
	const report = rawRuntimeData as unknown as BenchmarkReport;
	const embeddedAgent = report.agent_workloads;
	const agentWorkloads = (embeddedAgent ?? (rawAgentData as unknown as AgentWorkloadsReport)) as AgentWorkloadsReport;
	const hasMeasuredAgentWorkloads =
		Boolean(agentWorkloads?.mode_summaries) &&
		Object.keys(agentWorkloads.mode_summaries ?? {}).length > 0 &&
		Object.keys(agentWorkloads.workloads ?? {}).length > 0;
	return {
		report,
		agentWorkloads,
		isV4: isSchemaV4(report),
		hasMeasuredAgentWorkloads,
	};
}
