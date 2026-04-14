<!--
@file README.md
@description Setup and usage guide for Gemini Commander.
@module README
-->

# gemini-commander

A standalone Node.js + Next.js command center that wraps a locally installed `gemini` CLI binary through PTY streaming.

## Prerequisites

- Node.js 18+
- npm 9+
- A locally installed Gemini CLI binary (`gemini`) available on your `PATH`
  - or set `GEMINI_BIN` to an alternate binary path/name

## Grounding Notes (verified from official gemini-cli docs/repo)

- Model flag: `-m <model>`
- Chat checkpoint commands: `/chat save <tag>`, `/chat resume <tag>`
- Tool listing command: `/tools`
- Memory command: `/memory`
- Settings location examples: `~/.gemini/settings.json`

Some stream parsing patterns for tool lifecycle and checkpoint acknowledgements are approximate and explicitly marked in code as:

- `// TODO: verify pattern against gemini-cli source`

## Install

From this `gemini-commander/` directory:

```bash
cd server
npm install

cd ../frontend
npm install
```

## Run

Use two terminal tabs.

### Terminal 1: backend

```bash
cd gemini-commander/server
npm run dev
```

Server starts on `http://localhost:4000`.
Health check endpoint:

```bash
curl http://localhost:4000/health
```

### Terminal 2: frontend

```bash
cd gemini-commander/frontend
npm run dev
```

Frontend starts on `http://localhost:3000`.

## Known Limitations

- PTY stream parser uses conservative regex fallbacks and may miss future/new CLI output formats.
- Checkpoint load/save in this UI currently sends `/chat resume` and `/chat save` commands directly.
- Tool toggle switches in the left sidebar are visual-only and do not yet enforce tool policy at runtime.
- Upload API saves files to `/tmp/gemini-commander/`; no persistent storage policy is implemented.
- Production deployment hardening (auth, rate limiting, audit logs) is not included in this scaffold.
