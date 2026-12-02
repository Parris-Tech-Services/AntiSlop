# AI slop words: are "lamp", "lighter" and "lamplighter" common tells?

Researched 2026-12-02.

## Question

Are the words *lamp*, *lighter* or *lamplighter* commonly listed as AI slop words?

## Short answer

Not in anything found. None of the published slop word lists or studies reviewed name any of the three. A closely related cluster of light-themed fiction vocabulary is very well documented, though, and *lamplighter* fits its pattern.

- **Documented:** *lighthouse*, *keeper*, *light*, and the names *Elias*, *Mara*, *Elara* are heavily overrepresented in LLM-written fiction.
- **Not documented:** *lamp*, *lighter*, *lamplighter*. No measured rates for these terms were found in the reviewed sources; none is in Cornell Table 4.
- **Inference (unverified):** *lamplighter* is a nostalgic, old-world keeper-of-light profession, so it sits in the same family as *lighthouse keeper*. That is a reasoned guess, not a measured result.
- *Lamp* and *lighter* are ordinary everyday words (*lighter* is also a plain comparative adjective). There is no reason to expect them to be tells on their own.

## Key evidence: the lighthouse cluster (fiction)

Hamilton and Mimno (Cornell), "Elias in the Lighthouse, Again? Diagnosing Low Diversity in LLM Stories", EMNLP 2026.

- 20,000 stories sampled from four current models (ChatGPT, Claude, Gemini, OLMo) using five prompts.
- Eleven "core" words appear in 88.3% of stories, with little difference between models.
- Core names: Elias (~26.5% of stories), Mara (~16.7%), Elara (~13.1%).
- Core professions: keeper (~48.1%), plus clockmaker, baker, fisherman, librarian, mayor, conductor.
- Core location: lighthouse (~51.2%).
- Lighthouse, Elias and keeper appear in some combination in 66.6% of stories (not necessarily all three together; section 3).
- The word "light" itself appears in 16,784 of the 20,000 stories, averaging about 3.2 uses per story.
- The paper's sample story has the keeper climbing to the "lantern room", i.e. adjacent light-tending imagery.
- These words are rare in published literature and in pretraining text. The authors investigate post-training preferences and alignment as possible contributors; the causal mechanism remains unresolved. "Elias" is about 900 times more frequent in the generated stories than in a published-fiction corpus.

## Context: general slop word lists (non-fiction)

Commonly cited tells in business and academic prose, distinct from the fiction cluster above:

- delve, tapestry, vibrant, landscape, realm, embark, leverage, pivotal, meticulously, underscore, intricate, crucial, comprehensive.
- Caveats from the sources: the presence of these words does not prove AI authorship, and a lot of the overlap is plain corporate/HR-speak that predates LLMs.
- A separate Maryland/DeepMind study (StoryScope) found AI fiction is better distinguished by narrative structure (over-explained themes, tidy single-track plots) than by individual words.

## Practical guidance for AntiSlop

- Do not flag *lamp* or *lighter* as slop terms. No supporting evidence, high false-positive risk.
- *Lamplighter*: treat as a low-confidence, context-dependent signal only. Candidate for a "light-keeper trope" cluster alongside lighthouse, keeper, lantern, beacon, but it needs its own measurement before being scored.
- Prefer cluster-level detection (name + profession + setting co-occurring) over single-word flags.
- Suggested follow-up: measure *lamplighter*, *lantern*, *beacon*, *lamp*, *lighter* per million words in LLM story samples versus a published-fiction baseline, using the same method as the Cornell paper.

## Relevance to the Lantern Road profile

`profiles/lantern-road.json` already watches the names Elara, Elias and Thorne, of which Elara and Elias match the Cornell core list; Thorne is a local watchlist choice, not a Cornell core finding. Gaps against the research (candidates only, not applied here):

- Name: **Mara** (~16.7% of generated stories) is not on the watchlist.
- Setting/profession: **lighthouse** and **keeper** are not covered, and the profile has no setting or profession category.
- The project name itself uses a light-carrying word ("lantern"). Project and place names are an intentional choice, so flag only generated filler that reuses the lighthouse/keeper/lamplighter family, not the title.

## Sources

- Hamilton and Mimno, "Elias in the Lighthouse, Again?" (EMNLP 2026): https://aclanthology.org/2026.emnlp-main.2013.pdf
- arXiv preprint: https://arxiv.org/abs/2605.26492
- Cornell news summary: https://news.cornell.edu/node/333804
- 404 Media coverage: https://www.404media.co/elias-thorne-chatbots-llms-chatgpt-lighthouse-keeper-story/
- Unite.ai analysis: https://www.unite.ai/?p=424748
- "Why Does ChatGPT Delve So Much?" (lexical overrepresentation in LLMs): https://arxiv.org/html/2412.11385v1
- Most overused ChatGPT words (Plus AI): https://plusai.com/blog/the-most-overused-chatgpt-words/
- Overused AI words list (Substack): https://ruben.substack.com/p/delve
- StoryScope (Russell et al.): https://arxiv.org/pdf/2604.03136
- Hackaday, "Testing Oneself For AI Slop": https://hackaday.com/?p=1240363

## Follow-up, 2 December 2026

The full review and evidence-backed candidate register are in [AI slop research and gaps](2026-12-02-ai-slop-gap-audit.md) and [candidate vocabulary](candidate-vocabulary.json). Cornell Table 4 also includes Mira as a secondary name, not a reason to rename established canon. No production scoring rules were changed.
