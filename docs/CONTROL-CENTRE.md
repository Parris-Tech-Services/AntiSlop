# AntiSlop Control Centre

A single local front door over independent tools, not a new privileged remote management service. No upstream repository changes, no automatic installs, no patching, no credential collection, no telemetry upload. Read-only diagnostic outputs can still contain sensitive data; never commit live reports.

## Run locally

Node 22+ and Python 3 (design scanner). From this checkout:

```sh
npm test
npm run suite -- catalogue
npm run suite -- scan /path/to/trusted-draft.md > quality.json
npm run suite -- scan /path/to/trusted-project > quality.json
npm run suite -- doctor > local-doctor.json
npm run suite -- import fedora-doctor /path/to/scan.json > fedora-summary.json
```

Optional explicitly installed local tools: append `vale` or `ruff` to the scan command. No install or fix flags. On Windows Python must resolve as python, elsewhere python3. Keep JSON files outside version control. Open dashboard/index.html directly in a browser, then choose one report. The dashboard is static and offline; repository links navigate externally only when clicked. It does not submit work or show live fleet status.

## Provider handoffs and existing boundaries

| Program | Source / evidence | Current bridge |
|---|---|---|
| ForgeGrid | [README](https://github.com/Parris-Tech-Services/ForgeGrid/blob/f9da047eb3a76380948de94a70f46fb05b5c0a30/README.md) | Use suite CLI as an explicitly approved worker task on a trusted workspace. No coordinator API submission implemented. |
| AutoPatch | [README](https://github.com/Parris-Tech-Services/autopatch-windows/blob/bb9ceac312780ae496d84db84ea2ac4e8a2faa96/README.md) | Link + generic JSON receipt only. Existing scanner/enrolment is read-only and owner verification is separate. Keep patch authority in its existing coordinator. |
| Fedora Crash Doctor | [CLI and report schema](https://github.com/Parris-Tech-Services/FedoraCrashDoctor/blob/6cd61a92235d43e32f75b12cfc9eee2b67260ed1/schema/report.schema.json) | Run upstream `python3 fedora_crash_doctor.py --cli --scan --mode quick --output scan.json` on your authorised machine. Import v1 counts, mode, findings/check counts; shape checks only, no raw logs. |
| Windows Doctor | [canonical repo](https://github.com/Parris-Tech-Services/hprobooktroubleshoot) | Desktop app and diagnostic ZIP/JSON export. Generic report receipt, not yet a typed Windows parser. |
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
- [ ] Add Windows Doctor typed adapter after checking actual exported schema; validate on Windows VM.
- [ ] Add Mac Doctor crash reports, storage/SMART, unified logs, battery, thermal and software update checks with consent and privacy review; test on physical Mac.
- [ ] Integrate AutoPatch actual posture schema and owner approval/recovery gate. Do not activate automatic changes.
- [ ] Add private fleet/config overlay, identity matching, expiry, evidence signatures and role-based auth.
- [ ] Add dashboard structured summaries, persistent local history with opt-in retention, safe redaction and real browser tests.
- [ ] Add signed installers, supply-chain audit, SBOM, platform tests and independent verification. Do not claim full cross-platform deployment.
