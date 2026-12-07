# 1. Executive Summary

## 1.1 Project Overview

`hello-service` is a single-process Node.js 22 HTTP service written in TypeScript and served by Express 4.21.2. Three `GET` routes — `/`, `/hello/:name` and `/health` — answer JSON; every other request gets a JSON error; the name segment must be 1–50 letters. The repository ships a strict compile to `dist/`, a 14-case Supertest suite that drives the exported application without a socket, a non-root two-stage `node:22-alpine` image, and a README that carries a newcomer through install, development run, compiled run, test and container.

## 1.2 Completion Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion — 82% Complete
    "Completed Work (40h)" : 40
    "Remaining Work (9h)" : 9
```

| Measure | Value |
| --- | --- |
| Total Hours | 49 |
| Completed Hours (Baseline: Human with agentic-assist) | 40 |
| Remaining Hours | 9 |
| Completion | 82% (40 ÷ 49 = 81.6%) |

All 46 requirements the plan set are met; the nine remaining hours are path-to-production hardening — a dependency-advisory decision, a graceful shutdown, and coverage of two error paths no client can reach.

## 1.3 Key Accomplishments

- Three JSON routes, the 1–50-letter rule and a JSON `404` for everything else — 31 of 31 probes conformed.
- One central error handler with fixed bodies, its diagnostic confined to stderr.
- A single logger with level-to-stream routing that survives a closed log consumer.
- `PORT` resolution across all four states, including the kernel-assigned port and a clean bind failure.
- Strict TypeScript build emitting exactly two files, with zero diagnostics.
- 14 Supertest cases covering both bounds, decoding, `HEAD`, ignored inputs and the `500` handler.
- A non-root, production-only image, verified by building, running and inspecting it.
- A README whose five workflows were executed as written.

## 1.4 Critical Unresolved Issues

Four open items against the 14 scoped acceptance items (eight success criteria, six non-functional requirements); none of the 14 is unmet.

| Issue | Impact | Owner | ETA |
| --- | --- | --- | --- |
| Four advisories transitive to the pinned `express@4.21.2` (`qs`): GHSA-w7fw-mjwx-w883, GHSA-6rw7-vpxm-498p, GHSA-q8mj-m7cp-5q26, GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw. `npm audit --omit=dev` exits 1; the only remedy installs `express@4.22.3`, outside the pin and the allow-list | The vulnerable query parser is never reached — bodies and query strings are never parsed — but the audit gate stays red until a decision is recorded | Application owner with security reviewer | Before first production deploy (4h) |
| Container shutdown: the process is PID 1 with no `SIGTERM` handler, so `docker stop` waits the full grace period and then `SIGKILL`s (measured 10,689 ms) | In-flight requests are cut on every redeploy and rollouts are slower than needed | Backend developer | Before first production deploy (3h) |
| The `500` handler is asserted in-process against the exported handler; no route throws, so it is never driven over a socket | A regression in that branch would pass every automated gate | QA engineer | Next hardening pass (2h) |
| The post-bind server-error branch (`src/server.ts:33-36`) needs an accept-level failure such as `EMFILE` to fire and is not driven at runtime | Behaviour under socket exhaustion is reasoned rather than observed | QA engineer | Next hardening pass (included in the 2h above) |

## 1.5 Access Issues

No access issues identified. No credential, key or third-party endpoint is needed to build, test, run or containerize; `PORT` is the only configuration input.

## 1.6 Recommended Next Steps

1. [High] Settle the dependency advisories: re-pin the framework and re-run the gate and container checks, or record a formal acceptance with its compensating control.
2. [Medium] Add a `SIGTERM` path or an init process, then verify that a stop returns promptly.
3. [Medium] Drive the `500` and post-bind branches over a socket so both are observed.
4. [Low] Run the four-command gate before every merge; no pipeline runs it.
5. [Low] Pin the `node:22-alpine` digest as well as the lockfile if rebuilds must be bit-identical.

# 2. Project Hours Breakdown

## 2.1 Completed Work Detail

| Component | Hours | Description |
| --- | --- | --- |
| Express application composition — `src/app.ts` | 9 | Application object and its registration order: `x-powered-by` disabled, one request-logging middleware, `GET /`, `GET /hello/:name` with the 1–50-letter guard on the decoded segment, `GET /health`, a pathless JSON `404` catch-all and the four-argument JSON error handler with its `4xx` branch; one `log` function with level-to-stream routing that tolerates a closed log consumer |
| Process entry point and `PORT` lifecycle — `src/server.ts` | 3 | `resolvePort` across absent, valid, invalid and unbindable values; `app.listen` on `0.0.0.0`; start-up line reporting the port actually bound from `server.address()`; bind-failure diagnostic with a non-zero exit and no retry; post-bind server-error reporting |
| Supertest suite — `tests/app.test.ts` | 7 | 14 cases in four describes: greeting and its failure case, the name route's accept, decode and both bounds plus its rejection classes and wrong methods, liveness with `HEAD`, and the not-found and error boundaries including the ignored-input and `500` cases |
| Strict TypeScript build configuration — `tsconfig.json` | 2 | ES2022/CommonJS, `outDir: dist`, `strict` with `noUncheckedIndexedAccess`, `noImplicitOverride`, `esModuleInterop` and `noEmitOnError`, `include: ["src"]` and no `rootDir` so the suite still compiles |
| Test tooling — `jest.config.js` | 1 | ts-jest preset, node environment, `tests/` discovery for `*.test.ts`, with the one-line record of why this file is CommonJS |
| Manifest and dependency set — `package.json`, `package-lock.json` | 2 | Product metadata, exactly four scripts (`dev`, `build`, `start`, `test`), one runtime dependency and nine development dependencies at exact pins, and the committed lockfile `npm ci` installs from |
| Container packaging — `Dockerfile`, `.dockerignore` | 3 | Two `node:22-alpine` stages: build with dev dependencies and `tsc`, runtime with `npm ci --omit=dev`, compiled output only, `NODE_ENV=production`, `EXPOSE 3000`, `USER node` and an exec-form `CMD` |
| Repository hygiene — `.gitignore`, README replacement, legacy removal | 2 | Version-control exclusions for install and build output and local env files; the README replaced rather than appended to; the pre-existing Python script and macOS artefact removed so the tree matches the closed 11-file set |
| Workflow documentation — `README.md` | 4 | Ten sections: prerequisites, install, development run, build and compiled run, test, configuration with the `PORT` table, the full route table with `curl` examples and `HEAD` rows, the container workflow, and the project layout with the four scripts |
| Acceptance verification | 7 | Strict compile and build boundary, the 14-case gate, a 31-request contract matrix on the compiled service, the four `PORT` states including a genuine bind conflict, the container build/run/inspect cycle, latency and concurrency measurement, and both documented run workflows plus the README walkthrough |
| **Total** | **40** | |

## 2.2 Remaining Work Detail

| Category | Hours | Priority |
| --- | --- | --- |
| Dependency-advisory decision: triage the four `qs` advisories reachable only through the pinned `express@4.21.2`, then either re-pin and re-verify the whole gate and container or record a formal acceptance with its compensating control and review date | 4 | High |
| Graceful container shutdown: add a `SIGTERM` path to the process or adopt and document an init process, then verify stop latency and in-flight request completion | 3 | Medium |
| Runtime coverage for the two error paths a client cannot reach: the `500` handler over a real socket and the post-bind server-error branch, as a harness outside the closed file set or a written acceptance of the exemption | 2 | Medium |
| **Total** | **9** | |

# 3. Test Results

Every figure below comes from a run of the suite in this checkout at commit `c98fe7c`: one suite, 14 cases, all passing, `CI=true npm test` exiting 0 in 0.81 s, and again in 1.06 s with `--detectOpenHandles` reporting no open handles.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
| --- | --- | --- | --- | --- | --- | --- |
| Greeting route — `GET /` and its failure case | Jest 29.7 with ts-jest 29.4 and Supertest 7.3 | 2 | 2 | 0 | No coverage reporter configured | The root path answers `200` with the fixed JSON body and content type, and a non-`GET` method on it answers the JSON `404` rather than an HTML error page |
| Name route — accept, decode, both bounds, rejection classes, wrong methods | Jest 29.7 with ts-jest 29.4 and Supertest 7.3 | 7 | 7 | 0 | No coverage reporter configured | A 1–50-letter decoded segment is echoed verbatim (`Ada`, `ada`, `a`, `%41da`, a trailing slash, exactly 50 letters), and 51 letters, a space, a hyphen, an underscore, a digit, an encoded slash and an undecodable `%ZZ`/`%E0%A4%A` all answer `400` with the exact body and JSON content type |
| Health route — liveness and `HEAD` | Jest 29.7 with ts-jest 29.4 and Supertest 7.3 | 2 | 2 | 0 | No coverage reporter configured | Liveness answers `{"status":"ok"}`, `HEAD /health` returns the status with an empty body, and `POST`/`OPTIONS` on it fall to the JSON `404` |
| Not-found and error boundaries | Jest 29.7 with ts-jest 29.4 and Supertest 7.3 | 3 | 3 | 0 | No coverage reporter configured | Unregistered paths answer the JSON `404` body for `GET` and for a non-`GET` method, query strings and both well-formed and malformed request bodies are ignored (no body parser exists), and the exported error handler answers `500` with the fixed body while the marker text never reaches the response |
| **Total** | | **14** | **14** | **0** | | |

The suite runs in-process against the same application object the server serves, imports nothing from `src/server.ts`, binds no fixed port and contacts no network — it passed 14 of 14 with a live server already holding port 3000.

**Not Covered by any test:**

- **The `500` handler over HTTP.** No route in the product throws, so the handler is asserted in-process on a throwaway application that mounts the exported handler. The status, body, content type and leak assertion hold; a client-driven check of the running service does not exist.
- **The post-bind server-error branch (`src/server.ts:33-36`).** Reaching it needs an accept-level failure such as `EMFILE`; no test or runtime probe exercises it.
- **`PORT` resolution and the bind lifecycle.** Absent, valid, `0`, invalid and unbindable values are verified at runtime, not by the suite — the suite deliberately reads no environment and binds no port.
- **Process-level diagnostics.** The start-up line, the invalid-`PORT` warning, the bind-failure line and the closed-pipe behaviour are verified by running the service, not by a test case; the suite asserts no log output.
- **The container and the documented workflows.** The image build, its runtime contents and identity, and the five README workflows are verified by executing them, not by automation.
- **Assertion density on two boundary paths.** Content type is asserted once for the whole `404` family (on `/nope`, `tests/app.test.ts:78`) rather than per path, and the `500` case asserts the body text for leaks but not the response headers.
- **Coverage measurement.** The project configures no coverage reporter or threshold and its dependency allow-list admits none, so no coverage percentage exists for this suite.
- **A human should, before release:** drive the `500` and post-bind branches over a socket, and decide whether the two boundary assertions above need widening.

# 4. Runtime Validation & UI Verification

- ✅ **Startup and `PORT` resolution** — absent `PORT` listens on 3000 with no warning; `PORT=0` printed `[info] hello-service listening on port 42155` and that kernel-assigned port answered; `PORT=abc` wrote exactly one `[warn] Ignoring invalid PORT value "abc"; listening on 3000` and stayed up on 3000; a second instance on an occupied port exited 1 with `[error] Failed to bind port 30701: listen EADDRINUSE: address already in use 0.0.0.0:30701` while the first kept answering `200`.
- ✅ **Documented response contract** — 31 of 31 requests against the compiled service matched the contract: `200` for `/`, `/health`, `/health?verbose=1`, `/hello/Ada`, `/hello/ada`, `/hello/a`, `/hello/%41da`, `/hello/Ada/` and 50 letters; `400 {"error":"Invalid name"}` for 51 letters, `Ada%20Lovelace`, `a-b`, `a_b`, `a1`, `a%2Fb`, `%ZZ` and `%E0%A4%A`; `404 {"error":"Not Found"}` for `/hello`, `/hello/`, `/nope` and every wrong method. Every response carried `application/json; charset=utf-8` and no `X-Powered-By`.
- ✅ **Method dispatch and `HEAD`** — `HEAD /` and `HEAD /health` returned the `GET` status with a zero-byte body; `POST`, `PUT`, `DELETE`, `PATCH` and `OPTIONS` on registered and unregistered paths all returned the JSON `404`.
- ✅ **Logging surface** — 32 stdout lines for the same 31 requests plus start-up, every one `[info]`; 2 stderr lines, both `[warn] … rejected: Failed to decode param`, with no cross-stream leakage and no stack trace anywhere.
- ✅ **Closed log consumer** — with the read end of the process's stdout pipe closed, the service answered `200` three times and stayed alive instead of exiting on `EPIPE`.
- ✅ **Development and compiled run** — `npm run dev` under ts-node-dev and `PORT=30705 npm start` on `dist/server.js` both served the documented bodies.
- ✅ **Container** — `docker build` exited 0; through the published port `/`, `/hello/Ada` and `/health` returned their documented bodies and `/nope` returned the JSON `404`; `docker image inspect` reports `User=node`, `Cmd=[node dist/server.js]`, `NODE_ENV=production`; `/app` holds `dist`, `node_modules` and the two manifests, with none of `typescript`, `jest`, `ts-jest`, `supertest` or `ts-node-dev` present and `express` present.
- ✅ **Latency and concurrency** — nearest-rank p95 at index 949 over 1000 sequential keep-alive requests: `/` 0.20 ms, `/hello/Ada` 0.12 ms, `/health` 0.09 ms; 100 of 100 concurrent `/health` requests returned `200`.
- ✅ **Test isolation** — the suite passed 14 of 14 while a live server held port 3000, confirming it binds nothing and reaches no network.
- ⚠ **`500` handler** — asserted in-process through the exported handler; no route in the product throws, so it was not driven over a socket.

No browser-rendered surface exists: the service returns JSON over HTTP with no template, static asset or client bundle, so there is no screen, console or network timeline to verify and no UI state to capture.

**Never exercised at runtime:** the post-bind server-error branch (needs an accept-level failure such as `EMFILE` to fire); the `500` handler over an HTTP route; graceful shutdown under `SIGTERM` (observed only as its absence — `docker stop` took 10,689 ms and ended in `SIGKILL`); and the deployment-layer concerns the service deliberately leaves outside itself — TLS termination, rate limiting, CORS and proxy trust.

# 5. Compliance & Quality Review

## 5.1 Compliance Matrix

| Deliverable | Benchmark | Verified Status |
| --- | --- | --- |
| Response contract — three routes, `404` catch-all, `500` handler | Correct status, exact body and JSON content type on every path | ✅ Met — 31 of 31 runtime probes conform; 14 cases assert the same values in-process |
| Name validation — 1–50 letters after decoding | Reject every other reachable segment with `400` and the exact body | ✅ Met — both bounds, six rejection classes and two undecodable forms observed at runtime and in the suite |
| JSON bodies with correct HTTP status codes | No path answers anything but JSON, statuses chosen before the body is written | ✅ Met — every response, error paths included, carried `application/json; charset=utf-8`; no `X-Powered-By` |
| Central error handling that never crashes on bad input | One four-argument handler, fixed bodies, diagnostic server-side only | ✅ Met — handler registered last; malformed segments, undecodable encodings and a closed log pipe all left the process serving |
| Single logger, no `console.*` in application code | One function, level-to-stream routing, request line per request | ✅ Met — no `console.` in `src` or `tests`; 32 stdout and 2 stderr lines observed with no cross-stream leakage |
| Configuration from the environment only | `PORT` the sole input, read in the entry point only | ✅ Met — `process.env` appears once, at `src/server.ts:19`; no `.env` read, parsed or shipped |
| Closed file set and module separation | Exactly the eleven paths; no `listen` or environment read in the app module | ✅ Met — 11 tracked paths, `src/app.ts` exports only `app`, `log` and `errorHandler`, entry point imports one way |
| Dependency allow-list | Only the permitted framework, toolchain and their typings, at exact pins | ✅ Met — ten packages installed, no range or placeholder; `@types/node` covered by the plan's own reading |
| Test coverage per endpoint | At least one success and one failure case per endpoint | ✅ Met — `/` by cases 1–2, `/hello/:name` by 3–9, `/health` by 10–11, cross-cutting handlers by 12 and 14 |
| Strict build and emit boundary | Zero diagnostics under the three strict flags; only compiled `src/` emitted | ✅ Met — `npx tsc --noEmit` exit 0 with an empty log; `dist/` holds exactly `app.js` and `server.js` |
| Container posture | Two stages, production dependencies only, non-root, documented port | ✅ Met — `User=node`, `NODE_ENV=production`, `3000/tcp`, no dev toolchain or source in the runtime layer |
| Documentation sufficiency | A newcomer completes all five workflows from the README alone | ✅ Met — install, dev run, test, compiled run and container each executed as written; every quoted body matched |

## 5.2 AAP & Rule Divergences and Gaps

No divergence blocks release. Each row below is a departure from a value the Agent Action Plan states or from a user rule; the delivered behaviour meets the contract in every case, so the remediation column is empty unless a decision is genuinely outstanding.

| What the AAP / Rule Required | What Was Delivered Instead | Why It Diverged | Impact | Remediation |
| --- | --- | --- | --- | --- |
| `src/app.ts` recorded at "measured 75" lines | 91 lines | The plan's own comment policy (a one-line description per export, a guard comment) and its blank-line separator rule, plus the content it enumerates for the file, cannot fit in 75 | None — the binding budget of under 100 lines holds with headroom | None |
| `tests/app.test.ts` recorded at 92 lines | 99 lines | Assertion strength was increased inside the fixed fourteen cases (rejection loop, method loops, content type on `400`s, wire-form leak check), which fills the 99-line budget the plan itself sets | None — case names, count and describes are unchanged | None |
| `src/server.ts` recorded at 27 and at "about 30" lines | 40 lines | The plan states two different figures, and the file also carries the post-bind error branch and the departure record | None — no requirement, budget or interface depends on the figure | None |
| `jest.config.js` recorded at 6 lines | 7 lines | One comment line records, in the file's own terms, why this is the only CommonJS file | None — the four configuration keys are byte-identical and load exactly | None |
| `Dockerfile` recorded at "about 25" lines | 17 lines | The comment lines the plan does not enumerate were removed; every instruction is unchanged and in order | None — build, run and inspect all conform | None |
| "the three response constants" in `src/app.ts` | Five named constants | The contract needs five distinct static bodies, and the invalid-name body is shared by the guard and the error handler | None — all six fixed response values observed live | None |
| Five enumerated log events | A sixth: `[error] Server error after binding: <message>` (`src/server.ts:34`) | A server-level error raised after a successful bind must not be reported as a failed bind, nor take a healthy socket down | None on any documented behaviour; the bind-failure branch is unchanged | Decide whether to record this event in the next planning cycle — see below |
| The plan counts exactly two callback-shaped constructs | Three: the `app.listen` callback, the server `'error'` listener, and one stream `'error'` listener (`src/app.ts:13-15`) | An unhandled `EPIPE` event ends the process, and Node delivers it asynchronously so a `try`/`catch` cannot see it | Positive — the service survives a closed log consumer | Decide whether to record the third construct — see below |
| The invalid-`PORT` warning interpolates the raw value between quotes | `${JSON.stringify(raw)}` (`src/server.ts:15`) | A raw value carrying a newline could forge a second log record and choose its level token | None for ordinary values — `PORT=abc` prints character-identical to the documented line | Decide whether the escaping is the documented behaviour — see below |
| Each of the fourteen cases lists its own requests | Existing cases send more: `ada` and `a` in case 3, the seven-segment rejection loop in case 7, the five-method loop in case 9, `post`/`options` in case 11, `DELETE /nope` in case 12, a malformed JSON body in case 13 | Folding boundary assertions into existing cases is what the plan directs and what the 99-line ceiling allows; a fifteenth case is forbidden | None — names, count and describes are unchanged | None |
| "Eleven files, all created; nothing updated and nothing deleted" | Ten files created, `README.md` replaced, and the pre-existing `main.py` and `.DS_Store` removed | The repository was not empty when the work started, and the closed file set forbids any file outside it | None — the removed paths answer the JSON `404`, are absent from git and from the image, and nothing referenced them | None |
| **Rule** — ES modules only, no `require()` | `jest.config.js` uses `module.exports` | **Sanctioned** by the plan's own conflict C1: Jest 29 loads its configuration as CommonJS in a package with no `"type"` field, and the emit is CommonJS | None — the departure is recorded at the code so it is not "fixed" into a broken `npm test` | None |
| **Rule** — `async`/`await`, no callbacks | Node's bind callback and `'error'` listener in the entry point, and the stream listener above | **Sanctioned** by conflict C7: the rule governs the service's own control flow, not the platform APIs that report bind and stream events | None — every test is `async` and awaited; no `.then()` or `done` callback exists | None |
| **Rule** — every file under 100 lines | `package-lock.json` at 5,516 lines | **Sanctioned** by conflict C9: the lockfile is machine-generated, cannot be hand-shaped, and is required committed for `npm ci` in both image stages | None — every authored file is under the ceiling | None |
| **Rule** — dependencies limited to the named packages and their `@types` | `@types/node` is also installed | **Sanctioned** by the plan's reading of that rule: the allow-list covers the typings the toolchain needs to type `process.env`, `NodeJS.WriteStream` and `http.Server` under `strict` | None — ten packages installed, no range or placeholder | None |
| Four enumerated comment sites plus one description per export | Additional comments at `src/app.ts:12`, `src/app.ts:44`, `src/server.ts:21-25` and `jest.config.js:1` | The two sanctioned departures (CommonJS in the Jest config, platform event listeners) must be recorded where the next maintainer will read them | None — no rule caps comment count or width; the files stay far inside the ceiling | None |

Three of these departures introduce behaviour the specification does not name, so the owner should acknowledge them rather than leave them implicit. None changes a documented status, body, header or default.

**A second logged event after a successful bind.** The plan enumerates five log events; `src/server.ts:32-40` emits a sixth, `[error] Server error after binding: <message>`, when the HTTP server raises an error while it is already listening. Without that branch, an accept-level failure such as `EMFILE` would be reported as a failure to bind a port that is bound and serving, and the process would close a healthy socket and exit non-zero. The branch is four lines, goes through the one logger, and leaves the bind-failure path byte-identical, so the documented `[error] Failed to bind port …` line and its exit code are untouched. The decision for the owner is whether this sixth event belongs in the operational contract that deployment tooling reads.

**A third platform event listener.** The plan counts two callback-shaped constructs — the two Node bind APIs in the entry point — and `src/app.ts:13-15` adds a third: one `'error'` listener per log stream. A log consumer that closes its read end raises `EPIPE`; unhandled, Node re-throws the event and the process ends on the next write, so a log-pipeline event becomes an outage. Because the failure arrives asynchronously, a `try`/`catch` around the write cannot see it. The listener is the smallest construct that follows the plan's own principle for platform events, and it is what keeps the service answering when its log consumer disappears. The owner should decide whether the count is amended or the guard is documented as the exception.

**An escaped rejected `PORT` value.** The plan writes the warning as `[warn] Ignoring invalid PORT value "<raw>"; listening on 3000`, interpolating the raw value. `src/server.ts:15` interpolates `${JSON.stringify(raw)}` instead, so a value containing a newline or an escape sequence renders on one escaped line instead of forging a second record whose level token the value itself chooses. For every ordinary value the output is character-identical to the documented line — `PORT=abc` still prints `[warn] Ignoring invalid PORT value "abc"; listening on 3000` — and the README's quoted text matches what the process prints. The owner's decision is whether that escaping is the documented shape or a deviation to be reverted.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
| --- | --- | --- | --- | --- | --- |
| The framework pin holds `express@4.21.2` while its transitive `qs` carries four published advisories, and the only published remedy installs `express@4.22.3`, outside the pin and the dependency allow-list | Security / Dependency | Medium | Medium — the advisory set grows with each upstream disclosure | Triage against actual exposure (request bodies and query strings are never parsed, so the vulnerable path is not reached by request handling), then re-pin and re-verify the full gate and container, or record a formal acceptance with a review date | Open — 4h decision outstanding |
| No graceful shutdown: the process is PID 1 with no `SIGTERM` handler, so a stop waits the 10 s grace period and ends in `SIGKILL` (measured 10,689 ms) | Operational | Medium | High — certain on every stop or redeploy | Add a `SIGTERM` path that stops accepting connections and closes the server, or adopt an init process (`docker run --init`, compose `init: true`) and document it in the container workflow | Open — 3h outstanding |
| The `500` handler and the post-bind server-error branch are not exercised over a socket, so a regression in either would pass every automated gate | Technical | Medium | Low — both are small, stable code paths | Drive both over a real socket with a harness outside the closed file set, or record a written acceptance of the exemption | Open — 2h outstanding |
| A single process with no supervisor, health probe or restart policy inside the repository: if it exits, nothing restarts it | Operational | Low | Low — the only in-process crash path found (a closed log consumer) is now guarded | Deploy under a supervisor that polls `/health` and restarts on exit; the health endpoint already answers `{"status":"ok"}` | Accepted — the deployment layer owns it by design |
| No CI pipeline, so the four-command gate runs only when someone runs it | Integration | Low | Medium — a merge can land without the gate | Run `npm ci`, `npx tsc --noEmit`, `npm run build` and `CI=true npm test` before every merge; adding a pipeline is a scope change for this repository | Accepted — deliberately out of scope |
| The service is public, unauthenticated and unencrypted HTTP with no rate limiting; it is correct only behind a layer that terminates TLS and enforces quotas | Security | Low | Low — every route is public by contract and the service holds no state or identity | Front it with that layer; do not expose the container port directly to untrusted networks | Accepted — documented design boundary |
| The image floats on the `node:22-alpine` tag: dependencies are pinned by the lockfile but the base image digest is not | Technical | Low | Low — the tag tracks the Node 22 line, so a rebuild can pick up a different base | Pin the image digest if bit-identical rebuilds or audited base images are required | Open — optional hardening |
| Log volume is one line per request with no rotation, sampling or structured format; at high request rates stdout becomes the largest output channel | Operational | Low | Low at starter-scale traffic | Let the platform's log driver own rotation and retention; the format is deliberately plain so a collector can parse `[<level>] <message>` | Accepted — deliberately out of scope |

# 7. Visual Project Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Hours Breakdown
    "Completed Work (40h)" : 40
    "Remaining Work (9h)" : 9
```

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Remaining Work by Priority
    "High Priority (4h)" : 4
    "Medium Priority (5h)" : 5
```

| Remaining Category | Hours | Priority |
| --- | --- | --- |
| Dependency-advisory decision | 4 | High |
| Graceful container shutdown | 3 | Medium |
| Runtime coverage for the two unreachable error paths | 2 | Medium |
| **Total** | **9** | |

Forty of the project's 49 hours are complete (82%), and all nine remaining hours sit in path-to-production hardening rather than in undelivered product behaviour: the response contract, the validation rule, the error handling, the logging surface, the build, the test suite, the container image and the documentation are each delivered and were exercised end to end.

# 8. Summary & Recommendations

`hello-service` is delivered to 82% of its planned effort (40 of 49 hours), and the part that is missing is not product behaviour. All 46 requirements the Agent Action Plan set are met: the three JSON routes and their `404` and `500` boundaries, the 1–50-letter validation with its exact `400` body, the single logger with level-to-stream routing, `PORT` resolution across all four states, a strict TypeScript build emitting exactly two files, a 14-case Supertest suite that drives the exported application without a socket, a non-root two-stage container image, and a README whose five workflows were each executed as written. Every one of those was exercised against the compiled service and, where it applies, inside the running container, so the delivered state is observed rather than inferred.

The nine remaining hours are hardening. The critical path to production is short and decision-shaped: settle the four `qs` advisories that ride on the pinned `express@4.21.2` — either re-pin the framework and re-run the gate and container checks, or record a formal acceptance with its compensating control — and give the process a `SIGTERM` path so a redeploy stops in well under a second instead of waiting the 10-second grace period and being killed. Closing those two items is what turns a verified codebase into a deployable service; the third, exercising the `500` and post-bind error branches over a socket, is verification debt that should follow rather than block.

| Success Measure | State |
| --- | --- |
| Agent Action Plan requirements met | 46 of 46 |
| Completion against planned hours | 82% (40 of 49 hours) |
| Automated tests passing | 14 of 14 in one suite |
| Contract probes conforming against the compiled service | 31 of 31 |
| Strict compile diagnostics | 0 |
| Container checks (build, three routes, non-root, minimal layer) | All conform |
| Latency at p95 over 1000 requests per route | 0.20 ms / 0.12 ms / 0.09 ms against a 100 ms target |
| Open items before first production deploy | 2 (advisory decision, graceful shutdown) |

**Production readiness.** Ready to deploy behind a layer that terminates TLS and enforces quotas, once those two items are closed. The service binds `0.0.0.0`, keeps every response JSON, validates its single input, leaks nothing on failure and holds no state between requests, which makes it safe to scale horizontally and trivial to restart. What it does not do — authentication, rate limiting, persistence, metrics — it does not do by design, and the deployment layer is expected to supply them.

**Recommendations.** Record the dependency decision explicitly, because an audit gate that stays red with no written rationale is indistinguishable from an unmanaged one. Prefer an init process or a `SIGTERM` handler over documenting the 10-second stop as acceptable: it is the difference between a clean rollout and requests being cut. Then treat the repository's four-command gate as the contract for every future change — `npm ci`, `npx tsc --noEmit`, `npm run build`, `CI=true npm test` — since nothing runs it automatically, and keep the closed file set closed, because the value of a starter this small is that every file earns its place.

# 9. Development Guide

## 9.1 System Prerequisites

- **Node.js 22** — `node --version` must print `v22.x`; the manifest declares `engines.node: ">=22"`. Verified on `v22.23.5`.
- **npm** — `npm --version`; verified on `11.21.3`, reading the committed `package-lock.json` (lockfileVersion 3).
- **Docker** (container workflow only) — verified on 29.10.0 with the `node:22-alpine` base image available.
- No database, broker, cache, external API, credential or environment file is required: `PORT` is the only configuration input.

## 9.2 Environment Setup

```bash
# from the repository root
node --version            # v22.x
npm --version             # 11.x
npm ci                    # installs exactly the committed lockfile tree
```

Nothing else needs configuring. There is no `.env` file and none is read. `dist/` and `node_modules/` are generated, gitignored, and recreated by the commands below.

## 9.3 Build and Static Gates

```bash
npx tsc --noEmit          # strict gate: strict + noUncheckedIndexedAccess + noImplicitOverride; prints nothing on success
npm run build             # compiles src/ to dist/
ls dist                   # app.js  server.js   (exactly these two files)
```

A type error fails the build rather than emitting: `noEmitOnError` is set in `tsconfig.json`.

## 9.4 Run the Service

Development, restarting on change:

```bash
npm run dev               # ts-node-dev --respawn --transpile-only src/server.ts
# [info] hello-service listening on port 3000
curl -s localhost:3000/                # {"message":"Hello, World!"}
```

Compiled, as the container runs it:

```bash
npm run build             # required first: npm start runs node dist/server.js
npm start                 # [info] hello-service listening on port 3000
curl -s localhost:3000/health          # {"status":"ok"}
```

Choose a different port when 3000 is taken, and stop the previous server first:

```bash
PORT=8080 npm start
curl -s localhost:8080/health          # {"status":"ok"}
```

`PORT=0` binds an ephemeral port and the start-up line reports the one the kernel assigned; a non-numeric or out-of-range value warns once and falls back to 3000 without exiting; a port already in use prints `[error] Failed to bind port <port>: …` and exits non-zero without retrying.

## 9.5 Run the Tests

```bash
CI=true npm test          # Test Suites: 1 passed, 1 total / Tests: 14 passed, 14 total
npx jest --detectOpenHandles   # same result, no open handles reported
```

The suite runs in-process against the exported application, binds no port and reaches no network, so it can run while a server is already listening on 3000.

## 9.6 Container Workflow

```bash
docker build -t hello-service .
docker run --rm -p 3000:3000 hello-service
# in another shell
curl -s localhost:3000/                # {"message":"Hello, World!"}
curl -s localhost:3000/hello/Ada       # {"message":"Hello, Ada!"}
curl -s localhost:3000/health          # {"status":"ok"}
```

Inspect what shipped and who runs it:

```bash
docker image inspect hello-service --format '{{.Config.User}} {{.Config.Cmd}}'   # node [node dist/server.js]
docker run --rm --entrypoint sh hello-service -c 'ls /app'
# dist  node_modules  package-lock.json  package.json
```

The runtime stage installs production dependencies only, runs as the unprivileged `node` user under `NODE_ENV=production`, and holds no TypeScript source, tests or compiler.

## 9.7 Verification Checklist

| Check | Command | Expected |
| --- | --- | --- |
| Strict compile | `npx tsc --noEmit` | exit 0, no output |
| Emit boundary | `npm run build && ls dist` | `app.js  server.js` |
| Suite | `CI=true npm test` | 14 passed, 14 total |
| Greeting | `curl -s localhost:3000/` | `{"message":"Hello, World!"}` |
| Name rule | `curl -s -o /dev/null -w '%{http_code}\n' localhost:3000/hello/Ada%20Lovelace` | `400` |
| Undecodable segment | `curl -s localhost:3000/hello/%ZZ` | `{"error":"Invalid name"}` |
| Liveness | `curl -s localhost:3000/health` | `{"status":"ok"}` |
| Wrong method | `curl -s -X POST localhost:3000/hello/Ada` | `{"error":"Not Found"}` |
| JSON on every path | `curl -sI localhost:3000/nope \| grep -i content-type` | `application/json; charset=utf-8` |
| Container identity | `docker image inspect hello-service --format '{{.Config.User}}'` | `node` |

## 9.8 Example Usage

```bash
curl -s localhost:3000/                        # {"message":"Hello, World!"}
curl -s localhost:3000/hello/Ada               # {"message":"Hello, Ada!"}
curl -s localhost:3000/hello/ada               # {"message":"Hello, ada!"}
curl -s localhost:3000/hello/%41da             # {"message":"Hello, Ada!"}   (decoded before validation)
curl -s localhost:3000/hello/a%2Fb             # {"error":"Invalid name"}     (400)
curl -s -X DELETE localhost:3000/nope          # {"error":"Not Found"}        (404)
curl -sI localhost:3000/health                 # 200, JSON content type, empty body
```

## 9.9 Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| `Error: Cannot find module '<repo>/dist/server.js'` on `npm start` | `dist/` is gitignored build output and has not been produced | Run `npm run build` first |
| `[error] Failed to bind port 3000: listen EADDRINUSE: address already in use 0.0.0.0:3000` and exit 1 | Another process holds the port — often your own dev server or a container | Stop the running server, or start with `PORT=<free port>` |
| `curl` answers the expected body but `npm start` exited | A previous server still holds the port and is answering instead | Stop it, then repeat the start and watch for the `[info] … listening on port …` line |
| Service binds 3000 although `PORT` was set | The value was not a digit-only string in `0`–`65535`; the process warned once and fell back | Use a plain integer, e.g. `PORT=8080` |
| `npm ci` refuses to run | `package.json` and `package-lock.json` disagree | Do not hand-edit the lockfile; restore it or regenerate it by installing the pinned versions |
| `npm audit --omit=dev` exits 1 with four advisories | Advisories transitive to the pinned `express@4.21.2`; the suggested fix installs `express@4.22.3`, outside the pinned range | Leave it unfixed until the pin is deliberately revisited; do not run `npm audit fix --force` |
| `docker stop` takes ~10 s and reports a kill | `node` runs as PID 1 with no `SIGTERM` handler | Run with `--init`, add `init: true` to a compose service, or add a `SIGTERM` handler in `src/server.ts` |
| `npm test` reports no tests found | `jest.config.js` is missing from the working directory or the suite was moved out of `tests/` | Restore `jest.config.js`; discovery is `roots: ['<rootDir>/tests']` with `testMatch: ['**/*.test.ts']` |
| Log lines stop appearing but the service keeps answering | The log consumer (pipe, docker log driver, sidecar) went away | Expected: the stream `'error'` guard keeps the process serving instead of exiting on `EPIPE` |

# 10. Appendices

## A. Command Reference

| Task | Command | Notes |
| --- | --- | --- |
| Install exactly the lockfile | `npm ci` | What the image and the gate use |
| Install from the manifest | `npm install` | Developer default; updates the lockfile if pins change |
| Strict type check | `npx tsc --noEmit` | Exit 0 with no output means clean |
| Build | `npm run build` | Emits `dist/app.js` and `dist/server.js` only |
| Development run | `npm run dev` | ts-node-dev, restarts on change |
| Compiled run | `npm start` | Requires a prior build |
| Run on another port | `PORT=8080 npm start` | `PORT=0` binds an ephemeral port |
| Test | `CI=true npm test` | 14 cases, no port, no network |
| Test with handle diagnostics | `npx jest --detectOpenHandles` | Reports none |
| Build the image | `docker build -t hello-service .` | Two stages on `node:22-alpine` |
| Run the image | `docker run --rm -p 3000:3000 hello-service` | Publishes the documented port |
| Inspect the image user | `docker image inspect hello-service --format '{{.Config.User}}'` | Prints `node` |
| List the runtime layer | `docker run --rm --entrypoint sh hello-service -c 'ls /app'` | `dist`, `node_modules`, the two manifests |
| Dependency audit | `npm audit --omit=dev` | Exits 1 with four accepted advisories |
| Installed package set | `npm ls --depth=0` | The ten exact pins |
| Tracked file set | `git ls-files` | The eleven project paths |
| Full delivery gate | `npm ci && npx tsc --noEmit && npm run build && CI=true npm test` | The four commands that decide a merge |

## B. Port Reference

| Port | Use |
| --- | --- |
| `3000` | Default listening port, the README examples and the container publish target |
| Value of `PORT` | Any digit-only integer `0`–`65535`; used exactly, including leading zeros |
| `0` | Ephemeral: the kernel assigns a port and the start-up line reports it |
| `3000/tcp` | The port the image documents with `EXPOSE` |
| Anything else | Rejected with one `[warn]` line naming the value, then 3000; the process does not exit |

Bind address is `0.0.0.0` in every case, so a published container port reaches the process.

## C. Key File Locations

| Path | Purpose |
| --- | --- |
| `src/app.ts` | Application composition: logger, request-logging middleware, three routes, JSON 404 catch-all, four-argument error handler; exports `app`, `log`, `errorHandler` |
| `src/server.ts` | Sole entry point: `PORT` resolution, `0.0.0.0` bind, start-up line, bind-failure exit, post-bind error reporting |
| `tests/app.test.ts` | The 14-case Supertest suite |
| `jest.config.js` | ts-jest preset, node environment, `tests/` discovery |
| `package.json` / `package-lock.json` | Manifest and the committed dependency tree |
| `tsconfig.json` | Strict compile configuration emitting `dist/` from `src/` |
| `Dockerfile` / `.dockerignore` | Two-stage image and build-context exclusions |
| `.gitignore` | Version-control exclusions: `node_modules`, `dist`, `.env` |
| `README.md` | The five documented workflows and the route table |

## D. Technology Versions

| Component | Version |
| --- | --- |
| Node.js | 22 (`engines.node: >=22`); verified on v22.23.5 |
| npm | 11.21.3, lockfileVersion 3 |
| TypeScript | 5.9.3 |
| Express | 4.21.2 |
| Jest / ts-jest | 29.7.0 / 29.4.15 |
| Supertest | 7.3.2 |
| ts-node-dev | 2.0.0 |
| Typings | `@types/express` 4.17.25, `@types/node` 22.20.5, `@types/jest` 29.5.14, `@types/supertest` 6.0.3 |
| Container base | `node:22-alpine` (both stages) |
| Docker | 29.10.0, overlay2 |

## E. Environment Variable Reference

| Variable | Required | Default | Effect |
| --- | --- | --- | --- |
| `PORT` | No | `3000` | The only configuration input. Digit-only `0`–`65535` is used exactly; absent means 3000 with no warning; anything else warns once on stderr and falls back to 3000 |
| `NODE_ENV` | No | unset locally, `production` in the image | Set by the runtime stage; the service registers its own error handler either way, so no stack trace reaches a client |

There is no `.env` file, no secret and no credential anywhere in the repository; `.env` is gitignored and never read.

## F. Developer Tools Guide

- **`npx tsc --noEmit`** — the only automated static gate. Zero output is a pass; any diagnostic fails it.
- **`npm run dev`** — ts-node-dev with `--respawn --transpile-only`; it does not type-check, which is why the `tsc` gate exists separately.
- **`CI=true npm test`** — always pass `CI=true` so Jest never enters watch mode; add `-t '<case name>'` to run one case.
- **`npx jest --detectOpenHandles`** — confirms the suite leaves nothing open; it currently reports none.
- **`docker build --check`** — validates the Dockerfile without building it; the file currently produces no warnings.
- **`curl -s -o /dev/null -w '%{http_code} %{content_type}\n' <url>`** — the quickest way to confirm a status and content type on any path.

## G. Glossary

| Term | Meaning |
| --- | --- |
| AAP | The Agent Action Plan — the specification this service was built against |
| App/server split | The pattern applied here: `src/app.ts` builds and exports the Express application, `src/server.ts` owns the socket, configuration and exit code |
| Catch-all | The pathless middleware registered after the routes; it answers the JSON `404` for anything no route matched, whatever the method |
| Error handler | Express's four-argument terminal middleware; registered last so every thrown error reaches it |
| Ephemeral port | A port the kernel assigns when `PORT=0`; the start-up line reports the one actually bound |
| Nearest-rank p95 | Percentile method used for the latency figure: samples sorted ascending, value read at index `ceil(0.95 × N) − 1` |
| Non-root image | A runtime container that runs as the unprivileged `node` user rather than root |
| Strict mode | The TypeScript flag family in use, extended with `noUncheckedIndexedAccess` and `noImplicitOverride` |
| Supertest | The HTTP assertion client that drives the exported Express application without binding a production port |
| Lockfile | `package-lock.json`, pinning the full resolved dependency tree that `npm ci` installs |
