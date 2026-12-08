# Osoviz Error Design Guide

## Basic Rules
- Error messages appear inline, right near the area that caused them, so users can fix the problem without leaving the page.
- Never use color alone. Every error has **color + icon + a text label.**


## 1. Message Levels

| Level | When | Color | Icon + Label | ARIA | Example |
| -- | -- | -- | -- | -- | -- |
| Error | Cannot continue until it is fixed | #8B1A2B | ⊗ + "Error:" | role="alert" | A number cell contains text |
| Warning | Can continue, but the result may not be what the user expected | #111111 | ⚠ + "Warning:" | role="status" | A cell is empty |
| Status | Neutral information or a hint about the next step | #333333 | None | role="status" | "Bar chart generated." |
| Empty state | Nothing to show yet | #333333 | None | role="status" | No data on the Generate page |

- **⊗ for errors only, ⚠ for warnings only.** The two icons are never mixed.
- **Warning has no new color.** The ⚠ icon and the bold "Warning:" label carry the meaning, so no extra palette color is needed.
- Error color #8B1A2B has 9.2:1 contrast on white, 7.96:1 on #EAEFF5, and 8.73:1 on the error box background #FFF7F8 (WCAG AA text 4.5:1).
- **The status level is needed** to deliver the result of the user's action through a screen reader.



## 2. Visual Rules

| Type | Style |
| -- | -- |
| Message Text | 1rem, line-height 1.5 to 1.7 |
| Error Box | background #FFF7F8, border 1px solid #DEB8C0, radius 10px, padding 14px 16px |
| Icon + label | Before the message: icon (`⊗` / `⚠`) + bold label (`Error:` / `Warning:`) |
| Input Box with an Error | border 2px solid #8B1A2B + `aria-invalid="true"` |
| Table Cell with an Error | text #8B1A2B, bold + inset 2px #8B1A2B border + `⊗` before the value |
| Empty Table Cell | "(empty)" in #526779, so it never looks like real data |
| Position | Message text: directly below the related area (file upload area, data table, or Chart Preview title) / Cell marker (⊗ + border): inside the cell itself |
| Length | At most 6 lines. If more, the rest is summarized as "… and N more" |

- An empty message takes no space.
- When the user presses a button that is blocked by an error (**Next**, or **Generate** when the download fails), focus moves to the error message so screen reader users hear it right away.


### 2-1. Where the Label and Icon Are Added

| Page | Icon | Label | Message Text |
| -- | -- | -- | -- |
| Input | CSS (`::before`) | JS, as real text (`<strong>Error: </strong>`), once at the start | JS, one line per problem |
| Generate | CSS (`::before`, "⊗ Error: ") | CSS (`::before`) | JS |

- On the Input page, the label is real text, so screen readers always read it and it is copied with the message.
- On the Generate page, the label comes from CSS. Most screen readers read CSS text, but it is not copied with the message.
- Status messages have no icon and no label.


## 3. Message Rules
1. **Say what happened, then how to fix it.** ex. `Row 3, "Sales": "abc" is not a number. Enter a number or leave it empty.`
   - Screen reader users cannot see where the wrong data is, so the message must say it.

2. **Point to the exact place**: Use the row number and the column name.

3. **Plain words**: No developer terms such as module, undefined, or ECharts.

4. **Write "Error:" or "Warning:" only once**, at the start of the message area. When there are several problems, write **one short line per problem below it** without repeating the label.
   ex. `⊗ Error: / Row 3, "Sales": "abc" is not a number. Enter a number or leave it empty. / Row 5, "Cost": "-" is not a number. Enter a number or leave it empty.`

5. If the problem is on another page, say where. ex. `Enter data on the Input page to generate a chart.`



## 4. Message List

The messages below are the ones used in the code (`js/dataInput.js`, `js/chartBuilder.js`, `js/generate.js`).

### 4-1. Input - File Upload

Shown below the file upload area.

| Situation | Level | Message |
| -- | -- | -- |
| File type is not CSV or Excel | Error | Only .csv, .xlsx and .xls files are supported. |
| The file is 0 bytes | Error | The file is empty. Choose a file with headings and at least one data row. |
| The file is over 10 MB | Error | The file is too large. The limit is 10 MB. |
| The first sheet is empty | Error | The first sheet is empty. |
| Only a header row, no data | Error | No data rows were found below the header row. The current table was not changed. |
| Only one column | Error | At least 2 columns are needed (a label column and a number column). |
| The file cannot be read (damaged, password) | Error | The file could not be read. Open it on your computer, save a new copy, and try again. |
| SheetJS did not load | Error | The file reader did not load. Reload the page and try again. |
| Reading | Status | Loading the file… |
| Loaded without problems | Status | "sales.csv" was loaded. Check the table, then choose Next. |
| Loaded with problems in the values | Status | "sales.csv" was loaded, with issues. Check the messages below the table. |

- Problems in the values (text in a number column, empty cells) do not block the upload. They are shown below the table so the user can fix them there.
- If the table already has data, the browser asks "Replace the current table with the new data?" first.


### 4-2. Input - Paste

| Situation | Level | Message |
| -- | -- | -- |
| Clipboard is empty | None | No message. The empty paste is ignored and the current table is kept. |
| The text cannot be parsed | Error | The pasted data could not be read correctly. The current table was not changed. (+ one line per problem) |
| Papa Parse did not load | Error | The paste reader did not load. Reload the page or type directly into the table. |
| Pasted | Status | Pasted data was loaded. Check the table, then choose Next. |


### 4-3. Input - Data Table

Shown below the table.

| Situation | Level | Message |
| -- | -- | -- |
| A value cell is not a number | Error | Row 3, "Sales": "abc" is not a number. Enter a number or leave it empty. |
| Only one column | Error | At least one number column is required. |
| No data at all | Error | Enter a row of data or upload a file. |
| No number in any value column | Error | Enter at least one numeric value in a value column. |
| Empty cells | Warning | Row 2, "Sales" is empty. |
| Delete rows with nothing checked | Status | Check the rows you want to delete first. |
| All rows deleted | Status | Click Add row to start entering data. |
| Delete column with nothing clicked | Status | Click a cell in the column you want to delete first. |
| Delete the label column | Status | The first column (labels) cannot be deleted. |
| Delete the last number column | Status | At least one number column must remain. |
| Tabulator did not load | Error | The table editor did not load. Check your connection and reload the page. |


### 4-4. Generate

Errors are shown below the "Chart Preview" title. Status messages are shown in the notice box below the chart.

| Situation | Level | Message |
| -- | -- | -- |
| No data yet | Empty state | Enter data on the Input page to generate a chart. |
| Drawing | Status | Generating chart... |
| Chart created | Status | Bar chart generated. (the chart type changes) |
| Pie chart with negative values | Error | Pie charts require non-negative values. |
| Pie chart where every value is 0 | Error | A pie chart needs at least one positive value. |
| Scatter or bubble with fewer than two number columns | Error | Scatter and bubble charts need two numeric columns for X and Y. |
| Scatter or bubble with no complete X–Y pair | Error | Select numeric X and Y columns with at least one complete pair. |
| Bubble chart with negative sizes | Error | Bubble sizes must be non-negative. |
| Bubble chart with no complete X, Y, size row | Error | A bubble chart needs one row with numeric X, Y and size values. |
| No numbers in the value columns | Error | The selected value columns contain no numeric data. |
| ECharts did not load | Error | The chart library could not load. Check your internet connection and refresh the page. |
| PNG download started | Status | PNG download started. |
| PNG download failed | Error | The chart could not be downloaded. Try again. |

- For any new case, write the message in the same pattern: `[What cannot be done]. [How to fix it], or [another option].`
  - ex. Line charts cannot show text values. Go back to Data Input and change them, or choose another chart type.


## 5. Not Yet Matched

These parts of the earlier plan are not in the code yet.

- The Generate page errors say what is wrong, but most do not say how to fix it (for example, "Go back to Data Input and change them, or choose another chart type.").
- When the selected palette cannot be loaded, the chart quietly uses the default colors. No warning is shown.
- A pie chart with more than one value column is not an error. It uses the first value column.
