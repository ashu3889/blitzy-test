# 1. Executive Summary

## 1.1 Project Overview

This project adds one optional mode to a single-file Python command. `python main.py` composes a greeting from `APP_ENV`, `GREETING` and `NAME` — defaulting to `development`, `Hello` and `World` — and prints one line. When the exact token `--upper` appears among the arguments, that line prints in uppercase; nothing else changes. Delivered: the flag in `main.py`, a standard-library suite driving the real command as a child process (`test_main.py`), and documentation of both invocations and the three defaults (`README.md`). Impact: a documented, regression-covered second mode with no new dependency.

## 1.2 Completion Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion — 67% Complete
    "Completed Work (10h)" : 10
    "Remaining Work (5h)" : 5
```

| Metric | Value |
| --- | --- |
| Total Hours | 15 |
| Completed Hours (Baseline: Human with agentic-assist) | 10 |
| Remaining Hours | 5 |
| AAP-Scoped Completion | 67% |

All 20 functional requirements are implemented and verified; the 67% measures delivery against the full path to production — 10 hours of 15, with 5 held for the runtime confirmation, one run practice, one assertion and one portability decision.

## 1.3 Key Accomplishments

- `--upper` recognised as the exact, case-sensitive token anywhere in the arguments (`main.py:11`).
- Default line preserved byte for byte: 28 bytes, one newline, empty stderr, exit 0.
- Seven-method standard-library suite over 18 child launches (`test_main.py`).
- Whole-stdout assertions including the newline, plus stderr and exit status.
- Non-vacuous: it fails positional, prefix-matching and uppercase-less implementations.
- Host-independent verdict: green under ASCII stdio and a UTF-8-off C locale.
- `README.md` documents both invocations, both outputs and the three defaults, exactly as built.
- No dependency or configuration file added; three files, 182 added lines.

## 1.4 Critical Unresolved Issues

One of the 21 requirements is partially met — the stated runtime interpreter — plus three path-to-production and coverage items: 4 open items in total.

| Issue | Impact | Owner | ETA |
| --- | --- | --- | --- |
| The command and suite have never been exercised on the CPython 3.12.3 the specification names; delivery and verification ran on 3.13.18 | The version claim is unproven and 3.12-specific behaviour is untested | Repository owner | 2 h |
| The documented suite invocation leaves a bytecode directory behind in a repository that has no ignore file and may not gain one | A hand run of the documented command dirties the working tree unless `-B` is used | Repository owner | 1 h |
| The behaviour-contract literal `[STAGING] HI, ADA!` is proven by direct invocation but asserted by no test (the suite uses the `prod`/`Hi`/`Ada` triple) | A regression in configured-value casing would not fail the suite | Repository owner | 1 h |
| The test harness hands the child a POSIX-only bytes-valued environment | The suite cannot run on Windows as written, and no Windows target has been declared | Repository owner | 1 h |

## 1.5 Access Issues

No access issues identified. The command reads only its own environment and arguments, binds no port, calls no service and needs no credential; every build and test step runs unattended.

## 1.6 Recommended Next Steps

1. [High] Run the suite and both documented invocations on CPython 3.12.3 and record the result.
2. [Medium] Adopt `python -B -m unittest test_main -v` as the suite invocation.
3. [Low] Assert `[STAGING] HI, ADA!` in the suite, the last untested contract literal.
4. [Low] Decide whether Windows is a target; if so, branch the child environment.
5. [Medium] Re-run the package gate before every change; no automated gate exists by design.

# 2. Project Hours Breakdown

## 2.1 Completed Work Detail

| Component | Hours | Description |
| --- | --- | --- |
| `--upper` mode in `main.py` | 2 | Adds `import sys` beneath `import os`, binds the composed greeting to one local and emits `line.upper() if "--upper" in sys.argv[1:] else line`, leaving the three environment reads, the template punctuation and the `__main__` guard byte-identical to the previous release. |
| End-to-end suite `test_main.py` | 4 | Standard-library `unittest` module at the repository root: one child-process helper that copies the environment, removes the three configured names, applies the case's overrides and pins bytecode and codec settings; seven methods over 18 child launches; whole-stdout, stderr and exit-status assertions on every case. |
| Usage documentation `README.md` | 1 | The `## Run` section carries both invocations, both expected output lines and a three-row table of `APP_ENV`, `GREETING` and `NAME` with their defaults; the title and description are unchanged. |
| Behaviour-contract verification | 3 | Acceptance evidence for the delivered behaviour: the seven contract invocations, the eleven preserved observables, the eight acceptance criteria, README parity, suite runs under four hostile environments, and mutation probing that proves the suite fails a wrong implementation. |
| **Total** | **10** | Completed hours, matching the Completed Hours row in Section 1.2. |

## 2.2 Remaining Work Detail

| Category | Hours | Priority |
| --- | --- | --- |
| Path-to-production — confirm the command and suite on the CPython 3.12.3 the specification names | 2 | High |
| Path-to-production — record the `-B` suite invocation practice for a repository with no ignore file | 1 | Medium |
| Path-to-production — decide the platform question for the harness's bytes-valued child environment | 1 | Low |
| Test coverage — assert the documented configured-values literal (`staging`/`Hi`/`Ada`) in the suite | 1 | Low |
| **Total** | **5** | Remaining hours, matching the Remaining Hours row in Section 1.2 and the pie chart in Section 7. |

# 3. Test Results

The suite is the project's only executable gate. It is a standard-library `unittest` module run from the repository root as `python -B -m unittest test_main -v`; the numbers below are from that run on the delivered tree, which reports **7 tests, 18 child launches, 0 failures, 0 errors, exit status 0**. The project configures no coverage tooling, so no coverage percentage exists for any row.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
| --- | --- | --- | --- | --- | --- | --- |
| End-to-end suite, whole run | unittest | 7 methods / 18 child launches | 7 | 0 | Not configured | The documented command's entire behaviour matrix runs green as child processes against the real executable |
| Default mode and preserved observables | unittest — `test_default_output_is_unchanged` | 1 launch | 1 | 0 | Not configured | The untouched line, its single trailing newline, empty stderr and exit 0 are held byte for byte |
| Flag recognition | unittest — `test_upper_prints_the_uppercase_line` (4), `test_unrecognised_tokens_are_ignored` (6) | 10 launches | 10 | 0 | Not configured | The exact, case-sensitive token enables uppercase at any position, while six near-miss forms change nothing |
| Configuration resolution | unittest — `test_configured_values_apply_in_both_modes` (2), `test_empty_values_are_supplied_not_absent` (2) | 4 launches | 4 | 0 | Not configured | Configured values reach both modes, and an empty value is supplied rather than replaced by its default |
| Unicode conversion and child codecs | unittest — `test_uppercase_may_lengthen_a_value` (2) plus three re-runs of the whole suite | 2 launches + 3 suite runs | 5 | 0 | Not configured | Uppercasing is Unicode-aware (`ß` → `SS`), and the suite's verdict does not depend on the host's stdio codec or locale |
| Import surface | unittest — `test_import_has_no_side_effect` | 1 launch | 1 | 0 | Not configured | Importing the module writes nothing to either stream and exits 0 |
| Package gate | unittest — `python -B -m unittest discover -v` | 7 methods | 7 | 0 | Not configured | The suite is discoverable and green from the repository root as the project's whole-package gate |
| Mutation probing | unittest over three mutated copies of the command | 3 mutants | 3 detected | 0 missed | Not configured | The suite fails a positional-implementation (1 failure), prefix-matching (2) and uppercase-less (6) command |

**Not Covered**

- **Configured-value casing in the documented form.** `APP_ENV=staging GREETING=Hi NAME=Ada` → `[STAGING] HI, ADA!` is proven only by direct invocation; the suite asserts the equivalent `prod`/`Hi`/`Ada` triple. A human should add the literal before release.
- **The documented `--` consequence.** `python main.py -- --upper` prints the uppercase line, confirmed by running it, but no test asserts it — worth pinning if the exact-token rule is ever revisited.
- **The stated runtime.** Nothing has been executed on CPython 3.12.3; every observation behind this section was made on CPython 3.13.18, which is what this host provides.
- **Non-POSIX platforms.** The harness passes a bytes-valued child environment, which POSIX accepts and Windows rejects; that path has never been exercised.
- **Coverage measurement.** No coverage tool is configured and none may be added, so there is no line or branch coverage figure to report.
- **Document parity as a test.** The README examples match the command exactly, but that is established by running the documented commands and comparing their output, not by a test that reads the document.
- **Edge values outside the contract.** A configured value containing a newline produces more than one output line, and a non-ASCII value under a forcibly ASCII stdio exits 1 with a traceback; neither is exercised by a test, and neither is part of the documented contract.

# 4. Runtime Validation & UI Verification

Every flow below was driven through the built command on this host (CPython 3.13.18), from the repository root, and observed at the byte level; nothing in this section rests on reading the source.

- ✅ **Default mode** — `[development] Hello, World!` with the three variables cleared: 28 bytes, exactly one trailing newline, empty stderr, exit status 0.
- ✅ **Uppercase mode** — `[DEVELOPMENT] HELLO, WORLD!`: same 28-byte envelope, punctuation converted with the values, repeated tokens idempotent.
- ✅ **Token position and form** — `--upper` enables the mode first, in the middle and last among other arguments; `--UPPER`, `-u`, `--upp`, `--uppercase`, `--upper=1` and `--foo bar` all leave the plain line.
- ✅ **Configured values** — `[STAGING] HI, ADA!` (19 bytes) and `[prod] Hi, Ada!` (16 bytes) show the same line composed from supplied values in both modes.
- ✅ **Empty values** — `APP_ENV= GREETING= NAME=` yields `[] , !` (7 bytes) identically in both modes, so an empty value is supplied, never defaulted.
- ✅ **Non-ASCII values** — `[development] Hello, Straße!` and `[DEVELOPMENT] HELLO, STRASSE!`, both 30 bytes, confirming Unicode-aware conversion and UTF-8 output.
- ✅ **Import surface** — `python -B -c "import main"` exits 0 with no output on either stream.
- ✅ **Documented usage** — both `README.md` examples reproduce their documented output line character for character, with empty stderr and exit 0.
- ✅ **Suite under hostile environments** — 7 of 7 tests pass with `PYTHONIOENCODING=ascii`, with `LC_ALL=C LANG=C PYTHONUTF8=0`, with `-W error`, and through `discover`.
- ⚠ **Forced non-UTF-8 stdio with a non-ASCII value** — a shell that pins `PYTHONIOENCODING=ascii` makes the command exit 1 with a `UnicodeEncodeError` traceback from the interpreter's stream encoder; the same command behaved identically before the feature, and no documented path reaches that state.

**Never exercised at runtime:** the command and suite on the CPython 3.12.3 the specification names; any non-POSIX platform, including the Windows path for the harness's bytes-valued child environment; a configured value containing a newline (known to produce two output lines) and a closed or full stdout (the interpreter reports a flush error with status 120, unchanged by the feature); and coverage measurement, for which no tooling is configured. **No user interface exists** — the deliverable is a terminal command whose whole surface is one line of stdout — so there are no screens, routes or widgets to verify, and no browser evidence is applicable.

# 5. Compliance & Quality Review

## 5.1 Compliance Matrix

| Deliverable | Requirement | Status | Progress |
| --- | --- | --- | --- |
| `--upper` mode in `main.py` | Exact, case-sensitive token applied to the whole emitted line at one emission point | ✅ Pass | Complete |
| Preserved default mode | Byte-identical `[development] Hello, World!`, one trailing newline, empty stderr, exit 0 | ✅ Pass | Complete |
| Configuration interface | `APP_ENV`/`GREETING`/`NAME` with defaults `development`/`Hello`/`World`, independent resolution, empty supplied not defaulted | ✅ Pass | Complete |
| Command-line boundary | No parser, alias, abbreviation, value form, help or version interface; no argument-driven configuration | ✅ Pass | Complete |
| End-to-end suite `test_main.py` | Standard-library module at the repository root, one child-process helper, seven methods over 18 launches | ✅ Pass | Complete |
| Test fidelity | Real command as a child process, literal expectations, whole-stdout plus stderr and exit-status assertions | ✅ Pass | Complete |
| Harness hygiene | Explicit per-case environment, bytecode suppressed, child output decoded as UTF-8 | ✅ Pass | Complete |
| Documentation `README.md` | Both invocations, both expected outputs and the three-variable defaults table; title and description preserved | ✅ Pass | Complete |
| Documentation parity | Every documented example reproduces exactly when run | ✅ Pass | Complete |
| Scope discipline | Three files touched, no dependency, manifest, CI file, ignore file or packaging metadata | ✅ Pass | Complete |
| Security posture | No secret, credential or dependency; argument vector used only in a membership test; values printed verbatim | ✅ Pass | Complete |
| Stated runtime | CPython 3.12.3 behind both command and suite | ⚠️ Partial | Version unproven — delivered and verified on 3.13.18 |

## 5.2 AAP & Rule Divergences and Gaps

No user-rule divergences exist: this project carries no user-specified rule set, so every departure below is a departure from a plan-level detail, and every one is recorded with its cause. Linter observations left untouched — the import-block spacing and the missing trailing newline in `main.py`, both inherited from the previous release — depart from no rule either: the project configures no linter, and the plan requires those bytes to keep their exact text.

| What the AAP/Rule Required | What Was Delivered Instead | Why It Diverged | Impact | Remediation |
| --- | --- | --- | --- | --- |
| CPython 3.12.3 is the interpreter behind both the command and the suite | Delivered and verified on CPython 3.13.18, this host's default `python`; a 3.14 interpreter is also installed and no 3.12 package exists here | The host provides 3.13 and 3.14 only; installing an interpreter would add toolchain the plan forbids, and no construct here is version-sensitive (f-string floor is Python 3.6) | The version claim is unproven; behaviour on 3.12.3 is untested | Run the suite and both documented invocations on 3.12.3 and record the result (2 h) |
| The test table enumerates 13 child invocations across seven methods | 18 child invocations across the same seven methods: the 13 enumerated sub-cases plus `--foo --upper`, `--upper --foo`, `--upp`, `--uppercase` and `--upper=1` | The plan's own behaviour rules — no dependence on the token's position, and only the exact token recognised — cannot be held by the enumerated set alone, which placed the token at the first argument only | Positive: a positional, prefix-matching or value-form implementation now fails the suite | None — the extra cases are non-redundant and every enumerated sub-case remains with its exact expected string |
| `main.py` changes by exactly two edits: the import and the emission | The same two edits plus two comment lines above the emission (`main.py:9-10`) recording that the literal token is matched anywhere in `sys.argv[1:]` with nothing interpreted, so a bare `--` does not disable it | The plan constrains statements, not prose, and the matching rule that follows from it had no standing rationale in the repository; the comment changes no observable | None — the abstract syntax tree and every preserved observable are unchanged | None |
| One helper that runs `[sys.executable, "main.py", *args]` | One helper that also accepts an `argv` keyword replacing the whole child command line, used by exactly one case — the import check, which must launch `[sys.executable, "-B", "-c", "import main"]` | The plan's own import-case rule requires that command line, which cannot be expressed as `main.py` arguments, while one helper is required at the same time | None — the one case asserts empty stdout, empty stderr and exit 0, with the same working directory and environment as the other 17 | None |
| The child environment is an environment copy with the three configured names removed, the case's overrides applied and `PYTHONDONTWRITEBYTECODE=1` | The same environment plus `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`, handed to `subprocess` as a bytes-valued mapping encoded UTF-8 with `surrogateescape` | The plan requires the harness to decode the child's output as UTF-8 rather than trusting the host locale; a child that inherits an ASCII codec cannot encode the non-ASCII case, and handing the mapping over as bytes stops the parent's filesystem codec from re-encoding it | Confines the suite to POSIX platforms; the run verdict no longer depends on the host's stdio codec | Decide whether Windows is a target and, if so, add a platform branch (1 h) |

**Runtime version — needs a human decision.** The specification names CPython 3.12.3 as the interpreter behind both `main.py` and the suite, but every observation in this guide comes from CPython 3.13.18, the newest interpreter this host provides; the 3.14 interpreter installed alongside it runs the command correctly but writes site-initialisation noise to stderr, which the suite's stderr assertion rightly treats as a failure. Nothing in the delivered code is version-sensitive — `main.py` uses only `os.getenv`, `sys.argv`, an f-string and `str.upper()`, and the suite uses only `unittest` and `subprocess` — so the exposure is a documentation claim rather than a behavioural one. Close it by running `python -B -m unittest test_main -v` and the two documented invocations on 3.12.3, then recording whether the stated version holds or the statement should be corrected.

**Child-environment encoding — needs a human decision.** `run_child` (`test_main.py:37-52`) pins `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1` and passes `subprocess` a bytes-valued mapping. That is what makes the `NAME=Straße` case (`test_main.py:130-140`) pass under `PYTHONIOENCODING=ascii` and under `LC_ALL=C LANG=C PYTHONUTF8=0`, and it is why the suite's verdict describes the command rather than the host. Its cost is portability: POSIX accepts a bytes-valued environment and Windows does not, so the suite as written cannot run there. Nothing in the project targets Windows, and a platform branch that cannot be exercised here would be untested code. Decide whether Windows is in scope; if it is, branch on `os.name` inside `run_child` and cover both paths.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
| --- | --- | --- | --- | --- | --- |
| The command and suite have never run on the CPython 3.12.3 the specification names | Technical | Low | Medium | Run the suite and both documented invocations on 3.12.3; no construct here is version-sensitive, so a failure would point at the interpreter, not the logic | Open |
| The documented suite command leaves `__pycache__/` behind, and a hand run of it dirties a repository that has no ignore file | Technical | Low | High | Always run `python -B -m unittest test_main -v`; check `git status` after a run and remove any bytecode directory | Open |
| The harness passes a bytes-valued child environment that POSIX accepts and Windows rejects | Technical | Medium | Low | Branch on `os.name` if Windows ever becomes a target; otherwise record the POSIX-only scope | Accepted |
| A non-ASCII configured value under a forcibly ASCII stdio exits 1 with a `UnicodeEncodeError` traceback | Technical | Medium | Low | Run the command under a UTF-8 stdio; if ASCII-only environments matter, take a product decision on error handling rather than adding it silently | Open |
| A configured value containing a newline produces more than one output line, because values are emitted verbatim | Technical | Low | Low | Document that values pass through unvalidated, or constrain values at the call site | Accepted |
| No automated gate exists: no CI, no manifest, no packaging; the suite runs by hand | Operational | Medium | Medium | Run `python -B -m unittest discover -v` from the repository root before every change and treat it as the release gate | Accepted |
| Ambient `APP_ENV`, `GREETING` and `NAME` exports make a bare run print a configured line that reads like a defaults regression | Operational | Low | High | Clear the three names (`env -u APP_ENV -u GREETING -u NAME`) or consult the defaults table before judging output | Open |
| The suite copies the whole ambient environment into every child process, so unrelated variables reach those children | Security | Low | Low | Keep real secrets out of the ambient environment, or scope the child environment to the three names if one ever lands there | Accepted |

No integration risk applies: the command reads only its own environment and argument vector, binds no port, calls no service, touches no store and carries no credential, so there is no external surface that can fail.

# 7. Visual Project Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Hours Breakdown
    "Completed Work (10h)" : 10
    "Remaining Work (5h)" : 5
```

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'xyChart': {'plotColorPalette': '#5B39F3'}}}}%%
xychart-beta
    title "Remaining Hours by Category"
    x-axis ["Path-to-production", "Test coverage"]
    y-axis "Hours" 0 --> 5
    bar [4, 1]
```

| Status | Hours | Share |
| --- | --- | --- |
| Completed work | 10 | 67% |
| Remaining work | 5 | 33% |
| **Total** | **15** | **100%** |

Of the 5 remaining hours, 4 are path to production — confirming the stated interpreter, recording the suite invocation practice and deciding the platform question — and 1 closes the one behaviour-contract literal that has no test.

# 8. Summary & Recommendations

The delivered work is a complete second output mode on an existing single-file command, its end-to-end test module and its usage documentation — three files at the repository root, 182 added lines, no dependency and no configuration. The default line is untouched byte for byte: `[development] Hello, World!` still arrives as 28 bytes with one trailing newline, nothing on stderr and exit status 0, while `python main.py --upper` prints the same line as `[DEVELOPMENT] HELLO, WORLD!`. The exact, case-sensitive token is recognised at any position among the arguments, and every other token — including abbreviations, mismatched case and value-taking forms — is ignored exactly as before.

Verification was executed rather than assumed. The suite reports 7 tests over 18 child launches with no failures, drives the real executable through `sys.executable` from the repository root with an environment built for each case, and compares the whole captured stdout including its newline alongside stderr and the exit status. It stays green with the three variables exported, with them stripped, under ASCII stdio, under a C locale with UTF-8 mode off and under `-W error`; and it is non-vacuous, failing a positional, a prefix-matching and an uppercase-less implementation of the flag. Both documented README examples reproduce their output character for character.

Against the whole path to production the project stands at **67% complete — 10 hours delivered of 15 total**. All 20 functional requirements of the plan are implemented and verified; what remains is 5 hours, and none of it is code rework. The critical path is the runtime claim: the command and suite have been exercised on CPython 3.13.18, never on the 3.12.3 the specification names, so that confirmation (2 hours) is the single item that can turn a "verified on this host" statement into a "verified as specified" one. Recording the `-B` invocation practice (1 hour) and deciding the Windows portability question (1 hour) are path-to-production hygiene, and the final hour pins the one behaviour-contract literal that today rests on a direct run rather than a test.

Success for this release is narrow and measurable: the default line stays byte-identical, the flag stays exact and position-independent, the three variables keep their defaults and their empty-value semantics, both documented examples keep matching the built command, and the suite stays green and non-vacuous on the interpreter the team settles on. All five hold today on this host.

Production readiness: **ready, with one open environment claim.** The command is a standard-library-only program with no credential, no injection surface and no external dependency; its behaviour is covered by an isolated, non-vacuous suite and its documentation matches what it prints. The residual exposure is the unverified interpreter version and the POSIX-only test harness, both recorded in Section 5.2 with the hours that close them.

# 9. Development Guide

## 9.1 System Prerequisites

- CPython 3.6 or newer on `PATH` as `python`. The command's one version-sensitive construct is an f-string (`main.py:8`), so the floor is Python 3.6; the delivered behaviour was verified on CPython 3.13.18, the default `python` here.
- No other software: no compiler, database, service, container runtime or network access is needed to build, run or test the project.
- A POSIX shell for the `env -u` forms below. On a shell that cannot unset variables, pass the three names explicitly instead.

## 9.2 Environment Setup

There is nothing to install and nothing to configure on disk: the project has no manifest, lockfile, settings module, `.env` file or secret. Its entire configuration is three optional environment variables read by `main.py:5-7`.

| Variable | Default | Effect |
| --- | --- | --- |
| `APP_ENV` | `development` | Text inside the brackets |
| `GREETING` | `Hello` | Word before the comma |
| `NAME` | `World` | Word after the comma |

Each variable is resolved independently, and a variable that is set but empty stays empty rather than falling back to its default. Because a shell may already export them, clear all three when you want the defaults:

```bash
env -u APP_ENV -u GREETING -u NAME python main.py
```

## 9.3 Dependency Installation

None. Do not run `pip install` and do not add a virtual environment for this project: `main.py` imports only `os` and `sys`, and `test_main.py` imports only `os`, `subprocess`, `sys` and `unittest`, all from the standard library. Adding a manifest, a lockfile or a dependency would break the project's scope boundary.

## 9.4 Running the Command

From the repository root:

```bash
# defaults (works only with the three variables cleared)
env -u APP_ENV -u GREETING -u NAME python main.py
# [development] Hello, World!

# uppercase mode
env -u APP_ENV -u GREETING -u NAME python main.py --upper
# [DEVELOPMENT] HELLO, WORLD!

# configured values, both modes
env -u APP_ENV -u GREETING -u NAME APP_ENV=staging GREETING=Hi NAME=Ada python main.py
# [staging] Hi, Ada!
env -u APP_ENV -u GREETING -u NAME APP_ENV=staging GREETING=Hi NAME=Ada python main.py --upper
# [STAGING] HI, ADA!

# empty values are supplied, not defaulted
env -u APP_ENV -u GREETING -u NAME APP_ENV= GREETING= NAME= python main.py
# [] , !
```

Every invocation writes exactly one newline-terminated line to stdout, writes nothing to stderr and exits 0. Only the exact token `--upper` changes the output: `--UPPER`, `-u`, `--upp`, `--uppercase` and `--upper=1` all leave the line as it is, and `--help` or `--version` print the plain greeting because no such interface exists.

## 9.5 Verifying a Change

Run all three gates from the repository root. The `-B` flag keeps the working tree clean in a repository that has no ignore file.

```bash
# suite (the primary gate)
python -B -m unittest test_main -v
# Ran 7 tests ... OK

# whole-package gate
python -B -m unittest discover -v
# Ran 7 tests ... OK

# compile gate, with bytecode redirected to a directory outside the checkout
PYTHONPYCACHEPREFIX=../pycache-gate python -m compileall -q main.py test_main.py

# confirm nothing was left behind
git status --porcelain --untracked-files=all --ignored
```

The suite is also green under a hostile stdio codec and locale, which is the quickest way to prove the harness — not the host — decides the verdict:

```bash
PYTHONIOENCODING=ascii python -B -m unittest discover
LC_ALL=C LANG=C PYTHONUTF8=0 python -B -m unittest test_main
```

## 9.6 Example Usage

A full session, run from the repository root, from a clean checkout to a verified change:

```bash
# 1. confirm the baseline behaviour
env -u APP_ENV -u GREETING -u NAME python main.py
# [development] Hello, World!

# 2. confirm the second mode
env -u APP_ENV -u GREETING -u NAME python main.py --upper
# [DEVELOPMENT] HELLO, WORLD!

# 3. run the suite before editing
python -B -m unittest test_main -v

# 4. make the change, then run the suite again and check the tree
python -B -m unittest test_main -v
git status --porcelain
```

The only outputs to expect are the greeting line on stdout, nothing on stderr, and exit status 0. If `git status` prints anything after a run, a Python invocation was made without `-B` and a `__pycache__/` directory appeared — remove it before committing.

## 9.7 Troubleshooting

| Symptom | Cause | Resolution |
| --- | --- | --- |
| A bare `python main.py` prints `[staging] Hi, Ashutosh!` instead of the documented default line | The shell exports `APP_ENV`, `GREETING` and `NAME` | Clear them with `env -u APP_ENV -u GREETING -u NAME`, or read the line as a configured run |
| `ModuleNotFoundError: No module named 'test_main'` when running the suite | The command was run outside the repository root, so the module is not importable | `cd` to the repository root first, or set `PYTHONPATH` to it |
| `?? __pycache__/test_main.cpython-313.pyc` in `git status` after a suite run | The suite was run without `-B`, so the parent interpreter cached bytecode and the repository has no ignore file | Use `python -B -m unittest test_main -v`; delete the directory with `rm -rf __pycache__` |
| `python test_main.py` prints nothing and exits 0 | The module has no `unittest.main()` entry point; the documented invocation is the `-m unittest` form | Run `python -B -m unittest test_main -v` |
| `--upper` has no effect | The token is compared exactly and case-sensitively | Use `--upper` in lower case, as a standalone argument; `--UPPER`, `-u` and `--upper=1` are deliberately unrecognised |
| `--upper` after a bare `--` still uppercases the line | The token is matched literally and nothing is parsed, so `--` is not special-cased | This is the specified behaviour, not a defect |
| `UnicodeEncodeError: 'ascii' codec can't encode character` and exit 1 | A non-ASCII value was supplied in a shell that pins `PYTHONIOENCODING=ascii` | Run with a UTF-8 stdio (`PYTHONIOENCODING=utf-8`), or keep values ASCII |
| The suite fails on every case with a `stderr` mismatch | The interpreter writes startup noise to stderr on this host (for example a broken `distutils-precedence.pth` under a non-default interpreter) | Run the suite with the same `python` that runs the command, which is also what the suite expects |

# 10. Appendices

## A. Command Reference

| Purpose | Command (from the repository root) | Expected result |
| --- | --- | --- |
| Run with defaults | `env -u APP_ENV -u GREETING -u NAME python main.py` | `[development] Hello, World!`, exit 0 |
| Run in uppercase mode | `env -u APP_ENV -u GREETING -u NAME python main.py --upper` | `[DEVELOPMENT] HELLO, WORLD!`, exit 0 |
| Run with configured values | `env -u APP_ENV -u GREETING -u NAME APP_ENV=prod GREETING=Hi NAME=Ada python main.py` | `[prod] Hi, Ada!`, exit 0 |
| Run with empty values | `env -u APP_ENV -u GREETING -u NAME APP_ENV= GREETING= NAME= python main.py` | `[] , !`, exit 0 |
| Run the suite | `python -B -m unittest test_main -v` | `Ran 7 tests ... OK`, exit 0 |
| Run the package gate | `python -B -m unittest discover -v` | `Ran 7 tests ... OK`, exit 0 |
| Compile gate | `PYTHONPYCACHEPREFIX=../pycache-gate python -m compileall -q main.py test_main.py` | exit 0, no bytecode in the checkout |
| Check for stray artifacts | `git status --porcelain --untracked-files=all --ignored` | no output |
| Verify import silence | `env -u APP_ENV -u GREETING -u NAME python -B -c "import main"` | no output, exit 0 |

## B. Port Reference

None. The project binds no TCP or UDP port, starts no listener and no background service, and the suite's only child processes are the command itself. Nothing needs port allocation or partitioning, locally or in any environment.

## C. Key File Locations

| Path | Role |
| --- | --- |
| `main.py` | The whole runtime: `import os`, `import sys`, three environment reads, one composition, one conditional emission and the `__main__` guard (15 lines) |
| `test_main.py` | The end-to-end suite: `REPO_ROOT`, one `run_child` helper, `TestGreetingCommand` (6 methods) and `TestModuleSurface` (1) — 151 lines |
| `README.md` | Usage: title, description, the `## Run` section with both invocations, both outputs and the defaults table (35 lines) |
| `.DS_Store` | Tracked macOS Finder metadata, 6,148 bytes; read by nothing |
| `.git/` | Version control metadata |

## D. Technology Versions

| Component | Version | Notes |
| --- | --- | --- |
| Python (verified) | CPython 3.13.18 | The default `python` and `python3` on this host; every observation in this guide was made with it |
| Python (source floor) | 3.6 | Set by the f-string at `main.py:8`; no version-sensitive construct exists above it |
| Python (alternative) | CPython 3.14.4 | Also installed on this host; runs the command correctly but emits site-initialisation noise on stderr |
| Standard library modules used | `os`, `sys`, `subprocess`, `unittest` | No third-party package, manifest, lockfile or version pin exists |
| Git | 2.56.1 | Used for the repository only; the project itself has no build system |

## E. Environment Variable Reference

| Name | Read by | Default | Notes |
| --- | --- | --- | --- |
| `APP_ENV` | `main.py:5` | `development` | Printed inside the brackets; an empty value stays empty |
| `GREETING` | `main.py:6` | `Hello` | Printed before the comma |
| `NAME` | `main.py:7` | `World` | Printed after the comma |
| `PYTHONDONTWRITEBYTECODE` | `test_main.py:42` | set to `1` for every child | Keeps the command's own runs bytecode-free in a repository with no ignore file |
| `PYTHONIOENCODING`, `PYTHONUTF8` | `test_main.py:45-46` | `utf-8`, `1` | Fix the child's codecs so the suite's verdict does not depend on the host locale |
| `PYTHONPYCACHEPREFIX` | developer shell only | none | Redirects bytecode outside the checkout for the compile gate |

## F. Developer Tools Guide

| Tool | How it is used here |
| --- | --- |
| `python -B -m unittest` | The only test runner; `-B` is mandatory because the repository has no ignore file. `python test_main.py` runs nothing — there is no `unittest.main()` block |
| `python -m compileall` | Compile gate over the two modules; pair it with `PYTHONPYCACHEPREFIX` so no bytecode lands in the checkout |
| `subprocess` audit hooks | An `sys.addaudithook` probe on `subprocess.Popen` counts the suite's child launches (18) without touching the source, useful when changing the harness |
| `git status --porcelain --untracked-files=all --ignored` | The fastest check that a run left no bytecode, cache or scratch file behind |
| `od -c` / `wc -c` / `cmp` | Byte-level confirmation that a line has exactly one trailing newline and that a documented example matches the built output |
| Mutation checks on a scratch copy | Copy the two modules outside the checkout, break the flag or the conversion in the copy, and confirm the suite fails — this is how the suite's non-vacuity is demonstrated |

Explicitly absent, by design: no linter, formatter, type checker, coverage tool, test framework, CI pipeline, packaging manifest or container definition is configured, and none may be added.

## G. Glossary

| Term | Meaning |
| --- | --- |
| `--upper` | The single recognised command-line token; case-sensitive and matched literally anywhere in `sys.argv[1:]` |
| Exact-token matching | Comparing each argument to the literal string with no parsing, abbreviations, aliases or `=` values |
| Emission point | The single `print` at `main.py:11`, the only place the command writes to stdout |
| Preserved observable | Output that must not change: the default line, one trailing newline, empty stderr, exit 0, silent import |
| Child process | The separate `python main.py` the suite launches for each case, as opposed to importing the module in-process |
| Hermetic environment | A child environment built per case — the ambient environment with the three configured names removed, then the case's overrides applied |
| Non-vacuous suite | A suite that fails when the behaviour it describes is broken; demonstrated with positional, prefix-matching and uppercase-less mutants |
