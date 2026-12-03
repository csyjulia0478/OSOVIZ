# Osoviz Error Design Guide

## Basic Rules
- Error messages will appear inline, right near the area that caused it, so users can fix the problem without leaving the page.
- Never use color alone. Every error has **color + icon + a text label.**


## 1. Message Levels

| Level | When | Color | Icon + Label | ARIA | Example |
| -- | -- | -- | -- | -- | -- |
| Error | cannot continued until it is fixed | #8B1A2B | ⊗ + "Error:" | role="alert" | A number cell contains text |
| Warning | can continue, but the result may not be what they expected | #111111 | ⚠ + "Warning:" | role="status" | A cell is empty |
| Status | Neutral informatino or a hint about the next step | #333333 | None | role="status" | "Chart generated." |
| Empty state | Nothing to show yet | #333333 | None | role="status" | No data on the Generate page |

- **⊗ for errors only, ⚠  for warnings only.** Two icons are never mixed.
- **Warning has no new color.** The ⚠ icon and the bold "Warning:" label carry the meaning, so no extra palette color is needed.
- Error color #8B1A2B has 9.2:1 contrast on white and 7.96:1 on the card surface #EAEFF5 (WCAG AA text 4.5:1).
- **The status level is needed** to deliver the result of the user's action through a screen reader.



## 2. Visual Rules

| Type | Normal Mode | 
| -- | -- |
| Message Text | 0.875rem, line-height 1.6 |
| Icon + label | Before the message: icon (`⊗` / `⚠`) + bold label (`Error:` / `Warning:`) |
| Input Box with an Error | border 2px solid #8B1A2B + aria-invalid="true" |
| Table Cell with an Error | text #8B1A2B, bold + inset 2px #8B1A2B border + `⊗` before the value |
| Empty Table Cell | (empty) in italic #333333, so it never looks like real data |
| Position | Message text: Directly below the related area(file input, table, or the Generate buttons) / Cell marker (⊗ + border): inside the cell itself. |
| Length | At most 6 lines. If more, summarize it as "... and N more" |

- The error message does not take space when empty.
- When the user presses a button that is blocked by an error (ex. Next), focus moves to the error message so screen reader users hear it right aways.


### 2-1. Where To Put Label and Icon

| Part | Added in | Rule |
| -- | -- | -- |
| Icon (`⊗` / `⚠`) | CSS | Decoration only |
| Label (`Error:` / `Warning:`) | JS | Added **once**, at the start of the message area |
| Message text | JS | One short line per problem |

- The label is real text, not CSS, so screen readers always read it and it is copied with the message.
- Status messages have no icon and no label.


## 3. Message Rules
1. **Say what happend, then how to fix it.** ex. `Row 3, "Sales" : "abc" is not a number. Enter a number or leave it empty. `
  - This is for users who use screen reader, that cannot detect where the wrong data is directly.

2. **Point to the exact place**: Use the row number and the column name correctly.

3. **Plain words**: No developer terms such as module, undefined, or ECharts for better accessibility.

4. **Write "Error:" or "Warning:" only once**, at the start of the message area. When there are several problems, write **one short line per problem below it** without repeating the label. (Where to put is on above, 2-1.)
ex. `⊗ Error: Please fix these problems before continuing: / Row 3, "Sales": "abc" is not a number. / Row 5, "Cost": "-" is not a number.`

5. If the problem is on other page, say where. ex. `Go Back to Data Input and ...`



## 4. Message List

### 4-1. Input - File Upload

| Situation | Level | Message |
| -- | -- | -- |
| File type is not CSV or EXCEL | Error | Choose a CSV or EXCEL file. (.csv, .xlsx, .xls). |
| The sheet is empty | Error | The file has no data. Choose a file with at least two columns and one row. |
| A value column has text | Error | Row 4, "Sales": "abc" is not a number. Fix the file or edit the table below. |
| The file is too large | Error | The file is too large. Use a file under 10MB or fewer rows. |
| The file cannot be read | Error | The file could not be opened. It may be damaged. Check it on your computer, save it, and upload it again. |
| Upload succeeded | Status	| "sales.csv" loaded: 12 rows, 3 columns. |


### 4-2. Input - Data Table

| Situation | Level | Message |
| -- | -- | -- |
| A value cell is not a number | Error | Row 3, "Sales": "abc" is not a number. |
| Only one column | Error | Add at least one number column. |
| No data at all | Error | Enter at least one row of data. |
| Empty cells | Warning | Some cells are empty and it will be left blank in the chart: row 2 "Sales", row 5 "Cost". |
| User try to delete rows with nothing checked | Status | Check the rows you want to delete first. |
| User try to delete column with nothing clicked | Status | Click a cell in the column you want to delete first. |
| User try to delete the label column | Status | The first column(labels) cannot be deleted. |


### 4-3. Generate
| Situation | Level | Message |
| -- | -- | -- |
| No data yet | Empty state | No data yet. Go back to Data Input to enter or upload data. |
| Pie chart with negative values | Error | Pie charts cannot show negative values. Go back to Data Input and change them, or choose another chart type. |
| Pie chart with more than one value column | Error | Pie charts use one value column. Choose one column, or choose another chart type. |
| Pie chart where every value is 0 | Error | Pie charts cannot show data when every value is 0. Go back to Data Input and change them, or choose another chart type. |
| Bubble chart with negative values | Error | Bubble charts cannot show negative values. Go back to Data Input and change them, or choose another chart type. |
| No numeric data in the selected columns | Error | The selected columns have no numbers. Go back to Data Input and change them, or choose other columns. |
| The chart library failed to load | Error | The chart could not load. Check your internet connection and refresh the page. | 
| Palette failed to load (the chart is drawn with the default colors) | Warning | The selected palette could not load, so the chart uses the default colors. Refresh the page to try again. |
| Chart created | Status | Chart generated. |

- These tables show the main cases only. For any other cases, write the message in the same pattern: `[What cannot be done]. [How to fix it], or [another option].`
  - Ex. Line charts cannot show text values. Go back to Data Input and change them, or choose another chart type.


## 5. Etc
- 4-1's (size limit) : should be filled!
