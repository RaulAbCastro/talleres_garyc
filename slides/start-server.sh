#!/bin/bash
set -euo pipefail

# Script para iniciar el servidor de presentaciones
# Uso: ./start-server.sh [puerto]

PORT=${1:-8000}
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

bash "$DIR/publicar.sh"

echo "🚀 Iniciando servidor de presentaciones..."
echo "📂 Directorio: $DIR/_site"
echo "🔌 Puerto: $PORT"
echo ""

exec python3 -m http.server "$PORT" --directory "$DIR/_site"
