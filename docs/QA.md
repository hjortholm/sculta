# Quality engineering in this fork

## 1. Purpose and scope
Use these checks to decide whether a model is ready for slicer review. Physical acceptance requires a printed sample.

## 2. QA principles
Identify the input revision and environment. Preserve failures and unexecuted checks. Repeat a failed check on the corrected artifact and retain both results.

## 3. QA architecture
[Main CI](../.github/workflows/ci.yml) tests the engine. [Nordic regression](https://github.com/hjortholm/sculta/blob/feature/nordic-labels/.github/workflows/nordic.yml) tests an example against a published package. The separate Nordic v4 local kit checks model files. Each environment has its own evidence.

## 4. Quality gates
The IDs below identify checks in this document. Start with a clean checkout and the dependencies in section 5. On failure stop the affected path, inspect the evidence and rerun after correcting the cause. Missing prerequisites leave the gate unexecuted.

### QA validation matrix

| Gate / test ID | Risk and input | Rule and acceptance | Implementation | Evidence | Scope |
|---|---|---|---|---|---|
| G1 / PATH | Local paths in tracked files | No forbidden match in scanned files | [main](../scripts/check_local_paths.py) | Exit code and matches | Main CI |
| G2 / SIZE | Distribution growth | Built files within configured byte budgets and MCP tool count and schema within policy | [check_file_size, check_mcp_tools](../scripts/check_budgets.py) | Measured sizes and count | Main CI |
| G3 / STEP | Unusable CAD exchange | Suite succeeds including downstream edits | [run_suite](../bench/verify_occt_step.py) | OCCT suite log | Main CI |
| G4 / LABEL | Geometry or character regression | Eight PASS lines, successful process and clean log and annotation review | [nordic.mjs --test](https://github.com/hjortholm/sculta/blob/feature/nordic-labels/examples/nordic/nordic.mjs) | labels and review jobs | Nordic branch |
| G5 / COLOUR | Missing or swapped parts | Build references resolve and each named part has the expected colour | test_3mf_colours.check | Part IDs and colour values | Local v4 |
| G6 / SHAPE | Geometry drift | Valid bounds and indices, identical reference geometry before and after colouring | qa_3mf.geometry and pair | original geometry identical and mutation results | Local v4 |
| G7 / SLOTS | Wrong filament | Saved slicer project resolves stake and label to expected profiles | test_creality_filaments.audit | local metadata case and preview | Pending real project |
| G8 / PRINT | Wrong material or unreadable text | Verify loaded slots, inspect printed colours, legibility and adhesion | Operator | Print log and photograph | Pending |

## 5. Python modules
G1 reads Git output through Python subprocesses. G2 reads binaries and queries the MCP executable. G3 needs a built Sculta CLI and cadquery-ocp. G5–G7 use Python standard-library ZIP, XML and JSON readers. The local kit is separate from this checkout.

## 6. Test strategy
Use a plain control, a coloured reference and deliberate mutations. A negative case passes only when the expected defect is rejected. Test filament inheritance and reordered slots separately from model colour.

## 7. Test execution
From the repository root with the workflow build artifacts available:

```sh
python3 scripts/check_local_paths.py
python3 scripts/check_budgets.py --wasm wasm/sculta.wasm
python3 scripts/check_budgets.py --native target/release/sculta --mcp target/release/sculta-mcp
uv run --python 3.12 --with cadquery-ocp python bench/verify_occt_step.py --suite
```

For G4 use Node 22, sculta-3d 0.6.0 and DejaVu Sans as specified in the Nordic workflow. In the extracted local v4 kit run:

```sh
python qa_3mf.py
python qa_3mf.py --project saved.3mf "stake profile" "label profile"
```

Replace the profile names with the expected slicer values.

## 8. QA evidence
Keep the raw JSON and command exit code. The local runner emits passed, checks, local_export and physical_print. The following summary format is a reporting convention. Retain the source case name, evidence location and scope.

```json
{"scope":"digital","status":"PASS","checks":[{"id":"G5","status":"PASS","severity":"INFO","evidence":"colour audit"},{"id":"G8","status":"NOT_RUN","severity":"WARNING","evidence":null}]}
```

ERROR blocks acceptance on a failed check. WARNING flags an unresolved condition. INFO records an observation. Within the selected scope any failure yields FAIL, otherwise any missing required result yields NOT_RUN. PASS requires every required check to pass. Never infer pass from an empty list.

## 9. Validation maturity
Distinguish CI coverage, local digital evidence and physical acceptance. For Purløg, local v4 checks validated the green stake (#1A6633) and white text (#FFFFFF). Slicer interpretation, CFS mapping and printed results remain open.

## 10. Known limitations
A size budget measures distribution size. STEP checks exercise a sample set. Font coverage varies. Colour metadata alone cannot select a physical spool. Compare a single layer change with part-based assignment in the slicer and on the printer.

## 11. Reusability
Keep geometry expectations and printer profiles specific to each fixture. Evaluate another generator only after it can supply an equivalent model and reference pair.
