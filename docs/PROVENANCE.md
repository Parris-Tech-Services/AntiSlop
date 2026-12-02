# Provenance and prior evidence

Imported 2 December 2026 from the owner's existing work.

- [Campaign Copilot scoring engine at a071e399](https://github.com/Parris-Tech-Services/campaign-copilot/blob/a071e399b98bf374df4b80eaf0ccf64050160480/tools/slop-index.mjs), pattern file at same commit, and [methodology and measured case study](https://github.com/Parris-Tech-Services/campaign-copilot/blob/a071e399b98bf374df4b80eaf0ccf64050160480/docs/SLOP-INDEX.md).
- [Lantern Road voice rules](https://github.com/Parris-Tech-Services/lantern-road/blob/c25e0bbcbef616f0afe81b97f706ae13fd782077/docs/VOICE-BIBLE.md#7-slop-and-quality-rules), [voice profile](https://github.com/Parris-Tech-Services/lantern-road/blob/c25e0bbcbef616f0afe81b97f706ae13fd782077/voice.json), [PR 126](https://github.com/Parris-Tech-Services/lantern-road/pull/126), [PR 130](https://github.com/Parris-Tech-Services/lantern-road/pull/130).
- Campaign Copilot's report records mean 3.35 to 1.58, worst 16.87 to 5.03, 35 to 36 documents (not identical corpus). This is historical source-reported evidence, not a new replication or a human quality study.
- Lantern Road PR 130 reports 3.57 for edited NPC prose. Its draft voice bible requires median <=5 and no new player-facing file >15, plus human read-aloud, distinct voices and name approval.
- Original research-originality/ANTISLOP.md, ORIGINALITY.md and Python slop_lint/namegen were referenced by source documents; no matching research branch was accessible in Lantern Road. Recover and review these before claiming full research migration.

Changes: explicit general targets, opt-in waivers, empty-scan failure, skip symlinks and build directories, deduplicate overlapping paths, dependency-free fixtures and CI. Original pattern weights retained; project-specific waivers and campaign content not copied. Source repos left unchanged. The named studies in source docs have not been independently verified in this import.
