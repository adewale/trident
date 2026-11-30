#!/usr/bin/env bash
set -euo pipefail
: "${TRIDENT_ROOT:?Set the checkout containing these bindings}"
: "${UPSTREAM_ROOT:?Set the pinned Mermaid source checkout}"
: "${REFERENCE_ROOT:?Set the matching Mermaid reference installation}"
: "${RUNTIME_ROOT:?Set the qualified Fidelity runtime installation}"
: "${CATALOG_FILE:?Set the frozen campaign catalog}"
: "${STABLE_PREPARED:?Set the verified released0.5.6 prepared artifact list}"
: "${CLASS_OUT:?Choose a fresh output directory}"
if [[ -e "$CLASS_OUT" ]]; then
  echo 'Use a fresh CLASS_OUT directory' >&2
  exit 1
fi
if [[ -n "${TRIDENT_FIDELITY_ENVIRONMENT:-}" ]]; then
  echo 'Unset TRIDENT_FIDELITY_ENVIRONMENT to retain the pinned environments' >&2
  exit 1
fi
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
cd "$TRIDENT_ROOT"
"${BUN_BIN:-bun}" commands.ts mermaid:fidelity --upstream "$UPSTREAM_ROOT" --reference "$REFERENCE_ROOT" --runtime "$RUNTIME_ROOT" --prepared "$STABLE_PREPARED" --catalog "$CATALOG_FILE" --projects adewale/agentic-mermaid --filter classDiagram-styles.spec.js --out "$CLASS_OUT" --timeout-minutes 10 --workers 1
python3 "$script_dir/verify.py" "$CLASS_OUT/results.json"
