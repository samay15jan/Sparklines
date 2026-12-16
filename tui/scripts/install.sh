
#!/usr/bin/env bash
set -Eeuo pipefail

REPO="samay15jan/sparklines"
APP="sparklines-tui"
INSTALL_DIR="${SPARKLINES_INSTALL_DIR:-$HOME/.local/bin}"
BASE_URL="https://github.com/$REPO/releases/latest/download"

info() { printf '\033[1;34m%s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m%s\033[0m\n' "$*" >&2; }
die() { echo "Error: $*" >&2; exit 1; }

command -v curl >/dev/null || die "curl is required."

OS="$(uname -s)"
ARCH="$(uname -m)"

case "$OS" in
  Linux) PLATFORM="linux" ;;
  Darwin) PLATFORM="macos" ;;
  *) die "Unsupported OS. Use install.ps1 on Windows." ;;
esac

case "$ARCH" in
  x86_64|amd64) ARCH="x64" ;;
  aarch64|arm64) ARCH="arm64" ;;
  *) die "Unsupported architecture: $ARCH" ;;
esac

ASSET="$APP-$PLATFORM-$ARCH"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

info "Downloading $ASSET..."

curl -fsSL "$BASE_URL/$ASSET" -o "$TMP/$ASSET" ||
  die "Could not download executable."

curl -fsSL "$BASE_URL/SHA256SUMS" -o "$TMP/SHA256SUMS" ||
  die "Could not download checksums."

EXPECTED="$(awk -v name="$ASSET" '$2 == name {print $1}' "$TMP/SHA256SUMS")"
[ -n "$EXPECTED" ] || die "Checksum not found."

if command -v sha256sum >/dev/null; then
  ACTUAL="$(sha256sum "$TMP/$ASSET" | awk '{print $1}')"
else
  ACTUAL="$(shasum -a 256 "$TMP/$ASSET" | awk '{print $1}')"
fi

[ "$EXPECTED" = "$ACTUAL" ] || die "Checksum verification failed."

mkdir -p "$INSTALL_DIR"
install -m 755 "$TMP/$ASSET" "$INSTALL_DIR/$APP"

info "Installed to $INSTALL_DIR/$APP"

if ! command -v mpv >/dev/null 2>&1; then
  warn "mpv is required for audio playback."
  read -r -p "Install mpv now? [Y/n] " ANSWER
  ANSWER="${ANSWER:-Y}"

  if [[ "$ANSWER" =~ ^[Yy]$ ]]; then
    if [ "$PLATFORM" = "macos" ]; then
      command -v brew >/dev/null && brew install mpv ||
        warn "Install Homebrew and run: brew install mpv"
    elif command -v pacman >/dev/null; then
      sudo pacman -S --needed mpv
    elif command -v apt-get >/dev/null; then
      sudo apt-get update && sudo apt-get install -y mpv
    elif command -v dnf >/dev/null; then
      sudo dnf install -y mpv
    elif command -v zypper >/dev/null; then
      sudo zypper install -y mpv
    else
      warn "Install mpv manually: https://mpv.io/installation/"
    fi
  fi
fi

case ":$PATH:" in
  *":$INSTALL_DIR:"*) ;;
  *)
    warn "$INSTALL_DIR is not in PATH."
    echo "Add this to your shell configuration:"
    echo "export PATH=\"$INSTALL_DIR:\$PATH\""
    ;;
esac

info "Installation complete. Run: $APP -h"
