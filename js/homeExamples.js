import { buildChartOption } from './chartBuilder.js';
import { getPalette } from './palettes.js';

const data = {
  columns: ['Group', 'Bus', 'Walk'],
  rows: [['Commute', 60, 40]]
};
const palette = getPalette('general', 'okabe-ito');

for (const container of document.querySelectorAll('.sample-chart')) {
  if (!window.echarts) {
    container.textContent = 'Bus: 60 · Walk: 40';
    continue;
  }

  const style = container.dataset.style;
  const colors = style === 'basic' ? ['#455c8d', '#7f458d'] : palette;
  const option = buildChartOption({
    data,
    chartType: 'bar',
    highContrast: style === 'contrast'
  }, colors);

  // Keep the same scale and leave room for value labels in all three previews.
  option.animation = false;
  option.yAxis.max = 80;
  option.grid = { top: 42, bottom: 8, left: 4, right: 4, containLabel: true };
  option.legend.selectedMode = false;
  option.tooltip.show = false;
  for (const series of option.series) series.silent = true;

  const chart = window.echarts.init(container);
  chart.setOption(option);
  new ResizeObserver(() => chart.resize()).observe(container);
}
