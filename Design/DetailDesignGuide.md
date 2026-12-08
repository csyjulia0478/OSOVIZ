# Osoviz Detailed Design Guide
- Defines the tooltip, highlight, legend, summary area, and chart type icon designs.
  - The tooltip and highlight appear on screen only. They are removed before the PNG download.
  - Chart designs are given for both normal and high contrast mode.
  - Chart styles are set in `js/chartBuilder.js` as ECharts options.

## 1. Tooltip (ECharts `tooltip` options)

| Type | Normal Mode | High Contrast Mode |
| -- | -- | -- |
| Trigger | One item (`trigger: 'item'`) | Same |
| Background | #FFFFFF | #FFFFFF |
| Border | 1px #595959 | 2px #111111 |
| Text | 14px #111111 | 16px #111111 |
| Font Weight | normal | bold |
| Padding | 8px | 12px |
| Corner Radius | 8px | 8px |
| Content | One line each: series name, item name, value | Same |

- Scatter and bubble tooltips show each value with its column name, for example `Study Hours: 4` and `Score: 72`.
- The tooltip is drawn as plain text (`renderMode: 'richText'`), so column names are never read as HTML.
- The background is white in both modes, so the text stays readable when the tooltip is over the chart.
- Font Weight: ECharts draws the value at weight 900 by default, which can be hard to read. Setting `textStyle.fontWeight` applies the same weight to the name and the value: normal in normal mode, bold in high contrast mode.



## 2. Highlight (ECharts `emphasis` and `blur` options)

| Type | Normal Mode | High Contrast Mode |
| -- | -- | -- |
| Outline of the highlighted data | 2px #111111 | 5px #111111 (normally 3px, line markers 2px) |
| Value label of the highlighted data | No value labels | 18px (others stay 16px) |
| The other data | Dimmed to opacity 0.35 | Dimmed to opacity 0.4 |
| Scope | Whole series (Pie: only the hovered slice) | Same |

- In high contrast mode, the other data is dimmed less (0.4 instead of 0.35), so the patterns of other series can still be seen for comparison.
- Hovering over a legend item highlights its series only on devices with a mouse. On touch screens, tapping the legend only shows or hides the series.



## 3. Legend Toggle (ECharts `legend` options)

| State | Icon (Swatch) | Icon (Swatch Border) | Text |
| -- | -- | -- | -- |
| On (Normal) | Filled with the series color | None | 14px #333333 |
| On (High Contrast) | Series color + pattern | 2px #111111 border | 16px #111111 |
| Off (Both Modes) | Gray fill #6B7480 | Normal mode: None / High Contrast: 2px #6B7480 | #6B7480 |

- The off state can be seen in **three ways**:
  - (1) The swatch and text turn gray.
  - (2) The series disappears from the chart (a content change).
  - (3) In high contrast mode, the off swatch has no pattern (a shape change).
- The legend scrolls (`type: 'scroll'`) when there are too many items for one line.
- A series turned off in the legend **stays off** when the chart is redrawn (for example, after changing the palette) and **in the downloaded image**.
- For pie charts, each slice is a legend item.



## 4. Summary Area (Description Tab)

The summary is in the **Description** tab on the Generate page.

### 4-1. Structure

| Part | Element | Content |
| -- | -- | -- |
| Summary sentence | `<p id="chart-summary-text">` | One sentence about the main point of the chart |
| Statistics | `<dl id="chart-statistics">` | Maximum, Minimum, Difference, Average |
| More Details | `<details id="chart-details">` | Facts (`<dl>`) and a value table (`<table>`) for each series |

- The statistics and More Details stay hidden until a chart is drawn.
- With several series, More Details shows one group per series with an `<h4>` title, and a line comparing the series totals.
- Tables show up to 20 rows. The caption says "first 20 of N" when there are more.

### 4-2. Appearance

| Type | Style |
| -- | -- |
| Summary Sentence | 1rem, font-weight 600, background #EFF5FA, 3px #005A8C bar on the left |
| Statistic Name (dt) | Bold #111111 |
| Statistic Value (dd) | #333333, tabular numbers |
| Statistics Layout | Two-column grid (name, value) |
| More Details (summary) | font-weight 600, #111111 |
| Expanded content | 1rem, line-height 1.7, divider line under "More Details" |
| Value Table | Full width, 1px #6B7480 row lines, numbers aligned right |
| Focus Indicator | 3px #005A8C |

- High contrast mode changes only the chart, so the summary area looks the same in both modes.
- The summary sentence is also set as the chart's ARIA description (`option.aria.label.description`), and `#chart-preview` points to it with `aria-describedby`, so screen readers read it with the chart.



## 5. Implementation Notes

- **Tooltip**: Set `borderColor` explicitly in both modes. If it is not set, the border takes the color of the hovered data.
- **Legend off state**: `legend.inactiveColor: '#6B7480'` + `inactiveBorderColor: '#6B7480'`. Without the second option, the off swatch gets a light gray (#ccc) border that is not in the design guide.
  - Do not use a *hollow* swatch (`inactiveColor: '#FFFFFF'`), because the text also turns white.
- **ECharts decal**: `aria.decal.show` is `false`, because the high contrast patterns are drawn by `chartBuilder.js`.
- **Download**: Before saving, `generate.js` hides the tooltip (`hideTip`) and removes the highlight (`downplay`).

Current Generate page structure (`generate.html`):

```html
<section class="card generate-preview">
    <h2>Chart Preview</h2>
    <p id="chart-error" role="alert" tabindex="-1"></p>
    <figure>
        <div id="chart-preview" aria-describedby="chart-caption chart-summary-text"></div>
        <figcaption id="chart-caption" hidden>Chart preview</figcaption>
    </figure>
    <div class="preview-notice">
        <span class="notice-icon" aria-hidden="true">i</span>
        <p id="chart-status" role="status"></p>
        <p id="chart-interaction-help" hidden>...</p>
    </div>
</section>

<div class="generate-settings">
    <div class="generate-tabs" role="tablist">
        <button id="colors-tab" role="tab">Colors</button>
        <button id="high-contrast-tab" role="tab">High contrast</button>
        <button id="description-tab" role="tab">Description</button>
    </div>
    <section id="colors-panel" role="tabpanel">...</section>
    <section id="high-contrast-panel" role="tabpanel" hidden>...</section>
    <section id="description-panel" role="tabpanel" hidden>
        <h2>Chart Summary</h2>
        <p id="chart-summary-text"></p>
        <dl id="chart-statistics" hidden>...</dl>
        <details id="chart-details" hidden>
            <summary>More Details</summary>
            <div id="chart-details-content"></div>
        </details>
    </section>
</div>
```



## 6. Chart Type Icons
- Each chart type option on the Input page has an icon before its label.

| Type | Value |
| -- | -- |
| Files | `Design/chart-bar.svg`, `chart-line.svg`, `chart-pie.svg`, `chart-scatter.svg`, `chart-bubble.svg` |
| Size | 1.5rem |
| Color | Same as the label text (`currentColor`), #003F63 on hover |
| Stroke | 2px, round ends |

- The icons are not told apart by color. Each chart type has its own shape.
  - Scatter has small dots of the same size, while Bubble has empty circles of different sizes.
- The icon is decoration only. It is drawn with CSS, so screen readers read only the label text.
- The selected state is shown by the checked radio button, the border, and the #D3E9F5 background.


### 6-1. Implementation (CSS Mask)
- Each icon is a one-color SVG file. CSS uses the file only as a shape (mask), and `background: currentColor` fills the shape.
- The mask is shown only when the page is opened through a server (Live Server, GitHub Pages).

```html
<label>
    <input type="radio" name="chart-type" value="bar">
    Bar
</label>
```

```css
#chart-type-options label::before {
    content: "";
    width: 1.5rem;
    height: 1.5rem;
    flex: none;
    background: currentColor;
    mask: var(--chart-icon) center / contain no-repeat;
}

#chart-type-options label:has([value="bar"]) { --chart-icon: url("../Design/chart-bar.svg"); }
```
