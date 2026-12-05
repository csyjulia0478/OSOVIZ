// 차트 요약 캡션 (FR-10): 최대·최소·차이·평균, "더 자세히" 차트별 상세 문장 (FR-11)
// generate.js가 자동으로 불러와 summarize(state) 호출
// 요약 대상 열은 chartBuilder.js와 동일 (X 열, 값 열)

import { max, min, mean, median, sum, sampleCorrelation } from "https://cdn.jsdelivr.net/npm/simple-statistics@7.8.3/+esm";

// "Values" 문장에 나열할 최대 항목 수 (넘으면 "and N more")
const MAX_LISTED = 20;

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

// 값 열 하나의 항목 목록: [{ label, value, xValue }]
// 산점도·버블은 X도 숫자인 행만 포함 (chartBuilder.js와 같이 차트에 그려지는 점만)
function getItems(state, x, y) {
  const isPointChart = state.chartType === "scatter" || state.chartType === "bubble";
  const xName = state.data.columns[x];

  return state.data.rows
    .filter(row => !isPointChart || toNumber(row[x]) !== null)
    .map(row => ({
      label: isPointChart ? `${xName} ${row[x]}` : String(row[x] ?? "").trim() || "Unnamed",
      value: toNumber(row[y]),
      xValue: isPointChart ? toNumber(row[x]) : null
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

// 개수 + 단수·복수 (1 item, 6 items)
function count(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

// 부호 붙은 숫자 (+880, -1,110)
function signed(value) {
  return (value > 0 ? "+" : "") + format(value);
}

// 상관계수 r을 쉬운 말로
function describeRelationship(r) {
  const size = Math.abs(r);
  if (size < 0.2) return "little or no relationship";
  const strength = size >= 0.7 ? "strong" : size >= 0.4 ? "moderate" : "weak";
  return `a ${strength} ${r > 0 ? "positive" : "negative"} relationship`;
}

// 막대·선·파이 공통: 항목 수, 합계, 중앙값, 평균보다 큰 항목 수
function describeDistribution(items) {
  const values = items.map(item => item.value);
  const average = mean(values);
  const above = values.filter(value => value > average).length;
  return `${count(items.length, "item")}, total ${format(sum(values))}, median ${format(median(values))}; ` +
    `${above} of ${items.length} above the average.`;
}

// 막대: 상위 3개
function describeRanking(items) {
  const top = [...items].sort((a, b) => b.value - a.value).slice(0, 3);
  return `Top ${top.length}: ` + top.map(item => `${item.label} (${format(item.value)})`).join(", ") + ".";
}

// 파이: 항목별 값과 비율
function describeShares(items) {
  const total = sum(items.map(item => item.value));
  if (total <= 0) return null;
  return listItems("Shares", items, item =>
    `${item.label} ${format(item.value)} (${format((item.value / total) * 100)}%)`);
}

// 막대·선: 항목별 값 / 산점도·버블: x, y 좌표 (천 단위 쉼표와 섞이지 않게 ;로 구분)
function describeValues(items, isPointChart, xName, yName) {
  return isPointChart
    ? listItems(`Values (x = ${xName}, y = ${yName})`, items,
        item => `x ${format(item.xValue)}, y ${format(item.value)}`, "; ")
    : listItems("Values", items, item => `${item.label} ${format(item.value)}`);
}

// 항목을 MAX_LISTED개까지 나열하고 나머지는 개수만
function listItems(title, items, toText, separator = ", ") {
  const listed = items.slice(0, MAX_LISTED).map(toText);
  const rest = items.length - listed.length;
  return `${title}: ${listed.join(separator)}${rest > 0 ? `${separator}and ${rest} more` : ""}.`;
}

// 선: 처음 대비 마지막 변화, 가장 크게 오른·내린 구간
function describeChange(items) {
  if (items.length < 2) return null;
  const first = items[0];
  const last = items[items.length - 1];
  const change = last.value - first.value;
  const percent = first.value !== 0 ? ` (${signed((change / Math.abs(first.value)) * 100)}%)` : "";
  let sentence = `From ${first.label} to ${last.label}, changed by ${signed(change)}${percent}`;

  const steps = items.slice(1).map((item, i) => ({
    from: items[i].label,
    to: item.label,
    diff: item.value - items[i].value
  }));
  const rise = steps.reduce((best, step) => (step.diff > best.diff ? step : best));
  const drop = steps.reduce((best, step) => (step.diff < best.diff ? step : best));

  if (rise.diff > 0) sentence += `; largest rise ${rise.from} to ${rise.to} (${signed(rise.diff)})`;
  if (drop.diff < 0) sentence += `; largest drop ${drop.from} to ${drop.to} (${signed(drop.diff)})`;
  return sentence + ".";
}

// 산점도·버블: 점 개수, X 범위, 두 값의 관계
function describePoints(items, xName, yName) {
  const xs = items.map(item => item.xValue);
  const ys = items.map(item => item.value);
  const lines = [
    `${count(items.length, "point")}. ${xName} ranges from ${format(min(xs))} to ${format(max(xs))}.`
  ];

  // 점이 3개 미만이거나 한쪽 값이 모두 같으면 상관계수 계산 불가
  const r = items.length >= 3 ? sampleCorrelation(xs, ys) : NaN;
  if (Number.isFinite(r)) {
    lines.push(`${xName} and ${yName} have ${describeRelationship(r)} (r = ${r.toFixed(2)}).`);
  }
  return lines;
}

// "더 자세히" 상세 문장 목록
function getDetails(state, series, xName, multiple) {
  const type = state.chartType;
  const isPointChart = type === "scatter" || type === "bubble";
  const lines = [];

  series.forEach(s => {
    const prefix = multiple ? `${s.name}: ` : "";
    const seriesLines = isPointChart
      ? [...describePoints(s.items, xName, s.name), describeValues(s.items, true, xName, s.name)]
      : [
          describeDistribution(s.items),
          type === "bar" ? describeRanking(s.items) : null,
          type === "line" ? describeChange(s.items) : null,
          type === "pie" ? describeShares(s.items) : describeValues(s.items, false)
        ];

    seriesLines
      .filter(Boolean)
      .forEach(line => lines.push(prefix + line));
  });

  // 계열이 여러 개면 합계가 가장 큰 계열
  if (multiple && !isPointChart) {
    const totals = series.map(s => ({ name: s.name, total: sum(s.items.map(item => item.value)) }));
    const top = totals.reduce((best, t) => (t.total > best.total ? t : best));
    lines.push(`Highest total: ${top.name} (${format(top.total)}).`);
  }

  return lines;
}

// 반환값: { short: 요약 문장, details: [상세 문장], stats: { maximum, minimum, difference, average } }
// 값 열이 여러 개면 열마다 한 문장, stats는 전체 값 기준 (계열 이름 포함)
export function summarize(state) {
  const { columns } = state.data;
  const { x, ys } = getChartColumns(state);
  const multiple = ys.length > 1;

  const series = ys
    .map(y => ({ name: columns[y], items: getItems(state, x, y) }))
    .filter(s => s.items.length > 0);

  if (series.length === 0) return null;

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
    details: getDetails(state, series, columns[x], multiple),
    stats: {
      maximum: `${format(overall.highest.value)} (${overall.highest.label})`,
      minimum: `${format(overall.lowest.value)} (${overall.lowest.label})`,
      difference: format(overall.difference),
      average: format(overall.average)
    }
  };
}
