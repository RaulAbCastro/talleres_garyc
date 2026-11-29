#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
language="${1:-python}"
format="${2:-html}"
case "$language" in python|r) ;; *) printf 'Usa python o r.\n' >&2; exit 2 ;; esac
case "$format" in html|pdf) ;; *) printf 'Usa html o pdf.\n' >&2; exit 2 ;; esac
export PATH="$PWD/.venv/bin:$PATH"
export QUARTO_PYTHON="$PWD/.venv/bin/python"
export RETICULATE_PYTHON="$QUARTO_PYTHON"
mkdir -p outputs
set -- render "code/examples/hola-${language}.qmd" --to "$format" --output-dir ../../outputs
local_tex_bin="$PWD/.local/texlive/bin/universal-darwin"
if [[ "$format" == pdf && -x "$local_tex_bin/xelatex" ]]; then
  export PATH="$local_tex_bin:$PATH"
  # Quarto prioriza la instalación de TinyTeX del usuario si no se desactiva.
  set -- "$@" --metadata latex-tinytex:false
fi
quarto "$@"
