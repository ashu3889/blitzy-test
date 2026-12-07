# hello-service

A single-process Node.js HTTP service that answers three `GET` routes with JSON and answers `HEAD` with the corresponding status and no body; every request that matches no route, and every method other than `GET` and `HEAD`, gets a JSON error; every response, error paths included, carries `Content-Type: application/json; charset=utf-8`.

## Prerequisites

Node.js 22 (`node --version` prints `v22.x`) and its npm for every workflow; Docker only for the container workflow.

## Install
```bash
npm install
```

## Run in development
```bash
npm run dev                  # [info] hello-service listening on port 3000; leave it running
curl -s localhost:3000/      # in another shell: {"message":"Hello, World!"}
```

## Build and run the compiled output
```bash
npm run build               # emits only dist/app.js and dist/server.js
# stop the development server first (Ctrl-C), or this start cannot bind port 3000
npm start                   # [info] hello-service listening on port 3000; leave it running
curl -s localhost:3000/health   # in another shell: {"status":"ok"}
```

## Test
```bash
npm test                    # in-process, no fixed port and no network, so it runs beside a live server; Tests: 14 passed, 14 total
```

## Configuration

`PORT` is the only configuration input, read from the environment, defaulting to `3000`; `PORT=0` binds an ephemeral port and the start-up line reports the assigned one. The process binds `0.0.0.0`, so a published Docker port reaches it, and every `npm start` below needs the `npm run build` output first and the chosen port free.

| Command | Behaviour |
| --- | --- |
| `PORT=8080 npm start` | Listens on `8080` |
| `PORT=abc npm start` | Prints `[warn] Ignoring invalid PORT value "abc"; listening on 3000` on stderr, then serves on `3000` |
| a port that cannot be bound | Prints `[error] Failed to bind port 3000: listen EADDRINUSE: address already in use 0.0.0.0:3000` on stderr and exits non-zero, where `3000` is whichever port `PORT` resolved to and the rest is the operating system's message |

## API

`:name` must be 1–50 ASCII letters, validated after percent-decoding, so exactly 50 is accepted and 51 rejected; any other non-empty segment answers `400 {"error":"Invalid name"}`. JSON whitespace is not significant.

| Method | Path | Status | Body |
| --- | --- | --- | --- |
| `GET` | `/` | `200` | `{"message":"Hello, World!"}` |
| `HEAD` | `/` | `200` | empty body, as for `GET` |
| `GET` | `/hello/Ada`, `/hello/%41da`, `/hello/Ada/`, `/hello/` + 50 letters | `200` | `{"message":"Hello, Ada!"}` / `{"message":"Hello, <name>!"}` |
| `GET` | `/hello/ada` | `200` | `{"message":"Hello, ada!"}` |
| `HEAD` | `/hello/Ada` | `200` | empty body, as for `GET` |
| `GET` | `/health` | `200` | `{"status":"ok"}` |
| `HEAD` | `/health` | `200` | empty body, as for `GET` |
| `GET` | `/hello/Ada%20Lovelace`, `/hello/a-b`, `/hello/a_b`, `/hello/a1`, `/hello/%ZZ`, `/hello/` + 51 letters | `400` | `{"error":"Invalid name"}` |
| `HEAD` | the same invalid names, e.g. `/hello/Ada%20Lovelace` and `/hello/%ZZ` | `400` | empty body, as for `GET` |
| `GET` | `/hello/`, `/hello`, or any other path | `404` | `{"error":"Not Found"}` |
| `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` | any path | `404` | `{"error":"Not Found"}` |
| `GET` | any registered path whose handler throws — none exists in this service, so the suite asserts this row by mounting the error handler on a throwaway app | `500` | `{"error":"Internal Server Error"}` |

```bash
curl -s localhost:3000/hello/ada              # {"message":"Hello, ada!"}
curl -s localhost:3000/hello/Ada%20Lovelace   # {"error":"Invalid name"}
curl -s -X POST localhost:3000/hello/Ada      # {"error":"Not Found"}
```

## Docker
```bash
docker build -t hello-service .
docker run -p 3000:3000 hello-service   # stop any server already on port 3000 first (Ctrl-C); foreground, leave it running
curl -s localhost:3000/                # in another shell: {"message":"Hello, World!"}
curl -s localhost:3000/hello/Ada       # {"message":"Hello, Ada!"}
curl -s localhost:3000/health          # {"status":"ok"}
```

The image installs production dependencies only, runs as the unprivileged `node` user under `NODE_ENV=production`, and holds only `dist/`, `node_modules/`, `package.json` and `package-lock.json`.

## Project layout
```text
src/app.ts         Express app: logger, request-logging middleware, three routes, JSON 404 catch-all, error handler
src/server.ts      Sole entry point: PORT resolution, listen on 0.0.0.0, start-up line, bind-failure exit
tests/app.test.ts  14 Supertest cases against the imported app
jest.config.js     ts-jest preset and tests/ discovery
package.json       Metadata, four scripts, ten pinned packages
package-lock.json  Exact dependency tree that npm ci installs
tsconfig.json      Strict compile configuration emitting dist/ from src/
Dockerfile         Two-stage node:22-alpine image
.dockerignore      Build-context exclusions
.gitignore         Version-control exclusions
README.md          This document
```

| Script | Does |
| --- | --- |
| `npm run dev` | Runs `src/server.ts` through ts-node-dev, restarting on change |
| `npm run build` | Compiles `src/` to `dist/` |
| `npm start` | Runs the compiled `dist/server.js` |
| `npm test` | Runs the Jest suite |
