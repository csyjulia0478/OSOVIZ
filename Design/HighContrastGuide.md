# Osoviz High Contrast Guide

## 1. How High Contrast Mode Helps People Understand Charts

When the user turns on high contrast mode (Generate page → **High contrast** tab), the chart gets **extra visual cues** on top of the palette they selected.
Some people cannot tell two colors apart even in a CVD-safe palette, so patterns, line styles, marker shapes, and numbers are added. This is **High Contrast Mode**.

- **The palette does not change.** The colors come from the CVD-safe palette the user chose. The one exception is a very light line color in a line chart, which is darkened to at least 4.5:1 against white (see 3-1). The markers keep the palette color.
- High contrast only adds patterns, bold outlines, value labels, and bigger text on top of it.
- The chart area always has a **white background (#FFFFFF) with dark ink (#111111)**, in both modes. Patterns are drawn in #111111 or #FFFFFF depending on the fill color.
- The chart styles are set in `js/chartBuilder.js`. `css/contrast.css` only keeps the chart area white with dark ink, and does not change the rest of the page.



## 2. Patterns

Each series (for example, each bar series) gets its own pattern, in the same order every time. Series 1 always gets pattern 1, series 2 gets pattern 2, and so on. For a pie chart, slice 1 gets pattern 1, and so on.

| Number | Pattern | Size and Spacing |
| -- | -- | -- |
| 1 | Solid (no pattern) | Fill color only |
| 2 | Diagonal stripes | 45°, 3px lines, repeat every 11px |
| 3 | Dots | 4.5px dots, 10px apart |
| 4 | Horizontal stripes | 3px lines, 5px gaps (8px period) |
| 5 | Triangles | About 6px triangles, 12px apart |
| 6 | Vertical stripes | 3px lines, 5px gaps (8px period) |

- **Pattern color**: dark (#111111) or white (#FFFFFF), whichever contrasts more with the fill color of the series. Patterns are told apart by their shape (stripes, dots, triangles), not by the line color, so the line color may differ between series.
- The patterns still look different in black and white, and each tile is small, so even a narrow bar shows the pattern.
- **After 6 series**, the patterns repeat in the same order, and this notice appears below the chart: "Some visual cues repeat after six. Use the legend and value labels."
- **Colors still help.** If the palette has more than 6 colors, a repeated pattern comes with a different color, so the series can still be told apart.



## 3. How Each Chart Tells Series Apart

| Chart | Cue |
| -- | -- |
| Bar | Pattern |
| Pie | Pattern |
| Line | Line type (solid, dashed, dotted) + marker shape |
| Scatter | Marker shape |
| Bubble | Pattern inside the bubble |

- **Bubble charts show the value by bubble size**, and the pattern inside the bubble tells series apart. Bubbles are 24px to 54px wide, so the pattern stays visible even for the smallest value.
  - ECharts does not draw patterns inside scatter symbols, so each patterned bubble is drawn as a small image (a circle filled with the pattern and a 3px #111111 outline). The first series is solid and uses a normal circle.
- **Scatter has no patterns**: a standard ECharts scatter series does not draw patterns on markers (we tested this). Marker shape, outline, and value labels do the job instead.


### 3-1. Line Chart

| Number | Line Type | Marker Shape |
| -- | -- | -- |
| 1 | Solid | Circle |
| 2 | Dashed (16px dash, 8px gap) | Square |
| 3 | Dotted (8px dash, 4px gap) | Triangle |
| 4 | Solid | Diamond |
| 5 | Dashed | Rounded square |
| 6 | Dotted | Arrow |

- Line width 4px. Markers are 12px with a 2px #111111 border.
- Line types repeat every 3 series, but the marker shape is different, so no two series look the same up to 6 series.
- **Light line colors**: a line has no outline, so a very light palette color can be hard to see on white. The line color is darkened until it has at least 4.5:1 contrast with white. The markers keep the palette color.
- Normal mode uses solid 2px lines and 6px circle markers.


### 3-2. Scatter Chart

| Number | Marker Shape |
| -- | -- |
| 1 | Circle |
| 2 | Square |
| 3 | Triangle |
| 4 | Diamond |
| 5 | Rounded square |
| 6 | Arrow |

- Markers are 14px with a 3px #111111 border. Normal mode uses 9px circles.



## 4. Border Thickness

| Element | Normal Mode | High Contrast |
| -- | -- | -- |
| Outline of bars, pie slices, and scatter/bubble markers | None | 3px, #111111 |
| Line width | 2px | 4px |
| Line marker border | None | 2px, #111111 |
| Axis lines | 1px, #111111 | 3px, #111111 |

A dark outline keeps the edge of each shape clear, even when its fill color is light.



## 5. Value Labels

- Every data point gets a value label right next to it, so the user does not have to rely on the legend alone.
- 16px, bold, #111111.
- The number is **on a white box with a 2px #111111 border**, so it stays readable over patterns.
- **Pie chart:** labels are outside the slices and read like `name: value (percent)`.
- **Line chart:** where lines cross, labels can overlap. Every label is kept, and overlapping ones are moved up or down (`labelLayout.moveOverlap: 'shiftY'`). Labels are never hidden.
- **Bubble chart:** labels are on the right of each bubble.
- **Scatter and bubble charts with more than 15 points:** only the highest and lowest points by Y value are labeled. A label on every point would overlap and could not be read.
- All other chart text (axes, legend, tooltip) is 16px or larger too.
