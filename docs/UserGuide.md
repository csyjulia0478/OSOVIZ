# Osoviz User Guide

This guide explains how to make a chart with Osoviz, step by step.

Osoviz has three pages: **Home**, **Input**, and **Generate**. Your data and settings are kept while you move between pages in the same browser tab. They are cleared when you close the tab.

## 1. Home

![Home page with the introduction and three example charts comparing basic colors, a color vision palette, and high contrast patterns](images/home.png)

The Home page shows the same data in three styles:

- **Basic colors**: two similar colors that are hard to tell apart.
- **Color vision palette**: the Okabe-Ito palette.
- **High contrast with patterns**: patterns and value labels added.

Select **Create a chart** to go to the Input page.

## 2. Input: Enter Your Data

![Data table with Add row, Delete selected rows, Add column, and Delete selected column buttons, filled with commute survey data](images/input-table.png)

### 2-1. Data Format

| Row / Column | What to Put |
| -- | -- |
| First row | Column names (headings) |
| First column | Labels, such as months or product names |
| Other columns | Numbers |

Example:

| Month | Main | East |
| -- | -- | -- |
| Jan | 1840 | 920 |
| Feb | 1710 | 880 |

- Numbers can include a thousands separator (`1,234`) or a percent sign (`12%`). `12%` is read as `12`.
- An empty cell is allowed. It is left blank in the chart.

### 2-2. Three Ways to Enter Data

**1) Type into the table**

- Select a cell and type. Double-click a column heading to rename it.
- **Add row** / **Add column**: adds an empty row or column.
- **Delete selected rows**: check the boxes on the left of the rows first.
- **Delete selected column**: click a cell in the column first. The first column (labels) cannot be deleted, and at least one number column must remain.

**2) Paste from a spreadsheet**

Copy cells in Excel or Google Sheets, click outside any editing field on the Input page, and press `Ctrl+V` (`Cmd+V` on Mac). The pasted data replaces the whole table, and its first row becomes the column names.

**3) Upload a file**

![File upload area after loading a CSV file, with the loaded message below](images/input-upload.png)

Select **Choose a CSV or Excel file**.

- Supported files: `.csv`, `.xlsx`, `.xls`, up to 10 MB.
- Only the first sheet of an Excel file is read.
- CSV files saved as UTF-8 or EUC-KR (Korean Excel) are both read correctly.

If the table already has data, Osoviz asks before replacing it.

### 2-3. Sample Data

Fictional sample files are in the [`sample-data`](../sample-data/) folder of this repository. Open a file on GitHub and select **Download raw file** to save it.

| File | Columns | Good For |
| -- | -- | -- |
| `commute-survey` | Commute, Students | Bar, Pie |
| `library-visitors` | Month, Main, East, West | Line, Bar with several series |
| `study-hours` | Student, Study Hours, Score | Scatter |
| `product-sales` | Product, Price, Rating, Units Sold | Bubble |
| `invalid-data` | Commute, Students | Trying the error messages |

Each file comes as `.csv` and `.xlsx`.

## 3. Input: Choose Chart Settings

![Chart settings with Bar selected as the chart type and General selected as the color vision type](images/input-settings.png)

### 3-1. Chart Type

When you select a chart type, a short guide shows which data it needs.

| Chart | Use It To | Data It Needs |
| -- | -- | -- |
| Bar | Compare categories | Labels, then one or more number columns |
| Line | Show change over time | Dates or ordered labels, then number columns |
| Pie | Show parts of a whole | Labels and one number column with no negative values |
| Scatter | Explore a relationship | Two number columns (X and Y); a label column can come first if two or more number columns follow it |
| Bubble | Compare position and size | X and Y number columns. A label column and a size column are optional. Without a size column, Y is used as the bubble size, so Y values must be 0 or more. Size values must be 0 or more. |

How columns are used:

- **Bar, Line**: each number column becomes one series.
- **Pie**: only the first value column is used.
- **Scatter**: if two or more number columns follow the first column, the first column is treated as labels, the first of those number columns is X, and each other number column is a Y series. If the table has only two number columns and the first column is one of them (for example, `Hours, Score`), the first column is X and the second is Y.
- **Bubble**: X is chosen the same way. When two or more number columns follow X, the last one sets the bubble size. With only X and Y, Y also sets the size, so Y values must be 0 or more.

### 3-2. Color Vision Type

Choose the color vision of your audience. If you are not sure, choose **General**.

| Type | Meaning | Palettes Offered |
| -- | -- | -- |
| General | General audience | Okabe-Ito, Paul Tol Muted, Cividis |
| Protanopia | Red–green deficiency (red-sensitive cones) | Okabe-Ito, Paul Tol Muted, Cividis |
| Deuteranopia | Red–green deficiency (green-sensitive cones) | Okabe-Ito, Paul Tol Muted, Cividis |
| Tritanopia | Blue–yellow deficiency (blue-sensitive cones) | Okabe-Ito |

Select **Next**. If the table has an error, Osoviz stays on the Input page and moves focus to the error message.

## 4. Generate

![Generate page showing a bar chart of commute survey data with the message Bar chart generated](images/generate.png)

The chart is drawn automatically when the page opens, and redrawn whenever you change a setting.

- **Tooltip**: hover over or tap a chart item to see its value.
- **Legend**: select a legend item to hide or show that series (or pie slice).

The settings are in three tabs. You can move between tabs with the arrow keys.

### 4-1. Colors Tab

![Colors tab with the Okabe-Ito palette selected, eight color swatches, and a contrast check result of 1.32:1](images/generate-colors.png)

- **Select a color palette**: only the palettes for the chosen color vision type are listed. The color swatches and a short note appear below.
- **Contrast Check**: shows the lowest contrast ratio between the palette colors and the white chart background. WCAG recommends at least **3:1** for graphics. If some colors are below 3:1, Osoviz suggests turning on high contrast mode, which adds dark outlines.

| Palette | Colors | Best For |
| -- | -- | -- |
| Okabe-Ito (default) | 8 | Categories, all color vision types |
| Paul Tol Muted | 9 | Many categories, red–green deficiency |
| Cividis | 6 | Ordered values (dark to light), red–green deficiency |

### 4-2. High Contrast Tab

![Line chart in high contrast mode with solid, dashed, and dotted lines, circle, square, and triangle markers, and value labels](images/generate-high-contrast.png)

Check **Enable high contrast**. The palette colors stay the same (only very light line colors are darkened for line charts), and these cues are added:

| Chart | Added Cues |
| -- | -- |
| Bar, Pie | Patterns (solid, diagonal, dots, horizontal, triangles, vertical), outlines, value labels |
| Line | Line styles (solid, dashed, dotted), marker shapes, thicker lines, value labels |
| Scatter | Marker shapes (circle, square, triangle, diamond, …), outlines |
| Bubble | Patterns inside bubbles, outlines |

- Text on the chart becomes 16px. Value labels are bold, on a white box with a dark border.
- With more than 15 points, Scatter and Bubble label only the highest and lowest points.
- Patterns and shapes repeat after 6 series. A notice appears under the chart.

### 4-3. Description Tab

![Description tab with the summary sentence, maximum, minimum, difference, average, and the expanded More Details table](images/generate-description.png)

- **Summary sentence**: the main point of the chart, such as the highest value, the overall change, or the relationship between X and Y.
- **Maximum / Minimum / Difference / Average**: across all values in the chart. Pie charts also show each share.
- **More Details**: opens extra facts and a value table.

| Chart | More Details |
| -- | -- |
| Bar | Items, total, median, items above average, values from highest to lowest |
| Line | The same facts, plus overall change, largest rise, and largest drop |
| Pie | Items, total, median, items above average, each slice's share |
| Scatter, Bubble | Number of points, X and Y range, relationship (correlation), point values (and bubble size range) |

The summary sentence is also attached to the chart, so screen readers read it with the chart. The statistics and More Details are read in the Description tab.

### 4-4. Download the Chart

Select **Generate** to save the chart as a PNG image (`osoviz-[chart type].png`). Series hidden with the legend stay hidden in the image. Tooltips and highlights are not included.

Select **Back to Data Input** to change your data or settings.

## 5. Messages and How to Fix Them

Errors start with **⊗ Error:** and warnings with **⚠ Warning:**.

### 5-1. File Upload

| Message | How to Fix |
| -- | -- |
| Only .csv, .xlsx and .xls files are supported. | Save the file as CSV or Excel. |
| The file is empty. Choose a file with headings and at least one data row. | Choose a file that has data. |
| The file is too large. The limit is 10 MB. | Use a smaller file or fewer rows. |
| The first sheet is empty. | Move the data to the first sheet. |
| No data rows were found below the header row. The current table was not changed. | Add data rows below the column names. |
| At least 2 columns are needed (a label column and a number column). | Add a number column. |
| The file could not be read. Open it on your computer, save a new copy, and try again. | The file may be damaged or password-protected. |

### 5-2. Data Table

| Message | Level | How to Fix |
| -- | -- | -- |
| Row 3, "Sales": "abc" is not a number. Enter a number or leave it empty. | Error | Fix the cell marked with ⊗. |
| Enter a row of data or upload a file. | Error | Enter at least one row. |
| Enter at least one numeric value in a value column. | Error | Add a number. |
| Row 2, "Sales" is empty. | Warning | You can continue. The value is left blank in the chart. |

### 5-3. Generate

| Message | How to Fix |
| -- | -- |
| Enter data on the Input page to generate a chart. | Go back to the Input page and enter data. |
| Pie charts require non-negative values. | Change the negative values, or choose another chart type. |
| A pie chart needs at least one positive value. | Add a value above 0. |
| Scatter and bubble charts need two numeric columns for X and Y. | Add another number column. |
| Bubble sizes must be non-negative. | Change the negative sizes. |
| The selected value columns contain no numeric data. | Add numbers to the value columns. |
| The chart library could not load. Check your internet connection and refresh the page. | Check your internet connection. |
| The chart could not be downloaded. Try again. | Select **Generate** again. |

## 6. Tips

- Keep the number of series at 6 or fewer, so every series has its own pattern or shape.
- Use Cividis only for ordered values (low to high), not for unrelated categories.
- Use the summary sentence as alt text when you put the downloaded image in a document or slide.
