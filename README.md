# Hairline — when the label lies

A plain text button with grey ink on a white background can report 4.5:1 and still miss the AA threshold. The first swatch in **index.html** is that case. Switch the ink by one code step and check the result again. Try **Alpha**: the tool refuses to infer an underlying surface. It can be run from an extracted folder without a network connection or a package install.

This Lane 3 example has two deliberately independent parts. Three short evidence notes are indexed into a local Knolo V5 image; their recorded queries let another operator identify which note was returned. The color checker uses ordinary JavaScript, not inference. It renders real calculations, not an answer returned from a remote model. Changing a swatch does not mint a new receipt. The bundle tests the integrity of a lookup, **not** the truth of a statement, the implementation or the accessibility of a site.

## What is in the pack?

|Query|Reason to use it|Replay|
|:--|:--|:--|
|surface linearize|Map one solid pair from sRGB to luminance, or reject the input.|[verify](proof/surface.verify.txt) · [cite](proof/surface.cite.txt)|
|threshold rounding|Decide on the unrounded value and confirm the size category.|[verify](proof/threshold.verify.txt) · [cite](proof/threshold.cite.txt)|
|remedy neutral|Choose a minimally changed grey or a neutral fallback.|[verify](proof/remedy.verify.txt) · [cite](proof/remedy.cite.txt)|

Only six-digit, opaque sRGB hex inputs are supported. Large text must be confirmed by the reviewer. No inferences are made about gradients, alternate states, decorative exceptions, script equivalents, font rendering, images or full-page conformance. Brand colors are not retained by the neutral fallback. The checker does not auto-apply changes.

## Reproduce

Run from this directory. With Node.js 20+ (tested on 24.24.0), the algorithm can be tested without downloading anything:

    node test.mjs --colors-only

To use Knolo, first install the locked dependencies from npm, or use your existing cache. Installation is separate from the offline tests. No API keys, model, registry login, or hosted data are needed.

    npm ci --ignore-scripts --no-audit --no-fund
    node test.mjs
    node prove.mjs replayed
    node build.mjs rebuilt
    node prove.mjs rebuilt-run rebuilt

The test enumerates both text sizes for every ordered pair of 256 greys. It independently checks the closest valid change on each miss, the three sRGB primary coefficients, a rounded boundary case, invalid inputs and a colored example. All three original bundles are also passed to the official verify and cite commands. A one-record replay, for example:

    node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/threshold.receipt.json --pack pack/skills.v5
    node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/threshold.receipt.json --pack pack/skills.v5

The proof script starts a local, read-only stdio MCP server, queries the pin, expects one hit per topic and exports each receipt for replay. The rebuild script copies only the three named SKILL.md files to an isolated temporary directory before invoking knolo-box. Both scripts require **new** destination directories and remove their own temporary directories. Replayed queries have new ids and time stamps; their receipt hashes will not match the saved examples. Preserve the original bytes, including line endings.

## Image pin
    {
      "sha256": "c80a62a6c1ab2dd05bc78639f5ff6e23dec1b30fc5ac42a0222afeace0107a83",
      "stateRoot": "sha256-254e2a681995d845d0bb7c01f44678d56709c9313e18e5c62baaa17a72918df7"
    }

## Scope and sources

Original explanatory notes and checker; the numeric standard comes from [WCAG 2.2, relative luminance](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance) and [understanding the minimum contrast requirement](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). The neutral search is a proposed workflow, not part of WCAG. The color pairs are deliberate test fixtures, not measurements of real websites.

The reproducible path follows the [Knolo pack guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) and [portable receipt guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md), pinning the published versions cited in [challenge #294](https://github.com/HiveForensics-AI/knolo-core/issues/294). No personal notes or conversations enter this image.

AI disclosure: an AI agent generated the code, notes, fixtures and documentation, ran the local checks and inspected their outputs. The sample does not purport to be human-only work. Apache-2.0 (see LICENSE); third-party tools retain their own terms.
