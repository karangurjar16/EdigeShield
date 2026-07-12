# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

EdgeShield's `server` is a reverse proxy / load balancer built on the Bun runtime. It listens on port 3000, health-checks a pool of backend targets, picks one per request via a load-balancing algorithm, and forwards the request. The project is early-stage WIP — several pieces are stubbed or not yet wired together (see Current state).

## Commands

This project uses **Bun**, not Node/npm/pnpm/vite. Always prefer Bun equivalents (`bun <file>`, `bun install`, `bunx`, `bun test`).

- `bun run dev` — start the server with hot reload (`bun --hot run src/index.ts`). This is the main entrypoint; the README's `bun run index.ts` is stale.
- `bun install` — install dependencies.
- `bun test` — run tests (no tests exist yet; use `bun test path/to/file.test.ts` for a single file).

There is no separate build or lint step; type checking comes from `tsc` config in `tsconfig.json` (strict mode, `noEmit`).

## Architecture

Request/startup flow, all orchestrated from `src/index.ts`:

1. **Config load** — `config.json` (imported directly, `resolveJsonModule`) defines `targets` (url + weight) and `load_balancer` (algorithm + healthCheck settings). Targets from config are mapped into runtime `Target` objects that also carry mutable `healthy` and `connection` fields.
2. **Health checking** — `src/healthCheck/healthcheck.ts` runs on startup if `healthCheck.enabled`. It self-schedules with `setTimeout` (next run only after the current completes, not `setInterval`), fetching `<target.url><healthCheck.path>` with an `AbortController` timeout and mutating `target.healthy` in place.
3. **Balancing** — per request, `src/loadBalancer/balancer.ts` filters to healthy targets (or all, if health checks disabled), returns `null` if none, then selects one. Selection algorithms live in `src/loadBalancer/algorithm.ts`: `roundRobin`, `weightedRoundRobin`, and `leastConnections`. Connection counts are tracked via `incrementConnection` / `decrementConnection`.
4. **Proxying** — `src/proxy/proxyHandler.ts` forwards the request to the chosen target with `fetch` and returns the backend `Response`.

Shared types live in `src/types/index.ts` (`Target`, `Route`, `LoadBalancerConfig`, `options`).

## Current state / gotchas

The wiring is incomplete — check before assuming behavior works end-to-end:

- **`index.ts` does not proxy yet.** The `proxyHandler` call is commented out and every request returns a hardcoded `"Hello, World!"`.
- **`balancer.ts` selects a target but does not return it.** It hardcodes `leastConnections` (ignoring `config.load_balancer.algorithm`) and has no `return`, so `balancer()` currently resolves to `undefined`.
- **`src/proxy/ProxyServer.ts` (`handleRequest`) is an empty stub** with a wrong signature (`Response` as second arg — this isn't Express; Bun's `fetch` handler takes only `req`).
- **`decrementConnection` is never called**, so `leastConnections` counts only ever grow.

When implementing, honor `config.load_balancer.algorithm` rather than hardcoding, and thread the selected `targetUrl` from `balancer` → `proxyHandler` → the `Bun.serve` response.
