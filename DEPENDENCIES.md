# Dependency notes

All versions are pinned in `package.json` and locked in `bun.lock`. Install with `bun install --frozen-lockfile`.

| Package | Version | Why |
|---|---|---|
| `vite` | 8.x | Required by TanStack Start v1 (the framework's Vite plugin targets Vite 8). Downgrading to 5/6 breaks the build. |
| `nitro` | 3.0.x-beta | Server runtime used by TanStack Start for builds. Nitro 3 has no stable release yet — the npm `latest` tag is itself a beta. Update with `bun update nitro` when 3.0 stable ships. |
| `rolldown` (override) | 1.2.1 | Bundler used by Vite 8; pinned so every install produces identical builds. Remove the override once Vite/TanStack release notes stop requiring it. |
| `@tanstack/react-router`, `@tanstack/react-start`, `@tanstack/router-plugin` | 1.170.x / 1.168.x | These packages are released on separate version lines from the same monorepo; the versions in `package.json` are a matching, tested set. Update together with `bun update @tanstack/react-router @tanstack/react-start @tanstack/router-plugin`. |
| `drizzle-kit`, `drizzle-orm` | pinned exact | Used only for the `db:push` / `db:migrate` scripts. |

Run `bun audit` (or `npm audit`) before each release.
