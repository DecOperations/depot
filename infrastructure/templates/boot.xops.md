# boot.xops

`boot.xops` is the project-level config file — analogous to `vercel.json`.
It lives at the root of a user's project and tells the xops build system how to handle the project.

---

## Example: `xops.json`

```json
{
  "name": "my-app",
  "framework": "vite",
  "rootDir": ".",
  "buildCommand": "pnpm run build",
  "outputDir": "dist",
  "installCommand": "pnpm install",
  "nodeVersion": "20",
  "env": {
    "MY_API_URL": "@MY_API_URL"
  },
  "routes": [
    { "src": "/(.*)", "dest": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

---

## Field reference

| Field            | Type     | Default            | Description                                   |
|------------------|----------|--------------------|-----------------------------------------------|
| `name`           | string   | directory name     | Project name                                  |
| `framework`      | string   | auto-detect        | Framework preset (see below)                  |
| `rootDir`        | string   | `.`                | Root directory of the project                 |
| `buildCommand`   | string   | preset default     | Command to build the project                  |
| `outputDir`      | string   | preset default     | Directory containing build output             |
| `installCommand` | string   | `pnpm install`     | Command to install dependencies               |
| `nodeVersion`    | string   | `20`               | Node.js version to use                        |
| `env`            | object   | `{}`               | Environment variable bindings (`@key` = secret ref) |
| `routes`         | array    | SPA fallback       | URL rewrite rules                             |
| `headers`        | array    | `[]`               | Custom HTTP response headers                  |
| `ignore`         | string[] | common defaults    | Paths to exclude from upload                  |

---

## Framework presets

| Preset       | Build command         | Output dir  |
|--------------|-----------------------|-------------|
| `nextjs`     | `next build`          | `.next`     |
| `vite`       | `vite build`          | `dist`      |
| `astro`      | `astro build`         | `dist`      |
| `react-spa`  | `react-scripts build` | `build`     |
| `html`       | *(none)*              | `.`         |
| `nuxt`       | `nuxt generate`       | `dist`      |
| `sveltekit`  | `vite build`          | `build`     |

---

## s3worm storage namespace

Every project gets a dedicated namespace in s3worm:

```
/users/{userId}/projects/{projectSlug}/
  project.json          ← project metadata
  settings.json         ← build settings
  deployments/
    {deployId}/
      manifest.json     ← immutable deployment record
      build.json        ← build metadata and timing
      logs.txt          ← raw build log
      ipfs.json         ← CID and gateway URLs
      artifacts/        ← build output (if stored)
```

Deployment manifests use a **first-write policy** (no overwrites after create) so each build record stays stable for auditing.

---

## CLI quick-start

```bash
# Install CLI
npm install -g @xops/cli

# Login
xops login

# Initialize project (creates xops.json)
xops init

# Deploy
xops deploy

# View logs
xops logs

# List projects
xops projects list
```
