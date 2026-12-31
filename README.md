# Sculta – Nordic Labels

[![Nordic label regression](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml/badge.svg?branch=feature%2Fnordic-labels&event=push)](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml)

This experimental branch of [hjortholm/sculta](https://github.com/hjortholm/sculta) explores raised lettering on 3D-printable garden markers. The [Nordic example](examples/nordic/nordic.mjs) uses an external TrueType font with Sculta to preserve mixed case and characters such as **æøå ÆØÅ äö ÄÖ**. Glyph coverage depends on the font.

**Try it** with Node.js 22+, `sculta-3d@0.6.0` and a compatible font. From the repository root, replace the font path below with your own.

```sh
node examples/nordic/nordic.mjs /path/to/face.ttf "Purløg"
node examples/nordic/nordic.mjs /path/to/face.ttf --test
```

## Geometry and character regression tests

[**Nordic label regression**](https://github.com/hjortholm/sculta/actions/workflows/nordic.yml) runs on pushes to this branch. See the [workflow definition](.github/workflows/nordic.yml) and [test implementation](examples/nordic/nordic.mjs).

### [Job 1 · labels](https://github.com/hjortholm/sculta/blob/feature/nordic-labels/.github/workflows/nordic.yml#L13-L33)

Node.js 22 runs `node nordic.mjs /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf --test`, using DejaVu Sans and the published `sculta-3d@0.6.0` package.

- **Characters** · Generate markers for `Purløg`, `Blåbær`, `Ærø`, `Åland`, `ÄÖäö`, `ÞðÐþ` and `ČĐŊŠŦŽ`. Verify that precomposed Å and A plus a combining ring produce identical STL bytes. Isolate case with Timian/TIMIAN and Purløg/PURLØG, and spelling with Purløg/Purlog. With the CI font (DejaVuSans.ttf), check the measured width and height of each of æøåÆØÅ against reference values to catch missing or substituted glyphs.
- **Geometry** · Reject approximate booleans, open meshes, inconsistent winding, non-manifold edges or vertices and degenerate faces. Each completed marker must have one connected component and measure 80 × 116 × 3.2 mm (±0.001 mm). The STL must contain absolute Z heights of 0, 2.4 and 3.2 mm when rounded to two decimals.
- **Input validation** · Check 40 versus 41 characters before layout, the inclusive 74 × 26 mm fit boundary, and seven versus eight W characters with DejaVu Sans. Require byte-identical raised STLs on repeated generation of Purløg. Reject an overwide label, empty input, an embedded double quote and an unsupported snowman character.
- **Pass criteria** · Require seven successful marker cases and one summary line for the remaining assertions. Warnings, deprecations or explicit FAIL lines in test output fail the job.

### [Job 2 · review](https://github.com/hjortholm/sculta/blob/feature/nordic-labels/.github/workflows/nordic.yml#L34-L67)

Check the preceding job result and GitHub check annotations. Fail on warnings, errors, missing results or incomplete coverage of the results page. This job reviews CI evidence. The geometry assertions run in `labels`.

## Limitations

These checks exercise the example against the published package. They do not verify individual glyph appearance, slicer behaviour, filament assignment or physical print quality. Configure filament changes separately for the single STL.

We aim to contribute independently tested improvements to [upstream Sculta](https://github.com/wrong-nebula/sculta).
