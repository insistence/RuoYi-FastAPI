#!/usr/bin/env bash
set -euo pipefail

check_chromium() {
  python -m playwright screenshot --browser chromium about:blank "$RUNNER_TEMP/chromium-check.png"
}

python -m playwright install chromium
if ! check_chromium; then
  python -m playwright install-deps chromium
  check_chromium
fi
