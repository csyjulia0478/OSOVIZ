/**
 * dataInput.js - 데이터 입력 표 (input.html)
 *
 * 기능: 행·열 추가/삭제, 열 이름 수정, 숫자 검증, 빈 칸 경고, state 저장, 복사 붙여넣기, 파일 업로드
 * Tabulator 6.x, PapaParse, SheetJS(XLSX) 를 이 모듈보다 먼저 로드해야 한다.
 *
 * 사용:
 *   import { initDataInput } from './js/dataInput.js';
 *   initDataInput();
 *
 * 저장: Next 링크를 누르면 검증하고, 오류가 없을 때만 state.data 에 저장한다.
 *   data = { columns: ['Label', 'Sales'], rows: [['Jan', 120], ['Feb', '']] }
 *   첫 열은 문자열, 나머지 열은 숫자, 빈 칸은 '' 로 저장한다.
 *
 * 붙여넣기: 입력칸 밖에서 Ctrl+V 하면 복사한 표(엑셀 등)로 전체를 바꾼다. 첫 행은 열 이름이 된다.
 *   파싱 오류가 있거나 헤더 아래 데이터가 없으면 안내만 하고 기존 표를 유지한다.
 * 파일 업로드: .csv .xlsx .xls (10MB 이하). 첫 시트만 읽고 첫 행은 열 이름이 된다. (헤더만 있으면 기존 표 유지)
 *   파일 자체의 문제(빈 파일, 빈 시트, 큰 파일 등)는 file-upload-status / data-input-error 에 표시하고,
 *   불러온 값의 문제(숫자 아님, 빈 칸)는 표 아래에 표시한다.
 *
 * 마크업에 있어야 하는 id: data-input-help
 * (next-step 이 있으면 Next 클릭 시 저장, data-file 이 있으면 파일 업로드 연결).
 * 행/열 버튼, 표, 안내/오류/경고 문구는
 * 마크업에 없으면 data-input-help 뒤에 JS 가 만든다. (오류/경고는 표 바로 아래에 함께 표시)
 *
 * 스타일용 클래스: cell-error, cell-empty, cell-placeholder
 */
import { getState, updateState } from './state.js';

const MAX_LINES = 6;
const MAX_FILE_MB = 10;

let table = null;
let colCounter = 0;
let lastCol = null;
const el = {};

/* ---------- 유틸 ---------- */

// 빈 값 판별 (null, 공백)
const isEmpty = (v) => v === null || v === undefined || String(v).trim() === '';

// 숫자 변환 (실패 시 null, "12%" 허용, 쉼표는 "1,234" 형식만 허용)
function toNumber(v) {
  if (v === null || v === undefined || typeof v === 'boolean') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).trim().replace(/%$/, '');
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return null;
  const number = Number(s);
  return Number.isFinite(number) ? number : null;
}

// HTML 특수문자 치환
const escapeHtml = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 빈 열 이름의 기본값
const defaultHeader = (i) => (i === 0 ? 'Label' : `Series ${i}`);

/* ---------- 메시지 ---------- */

// 메시지 영역 출력 (최대 6줄)
function render(node, lines, label = '') {
  node.replaceChildren();
  const list = Array.isArray(lines) ? lines : lines ? [lines] : [];
  if (list.length && label) {
    const prefix = document.createElement('strong');
    prefix.textContent = label + ': ';
    node.append(prefix);
    if (label === 'Error') node.append(document.createElement('br'));
  }
  list.slice(0, MAX_LINES).forEach((t, i) => {
    if (i) node.append(document.createElement('br'));
    node.append(t);
  });
  if (list.length > MAX_LINES) {
    node.append(document.createElement('br'), `… and ${list.length - MAX_LINES} more`);
  }
}

// 메시지 종류: 안내 / 오류 / 경고
const showStatus = (lines) => render(el.status, lines);
const showError = (lines) => render(el.error, lines, 'Error');
const showWarning = (lines) => render(el.warning, lines, 'Warning');
const showFileStatus = (lines) => render(el.fileStatus, lines);
const showFileError = (lines) => render(el.fileError, lines, 'Error');

// 메시지를 표시할 위치: 표 아래 / 파일 업로드 영역
const tableOut = { status: showStatus, error: showError };
const fileOut = { status: showFileStatus, error: showFileError };

// 모든 메시지 지움
function clearMessages() {
  [el.status, el.error, el.warning, el.fileStatus, el.fileError].forEach((n) => render(n, ''));
}

// 오류 출력 (안내 문구는 지움)
function fail(message, out = tableOut) {
  out.status('');
  out.error(message);
}

/* ---------- 표 ---------- */

// 셀 표시 (빈 칸 / ⊗ 오류 / 정상)
function makeFormatter(isValueCol) {
  return (cell) => {
    const v = cell.getValue();
    const node = cell.getElement();
    node.classList.remove('cell-error', 'cell-empty');
    if (isEmpty(v)) {
      node.classList.add('cell-empty');
      return '<span class="cell-placeholder">(empty)</span>';
    }
    if (isValueCol && toNumber(v) === null) {
      node.classList.add('cell-error');
      return '⊗ ' + escapeHtml(v);
    }
    return escapeHtml(v);
  };
}

// 열 설정 (셀 편집, 제목 더블클릭으로 이름 수정)
function colDef(field, title, isValueCol) {
  return {
    title, field, editor: 'input', editableTitle: true, headerSort: false, minWidth: 100,
    hozAlign: isValueCol ? 'right' : 'left', formatter: makeFormatter(isValueCol)
  };
}

// 전체 열 구성 (체크박스 + 행 번호 + 데이터 열)
function buildColumns(headers) {
  return [
    {
      formatter: 'rowSelection', titleFormatter: 'rowSelection', hozAlign: 'center',
      headerSort: false, width: 44, resizable: false,
      cellClick: (e, cell) => cell.getRow().toggleSelect()
    },
    { title: '#', formatter: 'rownum', hozAlign: 'center', headerSort: false, width: 50, resizable: false },
    ...headers.map((h, i) => colDef('c' + i, h, i > 0))
  ];
}

// 데이터 열만 추출
const dataColumns = () => table.getColumns().filter((c) => /^c\d+$/.test(c.getField() || ''));

// 표 전체 교체 (열 이름 + 행)
async function setTable(headers, rows) {
  const records = rows.map(row => {
    const record = {};
    headers.forEach((_, index) => { record['c' + index] = row[index] ?? ''; });
    return record;
  });

  // 열만 교체된 중간 상태를 렌더링하지 않도록 열과 행을 한 번에 전달한다.
  if (table) table.destroy();
  colCounter = headers.length;
  lastCol = null;
  table = new Tabulator(el.tableEl, {
    data: records,
    columns: buildColumns(headers),
    layout: 'fitDataStretch',
    autoResize: false,
    maxHeight: '420px',
    selectableRows: 'highlight',
    placeholder: false
  });
  await new Promise((resolve) => table.on('tableBuilt', resolve));

  table.on('cellClick', (e, cell) => {
    const col = cell.getColumn();
    if (/^c\d+$/.test(col.getField() || '')) lastCol = col;
  });
}

/* ---------- 검증 / 저장 ---------- */

// 검증 (오류: 숫자 아님 / 경고: 빈 칸), state 변경 없음
function check() {
  const cols = dataColumns();
  const fields = cols.map((c) => c.getField());
  const columns = cols.map((c, i) => String(c.getDefinition().title || '').trim() || defaultHeader(i));
  const errors = [];
  const warnings = [];
  const rows = [];

  table.getData().forEach((obj, r) => {
    const raw = fields.map((f) => obj[f]);
    if (raw.every(isEmpty)) return;
    rows.push(raw.map((v, c) => {
      if (isEmpty(v)) {
        warnings.push(`Row ${r + 1}, "${columns[c]}" is empty.`);
        return '';
      }
      if (c === 0) return String(v).trim();
      const n = toNumber(v);
      if (n === null) errors.push(`Row ${r + 1}, "${columns[c]}": "${String(v).slice(0, 20)}" is not a number. Enter a number or leave it empty.`);
      return n === null ? String(v) : n;
    }));
  });

  if (columns.length < 2) errors.push('At least one number column is required.');
  if (rows.length === 0) {
    errors.push('Enter a row of data or upload a file.');
  } else if (!rows.some(row => row.slice(1).some(Number.isFinite))) {
    errors.push('Enter at least one numeric value in a value column.');
  }
  return { columns, rows, errors, warnings };
}

// 오류 없을 때만 state 저장
function saveData() {
  const r = check();
  showWarning(r.warnings);
  if (r.errors.length) {
    showError(r.errors);
    return false;
  }
  showError('');
  updateState({ data: { columns: r.columns, rows: r.rows } });
  return true;
}

/* ---------- 붙여넣기 ---------- */

// 덮어쓰기 확인 (표에 입력한 내용이 있을 때만)
function confirmReplace() {
  const fields = dataColumns().map((c) => c.getField());
  const hasContent = table.getData().some((row) => fields.some((f) => !isEmpty(row[f])));
  return !hasContent || window.confirm('Replace the current table with the new data?');
}

// 엑셀 날짜 칸 → 'YYYY-MM-DD'
const formatDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// 칸 값 정리 (빈 값 '', 날짜 문자열, 숫자는 그대로, 나머지는 trim)
const cleanCell = (c) => {
  if (c === null || c === undefined) return '';
  if (c instanceof Date) return Number.isNaN(c.getTime()) ? '' : formatDate(c);
  return typeof c === 'number' ? c : String(c).trim();
};

// 2차원 배열을 표에 반영 (첫 행 = 열 이름), 반영 후 바로 검증. 붙여넣기/파일 업로드 공통
// 데이터 행이 없거나 열이 부족하면 기존 표를 그대로 둔다.
async function applyMatrix(matrix, sourceName, out = tableOut) {
  const rows = matrix
    .map((r) => r.map(cleanCell))
    .filter((r) => r.some((c) => !isEmpty(c)));

  if (!rows.length) return fail('The data is empty.', out);
  if (rows.length < 2) {
    return fail('No data rows were found below the header row. The current table was not changed.', out);
  }

  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  if (width < 2) return fail('At least 2 columns are needed (a label column and a number column).', out);
  rows.forEach((r) => { while (r.length < width) r.push(''); });

  const headers = rows[0].map((h, i) => (isEmpty(h) ? defaultHeader(i) : String(h)));
  await setTable(headers, rows.slice(1));

  const result = check();
  showError(result.errors);
  showWarning(result.warnings);
  out.status(
    result.errors.length
      ? `${sourceName} was loaded, with issues. Check the messages below the table.`
      : `${sourceName} was loaded. Check the table, then choose Next.`
  );
}

// 복사한 텍스트 해석 (PapaParse, 엑셀 복사본은 탭 구분)
async function parsePastedText(text) {
  clearMessages();
  if (isEmpty(text)) return fail('The pasted content is empty.');
  const clean = String(text).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  const cfg = { skipEmptyLines: 'greedy' };
  if (clean.includes('\t')) cfg.delimiter = '\t';
  if (typeof Papa === 'undefined') return fail('The paste reader did not load. Reload the page or type directly into the table.');
  const res = Papa.parse(clean, cfg);
  // 구분자를 못 찾는 경우(열 1개)는 아래 열 개수 검사에서 안내하므로 제외
  const errors = res.errors.filter((e) => e.code !== 'UndetectableDelimiter');
  if (errors.length) {
    return fail([
      'The pasted data could not be read correctly. The current table was not changed.',
      ...errors.map((e) => (e.row === undefined ? e.message : `Row ${e.row + 1}: ${e.message}`))
    ]);
  }
  return applyMatrix(res.data, 'Pasted data');
}

/* ---------- 파일 업로드 ---------- */

// CSV 글자 인코딩 판별 (UTF-8 이 아니면 한국어 엑셀의 EUC-KR 로 해석)
function decodeCsv(buf) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder('euc-kr').decode(buf);
  }
}

// 파일 업로드 (SheetJS, 첫 시트만 / 첫 행 = 열 이름)
// 막는 경우: 지원하지 않는 형식, 빈 파일, 10MB 초과, 빈 시트, 읽기 실패(손상/암호)
// 숫자가 아닌 값은 막지 않고, 불러온 뒤 표 아래 오류로 알려서 직접 고치게 한다.
async function loadFile(file) {
  clearMessages();
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!['csv', 'xlsx', 'xls'].includes(ext)) return fail('Only .csv, .xlsx and .xls files are supported.', fileOut);
  if (file.size === 0) return fail('The file is empty. Choose a file with headings and at least one data row.', fileOut);
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    return fail(`The file is too large. The limit is ${MAX_FILE_MB} MB.`, fileOut);
  }

  showFileStatus('Loading the file…');
  try {
    if (typeof XLSX === 'undefined') {
      return fail('The file reader did not load. Reload the page and try again.', fileOut);
    }
    const buf = await file.arrayBuffer();
    const wb = ext === 'csv'
      ? XLSX.read(decodeCsv(buf), { type: 'string', raw: true })
      : XLSX.read(buf, { type: 'array', cellDates: true });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const matrix = ws ? XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: false }) : [];
    if (!matrix.some((r) => r.some((c) => !isEmpty(c)))) return fail('The first sheet is empty.', fileOut);
    return await applyMatrix(matrix, file.name, fileOut);
  } catch (err) {
    console.error('[dataInput] failed to read file', err);
    return fail('The file could not be read. Open it on your computer, save a new copy, and try again.', fileOut);
  }
}

/* ---------- 화면 연결 ---------- */

// id 요소 조회, 없으면 생성
function ensure(id, tag, anchor, { text = '', role = '' } = {}) {
  let node = document.getElementById(id);
  if (!node) {
    node = document.createElement(tag);
    node.id = id;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    if (role) node.setAttribute('role', role);
    anchor.after(node);
  }
  return node;
}

// 버튼·표·안내 영역 배치
function buildControls() {
  let a = el.help;
  a = el.addRow = ensure('add-row', 'button', a, { text: 'Add row' });
  a = el.deleteRow = ensure('delete-row', 'button', a, { text: 'Delete checked rows' });
  a = el.addCol = ensure('add-column', 'button', a, { text: 'Add column' });
  a = el.deleteCol = ensure('delete-column', 'button', a, { text: 'Delete column of the clicked cell' });
  a = el.tableEl = ensure('data-table', 'div', a);
  a = el.status = ensure('data-table-status', 'p', a, { role: 'status' });
  a = el.error = ensure('data-table-error', 'p', a, { role: 'alert' });
  el.warning = ensure('data-input-warning', 'p', a, { role: 'status' });
}

// 행·열 버튼, Next 이벤트 연결
function bindEvents() {
  // 마지막 데이터 셀에서만 Tabulator의 셀 이동을 마치고 차트 설정으로 이동한다.
  el.tableEl.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
    const cell = event.target.closest('.tabulator-cell');
    if (!cell) return;
    const lastRow = table.getRows('active').at(-1);
    const lastColumn = dataColumns().at(-1);
    if (!lastRow || !lastColumn) return;
    const lastCell = lastRow.getCell(lastColumn.getField());
    if (!lastCell || cell !== lastCell.getElement()) return;

    const chartType = document.querySelector('#chart-type-options input:checked')
      || document.querySelector('#chart-type-options input');
    if (!chartType) return;
    event.preventDefault();
    event.stopPropagation();
    chartType.focus();
  }, true);

  el.addRow.addEventListener('click', () => {
    showStatus('');
    table.addRow({}, false);
  });

  el.deleteRow.addEventListener('click', async () => {
    const selected = table.getSelectedRows();
    if (!selected.length) return showStatus('Check the rows you want to delete first.');
    await Promise.all(selected.map(row => row.delete()));
    if (!table.getDataCount()) showStatus('Click Add row to start entering data.');
  });

  el.addCol.addEventListener('click', () => {
    table.addColumn(colDef('c' + colCounter++, defaultHeader(dataColumns().length), true));
  });

  el.deleteCol.addEventListener('click', () => {
    if (!lastCol) return showStatus('Click a cell in the column you want to delete first.');
    if (lastCol.getField() === 'c0') return showStatus('The first column (labels) cannot be deleted.');
    if (dataColumns().length <= 2) return showStatus('At least one number column must remain.');
    lastCol.delete();
    lastCol = null;
  });

  let importing = false;
  async function replaceInput(read) {
    if (importing || !confirmReplace()) return false;
    importing = true;
    try {
      await read();
      return true;
    } finally {
      importing = false;
    }
  }

  // 파일 선택
  if (el.file) {
    // 같은 파일을 다시 골라도 change 가 일어나도록, 선택창을 열 때 비운다.
    el.file.addEventListener('click', () => { el.file.value = ''; });
    el.file.addEventListener('change', async () => {
      const file = el.file.files[0];
      if (!file) return;
      if (!await replaceInput(() => loadFile(file))) el.file.value = '';
    });
  }

  // 입력칸 밖에서 Ctrl+V 하면 복사한 표로 전체를 바꾼다.
  document.addEventListener('paste', async (e) => {
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    const text = e.clipboardData.getData('text');
    if (isEmpty(text)) return;
    e.preventDefault();
    await replaceInput(() => parsePastedText(text));
  });

  el.next?.addEventListener('click', (event) => {
    if (saveData()) return;
    event.preventDefault();
    el.error.setAttribute('tabindex', '-1');
    el.error.focus();
  });

  const generateLink = document.querySelector('header nav a[href="generate.html"]');
  generateLink?.addEventListener('click', () => {
    const { columns, rows, errors } = check();
    if (errors.length === 0) updateState({ data: { columns, rows } });
  });
}

function bindChartType() {
  const chartTypeInputs = document.querySelectorAll('input[name="chart-type"]');
  const savedChartType = getState().chartType;
  const help = document.getElementById('chart-type-help');
  const descriptions = {
    bar: 'Compare categories. Use labels in the first column and numbers in the remaining columns.',
    line: 'Show change over time. Put dates or ordered labels first, followed by numeric values.',
    pie: 'Show parts of a whole. Use labels and a non-negative value column with at least one positive value.',
    scatter: 'Explore a relationship. Enter X and Y numbers in the same row. You can place a label column before them.',
    bubble: 'Compare position and size. Use labels, X, Y, and a non-negative size. With only X and Y, Y also sets the size.'
  };
  help.textContent = descriptions[savedChartType] || '';

  chartTypeInputs.forEach(input => {
    input.checked = input.value === savedChartType;

    input.addEventListener('change', () => {
      updateState({ chartType: input.value });
      help.textContent = descriptions[input.value];
    });
  });
}

/* ---------- 시작 ---------- */

// 시작 (표 생성, 저장된 데이터 복원)
export async function initDataInput() {
  el.help = document.getElementById('data-input-help');
  el.next = document.getElementById('next-step');
  el.file = document.getElementById('data-file');
  if (!el.help) {
    throw new Error('dataInput.js: required elements are missing in the page.');
  }

  bindChartType();
  buildControls();
  // 파일 업로드 영역의 안내/오류 자리 (마크업에 없으면 표 아래에 표시)
  el.fileStatus = document.getElementById('file-upload-status') || el.status;
  el.fileError = document.getElementById('data-input-error') || el.error;

  if (typeof Tabulator === 'undefined') {
    showError('The table editor did not load. Check your connection and reload the page.');
    for (const control of [el.addRow, el.deleteRow, el.addCol, el.deleteCol, el.file]) {
      if (control) control.disabled = true;
    }
    return;
  }

  const saved = getState().data;
  if (saved && saved.columns.length >= 2) await setTable(saved.columns, saved.rows);
  else await setTable([defaultHeader(0), defaultHeader(1)], [[], [], []]);

  // 행 수에 따라 바뀌는 표 높이는 무시하고, 바깥 영역의 폭이 달라질 때만 다시 그린다.
  const container = el.tableEl.parentElement;
  let previousWidth = container.getBoundingClientRect().width;
  const observer = new ResizeObserver(() => {
    const width = container.getBoundingClientRect().width;
    if (width === previousWidth) return;
    previousWidth = width;
    if (width > 0) table.redraw();
  });
  observer.observe(container);

  bindEvents();
}