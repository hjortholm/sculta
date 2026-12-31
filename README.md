# Sculta – Independent Fork

This is a personal development fork of [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta) for practical experiments in AI-assisted 3D modelling and printing.

## Quality Engineering Extensions

[![Main CI](https://github.com/hjortholm/sculta/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/hjortholm/sculta/actions/workflows/ci.yml?query=branch%3Amain)
[![Nordic label regression](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml/badge.svg?branch=feature%2Fnordic-labels&event=push)](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml?query=branch%3Afeature%2Fnordic-labels)

Main CI runs Python checks for [local paths](scripts/check_local_paths.py), [size budgets](scripts/check_budgets.py) and [STEP exchange](bench/verify_occt_step.py). Nordic regression targets the label example. Separate local checks inspect 3MF geometry and colour assignments.

```mermaid
flowchart LR
  A[Model] --> B[Nordic regression]
  B --> C[Local 3MF checks]
  C --> D[Creality Print review]
  D --> E[CFS mapping and test print]
```

See the [QA validation matrix](docs/QA.md) for commands, evidence and limits.

## Nordic labels

The following tests refer to the [Nordic example](https://github.com/hjortholm/sculta/tree/feature/nordic-labels/examples/nordic).

| Feature | Status |
| --- | --- |
| Mixed-case lettering and Nordic characters (æøå, ÆØÅ, äö, ÄÖ) | Implemented in the example with an external TrueType font |
| Raised text on garden markers | STL example implemented, physical validation pending |
| Geometry and character regression tests | [GitHub Actions](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml) |

## Pipeline

- Verify multicolour 3MF import and filament assignment in Creality Print.
- Compare a single layer-based colour change with part-based colour assignment on a physical print.
- Propose independently verified improvements upstream.

## Original project

See [Sculta upstream](https://github.com/wrong-nebula/sculta) for installation, general documentation, licensing and project history.
