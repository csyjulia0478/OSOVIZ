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

function describe(stats, seriesName, fmt) {
  const lead = seriesName ? `${seriesName}: ` : "";

  if (stats.count === 1) {
    return `${lead}The only value is ${fmt.value(stats.highest.value)} (${stats.highest.labels}).`;
  }
  if (stats.same) {
    return `${lead}All ${stats.count} values are ${fmt.value(stats.highest.value)}.`;
  }
  return `${lead}The highest value is ${fmt.value(stats.highest.value)} (${stats.highest.labels}), ` +
    `the lowest is ${fmt.value(stats.lowest.value)} (${stats.lowest.labels}), ` +
    `the difference is ${fmt.value(stats.difference)}, ` +
    `and the average is ${fmt.stat(stats.average)}.`;
}

// 계산 오차 제거 (0.30000000000000004 → 0.3, 0.1이 7개인 평균 0.09999999999999999 → 0.1)
function clean(value) {
  return Number.isFinite(value) ? Number(value.toPrecision(PRECISION)) : value;
}

// 값이 모두 같은지 (계산 오차 제거 후 입력값으로 확인)
function allSame(values) {
  return new Set(values.map(clean)).size === 1;
}

// 개수 + 단수·복수 (1 item, 6 items)
function count(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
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

// 막대·선·파이 공통: 항목 수, 합계, 중앙값, 평균보다 큰 항목 수
function describeDistribution(items, fmt) {
  const values = items.map(item => item.value);
  const average = mean(values);
  const above = values.filter(value => clean(value) > clean(average)).length;
  return `Total: ${fmt.value(sum(values))} across ${count(items.length, "item")}. Median: ${fmt.stat(median(values))}. ` +
    `${above} of ${items.length} values are above average.`;
}

// 막대: 상위 3개 (3위와 같은 값이 더 있으면 함께 나열)
function describeRanking(items, fmt) {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const cutoff = clean(sorted[Math.min(2, sorted.length - 1)].value);
  const top = sorted.filter(item => clean(item.value) >= cutoff);
  const title = top.length > 3 ? "Top 3 (with ties)" : `Top ${top.length}`;
  return listItems(title, top, item => `${item.label} (${fmt.value(item.value)})`);
}

// 파이: 항목별 값과 비율
function describeShares(items, fmt) {
  const total = sum(items.map(item => item.value));
  if (total <= 0) return null;
  return listItems("Shares", items, item =>
    `${item.label} = ${fmt.value(item.value)} (${fmt.share((item.value / total) * 100)})`);
}

// 막대·선: 항목별 값 / 산점도·버블: x, y 좌표
function describeValues(items, fmt, isPointChart, xName, yName, sizeName) {
  if (!isPointChart) {
    return listItems("Values", items, item => `${item.label} = ${fmt.value(item.value)}`);
  }
  const title = sizeName
    ? `Values (x = ${xName}, y = ${yName}, size = ${sizeName})`
    : `Values (x = ${xName}, y = ${yName})`;
  return listItems(title, items, item => {
    const name = item.name ? `${item.name}: ` : "";
    const size = sizeName ? `, size ${fmt.size(item.size)}` : "";
    return `${name}x ${fmt.x(item.xValue)}, y ${fmt.value(item.value)}${size}`;
  });
}

// 항목을 MAX_LISTED개까지 나열, 나머지는 개수만
// 항목 사이는 ;로 구분 (천 단위 쉼표, 숫자 라벨과 섞이지 않게)
function listItems(title, items, toText) {
  const listed = items.slice(0, MAX_LISTED).map(toText);
  const rest = items.length - listed.length;
  return `${title}: ${listed.join("; ")}${rest > 0 ? `; and ${rest} more` : ""}.`;
}

// 선: 처음 대비 마지막 변화, 가장 크게 오른·내린 구간
function describeChange(items, fmt) {
  if (items.length < 2) return null;
  const first = items[0];
  const last = items[items.length - 1];
  const change = last.value - first.value;
  // 시작값이 0이거나, 비율이 0%·100%로 잘못 보일 만큼 작거나 크면 % 생략
  const percentText = first.value !== 0 && change !== 0
    ? fmt.percent((change / Math.abs(first.value)) * 100)
    : null;
  const percent = percentText ? ` (${signed(change, percentText)})` : "";
  let sentence = `From ${first.label} to ${last.label}, changed by ${signed(change, fmt.value(change))}${percent}`;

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
    if (riseDiff > 0) sentence += `; largest rise ${named(riseDiff)} (${signed(riseDiff, fmt.value(riseDiff))})`;
    if (dropDiff < 0) sentence += `; largest drop ${named(dropDiff)} (${fmt.value(dropDiff)})`;
  }
  return sentence + ".";
}

// 산점도·버블: 점 개수, X 범위, 두 값의 관계, (버블) 크기 범위
function describePoints(items, fmt, xName, yName, sizeName) {
  const xs = items.map(item => item.xValue);
  const ys = items.map(item => item.value);
  const lines = [
    allSame(xs)
      ? `${count(items.length, "point")}. All ${xName} values are ${fmt.x(xs[0])}.`
      : `${count(items.length, "point")}. ${xName} ranges from ${fmt.x(min(xs))} to ${fmt.x(max(xs))}.`
  ];

  // 점이 3개 미만이거나 X나 Y가 모두 같은 값이면 상관관계를 말할 수 없음
  const r = items.length >= 3 && !allSame(xs) && !allSame(ys) ? sampleCorrelation(xs, ys) : NaN;
  if (Number.isFinite(r)) {
    lines.push(`${xName} and ${yName} have ${describeRelationship(r)} (r = ${r.toFixed(2)}).`);
  }
  if (sizeName) {
    const sizes = items.map(item => item.size);
    lines.push(`Bubble size shows ${sizeName}, from ${fmt.size(min(sizes))} to ${fmt.size(max(sizes))}.`);
  }
  return lines;
}

// "더 자세히" 상세 문장 목록
function getDetails(type, series, xName, sizeName, fmt) {
  const isPointChart = type === "scatter" || type === "bubble";
  const multiple = series.length > 1;
  const lines = [];

  series.forEach(s => {
    const prefix = multiple ? `${s.name}: ` : "";
    const seriesLines = isPointChart
      ? [
          ...describePoints(s.items, fmt, xName, s.name, sizeName),
          describeValues(s.items, fmt, true, xName, s.name, sizeName)
        ]
      : [
          describeDistribution(s.items, fmt),
          type === "bar" ? describeRanking(s.items, fmt) : null,
          type === "line" ? describeChange(s.items, fmt) : null,
          type === "pie" ? describeShares(s.items, fmt) : describeValues(s.items, fmt, false)
        ];

    seriesLines
      .filter(Boolean)
      .forEach(line => lines.push(prefix + line));
  });

  // 계열이 여러 개면 합계가 가장 큰 계열 (같으면 함께 나열)
  if (series.length > 1 && !isPointChart) {
    const totals = series.map(s => ({ name: s.name, total: clean(sum(s.items.map(item => item.value))) }));
    const highest = Math.max(...totals.map(t => t.total));
    const names = totals.filter(t => t.total === highest).map(t => t.name).join(", ");
    lines.push(`Highest total: ${names} (${fmt.value(highest)}).`);
  }

  return lines;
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

  const short = series
    .map(s => describe(getStats(s.items), multiple ? s.name : "", fmt))
    .join(" ");

  const overall = getStats(series.flatMap(s =>
    s.items.map(item => ({
      label: multiple ? `${item.label} in ${s.name}` : item.label,
      value: item.value
    }))
  ));

  return {
    short,
    details: getDetails(type, series, xName, sizeName, fmt),
    rankedValues: type === "bar" && !multiple
      ? [...allItems].sort((a, b) => b.value - a.value).slice(0, MAX_LISTED)
          .map(item => [item.label, fmt.value(item.value)])
      : null,
    stats: {
      maximum: `${fmt.value(overall.highest.value)} (${overall.highest.labels})`,
      minimum: `${fmt.value(overall.lowest.value)} (${overall.lowest.labels})`,
      difference: fmt.value(overall.difference),
      average: fmt.stat(overall.average)
    }
  };
}
