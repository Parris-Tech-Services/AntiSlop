# AntiSlop Control Centre

A single local front door over independent tools, not a new privileged remote management service. No upstream repository changes, no automatic installs, no patching, no credential collection, no telemetry upload. Read-only diagnostic outputs can still contain sensitive data; never commit live reports.

## Run locally

Node 22+ and Python 3 (design scanner). From this checkout:

```sh
npm test
npm run --silent suite -- catalogue
npm run --silent suite -- scan /path/to/trusted-draft.md > quality.json
npm run --silent suite -- scan /path/to/trusted-project > quality.json
npm run --silent suite -- doctor > local-doctor.json
npm run --silent suite -- import fedora-doctor /path/to/scan.json > fedora-summary.json
npm run --silent suite -- import windows-doctor /path/to/crash-doctor-report.json > windows-summary.json
npm run --silent suite -- import autopatch /path/to/status.json > autopatch-summary.json
npm run --silent suite -- autopatch > autopatch-summary.json
```

Optional explicitly installed local tools: append `vale` or `ruff` to the scan command. No install or fix flags. On Windows Python must resolve as python, elsewhere python3. Keep JSON files outside version control. Open dashboard/index.html directly in a browser, then choose one report. The dashboard is static and offline; repository links navigate externally only when clicked. It does not submit work or show live fleet status.

## Provider handoffs and existing boundaries

| Program | Source / evidence | Current bridge |
|---|---|---|
| ForgeGrid | [README](https://github.com/Parris-Tech-Services/ForgeGrid/blob/f9da047eb3a76380948de94a70f46fb05b5c0a30/README.md) | Use suite CLI as an explicitly approved worker task on a trusted workspace. A root forgegrid.yaml uses the current manifest execution.profile/args schema and the node profile; synthetic smoke job only. No coordinator API submission or live worker test yet. |
| AutoPatch | [README](https://github.com/Parris-Tech-Services/autopatch-windows/blob/bb9ceac312780ae496d84db84ea2ac4e8a2faa96/README.md) | Typed v1 report import and explicit GET to 127.0.0.1:8765/status.json (no redirects). The existing scanner must be running; no other hosts or endpoints. Existing scanner/enrolment is read-only and owner verification is separate. Keep patch authority in its existing coordinator. |
| Fedora Crash Doctor | [CLI and report schema](https://github.com/Parris-Tech-Services/FedoraCrashDoctor/blob/6cd61a92235d43e32f75b12cfc9eee2b67260ed1/schema/report.schema.json) | Run upstream `python3 fedora_crash_doctor.py --cli --scan --mode quick --output scan.json` on your authorised machine. Import v1 counts, mode, findings/check counts; shape checks only, no raw logs. |
| Windows Doctor | [canonical repo](https://github.com/Parris-Tech-Services/hprobooktroubleshoot) | Desktop app and diagnostic ZIP/JSON export. Typed full report summary for source schema 1.0/2.0, Pascal/camel case and UTF-8 BOM; coverage and severity counts, no raw paths. |
| Mac Doctor | no existing repo located | New baseline in suite: OS, CPU/memory, uptime and macOS read-only sw_vers/FileVault/SIP probes. Not a full crash doctor. |
| DadLAN, Action1, Disk Cleanup, Hermes | links in catalogue | Navigation and generic report receipts only; no remote commands or installer execution. |

Keep private project paths, endpoint IDs, credentials, live IPs, patient/client data and handoff records outside this public repo. Other local/private systems can use a future private config overlay; do not hardcode their locations.

## Proposed end-to-end protocol

ForgeGrid schedules bounded analysis in an isolated worker with no production credentials. Each approved task pins commit, tool versions, target and runtime limit. Workers produce versioned reports, signed/attested by the owning controller; ingest validates signature, expected task and freshness before trusting evidence. AntiSlop displays separate quality axes and diagnostics, and routes recommendations to the owning program. AutoPatch prepares a dry-run plan with exact package/version/device, owner authorisation, tested rollback, maintenance window and independent post-change evidence. No execution from a static dashboard. No work/customer/school device changes without administrator approval. Unknown or stale is never a pass. Test on disposable VMs before authorising repairs.

## External tools

See [catalogue](../integrations/catalogue.json) and [vendored source manifest](../vendor/manifest.json). Two complementary tools are pinned and copied unchanged including licences and notices; other projects are candidates unless explicitly marked optional-cli. Existing index, external scores and findings are not directly comparable. Do not add their numbers together. Source review was targeted, not exhaustive security audit. Candidate upstream code, data and notices must be checked before installing or importing. No unpinned package installation or remote script execution. Some scanners have network modes; enable only after explicit review. The default suite does not invoke them.

## Remaining integration gates

- [ ] Validate optional Vale/Ruff with real pinned installs; add per-tool output schemas and evidence coverage.
- [ ] Import Skein, defluff, dislop, slop-forensics and other catalogue candidates after exact licence/code review; deduplicate rules, preserve provenance and test false positives.
- [ ] Verify ForgeGrid job submission/worker output contract in isolated fleet; authenticate signed report transport, no secrets in jobs.
- [ ] Validate typed Windows Doctor adapter against actual exported reports on an authorised Windows VM; synthetic contract tests only.
- [ ] Add Mac Doctor crash reports, storage/SMART, unified logs, battery, thermal and software update checks with consent and privacy review; test on physical Mac.
- [ ] Validate AutoPatch v1 status and loopback GET against the actual authorised local app; integrate owner approval/recovery gate only through its existing controller. Do not activate automatic changes.
- [ ] Add private fleet/config overlay, identity matching, expiry, evidence signatures and role-based auth.
- [ ] Add dashboard structured summaries, persistent local history with opt-in retention, safe redaction and real browser tests.
- [ ] Add signed installers, supply-chain audit, SBOM, platform tests and independent verification. Do not claim full cross-platform deployment.


### Source contracts reviewed

- [ForgeGrid strict manifest parser](https://github.com/Parris-Tech-Services/ForgeGrid/blob/f9da047eb3a76380948de94a70f46fb05b5c0a30/internal/manifest/manifest.go) and [execution profiles](https://github.com/Parris-Tech-Services/ForgeGrid/blob/f9da047eb3a76380948de94a70f46fb05b5c0a30/internal/execution/profile.go). The older example uses obsolete commands fields; our manifest uses execution.profile and execution.args. 
- [Windows full report model](https://github.com/Parris-Tech-Services/hprobooktroubleshoot/blob/main/desktop/WindowsCrashDoctor.App/Models/DiagnosticModels.cs), [analysis script](https://github.com/Parris-Tech-Services/hprobooktroubleshoot/blob/main/windows-crash-doctor/CrashDoctor.psm1).
- [AutoPatch shared contract](https://github.com/Parris-Tech-Services/autopatch-windows/blob/bb9ceac312780ae496d84db84ea2ac4e8a2faa96/device_status.py) and [loopback server](https://github.com/Parris-Tech-Services/autopatch-windows/blob/bb9ceac312780ae496d84db84ea2ac4e8a2faa96/server.py). The summary is unverified and never grants patch permission; a declining pending count is not proof of CVE remediation.

Windows compatibility: the upstream design scanner uses os.path.relpath without handling different drive letters in display_path. The adapter sets its working directory to the selected target volume and reports that base for relative findings, keeping vendor blobs intact. UTF-8 and isolated Python mode are explicit. Cross-platform CI is the verification gate.

## Local dashboard and explicit fleet connection (2 Dec)

Run `npm run dashboard` and open http://127.0.0.1:8787. The local server is loopback-only, GET-only, rejects cross-origin requests, requires an explicit header for local probes and has no shell/repair endpoints. Import files locally in the browser, clear them, and filter tools. Offline HTML viewing still works. Reports are memory-only, not persisted. Browser tests exercise actual upload, search, local diagnostic button, clear, error, injection and mobile width.

Skein's MIT engine and licence are pinned at ec5d969; source hashes are checked, and Node's TypeScript transformation compiles into a disposable directory. Defluff is an opt-in installed executable (upstream 0.1.2 reviewed; install in a trusted isolated environment, no automatic installation); its project overlay is disabled. Dislop and other candidates still require full dependency/licence/safety review.

For an unauthenticated test coordinator, run on an authorised machine that can reach it:
```sh
npm run --silent suite -- forgegrid https://COORDINATOR:8080 /private/path/coordinator-public-cert.pem SHA256_FINGERPRINT
```
Use the existing coordinator's independently obtained certificate fingerprint (64 hex characters) and public certificate only; never copy its private key. This verifies TLS with the supplied certificate and exact pin, checks the coordinator-reported fingerprint, reads only status and workers, and emits aggregate worker counts. No jobs, logs or mutations. No default fleet addresses. If the certificate or API differs, it fails closed. Live host verification still requires access to your network. macOS and Windows physical-device evidence remains unverified. No private reports committed.

The bridge regression tests use temporary synthetic HTTPS and HTTP servers, with a generated disposable certificate, and verify correct reads, mismatched pin rejection, no redirects, and no disclosure of identifiers. This is not a test of the actual household fleet. Browser CI uses Ubuntu 24.04 because the pinned Playwright version cannot install browsers on the new Ubuntu 26.04 runner.

### Optional deterministic Dislop and dashboard ForgeGrid

Use a separate trusted checkout of dislop-ai/dislop at b89340f1489ea2e53fa3391176068e2f7287bfcc (Apache-2.0). Set ANTISLOP_DISLOP_ENTRY to the absolute path of its bin/dislop.mjs, then run `npm run --silent suite -- scan draft.md dislop`. No LLM, no worklog; a bounded temporary copy of the draft is used, not the project tree. The upstream package is not bundled; CI exercises its pinned source. This is not an OS sandbox: only run trusted installed tools. The source registry is integrations/external-sources.json. Other research/model/agent plugins are not installed automatically.

To show ForgeGrid inside the local dashboard, keep configuration outside the repository. Provide the HTTPS origin, a trusted public certificate, its independently verified SHA-256 fingerprint, and optionally `adminTokenFile` pointing to the coordinator's private `dashboard-login.txt`. The bridge reads the password from that file at startup and uses Basic authentication only over the pinned TLS connection. Do not copy the token into this repository or expose the loopback dashboard via a tunnel or public deployment. The app returns aggregate worker counts only; a missing config or inaccessible service is unavailable, not healthy.

## Live verification record — 2 December 2026

- Action1: authenticated with the existing local credential file; one organisation and 19 endpoints returned. The inventory reported 2 Connected, 17 Disconnected, across 17 Windows and 2 Mac endpoints. This was read-only inventory; no endpoint script was run.
- ForgeGrid: coordinator and AgentBridge started from existing user services and listened on ports 8080 and 9091. The AntiSlop bridge verified the coordinator certificate pin and authenticated API reads. It returned 12 workers, 0 online and 12 offline. Worker records were last seen in September 2026; no worker process was active locally. A distributed job was not submitted.
- AutoPatch: live loopback request to `127.0.0.1:8765/status.json` returned `ECONNREFUSED`; fixture bridge tests pass.
- Fedora Crash Doctor: a local quick scan completed (schema v1, 1 critical, 4 warnings, 5 info). Its raw report was 20 MiB and contains private host evidence; the suite importer rejected it above its 16 MiB safety limit. A compact schema fixture is covered by tests. Do not commit the raw report.
- Windows Doctor: schema v1/v2 fixture tests pass. No actual Windows Doctor export was available locally.
- Mac Doctor: basic local baseline is Linux-only here; no physical Mac scan was run. Windows/macOS diagnostic coverage remains unverified.
- Automated browser workflow passed on commit `70360eb` in Chromium, Firefox and WebKit. Local Playwright passed Chromium and Firefox at 390px and 1280px; WebKit could not launch on Fedora because Playwright's Ubuntu build requires older ICU/WOFF2/JPEG/WebP/FFI libraries.
- Full Node suite: 20/20 pass after changing Skein TypeScript stripping to Node's supported `mode: strip`.

Remaining live gates: bring one authorised ForgeGrid worker online through its owner-managed service; capture/import an actual Windows Doctor report; provide a bounded, redacted Fedora report or raise the explicit importer limit after review; run Mac Doctor on physical macOS; start the existing AutoPatch loopback service if it is meant to be active. No remote computer was modified.

Dislop v1.2.0 emits a JSON object for one document and an array for multiple documents; the adapter normalises both and rejects missing summaries. An empty report is not a clean verdict.


## Canonical ownership decision — 2 December 2026

The owner approved consolidation into existing systems. [DadLAN Control Centre](https://github.com/Parris-Tech-Services/DadlanControlCentre) owns fleet operations and the consolidated /systems view. AntiSlop owns quality scoring, research and its scan CLI. The existing doctor, AutoPatch and ForgeGrid CLI/report functions remain backwards-compatible producers for DadLAN; do not create another remote-management dashboard here. The local AntiSlop dashboard remains a compatibility viewer, not a canonical fleet control plane. [DadLAN receipt collector and setup](https://github.com/Parris-Tech-Services/DadlanControlCentre/blob/main/docs/ARCHITECTURE.md#explicit-receipt-collector-preferred-to-manual-redirection). ForgeGrid owns scheduling, AutoPatch owns patch approvals; no automatic repairs or service startup. JoshMemory owns existing portfolio records, and JoshHub owns personal navigation. Do not delete working compatibility routes before migration is verified on the actual workstation.

### DadLAN handoff: large local Fedora reports and authenticated CLI

Fedora Doctor raw local imports now have a dedicated 64 MiB cap (other providers retain 16 MiB). Regular file, bounded read, stable-size/time checks and generic JSON parse errors protect the local boundary. Only the summary is emitted, with the source scan timestamp when present. Browser upload and receipt limits remain unchanged. A synthetic >20 MiB regression fixture covers the earlier limit failure; the actual local report was subsequently imported successfully, as recorded in the continuation checkpoint below. No raw host evidence should leave the machine.

The ForgeGrid CLI accepts an optional fourth argument, the path to its existing private dashboard-login.txt. Use a user-owned 0600 file (Windows ACLs managed locally). The secret itself never appears in command arguments. This uses the same pinned HTTPS bridge as the dashboard. No remote action authority is granted.

### Superseding live verification — 2 December 2026

- The latest public main tested here is `ec41448c6335ef95fd319977926baa5fdcc49b44`; `npm test` passed 22/22 tests.
- The actual 20 MiB Fedora quick report imported successfully through the 64 MiB local importer. DadLAN's private receipt collector wrote only the bounded summary, and a production build served that summary on `/systems` (critical 1, warning 4, info 5; 10 findings, 57 checks). The raw report and device identifiers were not committed or returned by `/systems`.
- ForgeGrid's certificate-pinned authenticated API returned HTTP 200 for worker inventory. After starting the existing `ForgeGridWorker` service on one authorised Windows computer through Action1, inventory changed from 0/12 online to 1/12 online. The built-in worker challenge job completed; its returned SHA-256 matched the independently recomputed challenge hash.
- A one-task manifest for pinned AntiSlop main was accepted (HTTP 200) but the worker returned `repository not allowed`. No worker allowlist or other remote setting was changed. Therefore distributed AntiSlop quality execution remains blocked until the owning administrator adds this repository to the worker's existing allowlist through its normal process. The job was read-only and made no source changes.
- AutoPatch's configured local `GET http://127.0.0.1:8765/status.json` still returns `ECONNREFUSED`; no local AutoPatch service or process was found. No service was installed or started.
- Follow-up: reviewed canonical AutoPatch main at `bb9ceac312780ae496d84db84ea2ac4e8a2faa96`, then ran its existing loopback-only Fedora app from a temporary source checkout in `--offline` mode. `GET /status.json` returned schema v1 with 9 checks. The first scan summarized 6 pass, 3 fail, posture 70; a fresh scan after restarting the app summarized 5 pass, 4 fail, posture 55. Both showed zero cached security updates and `patchAuthority: not granted`. DadLAN's receipt collector wrote a 684-byte private summary from the later scan and `/systems` served it. The count/score variation is unresolved; neither snapshot is a trend or patch approval. The service is a foreground process from `/tmp/autopatch-review`; no persistent service unit was installed or enabled.
- Shared AI: no local Ollama/Open WebUI/SearXNG process or container was found. The configured private Ollama-compatible host on port 11435 timed out on `GET /api/tags` after 3 seconds; local SearXNG `127.0.0.1:8888/healthz` returned no connection. Model inventory and inference are blocked until those existing services are reachable. The private host address is intentionally omitted.
- Action1's current read-only inventory was 19 endpoints: 2 connected and 17 disconnected. Actual Windows Doctor and physical Mac Doctor reports remain outstanding; their summary parsers are fixture-tested only.
- The source-evidence issue in the Fedora scan is historical: current internal NVMe SMART and Btrfs counters are clean, while the report contains repeated I/O errors for a detached, unidentified `sda1`. The initial `storage_ID` attribution was a parser false positive caused by joining unrelated canary fields. Fedora Doctor PR #8 merged as `6abcf7d162dc1612d2b86ad9eb1039ed8fbb39d3`; its `shell-and-python` check passed. The isolated fix had also passed 52 analysis tests and the Fedora 41 suite (429 passed, 16 subtests). No disk remediation was performed. Do not infer that the historical device was the current NVMe.

This record supersedes the earlier worker-count, importer-limit, AutoPatch and unexecuted-job observations above. AntiSlop's GitHub Actions browser workflow also passed Chromium, Firefox and WebKit on this exact main SHA. DadLAN `/systems` was separately opened in Chromium and Firefox at 390x844 and 1280x900; each returned HTTP 200 and rendered both private summaries. The local WebKit launch is blocked by missing `libicudata.so.66` and `libicui18n.so.66`; AntiSlop's CI WebKit result is green. These checks do not claim remote machine health from coordinator status alone.

### Additional live verification — Windows Doctor availability — 2 December 2026

- Reauthenticated to Action1 using the existing local credential file. The read-only inventory returned one organisation, 19 managed endpoints, and two connected Windows endpoints.
- Ran a bounded read-only presence check through Action1 on both connected Windows endpoints. Both executions returned `Success`; neither endpoint had a Windows Doctor executable or report in the checked standard locations, and neither had a registered Windows Doctor/Crash Doctor product.
- This confirms no existing live Windows Doctor report is available to ingest from the connected fleet. Creating one would require deploying or running the Doctor remotely, which is outside the authorised scope. Next action: run/export Windows Doctor locally on an authorised Windows computer and provide its generated report through the existing private receipt path.
- No endpoint settings, software, or files were changed by this check. No endpoint names, IDs, or raw reports are recorded here.

### Local VirtualBox Windows guest recovery — 2 December 2026

- The local Windows 10 1903 guest's VirtualBox log recorded `WINLOGON_FATAL_ERROR` (`0xC000021A`) with error status `0xC0000263`. Microsoft's bug-check reference defines parameter 2 as the error code; Microsoft's NTSTATUS table maps `0xC0000263` to `STATUS_DRIVER_ENTRYPOINT_NOT_FOUND`. This points to a missing driver entry point, but the log does not identify a specific driver or module. See [Microsoft bug-check guidance](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/bug-check-0xc000021a--winlogin-fatal-error) and [NTSTATUS values](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-erref/596a1078-e883-4972-9bbc-49e60bebca55).
- A pre-recovery disk snapshot was taken. The guest did not shut down after an ACPI power-button request; a forced reset of this local VM then returned it to the Windows desktop. The existing session appeared after one Enter key without credential entry. No account or automatic-logon setting was changed, and no remote computer was touched.
- This verifies the guest can boot again, not the original crash's root cause. No Windows Doctor report, Event Viewer export or minidump has been collected. Next action: run/export the Doctor from the recovered guest and inspect the corresponding System log/minidump before attributing the underlying cause.

### Shared search service follow-up — 2 December 2026

- Found the existing `forgegrid-searxng` container stopped. Its existing host port mapping is loopback-only (`127.0.0.1:8888`); started the existing container without changing its configuration or installing software.
- `GET /healthz` returned HTTP 200. A synthetic `GET /search` request with JSON format returned HTTP 200 and 20 results. This verifies the local search API only; no private documents or report contents were submitted.
- No local Ollama or Open WebUI process/container was found, and the configured Ollama-compatible service on port 11435 had previously timed out. Model inventory and inference remain blocked until that existing inference service is reachable.
- Next safe step: connect an existing application only where its owner and data flow are appropriate. ResearchAtlas currently searches its own catalogue client-side; sending user-entered queries to external search providers needs an explicit product/privacy decision. No application was changed to forward queries.

### Open-source tool license review — 2 December 2026

The existing [integration catalogue](../integrations/catalogue.json) now records repository-level license evidence for candidate, optional CLI and vendored tools. The review used upstream GitHub license metadata and inspected license files where metadata was unavailable. This is not a legal opinion or a transitive dependency inventory.

- The Gitleaks CLI is MIT-licensed, but the [official Gitleaks Action terms](https://github.com/gitleaks/gitleaks-action/blob/master/LICENSE.txt) are separate and require a license key for organization-owned repositories. Its [Marketplace listing](https://github.com/marketplace/actions/gitleaks) confirms the organization-account requirement. The official Action is not used in the portfolio. A CLI integration would still need a bounded file/commit scope and redacted output handling.
- The Vale Agent Prose rules include a Commons Clause condition in their upstream [LICENSE](https://github.com/dteirney/vale-agent-prose/blob/main/LICENSE); they are not adopted pending legal/commercial-use review. The Auto-AntiSlop repository did not expose a root license file in the reviewed upstream source, so no code or data is reused. The catalogue retains both with unresolved terms.
- osquery declares `Apache-2.0 OR GPL-2.0-only`; host inventory remains a candidate until an owner-approved, read-only query scope is defined. Trivy is Apache-2.0, but no container/image scan target or vulnerability database/network policy was selected. ForgeGrid already has Dependabot configuration and no container manifest was found in its current checkout. These tools were not installed or run.
- Other candidate licenses are recorded in the catalogue. Their status remains `candidate` until a concrete project target and safety/value acceptance criteria exist; licensing alone does not approve integration.

### Continuation checkpoint — 2 December 2026

- AntiSlop PR #4 merged as `673268fa8a8ba16583056af57beccae7176c378f`. The reviewed tree passed 23 local tests, hosted Ubuntu/Windows/macOS tests, Chromium/Firefox/WebKit browser checks, and the optional Dislop and Defluff checks. The earlier live-verification paragraphs above are historical; follow-up sections and this checkpoint supersede their stale importer, AutoPatch, worker and AI-service observations.
- The current private Fedora Doctor full report (19.5 MB) imports as an **unverified summary**: 0 critical, 8 warnings, 5 info, 61 checks. A separate 14.7 MB quick report summarizes 0 critical, 9 warnings, 5 info, 57 checks. The raw reports remain local; these summaries do not establish present-day device health. The report attached to the earlier checkpoint had different counts and should not be treated as current.
- AutoPatch's existing offline, loopback-only application is running from its temporary checkout. `GET /status.json` returned HTTP 200, schema v1, nine checks. The current read-only snapshot has 5 pass and 4 fail, two pending security updates, `reboot_required: false`, and gate decision `DENY`. Earlier snapshots differed; do not treat them as a trend or patch approval. No endpoint was patched or rebooted.
- Existing SearXNG is healthy on its loopback-only port: `/healthz` returned HTTP 200 and a synthetic JSON search returned HTTP 200 with 20 results. No private report or document text was sent.
- No local Ollama or Open WebUI service answered on this host or the configured inference endpoint. The staged Qwen3.6 35B bundle's SHA-256 manifest passed, but its README records import and inference as pending on the designated rig. The exact next action is to connect the existing transfer drive to that rig, run its documented `python3 import_ollama_usb.py --install --test`, then record model inventory, inference latency and accelerator use. This Fedora host has Intel UHD 630 integrated graphics; no model inference was run here.
- Remaining live gates: the ForgeGrid worker rejected the read-only AntiSlop job with `repository not allowed`; its owner must add AntiSlop through the existing worker allowlist process. Action1's two connected Windows endpoints had no Windows Doctor installation or report; run/export that Doctor locally on an authorized Windows device. Two Action1 Mac endpoints remain disconnected; Mac Doctor needs a local export from an authorized Mac. No remote deployment or machine modification is authorized.
- JoshMemory's existing private cloud work journal contains this merge checkpoint (`3b408076-9889-4d73-b351-71fad125283f`); the existing local continuity index also contains a copy. The historical October 233-row triage CSV remains unchanged, while the current public register already contains AntiSlop as `parris-tech-services-antislop`; no additional registry record or identifier was created.

### Portfolio advisory expansion — 2 December 2026

The pinned, advisory-only workflow now has passing pilots on Campaign Copilot, DadLAN Control Centre, JoshMemory, the bounded two-document ResearchAtlas integration, Fedora Crash Doctor, AutoPatch and Action1. The latest three README-only pilots are:

- Fedora Doctor PR #9 merged as `d6a3f64011c4ee3733fd16efc06dd4b54c0e889d`. The shared advisory read only the public README; the workflow passed. The full local suite passed 231 tests with Qt offscreen and the CI `shell-and-python` check passed. No report or device evidence was targeted.
- AutoPatch PR #22 merged as `b0ce894e4bdb27d28e82710bfdcf343139df63ab`. The advisory read only the public README and passed. Local unit tests passed 142 tests; Fedora and Windows CI builds/tests/smokes, the read-only Cloudflare check, CodeQL Python/JavaScript and the informational elevation smoke all passed. No device setting, patch, or release was changed.
- Action1 PR #3 merged as `a60a84f8a55b4722b35d91a62e0127e4a21eb945`. The advisory read only the public README and passed; six Fedora client unit tests passed locally, and the existing Windows PowerShell validation/safety workflow passed. The advisory has no Action1 credential or endpoint-data access.

Both repositories call AntiSlop's pinned reusable workflow at `626f6afbc9d0dbf426ff7fc7509b400959a4c05b`; the reusable job runs the pinned engine at `7604a73fef2b3db93d45db4c57e88cff25610183`, uses `contents: read`, and emits aggregate-only results. Project-specific README targets prevent diagnostic reports from entering the workflow. Further opt-ins and a per-project ratchet remain open roadmap items.

### Additional project pilot and live fleet reconciliation — 2 December 2026

- JoshHealth PR [#11](https://github.com/Parris-Tech-Services/JoshHealth/pull/11) adds a README-only, advisory-only call to the shared workflow pinned at AntiSlop main commit `4a60e8a21acf0f2e157f8ef14e8d09661bcdcfde`. GitHub Actions run [46821812467](https://github.com/Parris-Tech-Services/JoshHealth/actions/runs/46821812467) passed for project merge ref `29fb28f2c431c92850b354028dd2ee3c9da2e434` and engine `7604a73fef2b3db93d45db4c57e88cff25610183`: 1 document, 747 words, mean/worst score 5.09. The PR remains draft because JoshHealth's existing browser test and CRAP4all gate currently fail; no gate was weakened. No health imports, private reports, credentials or production records were targeted.
- Rechecked local coordinator and AgentBridge with `systemctl --user is-active`: both returned `active`; loopback ports 8080 and 9091 accepted connections. The certificate-pinned authenticated `GET /api/coordinator/status` and `GET /api/workers` returned HTTP 200. Coordinator state: 12 workers, 1 online, 11 offline; 1 worker had a `last_seen` within 24 hours. This is coordinator-reported status, not independent hardware or job proof.
- Reauthenticated with the existing Action1 client in read-only mode: 1 organisation, 19 endpoints, 2 connected and 17 disconnected. Exact normalized ForgeGrid `node_name` comparison found 1 match across all Action1 endpoints, but 0 among the connected endpoints. No serial or MAC labels matched. These fields do not yet establish a canonical identity join between the two systems.
- The local host name is not present in ForgeGrid worker inventory. No `forgegrid-worker`/`forgegrid-agent` executable is on `PATH`, and no local worker unit is registered. The coordinator and AgentBridge are active, but there is no existing local worker service to start safely. No remote worker setting or software was changed. The prior bounded challenge remains the only verified job result; the AntiSlop quality manifest was accepted by the coordinator but rejected by the worker as `repository not allowed`.
- Next actions: the ForgeGrid owner must map worker identities to managed endpoints and add AntiSlop through the existing allowlist process. To add this Fedora host as a worker, use the existing approved worker provisioning/install process, then verify its registration before submitting another bounded synthetic job. Remote provisioning is outside the current authorization.
- Validation exposed a test collision with the real read-only AutoPatch service already bound to port 8765. `readAutoPatch()` retains that default and now rejects anything except a loopback `127.0.0.1` `/status.json` URL; its synthetic server test uses an ephemeral loopback port. `npm test` passes 24/24 with AutoPatch left running, and `npm run slop:check -- README.md` passes at score 3.3. No remote endpoint or patch authority is involved.

### Fresh local runtime verification — 2 December 2026

- Windows Doctor's documented read-only collector produced an actual snapshot from the recovered local VirtualBox guest. Windows Doctor generated schema 2.0; AntiSlop's typed importer accepted it, then DadLAN's existing receipt collector wrote a compact private summary. This verifies the local VM-to-Doctor-to-AntiSlop-to-DadLAN path, not a physical Windows endpoint or the cause of the earlier VM crash. Raw files and findings remain private and were not committed.
- DadLAN main `3aa71cb8725c05c64c0c76e8f0754adeb6eb0a2b` served `/systems` with HTTP 200. The receipt card rendered in headless Chromium at 390x844 and 1280x900 without horizontal overflow or checked raw-artifact markers. DadLAN tests passed 18/18; typecheck, lint and production build passed. Its local Firefox/WebKit run is blocked by a mismatch between Playwright 1.62.1 and cached browser builds. AntiSlop's separate browser workflow passed Chromium, Firefox and WebKit on `4e886117c54f3b4f4a09c22a470831fd8c56717b`.
- Current local service reads were refreshed. Authenticated, certificate-pinned ForgeGrid inventory succeeded; current worker counts and diagnostic identifiers are kept in the private workstation checkpoint. AutoPatch loopback returned HTTP 200 and reported a fail-closed gate; no patch action was taken. SearXNG health and a synthetic JSON query returned HTTP 200. No local Ollama/Open WebUI inference service answered. No private report, address or credential is recorded here.
- Physical endpoint reports, a worker-owned ForgeGrid allowlist update, and shared inference from the designated Ollama rig remain outstanding. A guest shared-folder mapping used for local report collection could not be detached while VirtualBox held the active session; its temporary host folder is emptied and access-restricted pending normal VM shutdown.

The actual VM report's exact findings and live aggregate counts remain in the existing private workstation receipt/checkpoint, not this public repository.

### Refreshed integration verification — 3 December 2026

- Re-ran Action1 authentication with the existing mode-0600 local credential file and read-only organization/endpoint requests. The API returned 1 organization and 19 endpoints: 3 Connected and 16 Disconnected. This differs from yesterday's 2/17 status split, so endpoint connectivity is time-sensitive. The returned OS field was not usable for classification in this client response; no machine identity was inferred or written into DadLAN.
- Re-ran AntiSlop's certificate-pinned ForgeGrid read bridge against the local coordinator. Both authenticated API reads succeeded and returned 12 workers: 1 online and 11 offline. The coordinator and AgentBridge user services are active. This is coordinator-reported worker status; no job was submitted because the prior AntiSlop job was rejected by the worker's existing repository allowlist.
- Imported the actual bounded full Fedora Doctor report into DadLAN's private report directory through its existing collector. The receipt contains only the summary (0 critical, 8 warnings, 5 info, 13 findings, 61 checks); no raw report or device identifiers were copied. The source scan is dated 11 November, so DadLAN correctly renders the card as **stale** and warns against treating it as current.
- In a clean temporary checkout of canonical DadLAN main `3a5670c`, `npm test` passed 18/18, `npm run typecheck` passed, and `npm run build` passed. Local `/systems` and `/api/fleet` returned HTTP 200; the latter returned 12 configured machines and reported ForgeGrid degraded because no recent heartbeat exists in DadLAN's local state. Chromium rendered `/systems` at 1280x900 and 390x844 with no horizontal overflow or page errors; the report card exposed aggregate summary fields only. This verifies the local private-report route, not public deployment or device health.
- AutoPatch's loopback `GET /status.json` returned HTTP 200 with schema 1 and 9 checks. The separate AntiSlop checkpoint records the current fail-closed gate; no patch or endpoint action was performed.

Outstanding: refresh/export a current Fedora Doctor scan on the authorized Fedora host before treating its findings as current; resolve the worker-owned AntiSlop repository allowlist through its normal owner process before retrying a distributed quality job; obtain live Windows Doctor and Mac Doctor reports locally from authorized devices. No remote endpoint was modified.
