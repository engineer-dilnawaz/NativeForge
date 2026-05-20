#!/usr/bin/env bash
# Push Supabase env vars from .env.local to the linked Vercel project.
# Usage: ./scripts/push-vercel-env.sh
# Requires: npx vercel (logged in), vercel link in repo root, .env.local present.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT/.env.local"

VARS=(
  NEXT_PUBLIC_SUPABASE_URL
  NEXT_PUBLIC_SUPABASE_ANON_KEY
  SUPABASE_SERVICE_ROLE_KEY
)

if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing $ENV_FILE — copy .env.example and fill in Supabase keys."
  exit 1
fi

if ! npx vercel@latest whoami &>/dev/null; then
  echo "Not logged in. Run: npx vercel login"
  exit 1
fi

cd "$ROOT"

for name in "${VARS[@]}"; do
  value="$(grep -E "^${name}=" "$ENV_FILE" | head -1 | cut -d= -f2- | sed 's/^["'\'']//;s/["'\'']$//')"
  if [[ -z "${value:-}" || "$value" == *"YOUR_"* || "$value" == *"your_"* ]]; then
    echo "Skip $name (empty or placeholder in .env.local)"
    continue
  fi
  add_env() {
    local target="$1"
    echo "Adding $name → $target..."
    if [[ "$name" == "SUPABASE_SERVICE_ROLE_KEY" ]]; then
      npx vercel@latest env add "$name" "$target" --value "$value" --force --yes --sensitive
    else
      npx vercel@latest env add "$name" "$target" --value "$value" --force --yes
    fi
  }
  add_env production
  # Preview requires a git branch; use main (matches default branch on GitHub).
  add_env preview main
done

echo "Done. Redeploy: npx vercel --prod"
