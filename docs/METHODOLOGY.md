# Slop Index methodology

Score = 1000 × sum(category count × category weight) / eligible word count. Weights are in tools/slop-patterns.json. Scores are not probabilities and can exceed 100. Bands: <=5 ok, >5 through 15 watch, >15 revise. The Lantern Road draft also targets a corpus median <=5; the CLI presently reports mean and maximum, not median.

Stock words (1), phrases (3), negative parallelism (4), role disclaimers (3), tacked-on significance (3), dash clusters (3), closing aphorisms (3), excess em dashes (1), repeated openers (2), repeated trigrams (1.5), triplets (0.25), headings (2), cross-document boilerplate (2). Overlap can count twice. Headings are assessed separately; Markdown code and link destinations are masked, tables retain prose. The original implementation is heuristic and English-focused; regexes miss context. JSON objects may include non-prose keys; review before acting. There is no validated AI detector here.

Prefer specific people, actions, evidence and consequences. Do not punish necessary uncertainty or ordinary enumeration. No blind synonym replacement. Review each finding, preserve meaning, use narrow reasoned waivers and measure before/after on the same corpus and rule version. Preserve original human testimony. Evaluate non-native English and different genres before enforcing gates.

Waiver JSON: {"allow":[{"file":"example.md","cat":"words","label":"beacon","reason":"Literal navigation beacon"}]}. File matches exact reported target path; omit file only for a deliberate corpus-wide exception. Unlabelled waivers remove one hit; labelled waivers subtract matching hits. Original findings remain visible. No claim of validated detection or absolute originality.
