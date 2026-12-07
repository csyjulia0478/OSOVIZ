// 차트 요약 캡션 (FR-10): 최대·최소·차이·평균, "더 자세히" 차트별 상세 문장 (FR-11)
// generate.js가 자동으로 불러와 summarize(state, option) 호출
// option: chartBuilder.js가 만든 ECharts 옵션. 열 선택 규칙을 따로 흉내 내지 않고,
//         실제로 그려진 계열·항목·점에서 값을 읽어 차트와 캡션이 항상 같게 함

import { max, min, mean, median, sum, sampleCorrelation } from "https://cdn.jsdelivr.net/npm/simple-statistics@7.8.3/+esm";

const MAX_LISTED = 20;   // 값 목록에 나열할 최대 항목 수 (넘으면 "and N more")
const MAX_TIED = 3;      // 최대·최소가 여러 개일 때 나열할 최대 이름 수
const MAX_DECIMALS = 20; // 표시할 최대 소수 자릿수 (toLocaleString 한도)
const PRECISION = 15;    // 같은 값으로 보는 유효숫자 자릿수 (엑셀과 같음, 계산 오차 제거용)
const NO_LABEL = "no label";

// 소수 자릿수 (계산 오차 제거 후): 1.04 → 2, 12 → 0, 0.0000001 → 7
function decimalsOf(value) {
  const [mantissa, exponent = "0"] = Math.abs(value).toPrecision(PRECISION).split("e");
  const fraction = (mantissa.split(".")[1] || "").replace(/0+$/, "");
  return Math.max(0, fraction.length - Number(exponent));
}

// digits 자리에서 반올림해 표시 (계산 오차와 -0 제거, 21자리 이상은 지수 표기)
function formatNumber(value, digits) {
  if (!Number.isFinite(value)) return "too large to calculate";
  if (Math.abs(value) >= 1e21) {
    return value.toLocaleString("en-US", { notation: "scientific", maximumSignificantDigits: PRECISION });
  }
  const rounded = Number(value.toFixed(digits));
  return (rounded === 0 ? 0 : rounded).toLocaleString("en-US", { maximumFractionDigits: digits });
}

// 비율(%): 소수 한 자리, 반올림으로 0%·100%처럼 잘못 보이면 두 자리
// 두 자리로도 0%·100%로 보이면 null (부르는 쪽에서 다르게 표현)
function formatPercent(percent) {
  for (const digits of [1, 2]) {
    const rounded = Number(percent.toFixed(digits));
    const misleading = (rounded === 0 && percent !== 0) ||
      (Math.abs(rounded) === 100 && Math.abs(percent) !== 100);
    if (!misleading) return `${formatNumber(percent, digits)}%`;
  }
  return null;
}

// 파이 조각 비율: 0.01% 미만, 99.99% 초과는 말로
function formatShare(percent) {
  return formatPercent(percent) ?? (percent < 50 ? "less than 0.01%" : "more than 99.99%");
}

// 입력 데이터의 소수 자릿수에 맞춘 표시 함수 묶음
// 1.04와 1.0이 둘 다 1로 보이지 않고, 0.1 + 0.2 - 0.3 같은 계산 오차는 0으로 정리됨
function makeFormatter(yValues, xValues, sizeValues) {
  const digitsOf = values => Math.min(MAX_DECIMALS, Math.max(0, ...values.map(decimalsOf)));
  const yDigits = digitsOf(yValues);
  const xDigits = digitsOf(xValues);
  const sizeDigits = digitsOf(sizeValues);
  return {
    value: v => formatNumber(v, yDigits),                 // 입력값, 합계, 차이
    stat: v => formatNumber(v, Math.max(yDigits + 1, 1)), // 평균, 중앙값
    x: v => formatNumber(v, xDigits),
    size: v => formatNumber(v, sizeDigits),
    percent: formatPercent,
    share: formatShare
  };
}

// 그려진 차트(option)에서 계열 목록 읽기
// 반환: [{ name, items: [{ label, value, xValue, size, name, index }] }]
// index: 축 위의 위치 (선 차트에서 이웃한 칸인지 확인용, 빈칸은 null로 자리만 남아 있음)
function readSeries(option, isPointChart) {
  const series = option.series ?? [];

  if (series[0]?.type === "pie") {
    const pie = series[0];
    return [{
      name: pie.name,
      items: pie.data.map((slice, index) => ({
        label: String(slice.name ?? "").trim() || NO_LABEL,
        value: slice.value,
        index
      }))
    }];
  }

  if (isPointChart) {
    return series.map(s => ({
      name: s.name,
      items: s.data.map((point, index) => ({
        label: "",                                // 표시 형식이 정해진 뒤 붙임 (summarize)
        name: String(point.name ?? "").trim(),    // 첫 열의 이름 (예: S01), 없으면 ""
        xValue: point.value[0],
        value: point.value[1],
        size: point.value[2] ?? null,             // 버블 크기 열이 따로 있을 때만
        index
      }))
    }));
  }

  const labels = option.xAxis?.data ?? [];
  return series.map(s => ({
    name: s.name,
    items: s.data
      .map((value, index) => ({
        label: String(labels[index] ?? "").trim() || NO_LABEL,
        value,
        index
      }))
      .filter(item => item.value !== null)
  }));
}

// 값이 같은 항목들의 이름 (중복 제거, 최대 MAX_TIED개, 나머지는 개수)
function labelsOf(items, value) {
  const target = clean(value);
  const names = [...new Set(items.filter(item => clean(item.value) === target).map(item => item.label))];
  const shown = names.slice(0, MAX_TIED).join(", ");
  return names.length > MAX_TIED ? `${shown} and ${names.length - MAX_TIED} more` : shown;
}

// 최대·최소·차이·평균 계산
function getStats(items) {
  const values = items.map(item => item.value);
  const highest = max(values);
  const lowest = min(values);

  return {
    count: items.length,
    same: allSame(values),
    highest: { value: highest, labels: labelsOf(items, highest) },
    lowest: { value: lowest, labels: labelsOf(items, lowest) },
    difference: highest - lowest,
    average: mean(values)
  };
}

function describeChart(type, series, overall, fmt, xName) {
  const high = overall.highest;
  if (type === "pie") {
    const items = series[0].items;
    const total = sum(items.map(item => item.value));
    if (total > 0) {
      const share = fmt.share(high.value / total * 100);
      const value = fmt.value(high.value);
      if (overall.count === 1) return `${high.labels} accounts for 100% of the total (${value}).`;
      if (overall.same) return `All ${overall.count} slices have the same share: ${share} each (${value} each).`;
      const tied = items.filter(item => clean(item.value) === clean(high.value)).length > 1;
      if (tied) return `Tied for the largest share at ${share} each (${value} each): ${high.labels}.`;
      return `${high.labels} has the largest share at ${share} of the total (${value}).`;
    }
  }
  if (overall.count === 1) return `The only value is ${fmt.value(high.value)} (${high.labels}).`;
  if (overall.same) return `All ${overall.count} values are ${fmt.value(high.value)}.`;
  if (series.length > 1) {
    return `The highest value across series is ${fmt.value(high.value)} (${high.labels}).`;
  }

  const { name, items } = series[0];
  if (type === "line") {
    const first = items[0];
    const last = items[items.length - 1];
    if (clean(first.value) === clean(last.value)) {
      return `The line starts and ends at ${fmt.value(first.value)}, with changes in between.`;
    }
    const direction = last.value > first.value ? "rose" : "fell";
    return `The value ${direction} from ${fmt.value(first.value)} (${first.label}) to ${fmt.value(last.value)} (${last.label}).`;
  }
  if (type === "scatter" || type === "bubble") {
    const xs = items.map(item => item.xValue);
    if (items.length >= 3 && !allSame(xs)) {
      const r = sampleCorrelation(xs, items.map(item => item.value));
      if (Number.isFinite(r)) return `${xName || "X"} and ${name || "Y"} show ${describeRelationship(r)}.`;
    }
    return `The highest Y value is ${fmt.value(high.value)} (${high.labels}).`;
  }

  const leaders = items.filter(item => clean(item.value) === clean(high.value));
  if (leaders.length > 1) return `Tied for highest at ${fmt.value(high.value)}: ${high.labels}.`;
  const second = max(items.filter(item => clean(item.value) < clean(high.value)).map(item => item.value));
  return `${high.labels} has the highest value (${fmt.value(high.value)}), followed by ${labelsOf(items, second)} (${fmt.value(second)}).`;
}

// 계산 오차 제거 (0.30000000000000004 → 0.3, 0.1이 7개인 평균 0.09999999999999999 → 0.1)
function clean(value) {
  return Number.isFinite(value) ? Number(value.toPrecision(PRECISION)) : value;
}

// 값이 모두 같은지 (계산 오차 제거 후 입력값으로 확인)
function allSame(values) {
  return new Set(values.map(clean)).size === 1;
}

// 양수에 + 붙이기 (+880, -1,110)
function signed(value, text) {
  return (value > 0 ? "+" : "") + text;
}

// 상관계수 r을 쉬운 말로
function describeRelationship(r) {
  const size = Math.abs(r);
  if (size < 0.2) return "little or no relationship";
  const strength = size >= 0.7 ? "strong" : size >= 0.4 ? "moderate" : "weak";
  return `a ${strength} ${r > 0 ? "positive" : "negative"} relationship`;
}

// 선: 처음 대비 마지막 변화, 가장 크게 오른·내린 구간
function describeChange(items, fmt) {
  if (items.length < 2) return [];
  const first = items[0];
  const last = items[items.length - 1];
  const change = last.value - first.value;
  // 시작값이 0이거나, 비율이 0%·100%로 잘못 보일 만큼 작거나 크면 % 생략
  const percentText = first.value !== 0 && change !== 0
    ? fmt.percent((change / Math.abs(first.value)) * 100)
    : null;
  const percent = percentText ? ` (${signed(change, percentText)})` : "";
  const facts = [["Overall change", `${signed(change, fmt.value(change))}${percent} (${first.label} → ${last.label})`]];

  // 원본 표에서 바로 이웃한 두 행만 구간으로 봄 (빈칸 사이는 차트에서 선이 끊김)
  const steps = items.slice(1)
    .map((item, i) => ({ before: items[i], after: item }))
    .filter(({ before, after }) => after.index === before.index + 1)
    .map(({ before, after }) => ({
      from: before.label,
      to: after.label,
      diff: after.value - before.value
    }));

  if (steps.length > 0) {
    const diffs = steps.map(step => clean(step.diff));
    const riseDiff = Math.max(...diffs);
    const dropDiff = Math.min(...diffs);
    // 같은 폭의 구간이 여러 개면 함께 나열
    const spans = target => steps
      .filter((_, i) => diffs[i] === target)
      .map(step => `${step.from} to ${step.to}`);
    const named = target => {
      const all = spans(target);
      const shown = all.slice(0, MAX_TIED).join(", ");
      return all.length > MAX_TIED ? `${shown} and ${all.length - MAX_TIED} more` : shown;
    };
    if (riseDiff > 0) facts.push(["Largest rise", `${signed(riseDiff, fmt.value(riseDiff))} (${named(riseDiff)})`]);
    if (dropDiff < 0) facts.push(["Largest drop", `${fmt.value(dropDiff)} (${named(dropDiff)})`]);
  }
  return facts;
}

function rangeText(values, format) {
  return allSame(values) ? format(values[0]) : `${format(min(values))}–${format(max(values))}`;
}

function pointDetails(type, items, fmt, xName, yName, sizeName) {
  const xs = items.map(item => item.xValue);
  const ys = items.map(item => item.value);
  const facts = [
    ["Points", String(items.length)],
    [`X range (${xName})`, rangeText(xs, fmt.x)],
    [`Y range (${yName})`, rangeText(ys, fmt.value)]
  ];
  if (items.length >= 3 && !allSame(xs) && !allSame(ys)) {
    const r = sampleCorrelation(xs, ys);
    if (Number.isFinite(r)) {
      facts.push(["Relationship", `${describeRelationship(r)} (r = ${r.toFixed(2)})`]);
    }
  }
  if (type === "bubble") {
    facts.push(["Bubble size", sizeName
      ? `${sizeName}: ${rangeText(items.map(item => item.size), fmt.size)}`
      : `Uses Y (${yName})`]);
  }
  const columns = ["Point", `X · ${xName}`, `Y · ${yName}`];
  if (sizeName) columns.push(`Size · ${sizeName}`);
  const rows = items.slice(0, MAX_LISTED).map(item => {
    const row = [item.name || String(item.index + 1), fmt.x(item.xValue), fmt.value(item.value)];
    if (sizeName) row.push(fmt.size(item.size));
    return row;
  });
  return { facts, columns, rows, caption: "Point values" };
}

function categoryDetails(type, items, fmt) {
  const values = items.map(item => item.value);
  const total = sum(values);
  const average = clean(mean(values));
  const above = values.filter(value => clean(value) > average).length;
  const facts = [
    ["Items", String(items.length)], ["Total", fmt.value(total)],
    ["Median", fmt.stat(median(values))], ["Above average", `${above} of ${items.length}`]
  ];
  if (type === "line") facts.push(...describeChange(items, fmt));
  const ranked = type === "bar";
  const ordered = ranked ? [...items].sort((a, b) => b.value - a.value) : items;
  const columns = ["Item", "Value"];
  if (type === "pie") columns.push("Share");
  const rows = ordered.slice(0, MAX_LISTED).map(item => {
    const row = [item.label, fmt.value(item.value)];
    if (type === "pie") row.push(total > 0 ? fmt.share(item.value / total * 100) : "—");
    return row;
  });
  return { facts, columns, rows, caption: ranked ? "Highest values first" : "Item values" };
}

// 반환값: { short: 요약 문장, details: [상세 문장], stats: { maximum, minimum, difference, average } }
// 값 열이 여러 개면 열마다 한 문장, stats는 전체 값 기준 (계열 이름 포함)
// option이 없거나 그려진 값이 없으면 null (generate.js가 기본 문장 사용)
export function summarize(state, option) {
  if (!option) return null;

  const type = state.chartType;
  const isPointChart = type === "scatter" || type === "bubble";
  const series = readSeries(option, isPointChart).filter(s => s.items.length > 0);
  if (series.length === 0) return null;

  // 산점도·버블 축 이름: dimensions = [X 열, Y 열, (크기 열)]
  const dimensions = isPointChart ? option.series[0].dimensions ?? [] : [];
  const xName = isPointChart ? dimensions[0] : "";
  const sizeName = dimensions[2] ?? "";
  const multiple = series.length > 1;

  const allItems = series.flatMap(s => s.items);
  const fmt = makeFormatter(
    allItems.map(item => item.value),
    isPointChart ? allItems.map(item => item.xValue) : [],
    sizeName ? allItems.map(item => item.size) : []
  );

  // 산점도·버블 라벨: 점 이름(예: S01)이 있으면 그것, 없으면 정리된 X값
  if (isPointChart) {
    allItems.forEach(item => {
      item.label = item.name || `${xName} ${fmt.x(item.xValue)}`;
    });
  }

  const overall = getStats(series.flatMap(s =>
    s.items.map(item => ({
      label: multiple ? `${item.label} in ${s.name}` : item.label,
      value: item.value
    }))
  ));

  const detailSections = series.map(({ name, items }) => ({
    title: multiple ? name : "",
    count: items.length,
    ...(isPointChart
      ? pointDetails(type, items, fmt, xName || "X", name || "Y", sizeName)
      : categoryDetails(type, items, fmt))
  }));
  let comparison = "";
  if (multiple && !isPointChart) {
    const totals = series.map(s => clean(sum(s.items.map(item => item.value))));
    const highest = max(totals);
    const names = series.filter((_, index) => totals[index] === highest).map(s => s.name);
    comparison = `Highest total: ${names.join(", ")} (${fmt.value(highest)}).`;
  }

  // Keep plain-text details available to callers without a table renderer.
  const details = detailSections.flatMap(section => {
    const prefix = section.title ? `${section.title}: ` : "";
    return [
      ...section.facts.map(([label, value]) => prefix + label + ": " + value),
      prefix + section.columns.join(" | "),
      ...section.rows.map(row => prefix + row.join(" | "))
    ];
  });
  if (comparison) details.push(comparison);
  const stats = {
    maximum: `${fmt.value(overall.highest.value)} (${overall.highest.labels})`,
    minimum: `${fmt.value(overall.lowest.value)} (${overall.lowest.labels})`,
    difference: fmt.value(overall.difference),
    average: fmt.stat(overall.average)
  };
  if (type === "pie") {
    const total = sum(allItems.map(item => item.value));
    if (total > 0) {
      const share = value => fmt.share(value / total * 100);
      stats.maximum += ` · ${share(overall.highest.value)}`;
      stats.minimum += ` · ${share(overall.lowest.value)}`;
      stats.difference += ` · ${share(overall.difference).replace("%", " pp")}`;
      stats.average += ` · ${share(overall.average)}`;
    }
  }
  return {
    short: describeChart(type, series, overall, fmt, xName),
    details, detailSections, comparison,
    rankedValues: type === "bar" && !multiple ? detailSections[0].rows : null,
    stats
  };
}
