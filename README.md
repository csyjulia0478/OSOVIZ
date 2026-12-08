# Osoviz

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](CHANGELOG.md)

## 1. Introduction and Purpose

**Osoviz** is a web-based chart builder for creators who provide visual materials to people with color vision deficiency (CVD), low vision, or blindness.

### The Problem

Making a chart that these readers can use is hard, because the creator has to think about three things at once:

| What to Consider | What Goes Wrong If It Is Missed |
| -- | -- |
| **Color vision deficiency** | Two series in confusable colors (for example, red and green) look the same, so the reader cannot tell which line or bar is which. |
| **Brightness contrast** | Light colors fade into a white background, so small marks and thin lines disappear for readers with low vision. |
| **Graph information** | The meaning of a chart lives in the image. A blind reader using a screen reader gets nothing from the picture itself. |

Most creators are not color or accessibility experts, so charts are often made without these in mind, and these readers cannot read or understand them accurately. Red-green color blindness alone affects as many as 8% of men and 0.5% of women of Northern European ancestry ([Wong, 2011](https://doi.org/10.1038/nmeth.1618)).

### Our Solution

Osoviz builds the three answers into chart generation:

| Problem | Osoviz Feature |
| -- | -- |
| Color vision deficiency | **CVD-safe palettes**, offered only for the color vision types their published sources support |
| Brightness contrast | **High contrast settings** (patterns, line styles, marker shapes, dark outlines, value labels) and a **contrast check** against the WCAG 3:1 guideline |
| Graph information | **Graph summaries**: a one-sentence summary attached to the chart for screen readers, key statistics in the Description tab, and a value table for each series under More Details |

The creator only enters data and chooses a chart type and the audience's color vision type. Osoviz draws the chart, and the result can be downloaded as a PNG image.

## 2. Live Site and Screenshots

**Live site:** https://csyjulia0478.github.io/OSOVIZ/

![Generate page showing a line chart of monthly library visitors for three branches](docs/images/generate-page.png)

![Line chart in high contrast mode with solid, dashed, and dotted lines, circle, square, and triangle markers, and value labels](docs/images/generate-high-contrast.png)

## 3. Features and What Makes It Different

### Features

| Feature | Description |
| -- | -- |
| Data input | Type into an editable table, paste data from a spreadsheet, or upload a CSV or Excel file |
| Input checks | Marks non-number cells and empty cells, and blocks the next step until errors are fixed |
| Chart types | Bar, Line, Pie, Scatter, Bubble |
| Color vision types | General, Protanopia, Deuteranopia, Tritanopia |
| CVD-safe palettes | Okabe-Ito, Paul Tol Muted, Cividis (filtered by the selected color vision type) |
| Contrast check | Shows the lowest contrast ratio between the palette colors and the white chart background, against the WCAG 3:1 guideline for graphics |
| High contrast mode | Patterns, line styles, marker shapes, bold outlines, and value labels |
| Chart summary | One-sentence summary with maximum, minimum, difference, and average |
| More Details | Chart-specific facts (total, median, change, relationship) and a value table |
| Interaction | Tooltips on hover or tap, and legend items that show or hide a series |
| PNG download | Saves the chart preview as a PNG image |

### What Makes It Different

- **Palettes chosen by source.** Each palette is offered only for the color vision types its published source says it supports.
- **More than color.** High contrast mode adds patterns, line styles, marker shapes, outlines, and value labels, so series can be told apart even in black and white.
- **Text for every chart.** A short summary and a detailed table describe the chart, so screen reader users and readers who cannot see the colors get the same information.
- **Contrast is checked, not assumed.** The Generate page shows how each palette color compares with the WCAG 3:1 guideline and suggests high contrast mode when needed.

## 4. How to Run and Use

### 4-1. Run

- **Online:** Open the live site above. Nothing needs to be installed.
- **Locally:** Clone this repository and open `index.html` through a local server, such as the VS Code **Live Server** extension. Opening the file directly (`file://`) does not work, because the pages use ES modules. An internet connection is needed to load the libraries from the CDN.

```bash
git clone https://github.com/csyjulia0478/OSOVIZ.git
```

### 4-2. Use

1. **Home**: Compare the three chart styles and select **Create a chart**.
2. **Input**: Enter or upload your data. Then choose a chart type and a color vision type, and select **Next**.
3. **Generate**: The chart is drawn automatically.
   - **Colors** tab: choose a palette and check the contrast.
   - **High contrast** tab: turn on high contrast mode.
   - **Description** tab: read the summary and open **More Details**.
4. Select **Generate** to download the chart as a PNG image.

For screenshots, data formats, and error messages, see the [User Guide](docs/UserGuide.md). Sample files are in [`sample-data/`](sample-data/).

### 4-3. Support and Limits

- **Data shape:** The first column holds labels and the other columns hold numbers. The first row holds the column names.
- **Files:** `.csv`, `.xlsx`, `.xls` up to 10 MB. Only the first Excel sheet is read. CSV files can be UTF-8 or EUC-KR.
- **Column use:** There is no column picker yet.
  - Bar and Line draw every value column as a series.
  - Pie uses the first value column (the second column).
  - Scatter: if there are two or more number columns after the first column, the first column is treated as labels. The first of those number columns is X, and each other number column is a Y series.
  - Scatter: if the table has only two number columns and the first column is one of them (for example, `Hours, Score`), the first column is X and the second is Y.
  - Bubble picks X the same way. When there are two or more number columns after X, the last one sets the bubble size. With only X and Y, Y also sets the size, so Y values must be 0 or more.
- **Palettes:** Okabe-Ito has 8 colors, Paul Tol Muted 9, and Cividis 6. Colors repeat after that.
- **Tritanopia:** Only Okabe-Ito is offered, because the other sources do not cover tritanopia.
- **Patterns:** High contrast patterns and marker shapes repeat after 6 series. A notice is shown on the chart.
- **Storage:** Data stays in the browser tab. It is not sent to a server and is cleared when the tab is closed.
- **Internet:** The libraries are loaded from a CDN, so an internet connection is needed.
- **Language:** The interface and summaries are in English.

## 5. Open Source and Tech Stack

| Area | Technology |
| -- | -- |
| Frontend | HTML5, CSS3, JavaScript (ES Modules), no build step |
| Charts | Apache ECharts 5.6.0 |
| Data input | Tabulator 6.3.0, Papa Parse 5.4.1, SheetJS CE 0.20.3 |
| Color | chroma.js 2.4.2 |
| Statistics | simple-statistics 7.8.3 |
| State | `sessionStorage` (shared between pages, cleared when the tab is closed) |
| Deployment | GitHub Pages |

All libraries are loaded from a CDN. See [LICENSES.md](docs/LICENSES.md) for their licenses.

## 6. Project Structure

```
├─ index.html              Home page (intro and style comparison)
├─ input.html              Data input and chart settings
├─ generate.html           Chart preview, palette, high contrast, summary, download
├─ css/
│  ├─ common.css           Colors, fonts, buttons, cards, header and footer (all pages)
│  ├─ index.css            Home page layout
│  ├─ input.css            Input page layout and table styles
│  ├─ generate.css         Generate page layout, tabs, summary area
│  └─ contrast.css         Chart area styles in high contrast mode
├─ js/
│  ├─ state.js             Shared state saved in sessionStorage
│  ├─ dataInput.js         Data table, paste, file upload, input checks
│  ├─ colorSelect.js       Color vision type and palette selection, contrast display
│  ├─ palettes.js          Palette data and lookup functions
│  ├─ colorCheck.js        Contrast ratio check (chroma.js)
│  ├─ chartBuilder.js      Builds the ECharts option (patterns, markers, labels)
│  ├─ generate.js          Draws the chart, tabs, summary area, PNG download
│  ├─ caption.js           Chart summary and More Details (simple-statistics)
│  └─ homeExamples.js      Three example charts on the Home page
├─ sample-data/            Fictional CSV and Excel files for testing
├─ Design/                 Design guides, palette research, mockups, chart icons
├─ docs/                   Contributing rules, user guide, licenses, AI usage
├─ CHANGELOG.md            Changes in each version
└─ LICENSE                 MIT License
```

### How Data Flows

```
input.html                         generate.html
dataInput.js  ──┐                  ┌── colorSelect.js (paletteId)
colorSelect.js ─┼─► state.js ──────┤
(cvdType)       │  (sessionStorage)└── generate.js
chart type   ───┘                        ├─ palettes.js   → colors
                                         ├─ chartBuilder.js → ECharts option
                                         ├─ caption.js    → summary (reads the option)
                                         └─ ECharts       → chart, PNG
```

The summary is made from the chart option itself, so the text always matches what is drawn.

## 7. Team and Contributions

| Role | Name | Main Work |
| -- | -- | -- |
| 1 · PM, Git & Integration | 조서연 | Registered the functional and non-functional requirements as GitHub Issues and wrote the completion criteria for each feature. Set up the repository, branch rules, and PR template, reviewed and merged PRs, resolved conflicts, and deployed to GitHub Pages. Wrote `state.js` (data shared between pages) and `generate.js` (combines the chart, colors, high contrast, and summary, FR-07). Tested every combination of chart type × color vision type × high contrast and checked browser support (NFR-01). |
| 2 · UI & Design | 강현지 | Defined the design guide (colors, fonts, spacing, buttons, inputs, cards) and three screen mockups. Defined the high contrast rules (patterns, border widths, value label sizes) and wrote `contrast.css`. Designed the caption, tooltip, and highlight, the five chart type icons, and the error messages. Checked visual accessibility (4.5:1 text contrast, text size, focus indicators). |
| 3 · Frontend (HTML/CSS) | 김예현 | Built the markup of the three pages, `common.css`, and the Home page. Built the chart type options, color vision radios, palette dropdown, and upload area. Applied the common CSS to all pages and made the data input table responsive. |
| 4 · Frontend (JavaScript), Charts | 양다솜 | Built the five ECharts chart types in `chartBuilder.js` (bar, line, pie, scatter, bubble) and applied the high contrast rules (patterns, borders, value labels). Added data checks and messages for each chart type, multi-series handling, and chart interaction: tooltips, highlight, and legend toggle (FR-12). |
| 5 · Frontend (JavaScript), Data Input | 김민혜 | Built the data table in `dataInput.js` with Tabulator: adding and deleting rows and columns, renaming columns, number checks, empty cell warnings, and saving to state. Added paste with Papa Parse, CSV and Excel upload with SheetJS (FR-09), and upload error handling (empty sheet, non-number values, large files). |
| 6 · Content & Data | 조수민 | Researched CVD-safe palettes by color vision type with sources and wrote `palettes.js`. Built color vision type selection (FR-03), palettes by type (FR-04), and the chroma.js contrast check (`colorSelect.js`, `colorCheck.js`). Wrote the chart summary and "More Details" with simple-statistics (`caption.js`, FR-10, FR-11), the sample data, and the project documents. |

### Key Pull Requests and Issues

| Name | Key Pull Requests | Key Issues |
| -- | -- | -- |
| 조서연 | [#18](https://github.com/csyjulia0478/OSOVIZ/pull/18) Shared state (`state.js`) · [#44](https://github.com/csyjulia0478/OSOVIZ/pull/44) `generate.js` · [#78](https://github.com/csyjulia0478/OSOVIZ/pull/78) Generate page layout and PNG download | [#64](https://github.com/csyjulia0478/OSOVIZ/issues/64) Generate page integration test · [#77](https://github.com/csyjulia0478/OSOVIZ/issues/77) Generate page layout |
| 강현지 | [#24](https://github.com/csyjulia0478/OSOVIZ/pull/24) Design guide · [#30](https://github.com/csyjulia0478/OSOVIZ/pull/30) High contrast rules · [#35](https://github.com/csyjulia0478/OSOVIZ/pull/35) High contrast CSS · [#67](https://github.com/csyjulia0478/OSOVIZ/pull/67) Chart icons and error design | [#23](https://github.com/csyjulia0478/OSOVIZ/issues/23) Design guide · [#29](https://github.com/csyjulia0478/OSOVIZ/issues/29) High contrast rules |
| 김예현 | [#16](https://github.com/csyjulia0478/OSOVIZ/pull/16) Basic page screens · [#27](https://github.com/csyjulia0478/OSOVIZ/pull/27) Common CSS for all pages · [#57](https://github.com/csyjulia0478/OSOVIZ/pull/57) Responsive data table | [#25](https://github.com/csyjulia0478/OSOVIZ/issues/25) Common CSS · [#53](https://github.com/csyjulia0478/OSOVIZ/issues/53) Responsive data table |
| 양다솜 | [#22](https://github.com/csyjulia0478/OSOVIZ/pull/22) ECharts setup and chart option structure · [#37](https://github.com/csyjulia0478/OSOVIZ/pull/37) Five chart types · [#73](https://github.com/csyjulia0478/OSOVIZ/pull/73) Chart data checks, tooltip, highlight, legend · [#81](https://github.com/csyjulia0478/OSOVIZ/pull/81) Input and Home refactoring | [#36](https://github.com/csyjulia0478/OSOVIZ/issues/36) Five chart types · [#76](https://github.com/csyjulia0478/OSOVIZ/issues/76) Charts other than bar not drawn · [#85](https://github.com/csyjulia0478/OSOVIZ/issues/85) Duplicate error messages |
| 김민혜 | [#28](https://github.com/csyjulia0478/OSOVIZ/pull/28) Tabulator data table, checks, saving · [#70](https://github.com/csyjulia0478/OSOVIZ/pull/70) Paste and file upload | [#26](https://github.com/csyjulia0478/OSOVIZ/issues/26) Data table and file upload |
| 조수민 | [#39](https://github.com/csyjulia0478/OSOVIZ/pull/39) Color vision type and palettes · [#46](https://github.com/csyjulia0478/OSOVIZ/pull/46) Contrast check · [#66](https://github.com/csyjulia0478/OSOVIZ/pull/66) Chart summary · [#75](https://github.com/csyjulia0478/OSOVIZ/pull/75) More Details · [#86](https://github.com/csyjulia0478/OSOVIZ/pull/86) Project documents | [#38](https://github.com/csyjulia0478/OSOVIZ/issues/38) Color vision type and palettes · [#65](https://github.com/csyjulia0478/OSOVIZ/issues/65) Chart summary · [#74](https://github.com/csyjulia0478/OSOVIZ/issues/74) More Details |

### Final Phase Roles

| Name | Role |
| -- | -- |
| 조서연 | Code refactoring, debugging, and cleanup |
| 양다솜 | Code refactoring, debugging, and cleanup |
| 조수민 | Documentation (README, user guide, licenses) |
| 김예현 | Presentation script and presenting |
| 강현지 | Presentation slides |
| 김민혜 | Demo video |

## 8. Documents and Contributing

### How to Contribute

1. Open an issue with a template. The title follows `[Type] Task Description`, for example `[Feat] Implement chart generation`.
2. Create a branch from the latest `main`: `type/#issue-number-description` (for example `feat/#12-chart-generation`).
3. Commit with `[type/#issue-number] Description` (for example `[feat/#12] Implement chart generation`).
4. Open a pull request with the PR template and `Closes #12`. At least one team member must approve before merging.
5. Review comments use the Pn rule (`P1` must be fixed … `P5` minor suggestion).

Check that your change works through a local server before requesting a review.

See the [Contributing Guide](docs/CONTRIBUTING.md) for the full rules.

### Documents

| Document | Contents |
| -- | -- |
| [User Guide](docs/UserGuide.md) | How to use each page, data formats, error messages |
| [Contributing](docs/CONTRIBUTING.md) | Issue, branch, commit, PR, code review, and release rules |
| [Changelog](CHANGELOG.md) | Changes in each version |
| [Licenses](docs/LICENSES.md) | Open source libraries and palette sources |
| [AI Usage](docs/AI-Usage.md) | How the team used AI tools |
| [Design Guide](Design/DesignGuide.md) | Colors, fonts, spacing, components |
| [Detail Design Guide](Design/DetailDesignGuide.md) | Tooltip, highlight, legend, summary area, chart icons |
| [Error Design Guide](Design/ErrorDesignGuide.md) | Error, warning, and status messages |
| [High Contrast Guide](Design/HighContrastGuide.md) | Patterns, line styles, markers, labels |
| [Palette Research](Design/PaletteResearch.md) | Palette selection rule and sources |

## 9. License

Osoviz is released under the [MIT License](LICENSE). Copyright (c) 2026 Team Osoli.

The open source libraries used by Osoviz keep their own licenses (Apache-2.0, MIT, BSD-3-Clause, ISC). See [LICENSES.md](docs/LICENSES.md) for each library, its copyright notice, and the sources of the color palettes.
