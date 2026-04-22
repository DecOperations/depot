# DecOps / Depot Deploy Platform — V1 Product Plan

## One-line goal
> **Note:** This document is an early architecture sketch. For the current stack (including `@decoperations/s3worm` / S3 Wrapped ORM, builder queue, and web routes), prefer `README.md` and `CLAUDE.md`.

Build a very modern, Vercel-inspired deployment platform with GitHub login, wallet support, prepaid deployment credits, IPFS-hosted public output, and `s3worm`-backed project storage.

---

## Product thesis
This product is a **wallet-native deployment platform** for static apps first, with a clean Vercel-like UX.

It should feel like:
- import repo
- connect wallet
- deploy fast
- pay cheaply with credits
- keep project data under user-controlled access

The initial version is **not** trying to rebuild all of Vercel. It is trying to win on:
- clean UX
- wallet-native identity
- cheap deployments
- static app hosting
- future path to decentralized infra

---

# Core concepts

## Entities
- **User** — authenticated via GitHub and optionally linked to a wallet
- **Wallet Identity** — SIWE-authenticated wallet used for ownership and access control
- **Project** — a deployable app/workspace
- **Deployment** — immutable build output snapshot
- **Credit Balance** — prepaid deployment credits
- **Storage Namespace** — `s3worm` path for project assets and metadata
- **Domain** — optional custom domain mapped to a deployment
- **Build Job** — background build execution record

## Design principles
- Vercel-like flow, but simpler
- static sites first
- dashboard-first UX
- public deploys on IPFS
- private metadata and artifacts in `s3worm`
- wallet optional at signup but required for advanced ownership controls
- credits instead of full billing complexity in V1

---

# User-facing feature set

## V1
- Homepage / landing page
- GitHub login
- wallet connect
- dashboard
- create/import project
- upload or link GitHub repo
- configure build settings
- deploy static output
- deployment history
- IPFS deployment URL
- project storage namespace via `s3worm`
- prepaid credits
- settings page

## V1.5
- team members
- shared project access
- custom domains
- environment variables
- deploy previews for branches
- usage meter

## V2
- edge function experiments
- on-demand build workers
- encrypted project secrets
- Lit-based key release
- decentralized execution routing
- paid templates / starter kits
- CLI-authenticated deploy flows

---

# Information architecture

## Public pages
- `/` — landing page
- `/features`
- `/pricing`
- `/docs`
- `/blog` (optional later)
- `/login`
- `/signup`

## Authenticated app pages
- `/app` — overview dashboard
- `/app/projects`
- `/app/projects/[projectId]`
- `/app/projects/[projectId]/deployments`
- `/app/projects/[projectId]/settings`
- `/app/projects/[projectId]/domains`
- `/app/projects/[projectId]/storage`
- `/app/credits`
- `/app/settings`
- `/app/settings/account`
- `/app/settings/wallet`
- `/app/settings/github`

## CLI-oriented routes / API surfaces
- `/api/auth/*`
- `/api/projects`
- `/api/deployments`
- `/api/builds`
- `/api/credits`
- `/api/storage`
- `/api/cli/login`
- `/api/cli/deploy`

---

# Page specs

## 1. Landing page
### Goal
Immediately communicate:
- deploy fast
- wallet-native optional ownership
- static-first hosting
- cheap credit-based pricing

### Sections
- hero
- trust strip / ecosystem strip
- animated deploy demo
- feature cards
- “how it works” steps
- pricing teaser
- CLI teaser
- footer

### Hero copy direction
- **Deploy modern apps with wallet-native ownership**
- **A clean deploy platform for static apps, IPFS publishing, and programmable infrastructure**

### Hero CTA
- Start building
- View docs

---

## 2. Login / signup
### Methods
- GitHub OAuth
- email magic link later if needed
- wallet connect

### Flow
- user signs in with GitHub
- platform creates user profile
- optional wallet linking step
- wallet can be linked now or skipped

---

## 3. Dashboard
### Primary modules
- recent projects
- recent deployments
- credit balance
- wallet status
- GitHub connection status
- quick deploy action

### Empty state
- connect GitHub
- create first project
- fund credits

---

## 4. Project create / import
### Modes
- import from GitHub repo
- upload prebuilt static files
- start from template

### Inputs
- project name
- repo URL or template
- framework preset
- build command
- output directory
- root directory

### Presets
- Next static export
- Vite
- Astro
- React SPA
- plain HTML

---

## 5. Project details
### Tabs
- Overview
- Deployments
- Domains
- Storage
- Settings

### Overview modules
- latest deployment status
- production URL
- latest IPFS CID
- framework info
- last build logs summary
- credit usage summary

---

## 6. Deployments page
### Show
- deployment list
- status: queued / building / failed / ready
- branch
- commit hash
- created by
- CID / public URL
- duration
- credit cost

### Actions
- redeploy
- promote to production
- view logs
- open deployment

---

## 7. Storage page
### Purpose
Expose the `s3worm` namespace concept in a user-friendly way.

### Show
- logical project path
- public artifacts
- private artifacts
- metadata files
- deployment manifests

### Example namespace
```txt
/users/{userId}/projects/{projectSlug}/
  project.json
  settings.json
  deployments/
    {deployId}/manifest.json
    {deployId}/build.json
    {deployId}/artifacts/
```

---

## 8. Credits page
### Purpose
Keep billing stupid simple.

### Show
- current balance
- recent usage
- estimated deployments remaining
- buy credits CTA

### Initial pricing model
- 1 deployment = fixed small credit cost
- optional extra cost for storage / domain later

---

## 9. Settings
### Sections
- profile
- GitHub connection
- wallet connection
- team access later
- CLI token / device auth

---

# Package structure

## App
The web app itself.

## Packages
- `cli`
- `components`
- `config`
- `db`
- `sdk`
- `s3worm`
- `auth`
- `build-runner`
- `ui`
- `shared`

---

# Recommended monorepo structure

```txt
/apps
  /web
  /docs
  /builder

/packages
  /cli
  /components
  /ui
  /config
  /db
  /sdk
  /auth
  /shared
  /s3worm
  /build-runner

/infrastructure
  /docker
  /scripts
  /templates
```

---

# Package responsibilities

## `apps/web`
Main product website and authenticated dashboard.

Responsibilities:
- landing pages
- auth flows
- project management UI
- deployment UI
- credit purchase UI
- settings UI

## `apps/docs`
Documentation site.

Responsibilities:
- getting started
- framework guides
- CLI docs
- architecture docs

## `apps/builder`
Build orchestrator or job executor API.

Responsibilities:
- receive deploy request
- fetch source
- run build
- publish artifacts
- emit status

## `packages/cli`
Local developer CLI.

Responsibilities:
- login
- link project
- deploy current directory
- inspect deployments
- pull project config

Suggested commands:
```bash
depot login
depot init
depot link
depot deploy
depot logs
depot projects
```

## `packages/components`
Shared product components.

Examples:
- landing hero sections
- pricing cards
- dashboard layout
- project cards
- deployment tables

## `packages/ui`
Low-level design system.

Examples:
- buttons
- inputs
- modals
- tabs
- cards
- badges

## `packages/config`
Shared typed config.

Examples:
- env parsing
- framework presets
- deployment limits
- pricing constants

## `packages/db`
Database models and access layer.

Entities:
- users
- wallets
- github_accounts
- projects
- deployments
- credit_ledger
- domains
- sessions

## `packages/sdk`
Client/server helpers for platform APIs.

Examples:
- auth client
- deployment client
- credits client
- storage client

## `packages/auth`
Auth-specific logic.

Responsibilities:
- GitHub OAuth
- session management
- wallet linking
- SIWE verification

## `packages/shared`
Shared types and utility helpers.

## `packages/s3worm`
Project namespace abstraction.

Responsibilities:
- project path conventions
- deployment manifest writes
- storage read/write helpers
- metadata schemas
- future access policy helpers

## `packages/build-runner`
Framework detection and build execution.

Responsibilities:
- detect framework
- compute build command
- run isolated build
- collect output directory
- prepare upload manifest

---

# Proposed technical architecture

## High-level flow
```mermaid
flowchart LR
  U[User] --> W[Web App]
  W --> A[Auth Layer]
  A --> G[GitHub OAuth]
  A --> S[SIWE / Wallet Link]
  W --> P[Project API]
  P --> D[(Database)]
  P --> SW[s3worm Storage Layer]
  W --> B[Build API]
  B --> R[Build Runner]
  R --> I[IPFS Publish]
  R --> SW
  W --> C[Credits API]
  C --> D
```

## Auth flow
```mermaid
sequenceDiagram
  participant U as User
  participant W as Web App
  participant A as Auth API
  participant G as GitHub
  participant X as Wallet

  U->>W: Click login
  W->>A: Start GitHub auth
  A->>G: OAuth redirect
  G-->>A: OAuth callback
  A-->>W: Session created
  U->>W: Connect wallet
  W->>X: Request SIWE signature
  X-->>W: Signed message
  W->>A: Verify SIWE
  A-->>W: Wallet linked to account
```

## Deployment flow
```mermaid
sequenceDiagram
  participant U as User / CLI
  participant W as Web/API
  participant C as Credits Service
  participant B as Build API
  participant R as Build Runner
  participant SW as s3worm
  participant I as IPFS
  participant D as Database

  U->>W: Create deployment
  W->>C: Check credit balance
  C-->>W: Approved
  W->>B: Queue build
  B->>R: Start build
  R->>SW: Read project config
  R->>R: Install deps and build
  R->>SW: Write build manifest
  R->>I: Publish static output
  R->>D: Save deployment metadata
  B-->>W: Deployment ready
  W-->>U: Show URL + CID
```

## Storage model
```mermaid
flowchart TD
  A[User Account] --> B[Project]
  B --> C[s3worm namespace]
  B --> D[Deployments]
  D --> E[Manifest]
  D --> F[Build metadata]
  D --> G[Public artifact pointer]
  G --> H[IPFS CID]
```

---

# Data model sketch

## User
- id
- email
- name
- avatar_url
- created_at

## Wallet
- id
- user_id
- address
- chain
- verified_at

## GitHubAccount
- id
- user_id
- github_user_id
- username
- access_token_ref

## Project
- id
- user_id
- name
- slug
- repo_url
- framework
- root_dir
- build_command
- output_dir
- production_deployment_id
- created_at

## Deployment
- id
- project_id
- status
- source_type
- branch
- commit_sha
- cid
- public_url
- manifest_path
- log_path
- cost_credits
- created_at

## CreditLedger
- id
- user_id
- delta
- reason
- related_deployment_id
- created_at

---

# Landing page design spec

## Visual direction
A modern clone of Vercel’s landing feel, but with your own identity:
- dark background
- strong typography
- minimal chrome
- animated code / deploy visuals
- crisp grid layout
- product-first storytelling

## Sections
1. Hero
2. Deploy preview visual
3. “Why this exists” section
4. Feature grid
5. GitHub + wallet flow explainer
6. Pricing / credits
7. CLI code block
8. Footer

## Hero wireframe
```mermaid
flowchart TD
  A[Top Nav] --> B[Hero Left: headline + CTA]
  A --> C[Hero Right: animated deploy terminal / dashboard mock]
  B --> D[Secondary proof points]
  C --> E[Deploy status cards]
```

---

# MVP scope boundaries

## In scope
- static deployments only
- GitHub import
- manual config presets
- wallet linking
- credits ledger
- basic IPFS publishing
- `s3worm` metadata storage
- clean dashboard

## Out of scope
- edge functions
- teams and RBAC
- org billing
- secrets encryption network
- complex rollbacks
- branch preview comments on PRs
- analytics suite
- CDN edge invalidation logic

---

# Phase plan

## Phase 1 — Foundation
### Goal
Get the core platform skeleton working.

### Deliverables
- monorepo setup
- shared UI system
- landing page clone structure
- GitHub auth
- wallet connect + SIWE link
- user dashboard shell
- DB schema
- `s3worm` project namespace spec

### Exit criteria
- user can sign up
- user can connect GitHub
- user can connect wallet
- dashboard loads with project skeleton

---

## Phase 2 — Deployments MVP
### Goal
Let users create projects and deploy static builds.

### Deliverables
- create/import project flow
- framework presets
- build runner
- deployment jobs
- IPFS publishing
- deployment status UI
- public deployment URLs
- credit deduction on deploy

### Exit criteria
- user can import repo and deploy a static site
- deployment receives CID and public URL
- dashboard shows deploy history

---

## Phase 3 — Storage UX + CLI
### Goal
Make the platform feel real for developers.

### Deliverables
- CLI login/device auth
- CLI deploy command
- storage page using `s3worm`
- deployment manifests visible in UI
- project settings UI
- buy credits UI

### Exit criteria
- user can deploy from CLI
- user can inspect storage metadata
- credit model is visible and understandable

---

## Phase 4 — Production polish
### Goal
Improve trust, reliability, and product polish.

### Deliverables
- custom domain support
- error states and logs
- onboarding polish
- docs site
- templates gallery
- starter repos

### Exit criteria
- platform can onboard a stranger end-to-end
- docs explain deploy flow cleanly

---

## Phase 5 — Advanced decentralized features
### Goal
Add trust-minimized primitives once the UX works.

### Deliverables
- encrypted secrets
- Lit-based key release
- decentralized build runners
- programmable deployment payments
- richer wallet-native project ownership

---

# Suggested initial backlog

## Product
- define landing page copy
- define project creation flow
- define credits model
- define deployment state machine

## Design
- clone Vercel-like layout rhythm
- define brand tokens
- build hero animation concept
- design dashboard shell

## Engineering
- set up monorepo
- auth package
- db package
- build-runner package
- `s3worm` path schema
- deploy job queue
- IPFS publish adapter
- CLI scaffolding

---

# Suggested deployment state machine

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Queued
  Queued --> Building
  Building --> Publishing
  Publishing --> Ready
  Building --> Failed
  Publishing --> Failed
  Failed --> Queued: Redeploy
  Ready --> Queued: Redeploy
```

---

# Suggested `s3worm` namespace conventions

```txt
/root
  /users/{userId}
    profile.json
    credits.json
    /projects/{projectSlug}
      project.json
      settings.json
      /deployments/{deployId}
        manifest.json
        build.json
        logs.txt
        ipfs.json
```

## Notes
- `project.json` stores project-level metadata
- `manifest.json` stores immutable deployment data
- `ipfs.json` stores CID and gateway information
- logs can later move to chunked files

---

# Example CLI UX

## Init
```bash
depot init
```
- detects framework
- creates project config
- offers to link or create remote project

## Login
```bash
depot login
```
- opens browser
- authenticates session
- stores local device token

## Deploy
```bash
depot deploy
```
- checks linked project
- creates deployment
- uploads source or build metadata
- streams build status
- prints final URL

---

# Suggested v1 config file

```json
{
  "name": "my-app",
  "framework": "vite",
  "rootDir": ".",
  "buildCommand": "npm run build",
  "outputDir": "dist"
}
```

---

# Success metrics

## Product metrics
- signup to first project creation
- project creation to first successful deployment
- average deploy duration
- credits consumed per active user
- wallet-link rate

## UX metrics
- onboarding completion rate
- dashboard empty-state dropoff
- failed deployment rate

---

# Final recommendation
Start by cloning the **feel** of Vercel, not the whole product.

The landing page and dashboard should signal:
- premium taste
- clarity
- speed
- technical credibility

The actual MVP should stay very small:
- GitHub auth
- wallet link
- project creation
- static deploy
- CID output
- credits ledger
- `s3worm` metadata model

That is enough to feel real and enough to grow into the bigger DecOps/Depot vision.

