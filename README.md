# Sculta – Nordic Labels

[![Nordic label regression](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml/badge.svg?branch=feature%2Fnordic-labels&event=push)](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml)

This experimental branch of [hjortholm/sculta](https://github.com/hjortholm/sculta) explores raised lettering on 3D-printable garden markers. The [Nordic example](examples/nordic/nordic.mjs) uses an external TrueType font with Sculta to preserve mixed case and characters such as **æøå ÆØÅ äö ÄÖ**. Glyph coverage depends on the font.

**Try it** with Node.js 22+, `sculta-3d@0.6.0` and a compatible font. From the repository root, replace the font path below with your own.

```sh
node examples/nordic/nordic.mjs /path/to/face.ttf "Purløg"
node examples/nordic/nordic.mjs /path/to/face.ttf --test
```

**Validation** · The workflow checks the example on pushes to this branch. Slicer compatibility and physical print quality still need verification. The single STL describes the raised geometry. Filament changes are configured separately in the slicer.

We aim to contribute independently tested improvements to [upstream Sculta](https://github.com/wrong-nebula/sculta).
