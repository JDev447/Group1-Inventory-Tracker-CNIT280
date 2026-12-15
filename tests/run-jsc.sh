#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
jsc="/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
exec "$jsc" data.js sales-processing.js pos-simulator.js reporting.js tests/smoke.js
