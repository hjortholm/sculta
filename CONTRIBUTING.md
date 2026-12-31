# Contributing to the Sculta fork

This is [hjortholm/sculta](https://github.com/hjortholm/sculta), an independent fork of [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta).

**We accept external contributions through [GitHub Issues](https://github.com/hjortholm/sculta/issues) only.** Please do not send pull requests. Repository collaborators use internal pull requests to review changes and run regression tests.

## Where to report an issue

- For Nordic labels, fork-specific examples or changes to this fork, [search existing issues](https://github.com/hjortholm/sculta/issues?q=is%3Aissue) before [opening an issue here](https://github.com/hjortholm/sculta/issues/new).
- If the issue also reproduces on unmodified upstream Sculta, follow the [upstream contribution guide](https://github.com/wrong-nebula/sculta/blob/main/CONTRIBUTING.md). Link related reports to avoid duplication.

## What to include

For a bug, give the branch or commit, Sculta version, operating system, smallest reproducible input, expected result and actual result. Include the exact error message when available.

For a print-related report, identify the stage where the problem appears (model generation, slicer import, preview or physical print). Include the font, sample text, file format and relevant slicer or printer settings when applicable. For CI failures, link the run and failing step.

For a feature request, describe the task, current limitation and a concrete example of the desired result. Remove personal data and secrets from attachments.

## Maintainer reference

The following build and test notes are inherited from upstream. For branch-specific checks, see the README on the relevant branch.

## Build & Test

```bash
cargo test                # core unit, integration & fuzz-invariant tests
cargo build --release     # native CLI + MCP binaries
npm run build:wasm && npm test   # WASM bundle + npm smoke tests
```

Optional crates (excluded from `default-members`): `cargo build --release -p sculta-server`.

## Release checklist

Review changes on Mondays while development is active. Skip the release if there are no user-facing changes or the candidate fails verification.

1. Keep `main` on the next development version (for example, `0.4.8-dev`). For the release commit, set the stable version in the Cargo workspace, npm package and both lockfiles. Update the version examples in the documentation.
2. Run `npm run build:wasm && npm test` and commit the rebuilt `wasm/sculta.wasm`. The packed-package tests check the CLI, the version embedded in GLB exports and the examples in `SKILL.md`.
3. Wait for CI and test native packaging with the Linux and macOS/Windows workflows. Publish the GitHub release at the verified release commit on `main` with a matching tag such as `v0.4.8`. This triggers the npm and native release workflows. To retry npm publication manually, select the same tag.
4. Verify the public npm package using `npx -y sculta-3d@latest --version`, run the documented examples against the registry tarball using `SCULTA_TARBALL=/path/to/package.tgz node tests/npm_docs_examples.mjs` from the tag, and check the native downloads and SHA-256 files.
5. Immediately advance both manifests and lockfiles to the next `-dev` version. Rebuild the WASM file and commit it with the version changes. Keep the published examples on the stable version.

## Repo Layout

- `crates/sculta-core` — mesh kernel, booleans, ops, UVs, spatial queries, preview renderer, import/export
- `crates/sculta-lang` — `Sculta-Pipe` DSL, parser, evaluator, GBNF grammar
- `crates/sculta-cli` / `sculta-mcp` / `sculta-wasm` — CLI, stdio MCP server, and `sculta` WASM package
- `crates/sculta-server` — opt-in headless HTTP worker
- `contribute/` — blueprints and notes for upcoming features and addons

## Four Rules to Keep in Mind

1. **Keep core small:** Core `sculta` stays pure Rust with minimal deps and is guarded by `scripts/check_budgets.py` in CI (re-baselined ceilings: `<= 7.8 MB` Linux x86_64 native release binary, `<= 3.2 MB` `wasm/sculta.wasm` after `wasm-opt`, measured ~7.24 MB native / ~2.96 MB WASM on `0.5.0`).
2. **Keep MCP compact:** Core `sculta-mcp` stays at exactly **4 tools** (`eval`, `inspect`, `tx`, `export`) under `4,200 B` compact JSON (baseline `3,767 B` / `1,241 o200k` tokens, guarded in CI by `scripts/check_budgets.py`); move niche operator docs to on-demand `inspect({ topic })` queries.
3. **Strict watertightness by default:** `--strict` must reject non-manifold, open-boundary, inverted-winding, `NaN`, or zero-volume results and roll back cleanly.
4. **Domain pipelines live in opt-in crates:** Big domain workflows (3D printing, UE5, etc.) go in their own workspace crate excluded from `default-members` (`0` bytes / `0` tokens added to core). Rigging, animation, map baking, and full PBR/EEVEE-class rendering are separate companion apps, not part of core Sculta.

## License

Sculta is licensed under the [MIT License](LICENSE).
