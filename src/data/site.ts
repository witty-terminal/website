export interface NavItem {
	label: string;
	href: string;
}

export interface DocNavItem {
	title: string;
	href: string;
	description: string;
	group: 'Start Here' | 'Core Guides' | 'Migration Guides' | 'Engineering';
	keywords?: string;
}

export interface TelemetryMetric {
	label: string;
	value: string;
	detail: string;
	href: string;
}

export interface InstallChannel {
	id: string;
	label: string;
	platform: string;
	command: string;
	note: string;
	href: string;
}

export const SITE = {
	name: 'Witty Terminal',
	shortName: 'Witty',
	url: 'https://witty-terminal.github.io',
	orgUrl: 'https://github.com/witty-terminal',
	repoUrl: 'https://github.com/witty-terminal/witty',
	releasesUrl: 'https://github.com/witty-terminal/witty/releases',
	latestReleaseTag: '0.0.17',
	benchmarksRepoUrl: 'https://github.com/witty-terminal/benchmarks',
	benchmarksRunId: '53282930073',
	benchmarksRunUrl: 'https://github.com/witty-terminal/benchmarks/actions/runs/53282930073',
	homebrewRepoUrl: 'https://github.com/witty-terminal/homebrew-tap',
	aurRepoUrl: 'https://github.com/witty-terminal/aur-package',
	dotGithubUrl: 'https://github.com/witty-terminal/.github',
	horneroUrl: 'https://horneroos.github.io/',
	horneroRepoUrl: 'https://github.com/HorneroOS',
	ghosttyUrl: 'https://ghostty.org/',
	vlangUrl: 'https://vlang.io/',
};

export const TOP_NAV: NavItem[] = [
	{ label: 'Benchmarks', href: '/benchmarks/' },
	{ label: 'Install', href: '/install/' },
	{ label: 'Docs', href: '/docs/' },
	{ label: 'Ecosystem', href: '/ecosystem/' },
];

export const DOC_PAGES: DocNavItem[] = [
	// Start Here
	{
		title: 'Getting started',
		href: '/docs/getting-started/',
		description: 'Install with the one-liner, run +init-config, hot-reload, browse themes and fonts, and connect over +ssh',
		group: 'Start Here',
		keywords: 'install quick start init-config list-themes list-fonts reload zoom',
	},
	{
		title: 'CLI and recipes',
		href: '/docs/cli-and-recipes/',
		description: 'Complete +action CLI reference plus copy-paste recipes for Hyprland, Niri, Sway, HorneroOS, GNOME, and systemd',
		group: 'Start Here',
		keywords: 'cli subcommands flags hyprland niri sway omarchy horneroos gnome xdg-terminal-exec wittyclient systemd recipes',
	},
	// Core Guides
	{
		title: 'Configuration',
		href: '/docs/configuration/',
		description: 'config.witty syntax, includes, fonts, themes, SIGUSR2 reload, window-save-state, scrollback, and security flags',
		group: 'Core Guides',
		keywords: 'config.witty config-file font theme sigusr2 window-save-state harden-graphics-protocol scrollback-limit-lines smooth-scrollback',
	},
	{
		title: 'Keybindings and modes',
		href: '/docs/keybindings-and-modes/',
		description: 'Default shortcuts, custom keybind syntax, chord hints, Vi copy mode, keyboard hints, regex search, broadcast, and Quick Terminal',
		group: 'Core Guides',
		keywords: 'keybind shortcuts vi mode hints url path hash regex search scrollback-pager broadcast quick terminal dropdown chord',
	},
	{
		title: 'SSH and shell integration',
		href: '/docs/ssh-and-shell-integration/',
		description: 'witty +ssh terminfo bootstrap, Bash/Zsh/Fish/Elvish/pwsh integration, OSC 133 prompts, tmux -CC, and wittyclient daemon',
		group: 'Core Guides',
		keywords: 'ssh terminfo xterm-witty ssh-cache bash zsh fish elvish powershell pwsh osc 133 tmux control mode wittyclient server',
	},
	{
		title: 'AI agents and MCP',
		href: '/docs/ai-agents/',
		description: 'Witty for humans and AI agents: Official MCP Registry, Claude Code/Codex/Cursor configs, diffs (11.5x fewer tokens), and .cast recording',
		group: 'Core Guides',
		keywords: 'mcp mcpb ai agent claude code codex opencode cursor windsurf headless diff tokens asciinema cast session screenshot',
	},
	// Migration Guides
	{
		title: 'Switching from Ghostty',
		href: '/docs/migrating-from-ghostty/',
		description: 'Reuse existing configs and themes while moving to Witty in V with FastC builds and verified 0.0.17 benchmarks',
		group: 'Migration Guides',
		keywords: 'ghostty migrate config compatibility zig fastc',
	},
	{
		title: 'Switching from Kitty',
		href: '/docs/migrating-from-kitty/',
		description: 'kitty.conf mapping, Kitty Graphics & Keyboard protocols, OSC 99/5522/66/72, +ssh, Vi mode, hints, and 0.0.17 numbers',
		group: 'Migration Guides',
		keywords: 'kitty kitty.conf kitten ssh graphics osc 99 5522 66 72 hints vi mode',
	},
	{
		title: 'Switching from Foot',
		href: '/docs/migrating-from-foot/',
		description: 'foot.ini mapping, Wayland sw_wayland + wittyclient daemon, witty-server.service, Hyprland/Sway/Niri, and Sixel',
		group: 'Migration Guides',
		keywords: 'foot foot.ini wayland footclient wittyclient server systemd sixel hyprland sway niri',
	},
	{
		title: 'Switching from Alacritty',
		href: '/docs/migrating-from-alacritty/',
		description: 'alacritty.toml translation table, built-in tabs/splits/Quick Terminal, Vi copy mode, hints, Kitty Graphics, and Sixel',
		group: 'Migration Guides',
		keywords: 'alacritty alacritty.toml toml tmux splits tabs vi hints sixel',
	},
	{
		title: 'Switching from WezTerm',
		href: '/docs/migrating-from-wezterm/',
		description: 'wezterm.lua translation table, native splits/tabs, window-save-state, +ssh, Sixel, and cross-platform parity',
		group: 'Migration Guides',
		keywords: 'wezterm wezterm.lua lua splits tabs ssh windows macos linux',
	},
	{
		title: 'Switching from iTerm2',
		href: '/docs/migrating-from-iterm2/',
		description: 'macOS Apple Silicon migration: Homebrew install, Metal P3, Quick Terminal visor, tmux -CC, Option-as-Alt, and OSC 52',
		group: 'Migration Guides',
		keywords: 'iterm2 macos apple silicon metal visor quick terminal tmux option alt osc 52',
	},
	// Engineering
	{
		title: 'Architecture',
		href: '/docs/architecture/',
		description: 'V + FastC build pipeline, Metal/OpenGL 4.3/Wayland wl_shm/Vulkan renderers, batched PTY reader, and roadmap',
		group: 'Engineering',
		keywords: 'architecture v fastc metal opengl vulkan wayland pty simd roadmap',
	},
	{
		title: 'Embedding libwitty-vt',
		href: '/docs/embedding-libwitty-vt/',
		description: 'C11 ABI (include/witty/vt.h), shared/static libraries, wasm32_emscripten zero-GC build, and C/C++/Rust/Go/Zig linking',
		group: 'Engineering',
		keywords: 'libwitty-vt embed c abi vt.h wasm emscripten rust go zig dll so dylib',
	},
	{
		title: 'Security and verification',
		href: '/docs/security/',
		description: 'SHA256SUMS, keyless Sigstore Cosign, SLSA provenance, CycloneDX 1.5 SBOM, harden-graphics-protocol, and OSC 52 policy',
		group: 'Engineering',
		keywords: 'security cosign sigstore slsa sbom sha256sums harden-graphics-protocol osc 52 disclosure',
	},
	{
		title: 'Contributing',
		href: '/docs/contributing/',
		description: '2.32 s FastC rebuild loop, test targets, reproducible benchmarks, and ROADMAP.md priorities',
		group: 'Engineering',
		keywords: 'contributing build test fastc benchmark roadmap',
	},
];

export const TELEMETRY_METRICS: TelemetryMetric[] = [
	{
		label: 'Dev build',
		value: '9.57 s',
		detail: '13.6x faster vs Ghostty',
		href: '/benchmarks/#compile-speed',
	},
	{
		label: '1-line rebuild',
		value: '2.32 s',
		detail: '11.5x faster vs Ghostty',
		href: '/benchmarks/#compile-speed',
	},
	{
		label: 'Warm startup',
		value: '14.2 ms',
		detail: '19.1x faster vs Ghostty (Wayland)',
		href: '/benchmarks/#runtime-startup',
	},
	{
		label: 'Post-1M RAM',
		value: '35.9 MiB',
		detail: '70x less vs Foot (Wayland)',
		href: '/benchmarks/#runtime-memory-post100k',
	},
	{
		label: 'macOS binary',
		value: '26.7 MiB',
		detail: '1.6x smaller vs Ghostty',
		href: '/benchmarks/#macos-bundle-size',
	},
	{
		label: 'Live PTY',
		value: '241 MiB/s',
		detail: '2.90x faster vs Foot (Wayland)',
		href: '/benchmarks/#runtime-pty',
	},
];

export const INSTALL_CHANNELS: InstallChannel[] = [
	{
		id: 'one-liner',
		label: 'One-liner',
		platform: 'Linux and macOS (SHA-256 verified installer and updater)',
		command: 'curl -fsSL https://witty-terminal.github.io/install.sh | sh',
		note: 'Installs binary, desktop entry, icons, xterm-witty terminfo, and wittyclient. Re-run to update.',
		href: '/install/#one-liner',
	},
	{
		id: 'powershell',
		label: 'PowerShell',
		platform: 'Windows x86_64 and aarch64',
		command: 'irm https://witty-terminal.github.io/install.ps1 | iex',
		note: 'Downloads the signed release archive, verifies SHA-256, extracts cleanly, and configures PATH.',
		href: '/install/#windows',
	},
	{
		id: 'homebrew',
		label: 'Homebrew',
		platform: 'macOS Apple Silicon and Linux x86_64',
		command: 'brew install witty-terminal/tap/witty',
		note: 'Installs Witty.app plus the witty CLI on macOS arm64, or bin/witty with resources on Linux x86_64.',
		href: '/install/#homebrew',
	},
	{
		id: 'aur',
		label: 'AUR',
		platform: 'Arch Linux, HorneroOS, and CachyOS',
		command: 'yay -S witty-bin',
		note: 'Prebuilt binary package with com.witty_terminal.witty.desktop. Use yay -S witty to compile from source.',
		href: '/install/#aur',
	},
	{
		id: 'pacstall',
		label: 'Pacstall',
		platform: 'Ubuntu and Debian (x86_64 and aarch64)',
		command: 'pacstall -I witty-bin',
		note: 'Prebuilt Debian/Ubuntu package option for systems using Pacstall.',
		href: '/install/#pacstall',
	},
	{
		id: 'winget',
		label: 'Winget',
		platform: 'Windows x86_64 and aarch64',
		command: 'winget install WittyTerminal.Witty',
		note: 'If WinGet reports "No package found" right after a release, run winget source update first to refresh Microsoft\'s local CDN index.',
		href: '/install/#windows',
	},
	{
		id: 'scoop',
		label: 'Scoop',
		platform: 'Windows x86_64 and aarch64',
		command: 'scoop bucket add witty https://github.com/witty-terminal/scoop-bucket && scoop install witty/witty',
		note: 'Official Scoop bucket with release-synced manifests and SHA-256 verification.',
		href: '/install/#windows',
	},
	{
		id: 'nixos',
		label: 'NixOS',
		platform: 'NixOS and Nix flakes (x86_64-linux and aarch64-linux)',
		command: 'nix run github:witty-terminal/witty',
		note: 'Pinned V 0.5.3, vc, and vlang/ui flake with overlays.default and devShells.default.',
		href: '/install/#nixos',
	},
	{
		id: 'horneroos',
		label: 'HorneroOS',
		platform: 'Native terminal option with Hornero Dynamic theme',
		command: 'horneroctl config default-apps set terminal witty --yes',
		note: 'Aligns XDG TerminalEmulator defaults and live-reloads Hornero Signal palettes over SIGUSR2.',
		href: '/install/#horneroos',
	},
	{
		id: 'macos',
		label: 'macOS tar.gz',
		platform: 'Apple Silicon (arm64) prebuilt bundle',
		command:
			'curl -fsSLO https://github.com/witty-terminal/witty/releases/latest/download/witty-macos-arm64.tar.gz && tar -xzf witty-macos-arm64.tar.gz',
		note: 'Extracts Witty.app with Metal renderer, Display P3 output, and precompiled witty.metallib.',
		href: '/install/#macos-tarball',
	},
	{
		id: 'linux',
		label: 'Linux tar.gz',
		platform: 'x86_64 and aarch64 tarballs',
		command:
			'curl -fsSLO https://github.com/witty-terminal/witty/releases/latest/download/witty-linux-x86_64.tar.gz && tar -xzf witty-linux-x86_64.tar.gz',
		note: 'OpenGL 4.3 and pure Wayland wl_shm software backend, single-instance server/client, FreeType plus Fontconfig shaping.',
		href: '/install/#linux-tarball',
	},
	{
		id: 'windows',
		label: 'Windows ZIP',
		platform: 'x86_64 and aarch64 ZIP archives',
		command:
			'curl.exe -fsSLO https://github.com/witty-terminal/witty/releases/latest/download/witty-windows-x86_64.zip && tar -xf witty-windows-x86_64.zip',
		note: 'Extract the full archive and launch witty\\bin\\witty.exe. ConPTY VT passthrough, DirectWrite shaping, and DWM Mica/Acrylic support.',
		href: '/install/#windows-zip',
	},
	{
		id: 'mcp-registry',
		label: 'MCP Registry',
		platform: 'Official MCP Registry (local stdio server)',
		command: 'io.github.witty-terminal/witty-mcp',
		note: 'Local stdio MCP server for headless terminal sessions, snapshots, diffs, and waits. Signed .mcpb bundles ship on every release.',
		href: '/install/#mcp-registry',
	},
	{
		id: 'source',
		label: 'Source',
		platform: 'Compile locally with V and FastC',
		command: 'git clone https://github.com/witty-terminal/witty.git && cd witty && v run make.vsh install',
		note: 'Uses the pure-V make.vsh runner (Makefile shim works too). Incremental rebuilds take 2.32 s with make fastc.',
		href: '/install/#source',
	},
];

export const ECOSYSTEM_REPOS = [
	{
		name: 'witty-terminal/witty',
		role: 'Core terminal emulator',
		language: 'V / C / Metal / GLSL',
		url: 'https://github.com/witty-terminal/witty',
		description:
			'Main terminal emulator, libwitty-vt embedding library, GPU renderers, native macOS and Linux runtime, and build tools.',
	},
	{
		name: 'witty-terminal/benchmarks',
		role: 'Multi-OS benchmark suite',
		language: 'V / .vsh / CI',
		url: 'https://github.com/witty-terminal/benchmarks',
		description:
			'Reproducible pure-V Schema 4.0.0 suite measuring cold/warm startup, first frame, live-PTY VT throughput, scrollback scaling, server/client windows, AI agent workloads, and witty-bench across Linux, macOS, and Windows.',
	},
	{
		name: 'witty-terminal/homebrew-tap',
		role: 'Homebrew formula',
		language: 'Ruby / Shell',
		url: 'https://github.com/witty-terminal/homebrew-tap',
		description:
			'Official Homebrew tap (Formula/witty.rb) with automated release sync and fail-closed SHA256SUMS, Cosign, and SLSA verification.',
	},
	{
		name: 'witty-terminal/aur-package',
		role: 'Arch Linux AUR recipes',
		language: 'PKGBUILD / Shell',
		url: 'https://github.com/witty-terminal/aur-package',
		description:
			'Maintains both witty-bin (prebuilt release archive) and witty (pinned V, vc, and vlang/ui source build) with automated .SRCINFO checks.',
	},
	{
		name: 'witty-terminal/website',
		role: 'Documentation and web source',
		language: 'Astro / TypeScript',
		url: 'https://github.com/witty-terminal/website',
		description:
			'Static documentation hub, interactive preview, and live-synced benchmark portal deployed to witty-terminal.github.io.',
	},
	{
		name: 'witty-terminal/.github',
		role: 'Governance and standards',
		language: 'Markdown / CI',
		url: 'https://github.com/witty-terminal/.github',
		description:
			'Organization profile, engineering standards, security disclosure policy, code of conduct, and shared repository governance.',
	},
];

export const BROADER_ECOSYSTEM = [
	{
		name: 'HorneroOS',
		role: 'Arch Linux desktop integration',
		url: 'https://horneroos.github.io/',
		repoUrl: 'https://github.com/HorneroOS',
		description:
			'Ships Witty as a first-class optional terminal via witty-bin, seeds /etc/skel/.config/witty/config.witty, and pushes live Signal palettes over SIGUSR2.',
	},
	{
		name: 'V language (vlang)',
		role: 'Compiler and FastC backend',
		url: 'https://vlang.io/',
		repoUrl: 'https://github.com/vlang/v',
		description:
			'Systems language powering Witty, paired with the FastC multi-unit C generator and TinyCC/Clang compilation pipeline.',
	},
	{
		name: 'Vulpi',
		role: 'V desktop app framework',
		url: 'https://vulpi-apps.github.io/',
		repoUrl: 'https://github.com/vulpi-apps',
		description:
			'Cross-platform desktop application toolkit in V sharing deployment patterns and verification standards with Witty.',
	},
	{
		name: 'vlang-science',
		role: 'Scientific computing in V',
		url: 'https://github.com/vlang-science',
		repoUrl: 'https://github.com/vlang-science',
		description:
			'Numerical and scientific V libraries growing the broader native V developer ecosystem.',
	},
];
