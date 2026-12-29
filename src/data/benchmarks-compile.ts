export interface CompileBenchmarkGroup {
	id: string;
	title: string;
	shortTitle: string;
	subtitle: string;
	maxSeconds: number;
	speedup: string;
	items: {
		name: string;
		seconds: number;
		highlight?: boolean;
		note: string;
	}[];
}

export const COMPILE_BENCHMARKS = {
	platform: 'Ubuntu 24.04 x86_64 (4x AMD EPYC 9V74 vCPUs)',
	wittyCommit: '916bb3bb',
	wittyCommitUrl: 'https://github.com/witty-terminal/witty/commit/916bb3bb',
	vFastcPr: 'vlang/v#35247',
	vFastcPrUrl: 'https://github.com/vlang/v/pull/35247',
	ghosttyVersion: 'Ghostty 1.3.1 (Zig 0.15.2)',
	ciRunId: '50720158918',
	ciRunUrl: 'https://github.com/witty-terminal/witty/actions/runs/50720158918',
	workflowUrl: 'https://github.com/witty-terminal/witty/blob/916bb3bb/.github/workflows/times.yml',
	groups: [
		{
			id: 'compile-dev',
			shortTitle: 'Clean dev build',
			title: 'Clean development build',
			subtitle: 'Debug mode from an empty project build cache, including local installation',
			maxSeconds: 228.84,
			speedup: '13.6x faster',
			items: [
				{
					name: 'Witty',
					seconds: 9.57,
					highlight: true,
					note: 'FastC + TinyCC, Ubuntu system native libraries',
				},
				{
					name: 'Ghostty',
					seconds: 130.21,
					note: 'zig build Debug, bundled libraries (86.67 s with partial system libs)',
				},
			],
		},
		{
			id: 'compile-prod',
			shortTitle: 'Clean production',
			title: 'Clean production build',
			subtitle: 'ReleaseFast optimization with bundled native libraries and local installation',
			maxSeconds: 228.84,
			speedup: '3.1x faster',
			items: [
				{
					name: 'Witty',
					seconds: 74.56,
					highlight: true,
					note: 'FastC + Clang ReleaseFast, bundled native libs',
				},
				{
					name: 'Ghostty',
					seconds: 228.84,
					note: 'zig build ReleaseFast, bundled GTK layer shell',
				},
			],
		},
		{
			id: 'compile-rebuild',
			shortTitle: 'One-line rebuild',
			title: 'Incremental rebuild after a one-line edit',
			subtitle: 'Median of 3 runs after modifying one string literal inside a Debug build',
			maxSeconds: 26.65,
			speedup: '11.5x faster',
			items: [
				{
					name: 'Witty',
					seconds: 2.32,
					highlight: true,
					note: 'make (recompiles only the edited file C and its translation unit)',
				},
				{
					name: 'Ghostty',
					seconds: 26.65,
					note: 'zig build incremental Debug rebuild',
				},
			],
		},
	] as CompileBenchmarkGroup[],
	methodology: [
		'Both projects started with empty project build directories on the same Ubuntu 24.04 x86_64 GitHub Actions runner (4x AMD EPYC 9V74 virtual CPUs).',
		'One timed build ran per clean configuration: Debug for development and ReleaseFast for production. Times include compilation, linking, and installation into a local directory.',
		'For the incremental rebuild test, each project changed one string literal after its Debug build and rebuilt three times; the chart reports the median.',
		'Toolchains and system packages were installed before timing. Global compiler caches could carry over between builds.',
		'Witty used V (vlang/v#35247) with TinyCC for development and Clang for production. Its development build used Ubuntu system FreeType, HarfBuzz, fontconfig, libpng, zlib, Oniguruma, glslang, SPIRV-Cross, and Highway; its production build compiled bundled sources except precompiled HarfBuzz, glslang, and SPIRV-Cross from vlang repositories.',
		'Ghostty 1.3.1 (Zig 0.15.2) used its bundled GTK layer shell with documentation disabled. A separate Ghostty Debug run using system FreeType, fontconfig, libpng, zlib, and Oniguruma took 86.67 s because Ghostty 1.3.1 requires a newer HarfBuzz than Ubuntu 24.04 ships and cannot link Ubuntu static glslang.',
	],
};
