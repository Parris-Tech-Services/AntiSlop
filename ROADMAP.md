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
- [ ] Reusable GitHub Action pinned to version, changed-file mode, advisory first, per-project ratchet and machine-readable findings. Pilot on Lantern Road and Campaign Copilot without changing canon or existing gates until approved.

## P2 — product
- [ ] Browser-only paste/upload scanner using same core engine; no upload or retention by default; test desktop/mobile, keyboard and accessibility.
- [ ] Portfolio dashboard with per-repo commit, rule version, coverage, severity, history, links and missing-data states. Never compare different profiles as equivalent.
- [ ] CLI packaging, installation instructions, tagged releases, release checks, documentation and example configurations.
- [ ] Roll out by opt-in to other repos; record each baseline and human-approved exceptions.
