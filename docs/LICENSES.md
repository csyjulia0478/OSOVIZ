# Open Source Licenses

Osoviz itself is released under the [MIT License](../LICENSE).

This document lists the open source libraries Osoviz uses and the sources of its color palettes. All libraries are loaded from a CDN when a page opens. The project does not copy or change their source files.

## 1. Libraries

| Library | Version | Loaded In / Used By | Purpose | License | Source |
| -- | -- | -- | -- | -- | -- |
| Apache ECharts | 5.6.0 | `index.html`, `generate.html` / `js/generate.js`, `js/homeExamples.js` | Draws the charts, tooltips, legend, and PNG download | Apache-2.0 (includes d3.js code under BSD-3-Clause) | https://github.com/apache/echarts |
| Tabulator | 6.3.0 | `input.html` / `js/dataInput.js` | Editable data table | MIT | https://github.com/olifolkerd/tabulator |
| Papa Parse | 5.4.1 | `input.html` / `js/dataInput.js` | Reads pasted spreadsheet data | MIT | https://github.com/mholt/PapaParse |
| SheetJS Community Edition | 0.20.3 | `input.html` / `js/dataInput.js` | Reads uploaded CSV and Excel files | Apache-2.0 | https://git.sheetjs.com/sheetjs/sheetjs |
| chroma.js | 2.4.2 | `generate.html` / `js/colorCheck.js` | Contrast ratio between each palette color and the white background | BSD-3-Clause and Apache-2.0 | https://github.com/gka/chroma.js |
| simple-statistics | 7.8.3 | imported by `js/caption.js` | Max, min, mean, median, sum, and correlation for the summary | ISC | https://github.com/simple-statistics/simple-statistics |

CDN addresses:

- ECharts: `https://cdn.jsdelivr.net/npm/echarts@5.6.0/dist/echarts.min.js`
- Tabulator: `https://cdn.jsdelivr.net/npm/tabulator-tables@6.3.0/dist/js/tabulator.min.js` (and `tabulator.min.css`)
- Papa Parse: `https://cdn.jsdelivr.net/npm/papaparse@5.4.1/papaparse.min.js`
- SheetJS: `https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js`
- chroma.js: `https://cdn.jsdelivr.net/npm/chroma-js@2.4.2/chroma.min.js`
- simple-statistics: `https://cdn.jsdelivr.net/npm/simple-statistics@7.8.3/+esm`

## 2. Notices

### Apache ECharts (Apache-2.0)

```
Apache ECharts
Copyright 2017-2024 The Apache Software Foundation

This product includes software developed at
The Apache Software Foundation (https://www.apache.org/).
```

The full NOTICE file is in the ECharts repository.

ECharts includes some code from [d3.js](https://github.com/d3/d3) under the BSD-3-Clause license (tree, treemap, and graph layouts and number utilities). See the ECharts 5.6.0 license file for d3: https://github.com/apache/echarts/blob/5.6.0/licenses/LICENSE-d3

### SheetJS Community Edition (Apache-2.0)

```
SheetJS Community Edition -- https://sheetjs.com/

Copyright (C) 2012-present   SheetJS LLC

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

SheetJS asks projects to include this notice. See https://docs.sheetjs.com/docs/miscellany/license

### Tabulator (MIT)

```
The MIT License (MIT)
Copyright (c) 2015-2024 Oli Folkerd
```

### Papa Parse (MIT)

```
Copyright (c) 2015 Matthew Holt
```

### chroma.js (BSD-3-Clause and Apache-2.0)

```
chroma.js - JavaScript library for color conversions
Copyright (c) 2011-2019, Gregor Aisch
```

chroma.js includes ColorBrewer colors, which are under the Apache License 2.0:

```
Copyright (c) 2002 Cynthia Brewer, Mark Harrower, and The Pennsylvania State University.
```

Osoviz does not use the ColorBrewer scales.

### simple-statistics (ISC)

```
Copyright (c) 2014, Tom MacWright
```

## 3. License Summary

| License | What It Allows | What It Requires |
| -- | -- | -- |
| MIT | Use, change, and share, including in commercial work | Keep the copyright and license notice |
| ISC | Same as MIT | Keep the copyright and license notice |
| BSD-3-Clause | Same as MIT | Keep the notice, and do not use the author's name to promote the project |
| Apache-2.0 | Same as MIT, plus a patent grant | Keep the license and NOTICE, and mark any changed files |

Full license texts:

- MIT: https://opensource.org/license/mit
- ISC: https://opensource.org/license/isc-license-txt
- BSD-3-Clause: https://opensource.org/license/bsd-3-clause
- Apache-2.0: https://www.apache.org/licenses/LICENSE-2.0

## 4. Color Palettes (References)

The palettes are not software libraries, so they have no software license. They are color values taken from published research, used in `js/palettes.js`, and credited here as references. See [PaletteResearch.md](../Design/PaletteResearch.md) for the selection reasons.

| Palette | Source |
| -- | -- |
| Okabe-Ito | Okabe, M., & Ito, K. (2008). *Color Universal Design (CUD).* https://jfly.uni-koeln.de/color |
| Paul Tol Muted | Tol, P. (2021). *Colour Schemes* (SRON/EPS/TN/09-002). https://personal.sron.nl/~pault/ |
| Cividis | Nuñez, J. R., Anderton, C. R., & Renslow, R. S. (2018). *PLOS ONE, 13*(7), e0199239. https://doi.org/10.1371/journal.pone.0199239 |

## 5. Other Resources

- **Fonts:** System fonts only (Segoe UI, system-ui, Apple SD Gothic Neo, Malgun Gothic). No font files are loaded.
- **Sample data:** The files in `sample-data/` are fictional data made by the team.
