# Sculta – Independent Fork

This is a personal development fork of [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta) for practical experiments in AI-assisted 3D modelling and printing.

## In development

The work below lives on [feature/nordic-labels](https://github.com/hjortholm/sculta/tree/feature/nordic-labels). It has not been merged into main.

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
