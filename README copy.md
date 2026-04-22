# depot

> Deploy modern apps with wallet-native ownership.

A Vercel-inspired deployment platform for static apps — GitHub login, wallet connect via SIWE, IPFS publishing, and `s3worm` (S3 Wrapped ORM) project storage with first-write manifests.

---

## Quick start

```bash
# 1. Clone
git clone https://github.com/your-org/depot
cd depot

# 2. Bootstrap everything (deps + Docker infra + DB migrations)
make bootstrap

# 3. Add your GitHub OAuth credentials to .env
#    GITHUB_CLIENT_ID=...
#    GITHUB_CLIENT_SECRET=...

# 4. Start all services
make dev
```

App: http://localhost:3000  
Builder: http://localhost:3001  
MinIO console: http://localhost:9001 (minioadmin / minioadmin)

---

## Architecture

```
/apps
  /web          Next.js 15 app — landing + authenticated dashboard
  /docs         Documentation site (Astro)
  /builder      Fastify build orchestrator service

/packages
  /shared       Platform-wide TypeScript types + utilities
  /db           Drizzle ORM schema + migrations (Postgres)
  /auth         GitHub OAuth, SIWE wallet linking, session management
  /s3worm       S3 storage abstraction with WORM-locked deployment manifests
  /build-runner Framework detection + build execution + IPFS publishing
  /cli          depot CLI (commander, ora, inquirer)
  /config       Shared typed config: framework presets, credit constants
  /ui           Low-level design system components
  /components   Higher-level product components

/infrastructure
  /docker       docker-compose.yml — Postgres, Redis, MinIO
  /scripts      Setup helpers
  /templates    boot.depot reference spec
```

---

## boot.depot

Every project has an `depot.json` at its root:

```json
{
  "name": "my-app",
  "framework": "vite",
  "buildCommand": "pnpm run build",
  "outputDir": "dist"
}
```

See [`infrastructure/templates/boot.depot.md`](infrastructure/templates/boot.depot.md) for the full spec.

---

## CLI

```bash
npm install -g @depot/cli

depot login    # opens browser auth
depot init     # create depot.json
depot deploy   # build + deploy
depot logs     # view build logs
depot projects # list your projects
```

---

## Makefile targets

| Target | Description |
|---|---|
| `make bootstrap` | Full first-run setup |
| `make dev` | Start all apps in dev mode |
| `make infra-up` | Start Docker infrastructure |
| `make infra-down` | Stop Docker infrastructure |
| `make db-migrate` | Run database migrations |
| `make db-studio` | Open Drizzle Studio |
| `make cli-link` | Build + link CLI globally |
| `make build` | Production build |
| `make clean` | Remove all build artifacts |

---

## Stack

| Layer | Tech |
|---|---|
| Web framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS v3 |
| Database | PostgreSQL + Drizzle ORM |
| Auth | GitHub OAuth + SIWE (wallet) |
| Storage | S3-compatible (MinIO dev / AWS prod) |
| Build queue | Redis (Bull) |
| IPFS | w3up / Pinata (pluggable) |
| CLI | Commander + Ora + Inquirer |
| Monorepo | Turborepo + pnpm workspaces |

---

## Phase plan

| Phase | Status | Goal |
|---|---|---|
| 1 — Foundation | 🏗 In progress | Monorepo, auth, DB, s3worm |
| 2 — Deployments | ⏳ Up next | Build runner, IPFS, credits |
| 3 — CLI + Storage | ⏳ | CLI deploy, storage browser |
| 4 — Polish | ⏳ | Docs, custom domains, onboarding |
| 5 — Decentralized | ⏳ | Lit secrets, decentralized runners |

---

## Contributing

See [CLAUDE.md](CLAUDE.md) for design system rules and code conventions.

---

## License

MIT
