#!/bin/sh
# AI Usage Disclosure:
# OpenAI Codex assisted with this test runner.
set -eu
cd "$(dirname "$0")/.."
jsc="/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
exec "$jsc" data.js sales-processing.js pos-simulator.js reporting.js tests/smoke.js
