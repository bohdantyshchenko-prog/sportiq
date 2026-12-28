#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_SHA="${1:-unknown}"
SOURCE_REF="${2:-local}"
CHECKOUT_SHA="${3:-${SOURCE_SHA}}"
BUILD_TIME="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"
ROOT_VERSION="$(node -p "require('${ROOT_DIR}/package.json').version")"
BACKEND_VERSION="$(node -p "require('${ROOT_DIR}/backend/package.json').version")"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
STAGE="$TMP_DIR/VELQOR_FINAL_PACKAGE"
mkdir -p "$STAGE/source" "$STAGE/PRODUCT" "$STAGE/PROMPTS" "${ROOT_DIR}/dist"

# Copy the complete working source tree while excluding Git metadata, secrets,
# generated dependencies and temporary build/test output.
rsync -a "$ROOT_DIR/" "$STAGE/source/" \
  --exclude='.git/' \
  --exclude='.git*' \
  --exclude='node_modules/' \
  --exclude='backend/node_modules/' \
  --exclude='FINAL_PACKAGE/' \
  --exclude='dist/' \
  --exclude='coverage/' \
  --exclude='test-results/' \
  --exclude='playwright-report/' \
  --exclude='blob-report/' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='*.log' \
  --exclude='*.zip'

cp -R "$ROOT_DIR/FINAL_PACKAGE/PRODUCT/." "$STAGE/PRODUCT/"
cp -R "$ROOT_DIR/FINAL_PACKAGE/PROMPTS/." "$STAGE/PROMPTS/"
cp "$ROOT_DIR/FINAL_PACKAGE/README_RU.md" "$STAGE/README_RU.md"

cat > "$STAGE/BUILD_INFO.txt" <<EOF
Package: VELQOR Final Product & Engineering Bundle 1.0
Built UTC: $BUILD_TIME
Source ref: $SOURCE_REF
Source head SHA: $SOURCE_SHA
Workflow checkout SHA: $CHECKOUT_SHA
Frontend package version: $ROOT_VERSION
Backend package version: $BACKEND_VERSION
Git metadata: excluded (.git and history are not included)
Secrets: .env files and private credentials are excluded
EOF

# A manifest of the exact staged contents, excluding the checksum file itself.
(
  cd "$STAGE"
  find . -type f ! -name 'SHA256SUMS.txt' -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS.txt
)

ARCHIVE="$ROOT_DIR/dist/VELQOR_FINAL_PACKAGE_1.0_2026-12-28.zip"
rm -f "$ARCHIVE"
(
  cd "$TMP_DIR"
  zip -X -qr "$ARCHIVE" "VELQOR_FINAL_PACKAGE"
)
unzip -t "$ARCHIVE" >/dev/null
if unzip -Z1 "$ARCHIVE" | grep -E '(^|/)\.git(/|$)|(^|/)node_modules(/|$)|(^|/)\.env($|\.)' >/dev/null; then
  echo "Package contains excluded metadata, dependencies or environment files." >&2
  exit 1
fi
printf 'Created: %s\n' "$ARCHIVE"
printf 'Archive SHA-256: '
sha256sum "$ARCHIVE"
