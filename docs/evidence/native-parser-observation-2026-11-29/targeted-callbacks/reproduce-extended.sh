#!/usr/bin/env bash
set -euo pipefail
: "${TRIDENT_ROOT:?Set TRIDENT_ROOT to the checkout containing these bindings}"
: "${UPSTREAM_ROOT:?Set UPSTREAM_ROOT to the pinned original Mermaid source checkout}"
: "${REFERENCE_ROOT:?Set REFERENCE_ROOT to the matching reference installation}"
: "${RUNTIME_ROOT:?Set RUNTIME_ROOT to the qualified Fidelity runner installation}"
: "${CATALOG_FILE:?Set CATALOG_FILE to the frozen campaign catalog}"
: "${FROZEN_PREPARED:?Set FROZEN_PREPARED to the exact927 candidate prepared list}"
: "${E78_PREPARED:?Set E78_PREPARED to the exacte78 candidate prepared list}"
: "${OBSERVATION_OUT:?Set OBSERVATION_OUT to a fresh output directory}"
if [[ -e "$OBSERVATION_OUT" ]]; then
  echo "Choose a fresh output directory: $OBSERVATION_OUT" >&2
  exit 1
fi
if [[ -n "${TRIDENT_FIDELITY_ENVIRONMENT:-}" ]]; then
  echo 'Unset TRIDENT_FIDELITY_ENVIRONMENT to retain the ordinary pinned environments.' >&2
  exit 1
fi
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
filter=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["filter"])' "$script_dir/extended-selection.json")
mkdir -p "$OBSERVATION_OUT"
cd "$TRIDENT_ROOT"
common=(commands.ts mermaid:fidelity --upstream "$UPSTREAM_ROOT" --reference "$REFERENCE_ROOT" --runtime "$RUNTIME_ROOT" --catalog "$CATALOG_FILE" --projects adewale/agentic-mermaid --filter "$filter" --timeout-minutes 30 --workers 2)
"${BUN_BIN:-bun}" "${common[@]}" --prepared "$FROZEN_PREPARED" --out "$OBSERVATION_OUT/frozen927" > "$OBSERVATION_OUT/frozen927.log" 2>&1
"${BUN_BIN:-bun}" "${common[@]}" --prepared "$E78_PREPARED" --reuse-reference "$OBSERVATION_OUT/frozen927" --out "$OBSERVATION_OUT/locale78" > "$OBSERVATION_OUT/locale78.log" 2>&1
python3 "$script_dir/verify-extended.py" "$OBSERVATION_OUT" > "$OBSERVATION_OUT/verification.log" 2>&1
