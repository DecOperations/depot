#!/usr/bin/env bash
# infrastructure/scripts/bootstrap.sh
# Idempotent first-run setup for depot development environment
set -euo pipefail

BOLD='\033[1m'; GREEN='\033[32m'; CYAN='\033[36m'; YELLOW='\033[33m'; RED='\033[31m'; RESET='\033[0m'

log()  { echo -e "${BOLD}▶ $1${RESET}"; }
ok()   { echo -e "${GREEN}✔  $1${RESET}"; }
warn() { echo -e "${YELLOW}⚠  $1${RESET}"; }
err()  { echo -e "${RED}✖  $1${RESET}"; exit 1; }

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$REPO_ROOT"

# ── 1. Check deps ─────────────────────────────
log "Checking dependencies"

command -v node >/dev/null 2>&1 || err "node is required — https://nodejs.org"
NODE_MAJOR=$(node -e "process.stdout.write(process.versions.node.split('.')[0])")
[[ "$NODE_MAJOR" -ge 20 ]] || err "node >= 20 required (found $NODE_MAJOR)"
ok "node $(node --version)"

if ! command -v pnpm >/dev/null 2>&1; then
  warn "pnpm not found — installing..."
  npm install -g pnpm@9
fi
ok "pnpm $(pnpm --version)"

command -v docker >/dev/null 2>&1 || err "docker is required — https://docs.docker.com/get-docker/"
docker compose version >/dev/null 2>&1 || err "docker compose v2 required"
ok "docker $(docker --version | cut -d' ' -f3 | tr -d ',')"

# ── 2. Environment ────────────────────────────
log "Setting up environment"

if [[ ! -f .env ]]; then
  cp .env.example .env
  ok "Created .env from .env.example"
  echo ""
  warn "Edit .env before running: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, NEXTAUTH_SECRET"
  echo ""
else
  ok ".env already exists"
fi

# ── 3. Install dependencies ───────────────────
log "Installing pnpm dependencies"
pnpm install --frozen-lockfile || pnpm install
ok "Dependencies installed"

# ── 4. Infrastructure ─────────────────────────
log "Starting Docker infrastructure"
docker compose -f infrastructure/docker/docker-compose.yml up -d --wait
ok "Postgres, Redis, MinIO running"

# Wait for Postgres to be healthy
log "Waiting for Postgres to be ready"
for i in {1..20}; do
  if docker exec depot-postgres pg_isready -U depot >/dev/null 2>&1; then
    ok "Postgres ready"
    break
  fi
  [[ $i -eq 20 ]] && err "Postgres did not become ready in time"
  sleep 1
done

# ── 5. Database migrations ────────────────────
log "Running database migrations"
pnpm --filter @depot/db run db:migrate 2>/dev/null || {
  warn "No migrations found — running db:push instead"
  pnpm --filter @depot/db run db:push
}
ok "Database schema applied"

# ── 6. Build packages ─────────────────────────
log "Building shared packages"
pnpm --filter @depot/shared run build
pnpm --filter @depot/config run build
ok "Packages built"

# ── Done ──────────────────────────────────────
echo ""
echo -e "${GREEN}${BOLD}╔═══════════════════════════════════════╗${RESET}"
echo -e "${GREEN}${BOLD}║   depot bootstrap complete! 🚀          ║${RESET}"
echo -e "${GREEN}${BOLD}╚═══════════════════════════════════════╝${RESET}"
echo ""
echo -e "  Services:"
echo -e "    ${CYAN}Postgres${RESET}   localhost:5432"
echo -e "    ${CYAN}Redis${RESET}      localhost:6379"
echo -e "    ${CYAN}MinIO${RESET}      localhost:9000  (console: localhost:9001)"
echo ""
echo -e "  Next:"
echo -e "    ${CYAN}make dev${RESET}         — start all apps"
echo -e "    ${CYAN}make cli-link${RESET}    — install depot CLI globally"
echo -e "    ${CYAN}make open${RESET}        — open web app"
echo -e "    ${CYAN}pnpm typecheck${RESET}   — verify TypeScript"
echo -e "    ${CYAN}pnpm test${RESET}        — Vitest unit smoke tests"
echo ""
