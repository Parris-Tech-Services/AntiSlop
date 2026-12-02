# AntiSlop roadmap

Foundation: shared deterministic CLI and documented heuristics. No scores are proof of authorship. Never auto-rewrite or gate people based on this tool.

## P0 — correctness and research
- [ ] Recover original ANTISLOP.md, ORIGINALITY.md, Python lint and namegen; audit provenance and licences.
- [ ] Validate with balanced human/AI and edited corpora by genre; blind human evaluations, false positives, uncertainty and language fairness.
- [ ] Add median, per-profile thresholds, stable schema, exact original JSON source locations, Unicode tokenisation and robust Markdown parsing.
- [ ] Fix structural dash masking for all categories, overlapping matches, waiver double subtraction, missing option values, and reporting for short/mirrored/unsupported files. Add regression tests.
- [ ] Version and publish rules; establish baseline tests before tightening gates.

## P1 — reusable checks
- [ ] Executable fiction, research, documentation and general-writing profiles; preserve legitimate terms and evidence caveats.
- [ ] Name checker with project registry, approved canon exemptions, collisions and overused-name watchlists; no automatic renames.
- [ ] Originality review: character motivations, distinct voices, consequential choices, repetition, semantic similarity and human rubric. Do not conflate style with plagiarism.
- [ ] Code quality: AST-based empty implementations, mocked success, TODO/stub paths, duplicate logic, overengineering; distinguish test fixtures. Require runtime evidence, no invented pass.
- [ ] UI quality: accessibility, screenshots at real widths, interaction tests, generic visual patterns; human review rather than automatic aesthetic verdict.
- [ ] Reusable GitHub Action pinned to version, changed-file mode, advisory first, per-project ratchet and machine-readable findings. The pinned advisory has passed merged pilots on Campaign Copilot, DadLAN, JoshMemory, a bounded two-document ResearchAtlas pilot, Fedora Crash Doctor, AutoPatch and Action1. A JoshHealth README-only pilot also passed its PR workflow but remains in draft pending pre-existing browser and CRAP4all gate failures. Changed-file mode, a per-project ratchet and further portfolio opt-ins remain open.

## P2 — product
- [ ] Browser-only paste/upload scanner using same core engine; no upload or retention by default; test desktop/mobile, keyboard and accessibility.
- [ ] Portfolio dashboard with per-repo commit, rule version, coverage, severity, history, links and missing-data states. Never compare different profiles as equivalent.
- [ ] CLI packaging, installation instructions, tagged releases, release checks, documentation and example configurations.
- [ ] Roll out by opt-in to other repos; record each baseline and human-approved exceptions.

## Research expansion — 2 December 2026

See [evidence audit](research/2026-12-02-ai-slop-gap-audit.md) and [non-executable candidate register](research/candidate-vocabulary.json). These supplement rather than replace existing tasks. IDs remain stable; no item below is claimed implemented.

## Integration verification update — 2 December 2026

AntiSlop main is `673268f` after PR #4; its 23-test local suite, hosted Ubuntu/Windows/macOS tests, browser matrix and optional Dislop/Defluff engine checks passed on the reviewed change. DadLAN's production `/systems` view served the Fedora and AutoPatch summaries and was checked in Chromium and Firefox at mobile and desktop sizes. See the [control-centre evidence](docs/CONTROL-CENTRE.md) for exact commands and limits.

Action1 authenticated read-only inventory returned one organisation and 19 endpoints; two connected Windows endpoints both returned `Success` to a bounded Doctor-presence check and neither had a Doctor executable, report or registered product in the checked locations. ForgeGrid's certificate-pinned authenticated read returned 12 workers, one online. The online worker completed a bounded built-in challenge whose hash matched an independent recomputation. A pinned AntiSlop manifest was accepted by the coordinator but rejected by the worker as `repository not allowed`; distributed AntiSlop execution awaits the worker owner's normal allowlist process.

The latest 19.5 MB Fedora Doctor full report imported locally as an unverified summary (0 critical, 8 warnings, 5 info, 61 checks); the separate 14.7 MB quick report summarized 0 critical, 9 warnings, 5 info, 57 checks. Reports remain private and no live health conclusion is inferred from an import. AutoPatch's existing offline loopback app is running locally: `/status.json` returned HTTP 200 with schema v1 and nine checks. The current snapshot has five passing and four failing checks, two pending security updates, `reboot_required: false`, and gate decision `DENY`; earlier counts varied, so these are observations, not a trend or patch approval. The existing SearXNG container remains loopback-only; `/healthz` and a synthetic JSON search returned HTTP 200, with 20 results. No Ollama or Open WebUI service is available on this host or the previously configured inference endpoint. A local Qwen3.6 35B transfer bundle passed all SHA-256 checks, but its recorded import and inference test still require the designated rig. This host exposes Intel UHD 630 integrated graphics; no inference performance or GPU utilization was measured. No physical Mac report or Windows Doctor export is available; running or installing Doctor remotely remains outside scope.

JoshMemory main contains the multi-account GitHub profile fix and its pinned AntiSlop advisory pilot. Its normal continuity CLI successfully read the private cloud store and read back the integration journal without an explicit token override. The October 233-row triage CSV is a historical snapshot and omits AntiSlop, but the current public register already contains `parris-tech-services-antislop`, checked 2026-12-02 under the existing [registry reconciliation](https://github.com/joshualparris/JoshMemory/blob/main/docs/REGISTRY_RECONCILIATION_2026-12-02.md); do not create a duplicate record or ID. Repository-level license evidence is recorded in the catalogue; candidate integrations still require project-specific provenance, dependency, safety, data-flow and value review before adoption.

The AntiSlop license review merged as `673268fa8a8ba16583056af57beccae7176c378f` (PR #4). The updated per-tool license evidence and exclusions are documented in the [control-centre checkpoint](docs/CONTROL-CENTRE.md#open-source-tool-license-review--2-december-2026). The JoshMemory continuity CLI appended the merge/test checkpoint to the existing private cloud journal (`3b408076-9889-4d73-b351-71fad125283f`); a local continuity index copy is also recorded.

| ID | Priority | Deliverable and acceptance evidence |
|---|---|---|
| AS-R01 | P0 | Versioned genre/model corpus with rights manifest, prompt/author-disjoint splits, counts, licences and baseline statistics. |
| AS-R02 | P0 | Replicate lamp/lighter/lamplighter/lantern frequencies by sense and genre; document matched human baseline, ratios, confidence intervals and zero-count uncertainty. |
| AS-R03 | P0 | Evaluate all 61 fiction candidates, 21 scientific focal words and model-specific phrase lists; implement evidence metadata and review-only tiers; no automatic global bans. |
| AS-R04 | P0 | Fix offsets, Unicode morphology, heading-in-code detection, structural dashes, boundary-aware repetition, waiver overlap and denominator; regression fixtures prove each edge case. |
| AS-R05 | P0 | Blind human quality and fairness study; agreement, precision, false positives, revision usefulness, meaning preservation and short-text confidence; no authorship use. |
| AS-R06 | P0 | Separate score axes, applicability, coverage, median/quantiles, confidence and rule version; weight sensitivity; preserve old index comparability. |
| AS-R07 | P1 | Executable context profiles with new entity names, occupations and locations plus canon exceptions; no rename of existing people/characters. |
| AS-R08 | P1 | Syntactic/paragraph rhythm, length adherence, cross-sample opening similarity and dialogue voice; validate by genre with held-out fixtures. |
| AS-R09 | P1 | StoryScope-inspired narrative rubric, semantic premise/quest/ending recurrence and cross-repo diversity reports; human reviews false matches. |
| AS-R10 | P1 | Source/claim integrity, relevance, internal contradiction and actionable-deliverable checks; verified citations and calculation fixtures. |
| AS-R11 | P1 | Real software checks: dependencies, API existence, negative/integration/mutation tests, mock/stub detection and live journey verification; no auto-install of generated packages. |
| AS-R12 | P1 | Compare prompt constraints, multiple drafts, phrase suppression and independent editing against blind quality rubric; check Paech et al. licence and results before reuse. |
| AS-R13 | P2 | UI and media diversity research with actual screenshot/user-flow/accessibility fixtures, visual/audio quality and provenance; not a ban on a visual style. |
| AS-R14 | P2 | Periodic benchmark refresh across model releases and genres; holdout drift, changelog, source licensing, advisory opt-in CI; no automated external uploads. |
