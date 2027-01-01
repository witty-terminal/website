#!/bin/sh
set -eu

# Witty Terminal installer (Linux and macOS).
# Usage:
#   curl -fsSL https://witty-terminal.github.io/install.sh | sh
#   wget -qO- https://witty-terminal.github.io/install.sh | sh
#   curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --user
#   curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --set-default
#   curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --uninstall

REPO="witty-terminal/witty"
PREFIX=""
PREFIX_SET=0
USER_MODE=0
VERSION="latest"
SET_DEFAULT=0
UNINSTALL=0
USE_SUDO=0
TMPDIR_WORK=""

usage() {
    cat <<'EOF'
Witty Terminal installer

Usage:
  install.sh [options]

Options:
  --user            Install into ~/.local without sudo
  --prefix <dir>    Install prefix (default: /usr/local on Linux)
  --version <tag>   Install a specific release tag (default: latest)
  --set-default     Register Witty as default terminal (Debian/Ubuntu/GNOME)
  --uninstall       Remove Witty files while preserving ~/.config/witty
  --help            Show this help message

Examples:
  curl -fsSL https://witty-terminal.github.io/install.sh | sh
  curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --user
  curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --version 0.0.16
  curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --uninstall
EOF
}

say() {
    printf '%s\n' "$*"
}

warn() {
    printf 'Warning: %s\n' "$*" >&2
}

die() {
    printf 'Error: %s\n' "$*" >&2
    exit 1
}

cleanup() {
    if [ -n "$TMPDIR_WORK" ] && [ -d "$TMPDIR_WORK" ]; then
        rm -rf "$TMPDIR_WORK"
    fi
}

trap cleanup EXIT INT TERM

need_cmd() {
    command -v "$1" >/dev/null 2>&1 || die "Required command not found: $1"
}

download_file() {
    _url="$1"
    _dest="$2"
    if command -v curl >/dev/null 2>&1; then
        curl -fsSL --proto '=https' --tlsv1.2 "$_url" -o "$_dest"
    elif command -v wget >/dev/null 2>&1; then
        wget -q --https-only "$_url" -O "$_dest"
    else
        die "Neither curl nor wget is installed. Install one and retry."
    fi
}

sha256_file() {
    _file="$1"
    if command -v sha256sum >/dev/null 2>&1; then
        sha256sum "$_file" | awk '{print $1}'
    elif command -v shasum >/dev/null 2>&1; then
        shasum -a 256 "$_file" | awk '{print $1}'
    else
        die "Neither sha256sum nor shasum is installed."
    fi
}

run_priv() {
    if [ "$USE_SUDO" -eq 1 ]; then
        sudo "$@"
    else
        "$@"
    fi
}

decide_sudo() {
    _target="$1"
    USE_SUDO=0
    if [ "$(id -u)" -eq 0 ]; then
        return 0
    fi
    _probe="$_target"
    while [ ! -e "$_probe" ]; do
        _parent=$(dirname "$_probe")
        if [ "$_parent" = "$_probe" ]; then
            break
        fi
        _probe="$_parent"
    done
    if [ -w "$_probe" ]; then
        return 0
    fi
    if command -v sudo >/dev/null 2>&1; then
        USE_SUDO=1
    else
        die "Directory '$_target' is not writable and sudo is not available. Re-run with --user or --prefix."
    fi
}

check_glibc() {
    _ldd_out=$(ldd --version 2>&1 || true)
    if printf '%s\n' "$_ldd_out" | grep -qi 'musl'; then
        die "Prebuilt Witty Linux binaries require glibc >= 2.38, but this system uses musl. Build from source or use Nix (https://witty-terminal.github.io/install/)."
    fi
    _ver=$(printf '%s\n' "$_ldd_out" | head -n 1 | grep -Eo '[0-9]+\.[0-9]+$' || true)
    if [ -z "$_ver" ]; then
        warn "Could not detect glibc version from ldd; continuing anyway."
        return 0
    fi
    _major=$(printf '%s' "$_ver" | cut -d. -f1)
    _minor=$(printf '%s' "$_ver" | cut -d. -f2)
    if [ "$_major" -lt 2 ] || { [ "$_major" -eq 2 ] && [ "$_minor" -lt 38 ]; }; then
        die "Prebuilt Witty Linux binaries require glibc >= 2.38 (found $_ver). Build from source or use Nix (https://witty-terminal.github.io/install/)."
    fi
}

refresh_linux_caches() {
    _pfx="$1"
    if [ "$USER_MODE" -eq 0 ] && [ "$_pfx" != "${HOME}/.local" ] && command -v ldconfig >/dev/null 2>&1; then
        run_priv ldconfig || warn "ldconfig returned a non-zero status."
    fi
    if [ -d "${_pfx}/share/applications" ] && command -v update-desktop-database >/dev/null 2>&1; then
        run_priv update-desktop-database "${_pfx}/share/applications" >/dev/null 2>&1 || true
    fi
    if [ -d "${_pfx}/share/icons/hicolor" ]; then
        if [ ! -f "${_pfx}/share/icons/hicolor/index.theme" ] && [ -f /usr/share/icons/hicolor/index.theme ]; then
            run_priv cp /usr/share/icons/hicolor/index.theme "${_pfx}/share/icons/hicolor/index.theme" || true
        fi
        if command -v gtk-update-icon-cache >/dev/null 2>&1 && [ -f "${_pfx}/share/icons/hicolor/index.theme" ]; then
            run_priv gtk-update-icon-cache -f -t "${_pfx}/share/icons/hicolor" >/dev/null 2>&1 || true
        fi
    fi
}

rewrite_linux_paths() {
    _stage="$1"
    _pfx="$2"
    if [ -d "${_stage}/share/applications" ]; then
        for _desk in "${_stage}"/share/applications/*.desktop; do
            [ -f "$_desk" ] || continue
            if grep -q '/home/runner/work/_temp/witty/bin/witty' "$_desk"; then
                sed "s|/home/runner/work/_temp/witty/bin/witty|${_pfx}/bin/witty|g" "$_desk" > "${_desk}.tmp"
                mv "${_desk}.tmp" "$_desk"
            fi
        done
    fi
    if [ -d "${_stage}/share/pkgconfig" ]; then
        for _pc in "${_stage}"/share/pkgconfig/*.pc; do
            [ -f "$_pc" ] || continue
            if grep -q '/home/runner/work/_temp/witty' "$_pc"; then
                sed "s|/home/runner/work/_temp/witty|${_pfx}|g" "$_pc" > "${_pc}.tmp"
                mv "${_pc}.tmp" "$_pc"
            fi
        done
    fi
    if [ "$_pfx" != "/usr" ] && [ -f "${_stage}/lib/systemd/user/witty-server.service" ]; then
        sed "s|ExecStart=/usr/bin/witty|ExecStart=${_pfx}/bin/witty|g" \
            "${_stage}/lib/systemd/user/witty-server.service" > "${_stage}/lib/systemd/user/witty-server.service.tmp"
        mv "${_stage}/lib/systemd/user/witty-server.service.tmp" "${_stage}/lib/systemd/user/witty-server.service"
    fi
}

set_default_terminal() {
    _bin="$1"
    if command -v update-alternatives >/dev/null 2>&1; then
        say "Registering Witty with update-alternatives..."
        run_priv update-alternatives --install /usr/bin/x-terminal-emulator x-terminal-emulator "$_bin" 50
        run_priv update-alternatives --set x-terminal-emulator "$_bin"
    fi
    if command -v gsettings >/dev/null 2>&1; then
        if [ "$(id -u)" -eq 0 ] && [ -z "${DBUS_SESSION_BUS_ADDRESS:-}" ]; then
            warn "Skipping gsettings default terminal change (run as your desktop user with a DBus session)."
        else
            gsettings set org.gnome.desktop.default-applications.terminal exec "$_bin" >/dev/null 2>&1 || \
                warn "Could not update GNOME default terminal via gsettings."
            gsettings set org.gnome.desktop.default-applications.terminal exec-arg '-e' >/dev/null 2>&1 || true
        fi
    fi
}

uninstall_linux() {
    _pfx="$1"
    decide_sudo "$_pfx"
    say "Removing Witty from ${_pfx}..."

    for _p in \
        "${_pfx}/bin/witty" \
        "${_pfx}/bin/wittyclient" \
        "${_pfx}/lib/libwitty-vt.so" \
        "${_pfx}/lib/libwitty-vt.so.0" \
        "${_pfx}/lib/libwitty-vt.so.0.1.0" \
        "${_pfx}/lib/systemd/user/witty-server.service" \
        "${_pfx}/lib/systemd/user/witty-server.socket" \
        "${_pfx}/share/applications/com.witty_terminal.witty.desktop" \
        "${_pfx}/share/kio/servicemenus/com.witty_terminal.witty.desktop" \
        "${_pfx}/share/metainfo/com.witty_terminal.witty.metainfo.xml" \
        "${_pfx}/share/pkgconfig/libwitty-vt.pc" \
        "${_pfx}/share/nautilus-python/extensions/witty.py" \
        "${_pfx}/share/bash-completion/completions/witty.bash" \
        "${_pfx}/share/fish/vendor_completions.d/witty.fish" \
        "${_pfx}/share/zsh/site-functions/_witty" \
        "${_pfx}/share/bat/syntaxes/witty.sublime-syntax" \
        "${_pfx}/share/man/man1/witty.1" \
        "${_pfx}/share/man/man5/witty.5" \
        "${_pfx}/share/terminfo/w/witty" \
        "${_pfx}/share/terminfo/x/xterm-witty" \
        "${_pfx}/share/nvim/site/compiler/witty.vim" \
        "${_pfx}/share/nvim/site/ftdetect/witty.vim" \
        "${_pfx}/share/nvim/site/ftplugin/witty.vim" \
        "${_pfx}/share/nvim/site/syntax/witty.vim" \
        "${_pfx}/share/vim/vimfiles/compiler/witty.vim" \
        "${_pfx}/share/vim/vimfiles/ftdetect/witty.vim" \
        "${_pfx}/share/vim/vimfiles/ftplugin/witty.vim" \
        "${_pfx}/share/vim/vimfiles/syntax/witty.vim"
    do
        if [ -e "$_p" ] || [ -L "$_p" ]; then
            run_priv rm -f "$_p"
        fi
    done

    for _d in \
        "${_pfx}/include/witty" \
        "${_pfx}/share/licenses/witty" \
        "${_pfx}/share/witty"
    do
        if [ -d "$_d" ]; then
            run_priv rm -rf "$_d"
        fi
    done

    for _f in \
        "${_pfx}"/share/icons/hicolor/*/apps/com.witty_terminal.witty.* \
        "${_pfx}"/share/locale/*/LC_MESSAGES/com.witty_terminal.witty.mo
    do
        if [ -e "$_f" ] || [ -L "$_f" ]; then
            run_priv rm -f "$_f"
        fi
    done

    if command -v update-alternatives >/dev/null 2>&1; then
        if update-alternatives --list x-terminal-emulator 2>/dev/null | grep -qx "${_pfx}/bin/witty"; then
            run_priv update-alternatives --remove x-terminal-emulator "${_pfx}/bin/witty" || true
        fi
    fi

    refresh_linux_caches "$_pfx"
    say "Uninstalled Witty from ${_pfx}."
    say "User configuration in \${XDG_CONFIG_HOME:-\$HOME/.config}/witty was preserved."
}

uninstall_macos() {
    _app_dir="/Applications"
    _bin_dir="${PREFIX}"
    if [ "$USER_MODE" -eq 1 ]; then
        _app_dir="${HOME}/Applications"
    fi
    if [ -e "${_app_dir}/Witty.app" ]; then
        decide_sudo "${_app_dir}/Witty.app"
        run_priv rm -rf "${_app_dir}/Witty.app"
    fi
    if [ -e "${_bin_dir}/bin/witty" ] || [ -L "${_bin_dir}/bin/witty" ]; then
        decide_sudo "${_bin_dir}/bin/witty"
        run_priv rm -f "${_bin_dir}/bin/witty"
    fi
    say "Uninstalled Witty. User configuration in \${XDG_CONFIG_HOME:-\$HOME/.config}/witty was preserved."
}

verify_checksum() {
    _sums_file="$1"
    _archive_name="$2"
    _archive_path="$3"
    _expected=$(awk -v name="$_archive_name" '$2 == name || $2 == "*" name {print tolower($1); exit}' "$_sums_file")
    if [ -z "$_expected" ]; then
        die "Could not find SHA-256 entry for ${_archive_name} in SHA256SUMS."
    fi
    _actual=$(sha256_file "$_archive_path" | tr '[:upper:]' '[:lower:]')
    if [ "$_expected" != "$_actual" ]; then
        die "SHA-256 mismatch for ${_archive_name}: expected ${_expected}, got ${_actual}"
    fi
    say "Verified SHA-256 for ${_archive_name}."
}

print_summary() {
    _bin="$1"
    _ver=$("$_bin" --version 2>/dev/null | head -n 1 || printf 'unknown')
    say ""
    say "Witty installed: ${_ver}"
    say "Binary: ${_bin}"
    case ":${PATH}:" in
        *":$(dirname "$_bin"):"*) ;;
        *)
            warn "$(dirname "$_bin") is not in your PATH. Add it to your shell profile:"
            say "  export PATH=\"$(dirname "$_bin"):\$PATH\""
            ;;
    esac
    say ""
    say "Next steps:"
    say "  witty +init-config     Generate a starter config.witty"
    say "  witty +ssh <host>      Connect with automatic terminfo setup"
    say "  witty +list-themes     Browse built-in color themes"
    say ""
    say "Update:    curl -fsSL https://witty-terminal.github.io/install.sh | sh$(if [ "$USER_MODE" -eq 1 ]; then printf ' -s -- --user'; fi)"
    say "Uninstall: curl -fsSL https://witty-terminal.github.io/install.sh | sh -s -- --uninstall$(if [ "$USER_MODE" -eq 1 ]; then printf ' --user'; fi)"
}

install_macos() {
    _arch="$1"
    if [ "$_arch" != "arm64" ]; then
        die "Prebuilt macOS Witty binaries are currently published for Apple Silicon (arm64) only."
    fi

    if [ "$USER_MODE" -eq 0 ] && [ "$PREFIX_SET" -eq 0 ] && [ "$VERSION" = "latest" ] && command -v brew >/dev/null 2>&1; then
        if brew list --formula witty-terminal/tap/witty >/dev/null 2>&1; then
            say "Upgrading Witty via Homebrew..."
            brew upgrade witty-terminal/tap/witty
        else
            say "Installing Witty via Homebrew..."
            brew install witty-terminal/tap/witty
        fi
        print_summary "$(command -v witty || printf '%s/bin/witty' "$(brew --prefix)")"
        return 0
    fi

    _base_url="https://github.com/${REPO}/releases/latest/download"
    if [ "$VERSION" != "latest" ]; then
        _base_url="https://github.com/${REPO}/releases/download/${VERSION}"
    fi
    _archive="witty-macos-arm64.tar.gz"
    TMPDIR_WORK=$(mktemp -d "${TMPDIR:-/tmp}/witty-install.XXXXXX")
    chmod 700 "$TMPDIR_WORK"

    say "Downloading ${_archive} and SHA256SUMS..."
    download_file "${_base_url}/SHA256SUMS" "${TMPDIR_WORK}/SHA256SUMS"
    download_file "${_base_url}/${_archive}" "${TMPDIR_WORK}/${_archive}"
    verify_checksum "${TMPDIR_WORK}/SHA256SUMS" "$_archive" "${TMPDIR_WORK}/${_archive}"

    (umask 022 && tar -xzf "${TMPDIR_WORK}/${_archive}" -C "$TMPDIR_WORK")
    [ -d "${TMPDIR_WORK}/witty/Witty.app" ] || die "Archive did not contain witty/Witty.app."

    _app_dir="/Applications"
    if [ "$USER_MODE" -eq 1 ]; then
        _app_dir="${HOME}/Applications"
    fi
    decide_sudo "$_app_dir"
    run_priv mkdir -p "$_app_dir" "${PREFIX}/bin"
    run_priv rm -rf "${_app_dir}/Witty.app"
    run_priv cp -RPp "${TMPDIR_WORK}/witty/Witty.app" "${_app_dir}/Witty.app"
    run_priv ln -sf "${_app_dir}/Witty.app/Contents/MacOS/witty" "${PREFIX}/bin/witty"

    print_summary "${PREFIX}/bin/witty"
}

install_linux() {
    _arch="$1"
    check_glibc
    decide_sudo "$PREFIX"

    _base_url="https://github.com/${REPO}/releases/latest/download"
    if [ "$VERSION" != "latest" ]; then
        _base_url="https://github.com/${REPO}/releases/download/${VERSION}"
    fi
    _archive="witty-linux-${_arch}.tar.gz"
    TMPDIR_WORK=$(mktemp -d "${TMPDIR:-/tmp}/witty-install.XXXXXX")
    chmod 700 "$TMPDIR_WORK"

    say "Downloading ${_archive} (${VERSION}) and SHA256SUMS..."
    download_file "${_base_url}/SHA256SUMS" "${TMPDIR_WORK}/SHA256SUMS"
    download_file "${_base_url}/${_archive}" "${TMPDIR_WORK}/${_archive}"
    verify_checksum "${TMPDIR_WORK}/SHA256SUMS" "$_archive" "${TMPDIR_WORK}/${_archive}"

    (umask 022 && tar -xzf "${TMPDIR_WORK}/${_archive}" -C "$TMPDIR_WORK")
    _stage="${TMPDIR_WORK}/witty"
    [ -x "${_stage}/bin/witty" ] || die "Archive did not contain an executable witty/bin/witty."

    rewrite_linux_paths "$_stage" "$PREFIX"

    say "Installing Witty into ${PREFIX}..."
    run_priv mkdir -p "$PREFIX"
    for _dir in bin lib include share; do
        if [ -d "${_stage}/${_dir}" ]; then
            run_priv mkdir -p "${PREFIX}/${_dir}"
            run_priv cp -RP "${_stage}/${_dir}/." "${PREFIX}/${_dir}/"
        fi
    done
    run_priv chmod 755 "${PREFIX}/bin/witty"
    if [ -f "${PREFIX}/bin/wittyclient" ]; then
        run_priv chmod 755 "${PREFIX}/bin/wittyclient"
    fi

    refresh_linux_caches "$PREFIX"

    if [ "$SET_DEFAULT" -eq 1 ]; then
        set_default_terminal "${PREFIX}/bin/witty"
    fi

    print_summary "${PREFIX}/bin/witty"
}

while [ $# -gt 0 ]; do
    case "$1" in
        --user)
            USER_MODE=1
            shift
            ;;
        --prefix)
            [ $# -ge 2 ] || die "--prefix requires a directory argument."
            PREFIX="$2"
            PREFIX_SET=1
            shift 2
            ;;
        --prefix=*)
            PREFIX="${1#--prefix=}"
            PREFIX_SET=1
            shift
            ;;
        --version)
            [ $# -ge 2 ] || die "--version requires a release tag."
            VERSION="$2"
            shift 2
            ;;
        --version=*)
            VERSION="${1#--version=}"
            shift
            ;;
        --set-default)
            SET_DEFAULT=1
            shift
            ;;
        --uninstall)
            UNINSTALL=1
            shift
            ;;
        --help|-h)
            usage
            exit 0
            ;;
        *)
            die "Unknown option: $1 (try --help)"
            ;;
    esac
done

if [ "$USER_MODE" -eq 1 ] && [ "$PREFIX_SET" -eq 1 ]; then
    die "Cannot combine --user and --prefix."
fi

if [ "$PREFIX_SET" -eq 0 ]; then
    if [ "$USER_MODE" -eq 1 ]; then
        PREFIX="${HOME}/.local"
    else
        PREFIX="/usr/local"
    fi
fi

need_cmd tar
need_cmd awk
need_cmd grep
need_cmd sed
need_cmd uname

OS_NAME=$(uname -s)
ARCH_RAW=$(uname -m)

case "$OS_NAME" in
    Linux)
        case "$ARCH_RAW" in
            x86_64|amd64) ARCH="x86_64" ;;
            aarch64|arm64) ARCH="aarch64" ;;
            *) die "Unsupported Linux architecture: $ARCH_RAW" ;;
        esac
        if [ "$UNINSTALL" -eq 1 ]; then
            uninstall_linux "$PREFIX"
        else
            install_linux "$ARCH"
        fi
        ;;
    Darwin)
        case "$ARCH_RAW" in
            arm64|aarch64) ARCH="arm64" ;;
            *) die "Unsupported macOS architecture: $ARCH_RAW (arm64 only)." ;;
        esac
        if [ "$UNINSTALL" -eq 1 ]; then
            uninstall_macos
        else
            install_macos "$ARCH"
        fi
        ;;
    *)
        die "Unsupported OS: $OS_NAME. On Windows, run install.ps1."
        ;;
esac
