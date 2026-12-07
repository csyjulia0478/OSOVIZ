# Osoviz Design Guide

The values below match the current CSS (`css/common.css` and the page stylesheets). Shared values are defined as CSS variables in `common.css`.

## 1. Color
### 1-1. Color Table

| Type | Variable | Value | Used |
| --- | --- | --- | --- |
| Background | `--color-background` | #FFFFFF | Cards, header, footer, chart area |
| Surface | `--color-surface` | #EAEFF5 | Page background, input boxes, sub button hover |
| Main Text | `--color-text-main` | #111111 | Titles, body text |
| Sub Text | `--color-text-sub` | #333333 | Descriptions, help text, status messages |
| Main Color | `--color-primary` | #005A8C | Basic buttons, links, logo, focus ring, selected state |
| Main Color (Hover) | `--color-primary-hover` | #003F63 | Buttons and links on hover, selected tab |
| Border | `--color-border` | #595959 | Input box borders, option borders |
| Card Outline | `--color-card-outline` | #84909C | Card border |
| Card Border | `--color-card-border` | #6B7480 | Header and footer borders, fieldset border, dividers, table lines |
| Error | `--color-error` | #8B1A2B | Error text, error input border |
| Inactive Background | `--color-inactive-bg` | #D9DEE5 | Inactive button background |
| Inactive Text | `--color-inactive-text` | #4D4D4D | Inactive button text |

### 1-2. Other Colors (used in one place)

| Value | Used |
| --- | --- |
| #D3E9F5 | Background of a selected option (chart type, color vision type, high contrast checkbox) |
| #EFF5FA / #BFCDDB | Notice box background / border (chart status, contrast result, summary sentence) |
| #FFF7F8 / #DEB8C0 | Error message box background / border |
| #AEB9C2 | Tab bar background on the Generate page |
| #CAD4DE | Thin section dividers inside cards |
| #758896 | Palette dropdown border, unselected high contrast checkbox bar |
| #8293A1 | Unselected option border on the Input page |
| #102F43 / #9EDAF5 | Home intro background / highlighted heading text |

### Usage Evidence

Osoviz is made for creators who produce visual materials for people with color vision deficiency (CVD). Since people with CVD may also use the platform, the design is focused on working well for users both with and without CVD.

1. **Use blue as the base color.** People with red or green color weakness can still distinguish blue tones, so the main color and the selected state use a blue family. The main color #005A8C is a darker version of the Okabe-Ito blue, #0072B2.
2. **Keep large lightness differences.** People who cannot tell hues apart can still notice differences in lightness. Text, borders, and buttons meet the WCAG 2.2 AA minimums (text 4.5:1, UI elements 3:1). For example, #005A8C on white is 7.39:1, and the card outline #84909C on white is 3.26:1.
3. **Avoid using color alone to convey information.** Marking an error input only with color is a typical failure under WCAG 2.2 SC 1.4.1 (Use of Color). Thus, errors, links, and selected items must have a second cue, like an icon, an underline, or a border.

### Color Rules

Avoid using color alone to convey information.
- Errors: color + icon (⊗) + "Error:" + message text
- Warnings: icon (⚠) + "Warning:" + message text
- Links: color + underline
- Selected options: color + border + the checked radio button or checkbox (Input page), or color + border + ✓ (other pages)
- Selected tab: dark background + underline
- Current menu: color + 3px bottom border



## 2. Text Font and Text Size
### 2-1. Table

| Type | Style |
| --- | --- |
| Font | font-family: "Segoe UI", system-ui, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; |
| Body Text | 1rem (16px), line-height: 1.6 (paragraphs and outputs in `main`: 1.7) |
| Sub Text (Help, Status, Caption) | 1rem; a few secondary lines use 0.9375rem (15px) |
| H1 | 2rem, bold (font-weight: 700), 4px #005A8C bar under the page title |
| H2 | 1.5rem, bold |
| H3 | 1.25rem, bold |

- Text sizes use rem, so they follow the user's browser font size setting.
- Osoviz uses system fonts only, so no font files are loaded.
- Page text is never smaller than 0.875rem (14px).
- Text inside the chart is drawn by ECharts. In normal mode, axis labels use the ECharts default (12px) and the legend is 14px. High contrast mode makes all chart text 16px or larger.



## 3. Spacing

| Type | Variable | Value | Used |
| --- | --- | --- | --- |
| Small | `--space-small` | 8px | Between a label and its input box, between options |
| Middle | `--space-middle` | 16px | Default spacing between elements, card padding on mobile |
| Large | `--space-large` | 24px | Card padding on tablet and desktop |
| Extra Large | `--space-extra-large` | 32px | Page padding on desktop |

- Use these variables for layout spacing. Small adjustments inside a component (for example, 0.25rem or 0.75rem) are allowed.



## 4. Border Radius

| Type | Value |
| --- | --- |
| Buttons, Input Boxes, Options | 8px |
| Notice and Error Boxes | 10px |
| Cards, Fieldsets, Tab Bar | 12px |



## 5. Layout

| Screen | Width | Changes |
| --- | --- | --- |
| Mobile | below 768px | Header stacks the logo above the menu. Main padding 16px. Buttons fill the width. |
| Tablet | 768px and up | Header in one row. Main and card padding 24px. |
| Desktop | 1024px and up | Header and main padding 32px. |
| Wide | 80rem (1280px) and up | The content area grows gradually (Generate up to 100rem, Input up to 90rem). |

- Main content width: 1100px by default, 60rem on the Input page.
- On the Input page below 480px, options are listed in one column.



## 6. Components
### Header

| Type | Style |
| --- | --- |
| Background | #FFFFFF |
| Bottom Border | 1px solid #6B7480 |
| Logo | #005A8C, 1.75rem, font-weight 800 |
| Menu Links | #111111, 1.0625rem, font-weight 600, no underline |
| Current Menu | #005A8C, bold, 3px bottom border (`aria-current="page"`) |
| Menu Hover | #003F63 |
| Padding | Mobile 16px / Tablet 16px 24px / Desktop 16px 32px |
| Focus | outline: 3px solid #005A8C; outline-offset: 2px |


### Footer

| Type | Style |
| --- | --- |
| Background | #FFFFFF |
| Top Border | 1px solid #6B7480 |
| Text | #333333 |
| Content | "Osoviz · Accessible chart builder" and "Team Osoli · Open Source Software Platform project" |


### Link

| Type | Style |
| --- | --- |
| Normal | text #005A8C, underlined |
| Hover (Mouse Over) | text #003F63, underlined |
| Focus (Keyboard) | outline: 3px solid #005A8C; outline-offset: 2px |

- Header menu links are the exception: they are #111111 with no underline. The current page is shown with color and a 3px bottom border.


### Button

| Type | Style |
| --- | --- |
| Basic | background #005A8C; border 2px solid #005A8C; text #FFFFFF, bold; padding 12px 24px; min-height 44px; border-radius 8px |
| Basic (Hover) | background and border #003F63 |
| Sub (`.button-secondary`) | background #FFFFFF; border 2px solid #005A8C; text #005A8C |
| Sub (Hover) | background #EAEFF5; border and text #003F63 |
| Inactive | background and border #D9DEE5; text #4D4D4D; cursor: not-allowed |
| Focus | outline: 3px solid #005A8C; outline-offset: 2px |

- Hover styles apply only on devices with a mouse (`hover: hover` and `pointer: fine`).
- Color changes take 140ms, and are turned off when the user prefers reduced motion.


### Input Box

| Type | Style |
| --- | --- |
| Background | #EAEFF5 |
| Border | 2px solid #595959 |
| Padding | 12px |
| Border Radius | 8px |
| Text | 1rem, #111111 |
| Min-height | 44px |
| Label | Above the input box (`.form-label`), font-weight 600, 8px spacing |
| Focus | outline: 3px solid #005A8C; outline-offset: 2px |
| Error State | border 2px solid #8B1A2B + `aria-invalid="true"` |

- The palette dropdown on the Generate page is an exception: white background, 1px solid #758896 border.


### Card

| Type | Style |
| --- | --- |
| Background | #FFFFFF |
| Border | 1px solid #84909C |
| Border Radius | 12px |
| Padding | 16px (mobile), 24px (tablet and up) |
| Shadow | 0 6px 6px -4px rgb(16 38 56 / 16%) |
| Spacing between cards | 16px |
| Hover (mouse only) | border #005A8C + 1px inner ring |


### Headings with a Bar

- **Page title (H1):** a 4px #005A8C bar below the text.
- **Card titles on the Input page and section titles on the Home page (H2):** a 6px wide #005A8C bar before the text.


### Selected Option

| Place | Not Selected | Selected |
| --- | --- | --- |
| Default (`.choice`, fieldset label) | border 2px solid #595959 | border 3px solid #005A8C + ✓ |
| Input page (chart type, color vision type) | white background, border 1px solid #8293A1 | background #D3E9F5, border 1px #005A8C + 1px inner ring, checked radio |
| High contrast checkbox (Generate) | background #EAEFF5, 3px #758896 bar on the left | background #D3E9F5, 3px #005A8C bar on the left, checked box |


### Tabs (Generate Page)

| Type | Style |
| --- | --- |
| Tab Bar | background #AEB9C2, padding 6px, radius 12px, three equal columns |
| Tab | transparent, text #111111 |
| Tab (Hover) | background #FFFFFF, border and text #003F63 |
| Selected Tab | background #003F63, text #FFFFFF, underlined |
| Keyboard | Arrow Left / Right, Home, End move between tabs |


### Notice Box

| Type | Style |
| --- | --- |
| Status notice (chart status) | background #EFF5FA, border 1px solid #BFCDDB, radius 10px, "i" icon |
| Result box (contrast result, summary sentence) | background #EFF5FA, 3px #005A8C bar on the left, radius 6px |
| Error box (`role="alert"`) | background #FFF7F8, border 1px solid #DEB8C0, radius 10px, text #8B1A2B |

- The notice and error boxes take no space when they are empty.
