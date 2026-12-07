import {
  getState,
  updateState,
  subscribe
} from "./state.js";

import { buildChartOption } from "./chartBuilder.js";

const PREVIEW_DELAY = 200;

const CHART_LABELS = {
  bar: "bar",
  line: "line",
  pie: "pie",
  scatter: "scatter",
  bubble: "bubble"
};

const hiddenLegendItems = new Set();

let chart = null;
let renderTimer = null;
let renderVersion = 0;
let unsubscribe = null;
let resizeObserver = null;

let paletteGetterPromise = null;
let summarizerPromise = null;

const ui = {};

function byId(id) {
  return document.getElementById(id);
}

/*
 * PR #39가 병합되면 getPalette()를 자동으로 사용
 */
function loadPaletteGetter() {
  if (!paletteGetterPromise) {
    paletteGetterPromise = import("./palettes.js")
      .then(module => {
        return typeof module.getPalette === "function"
          ? module.getPalette
          : null;
      })
      .catch(error => {
        console.info(
          "palettes.js is not connected yet. Using chartBuilder default colors.",
          error
        );
        return null;
      });
  }

  return paletteGetterPromise;
}

/*
 * 나중에 caption.js가 추가되고 summarize(state)를 export하면
 * generate.js 수정 없이 자동 연결
 */
function loadSummarizer() {
  if (!summarizerPromise) {
    summarizerPromise = import("./caption.js")
      .then(module => {
        return typeof module.summarize === "function"
          ? module.summarize
          : null;
      })
      .catch(error => {
        console.info(
          "caption.js is not connected yet. Using a basic caption.",
          error
        );
        return null;
      });
  }

  return summarizerPromise;
}

function hasChartData(state) {
  return (
    Array.isArray(state.data?.columns) &&
    state.data.columns.length >= 2 &&
    Array.isArray(state.data?.rows) &&
    state.data.rows.length > 0
  );
}

function createFallbackSummary(state, option) {
  const chartName = CHART_LABELS[state.chartType] ?? "chart";
  const rowCount = state.data?.rows?.length ?? 0;

  const seriesCount = option.series.length;

  return {
    short:
      `A ${chartName} chart was generated with ` +
      `${rowCount} data rows and ${seriesCount} value series.`,
    details: []
  };
}

function setHighContrastState(state) {
  const enabled = Boolean(state.highContrast);

  /*
   * contrast.css의 선택자:
   * [data-high-contrast="true"]
   */
  document.documentElement.dataset.highContrast = String(enabled);

  ui.highContrast.checked = enabled;
}

function clearSummary() {
  if (ui.caption) {
    ui.caption.textContent = "Chart preview";
  }

  if (ui.summaryText) {
    ui.summaryText.textContent = "";
  }

  if (ui.statistics) {
    ui.statistics.hidden = true;
  }

  if (ui.detailsContent) {
    ui.detailsContent.replaceChildren();
  }

  if (ui.details) {
    ui.details.hidden = true;
    ui.details.open = false;
  }
}

function renderStatistics(summary) {
  if (!ui.statistics) return;

  /*
   * 현재 약속된 summarize() 반환값은 short/details뿐
   * 나중에 stats 또는 statistics가 추가될 경우에도 대응
   */
  const stats = summary?.stats ?? summary?.statistics;

  if (!stats || typeof stats !== "object") {
    ui.statistics.hidden = true;
    return;
  }

  const values = [
    ["summaryMaximum", stats.maximum ?? stats.max],
    ["summaryMinimum", stats.minimum ?? stats.min],
    ["summaryDifference", stats.difference],
    ["summaryAverage", stats.average ?? stats.mean]
  ];

  const hasStatistics = values.some(([, value]) => value != null);
  ui.statistics.hidden = !hasStatistics;

  values.forEach(([key, value]) => {
    if (ui[key]) {
      ui[key].textContent = value == null ? "-" : String(value);
    }
  });
}

function detailElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function renderDetailSection(section) {
  const group = document.createElement("div");
  if (section.title) group.append(detailElement("h4", section.title));
  const facts = document.createElement("dl");
  for (const [label, value] of section.facts) {
    facts.append(detailElement("dt", label), detailElement("dd", value));
  }
  const table = document.createElement("table");
  const limit = section.rows.length < section.count ? ` (first ${section.rows.length} of ${section.count})` : "";
  table.createCaption().textContent = section.caption + limit;
  const header = table.createTHead().insertRow();
  for (const title of section.columns) {
    const cell = detailElement("th", title);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [name, ...values] of section.rows) {
    const row = body.insertRow();
    const label = detailElement("th", name);
    label.scope = "row";
    row.append(label);
    for (const value of values) row.insertCell().textContent = value;
  }
  group.append(facts, table);
  return group;
}

function renderDetails(summary) {
  if (!ui.details || !ui.detailsContent) return;
  const content = ui.detailsContent;
  content.replaceChildren();
  if (summary?.detailSections?.length) {
    if (summary.comparison) content.append(detailElement("p", summary.comparison));
    for (const section of summary.detailSections) content.append(renderDetailSection(section));
  } else {
    for (const line of summary?.details ?? []) {
      if (line) content.append(detailElement("p", line));
    }
  }
  ui.details.hidden = !content.childElementCount;
}

function renderSummary(summary, state, option) {
  const fallback = createFallbackSummary(state, option);

  const short =
    typeof summary?.short === "string" && summary.short.trim()
      ? summary.short.trim()
      : fallback.short;

  const chartName = CHART_LABELS[state.chartType] ?? "chart";

  if (ui.caption) {
    ui.caption.textContent = `Generated ${chartName} chart preview.`;
  }

  if (ui.summaryText) {
    ui.summaryText.textContent = short;
  }

  renderStatistics(summary);
  renderDetails(summary);

  return short;
}

async function createSummary(state, summarizer, option) {
  const fallback = createFallbackSummary(state, option);

  if (!summarizer) {
    return fallback;
  }

  try {
    const result = await summarizer(state, option);

    if (!result || typeof result !== "object") {
      return fallback;
    }

    return result;
  } catch (error) {
    /*
     * 캡션 생성 실패가 차트 생성까지 막지는 않도록 분리
     */
    console.warn("Failed to create chart summary:", error);
    return fallback;
  }
}

async function renderChart(requestVersion) {
  const state = getState();

  setHighContrastState(state);
  ui.generateButton.disabled = true;
  ui.interactionHelp.hidden = true;
  ui.error.textContent = "";

  if (!hasChartData(state)) {
    if (requestVersion !== renderVersion) return;

    chart.clear();
    clearSummary();

    ui.status.textContent =
      "Enter data on the Input page to generate a chart.";
    return;
  }

  ui.status.textContent = "Generating chart...";

  try {
    const [getPalette, summarizer] = await Promise.all([
      loadPaletteGetter(),
      loadSummarizer()
    ]);

    if (requestVersion !== renderVersion) return;

    let colors;

    if (getPalette) {
      try {
        colors = getPalette(state.cvdType, state.paletteId);
      } catch (error) {
        console.warn("Failed to load the selected palette:", error);
      }
    }

    const option =
      Array.isArray(colors) && colors.length > 0
        ? buildChartOption(state, colors)
        : buildChartOption(state);

    const summary = await createSummary(state, summarizer, option);

    if (requestVersion !== renderVersion) return;

    const shortSummary = renderSummary(summary, state, option);
    const chartName = CHART_LABELS[state.chartType] ?? "chart";

    /*
     * ECharts의 접근성 설명도 캡션과 같은 내용을 사용
     * 고대비 패턴은 chartBuilder.js에서 직접 적용하므로
     * ECharts의 자동 decal은 사용 X
     */
    option.aria = {
      enabled: true,
      decal: {
        show: false
      },
      label: {
        description:
          `Generated ${chartName} chart. ${shortSummary}`
      }
    };

    const legendNames = state.chartType === "pie"
      ? option.series[0].data.map(item => item.name)
      : option.series.map(series => series.name);
    option.legend.selected = Object.fromEntries(
      legendNames.map(name => [name, !hiddenLegendItems.has(name)])
    );

    chart.clear();
    chart.setOption(option, {
      notMerge: true,
      lazyUpdate: false
    });
    chart.resize();

    ui.status.textContent = `${chartName[0].toUpperCase() + chartName.slice(1)} chart generated.`;
    ui.interactionHelp.hidden = false;
    ui.generateButton.disabled = false;
  } catch (error) {
    if (requestVersion !== renderVersion) return;

    chart.clear();
    clearSummary();

    ui.status.textContent = "";
    ui.error.textContent =
      error instanceof Error
        ? error.message
        : "The chart could not be generated.";
  }
}

function downloadChart() {
  if (ui.generateButton.disabled) return;

  try {
    chart.dispatchAction({ type: "hideTip" });
    chart.dispatchAction({ type: "downplay" });
    chart.getZr().flush();

    const image = chart.getDataURL({ type: "png", pixelRatio: 2 });
    if (!image?.startsWith("data:image/png;base64,")) {
      throw new Error("ECharts did not return a PNG image.");
    }

    const link = document.createElement("a");
    link.href = image;
    link.download = `osoviz-${getState().chartType}.png`;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
    }

    ui.error.textContent = "";
    ui.status.textContent = "PNG download started.";
  } catch (error) {
    console.warn("PNG export failed:", error);
    ui.error.textContent = "The chart could not be downloaded. Try again.";
    ui.error.focus();
  }
}

function scheduleRender() {
  ui.generateButton.disabled = true;
  window.clearTimeout(renderTimer);

  const requestVersion = ++renderVersion;

  renderTimer = window.setTimeout(() => {
    void renderChart(requestVersion);
  }, PREVIEW_DELAY);
}

function bindGenerateTabs() {
  const tabList = document.querySelector(".generate-tabs");
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

  function selectTab(selectedTab) {
    tabs.forEach(tab => {
      const active = tab === selectedTab;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      byId(tab.getAttribute("aria-controls")).hidden = !active;
    });
  }

  tabList.addEventListener("click", event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) selectTab(tab);
  });

  tabList.addEventListener("keydown", event => {
    const index = tabs.indexOf(event.target);
    if (index === -1) return;

    let next;
    switch (event.key) {
      case "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
}

function handleWindowResize() {
  chart?.resize();
}

function cleanup(event) {
  /*
   * 브라우저 뒤로 가기 캐시에 들어가는 경우에는 인스턴스 유지
   */
  if (event?.persisted) return;

  window.clearTimeout(renderTimer);
  renderVersion += 1;

  unsubscribe?.();
  resizeObserver?.disconnect();

  window.removeEventListener("resize", handleWindowResize);

  if (chart && !chart.isDisposed()) {
    chart.dispose();
  }
}

function initGeneratePage() {
  ui.chart = byId("chart-preview");
  ui.status = byId("chart-status");
  ui.interactionHelp = byId("chart-interaction-help");
  ui.error = byId("chart-error");
  ui.caption = byId("chart-caption");

  ui.summaryText = byId("chart-summary-text");
  ui.statistics = byId("chart-statistics");
  ui.summaryMaximum = byId("summary-maximum");
  ui.summaryMinimum = byId("summary-minimum");
  ui.summaryDifference = byId("summary-difference");
  ui.summaryAverage = byId("summary-average");

  ui.details = byId("chart-details");
  ui.detailsContent = byId("chart-details-content");
  ui.generateButton = byId("generate-chart");

  ui.highContrast = byId("high-contrast");
  bindGenerateTabs();

  if (!ui.chart || !ui.status || !ui.error || !ui.highContrast || !ui.generateButton) {
    throw new Error(
      "generate.js: required Generate page elements are missing."
    );
  }

  if (!globalThis.echarts) {
    ui.error.textContent =
      "The chart library could not load. Check your internet connection and refresh the page.";
    return;
  }

  chart = echarts.getInstanceByDom(ui.chart) ?? echarts.init(ui.chart);
  chart.on("legendselectchanged", ({ name, selected }) => {
    if (selected[name]) {
      hiddenLegendItems.delete(name);
      return;
    }

    hiddenLegendItems.add(name);
    queueMicrotask(() => {
      chart.dispatchAction({ type: "downplay" });
    });
  });

  ui.highContrast.addEventListener("change", event => {
    updateState({ highContrast: event.currentTarget.checked });
  });

  ui.generateButton.addEventListener("click", downloadChart);

  setHighContrastState(getState());

  /*
   * state가 바뀌면 UI 즉시 동기화,
   * 차트는 0.2초 뒤 다시 생성
   */
  unsubscribe = subscribe(nextState => {
    setHighContrastState(nextState);
    scheduleRender();
  });

  if ("ResizeObserver" in globalThis) {
    resizeObserver = new ResizeObserver(() => {
      chart?.resize();
    });

    resizeObserver.observe(ui.chart);
  } else {
    window.addEventListener("resize", handleWindowResize);
  }

  window.addEventListener("pagehide", cleanup);

  clearSummary();
  void renderChart(++renderVersion);
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initGeneratePage,
    { once: true }
  );
} else {
  initGeneratePage();
}
