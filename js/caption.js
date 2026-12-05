// 차트 요약 캡션 (FR-10): 최대·최소·차이·평균
// generate.js가 자동으로 불러와 summarize(state) 호출
// 요약 대상 열은 chartBuilder.js와 동일 (X 열, 값 열)

import { max, min, mean } from "https://cdn.jsdelivr.net/npm/simple-statistics@7.8.3/+esm";

// 빈칸·문자는 null (chartBuilder.js와 동일 규칙)
function toNumber(value) {
  if (typeof value === "string" && value.trim() !== "") {
    value = Number(value);
  }
  return Number.isFinite(value) ? value : null;
}

function getColumnIndex(column, columns) {
  return typeof column === "number" ? column : columns.indexOf(column);
}

// 1 이상은 소수 한 자리, 1 미만은 유효숫자 세 자리 (0.01, 0.04가 0으로 보이지 않게)
function format(value) {
  const option = Math.abs(value) >= 1 || value === 0
    ? { maximumFractionDigits: 1 }
    : { maximumSignificantDigits: 3 };
  return value.toLocaleString("en-US", option);
}

// 차트에 그려지는 X 열과 값 열 번호
function getChartColumns(state) {
  const { columns } = state.data;
  const selected = state.selectedColumns || {};
  const x = selected.x == null ? 0 : getColumnIndex(selected.x, columns);
  let ys = selected.y?.length
    ? selected.y.map(column => getColumnIndex(column, columns))
    : columns.map((_, i) => i).filter(i => i !== x);

  if (state.chartType === "pie") ys = ys.slice(0, 1);
  return { x, ys };
}

// 값 열 하나의 항목 목록: [{ label, value }]
// 산점도·버블은 X도 숫자인 행만 포함 (chartBuilder.js와 같이 차트에 그려지는 점만)
function getItems(state, x, y) {
  const isPointChart = state.chartType === "scatter" || state.chartType === "bubble";
  const xName = state.data.columns[x];

  return state.data.rows
    .filter(row => !isPointChart || toNumber(row[x]) !== null)
    .map(row => ({
      label: isPointChart ? `${xName} ${row[x]}` : String(row[x] ?? ""),
      value: toNumber(row[y])
    }))
    .filter(item => item.value !== null);
}

// 최대·최소·차이·평균 계산
function getStats(items) {
  const values = items.map(item => item.value);
  const highest = max(values);
  const lowest = min(values);

  return {
    highest: items.find(item => item.value === highest),
    lowest: items.find(item => item.value === lowest),
    difference: highest - lowest,
    average: mean(values)
  };
}

function describe(stats, seriesName) {
  const prefix = seriesName ? `${seriesName}: the` : "The";
  return `${prefix} highest value is ${format(stats.highest.value)} (${stats.highest.label}), ` +
    `the lowest is ${format(stats.lowest.value)} (${stats.lowest.label}), ` +
    `the difference is ${format(stats.difference)}, ` +
    `and the average is ${format(stats.average)}.`;
}

// 반환값: { short: 요약 문장, details: [], stats: { maximum, minimum, difference, average } }
// 값 열이 여러 개면 열마다 한 문장, stats는 전체 값 기준 (계열 이름 포함)
export function summarize(state, option) {
  const isPointChart = state.chartType === "scatter" || state.chartType === "bubble";
  let series;

  if (isPointChart && option) {
    series = option.series.map(chartSeries => {
      const xName = chartSeries.dimensions[0];

      const items = chartSeries.data.map(point => ({
        label: `${xName} ${point.value[0]}`,
        value: point.value[1]
      }));

      return { name: chartSeries.name, items };
    });
  } else {
    const { columns } = state.data;
    const { x, ys } = getChartColumns(state);

    series = ys.map(y => ({
      name: columns[y],
      items: getItems(state, x, y)
    }));
  }

  series = series.filter(s => s.items.length > 0);
  if (series.length === 0) return null;

  const multiple = series.length > 1;

  const short = series
    .map(s => describe(getStats(s.items), multiple ? s.name : ""))
    .join(" ");

  const allItems = series.flatMap(s =>
    s.items.map(item => ({
      label: multiple ? `${s.name}, ${item.label}` : item.label,
      value: item.value
    }))
  );
  const overall = getStats(allItems);

  return {
    short,
    details: [],
    stats: {
      maximum: `${format(overall.highest.value)} (${overall.highest.label})`,
      minimum: `${format(overall.lowest.value)} (${overall.lowest.label})`,
      difference: format(overall.difference),
      average: format(overall.average)
    }
  };
}
