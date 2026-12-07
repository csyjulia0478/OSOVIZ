# Changelog

All notable changes to Osoviz are recorded in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-09

First public release.

### Added

- Home page with an introduction and three example charts that compare basic colors, a color vision palette, and high contrast patterns.
- Data input with an editable table: add and delete rows and columns, and rename column headings.
- Paste from a spreadsheet to replace the whole table.
- CSV and Excel (`.csv`, `.xlsx`, `.xls`) upload up to 10 MB, reading the first sheet. CSV files in UTF-8 or EUC-KR are supported.
- Input checks that mark non-number cells and empty cells, and keep the user on the Input page until errors are fixed.
- Five chart types: Bar, Line, Pie, Scatter, and Bubble.
- Color vision type selection: General, Protanopia, Deuteranopia, and Tritanopia.
- Three CVD-safe palettes (Okabe-Ito, Paul Tol Muted, Cividis), offered only for the color vision types their sources support.
- Contrast check that shows the lowest contrast ratio between the palette colors and the white chart background.
- High contrast mode with patterns, line styles, marker shapes, bold outlines, and value labels.
- Chart summary with maximum, minimum, difference, and average, and a "More Details" section with chart-specific facts and a value table.
- Tooltips, and a legend that shows or hides each series.
- PNG download of the chart.
- Fictional sample data in `sample-data/` (CSV and Excel).

### Docs

- README with the purpose, how to run and use the site, screenshots, contributing, and license.
- Contributing guide, user guide, open source license list, and AI usage statement in `docs/`.
- Design guide, detail design guide, error design guide, high contrast guide, and palette research in `Design/`.
- MIT License.

[1.0.0]: https://github.com/csyjulia0478/osoli-team-homepage/releases/tag/v1.0.0
