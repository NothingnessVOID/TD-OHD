/**
 * The unified "Copy data" dialog.
 *
 * The natal chart export is always included; Transit and the Sleep chart are
 * optional sections, and each one can need preparation before the text exists:
 * the Sleep chart needs a lunar-arc solve, and the Transit of a page that shows
 * no transit needs the Transit page's moment. All of that happens here, while
 * the dialog is open, so the confirm click can build the text synchronously and
 * hand it to `copyFromButton()` inside the user's gesture — the async clipboard
 * API is started before any await there, and the legacy `execCommand` fallback
 * stays available for Safari and embedded WebViews. A blocked copy still lands
 * on the existing manual-copy dialog.
 *
 * Per-page facts (which moment a transit belongs to, whether the rendered
 * snapshot is ready, whether a composite is on screen) come from the caller as
 * plain accessors; this module owns the dialog, its states and the invalidation
 * rules. A preparation result belongs to one generation: unchecking the option,
 * re-opening the dialog or closing it bumps that generation and a late answer is
 * dropped instead of being copied.
 *
 * Careful: `#copy-data-status` is the single live status line (loading, not
 * ready, failure, ready) and the option ids are the test hooks
 * `#copy-data-transit` / `#copy-data-dream` / `#copy-data-confirm`.
 */
import { formatChartDataExport } from './chart-data-export.js';
import { openOperationDialog, renderDialogHeader } from './operation-dialog.js';
import { esc } from './format.js';
import { t } from './i18n.js';
import { formatTransitOffset } from './transit-time.js';

/** `2026-01-02 03:04:05 GMT+8` — the same wording the export's Transit section uses. */
function momentText(snapshot) {
  if (!snapshot || !/^\d{4}-\d{2}-\d{2}$/.test(snapshot.date || '')) return '';
  return `${snapshot.date} ${snapshot.time} ${formatTransitOffset(snapshot.offset).replace(/^UTC/, 'GMT')}`;
}

const optionMarkup = option => `
  <div class="copy-data-option">
    <input type="checkbox" id="${option.domId}" aria-describedby="${option.domId}-note"${option.defaultChecked ? ' checked' : ''}>
    <div class="copy-data-option-body">
      <label class="copy-data-option-title" for="${option.domId}">${esc(t(option.titleKey))}</label>
      <p class="copy-data-option-note" id="${option.domId}-note"></p>
      <button type="button" class="btn-secondary btn-small copy-data-retry hidden" data-copy-retry="${option.id}">${esc(t('Retry'))}</button>
    </div>
  </div>`;

/**
 * Prepare optional data while the dialog is open, then hand off the text on confirm.
 *
 * @param {object} options
 * @param {object} options.chart - computed chart results; never the birth record
 * @param {object[]} options.options - Transit and Sleep chart descriptors:
 *   `{ id, domId, titleKey, defaultChecked, note: { key, params }, sync, load }`.
 *   `sync` returns an already-rendered snapshot or null; `load` solves one on
 *   demand. Both absent means the section can never be included here.
 * @param {{key: string, params?: object}|null} [options.banner] - page-level note
 *   (the sleep chart comparison, for example)
 * @param {(text: string) => void} options.onCopy - called inside the confirm gesture
 * @param {() => void} options.onClose - clears the caller's dialog reference and restores focus
 */
export function openCopyDataDialog({ chart, options, banner = null, onCopy, onClose }) {
  const rows = options.map(option => ({
    ...option,
    note: option.note || { key: 'Included.' },
    unavailableKey: option.unavailableKey || 'This section is not ready yet.',
    errorKey: option.errorKey || 'This section could not be prepared. Retry or untick it.',
    checked: Boolean(option.defaultChecked),
    state: 'idle', // idle | loading | ready | unavailable | error
    value: null,
    token: 0,
  }));
  let closed = false;

  const content = `<section class="modal copy-data-dialog" id="copy-data-dialog" aria-label="${esc(t('Copy data'))}">
    ${renderDialogHeader(t('Copy data'))}
    <p class="copy-data-intro">${esc(t('Natal chart data is always included.'))}</p>
    ${banner ? `<p class="copy-data-banner">${esc(t(banner.key, banner.params))}</p>` : ''}
    <div class="copy-data-options">${rows.map(optionMarkup).join('')}</div>
    <p class="operation-message copy-data-status" id="copy-data-status" role="status"></p>
    <div class="modal-actions">
      <button type="button" class="btn-primary" id="copy-data-confirm">${esc(t('Copy'))}</button>
    </div>
  </section>`;

  const dialog = openOperationDialog({
    content,
    initialFocus: `#${rows[0].domId}`,
    onClose: () => {
      closed = true;
      onClose();
    },
  });
  const { root, overlay, close } = dialog;
  // Interacting with the modal should not dismiss its underlying return target.
  overlay.addEventListener('click', event => event.stopPropagation());

  const status = root.querySelector('#copy-data-status');
  const confirm = root.querySelector('#copy-data-confirm');
  let copyError = null;

  const nodeFor = row => ({
    input: root.querySelector(`#${row.domId}`),
    note: root.querySelector(`#${row.domId}-note`),
    retry: root.querySelector(`[data-copy-retry="${row.id}"]`),
  });

  function noteText(row) {
    const source = t(row.note.key, row.note.params);
    if (!row.checked) return `${source} · ${t('Excluded.')}`;
    if (row.state === 'idle') return source;
    if (row.state === 'loading') return `${source} · ${t('Preparing…')}`;
    if (row.state === 'unavailable') return `${source} · ${t('Not ready yet.')}`;
    if (row.state === 'error') return `${source} · ${t('Failed.')}`;
    const moment = momentText(row.value);
    return moment ? `${source} · ${moment}` : `${source} · ${t('Included.')}`;
  }

  function statusText() {
    if (copyError) return t(copyError);
    const active = rows.filter(row => row.checked);
    if (active.some(row => row.state === 'loading')) return t('Preparing the data…');
    const failed = active.find(row => row.state === 'unavailable' || row.state === 'error');
    if (failed) {
      if (failed.state === 'unavailable') return t(failed.unavailableKey);
      return t(failed.errorKey);
    }
    if (!active.length) return t('Natal chart data only.');
    return t('Ready to copy.');
  }

  function render() {
    for (const row of rows) {
      const { note, retry } = nodeFor(row);
      if (note) note.textContent = noteText(row);
      if (retry) retry.classList.toggle('hidden', !row.checked || !['unavailable', 'error'].includes(row.state));
    }
    status.textContent = statusText();
    confirm.disabled = rows.some(row => row.checked && row.state !== 'ready');
  }

  async function prepare(row) {
    const token = ++row.token;
    row.value = null;
    row.state = 'idle';
    if (!row.checked) { render(); return; }
    copyError = null;
    row.state = 'loading';
    render();
    try {
      const rendered = typeof row.sync === 'function' ? row.sync() : null;
      if (token !== row.token || closed) return;
      if (rendered) { row.value = rendered; row.state = 'ready'; render(); return; }
      if (typeof row.load !== 'function') { row.state = 'unavailable'; render(); return; }
      const value = await row.load();
      if (token !== row.token || closed) return;
      if (!value) { row.state = 'unavailable'; render(); return; }
      row.value = value;
      row.state = 'ready';
      render();
    } catch {
      if (token !== row.token || closed) return;
      row.state = 'error';
      render();
    }
  }

  function buildExportText() {
    const transit = rows.find(row => row.id === 'transit');
    const sleep = rows.find(row => row.id === 'dream');
    if (transit?.checked && !transit.value) throw new Error('Transit results unavailable');
    if (sleep?.checked && !sleep.value) throw new Error('Sleep chart results unavailable');
    return formatChartDataExport({
      chart,
      transit: transit?.checked ? transit.value.activations : null,
      transitMoment: transit?.checked ? transit.value : null,
      sleep: sleep?.checked ? sleep.value : null,
    });
  }

  for (const row of rows) {
    const { input, retry } = nodeFor(row);
    input?.addEventListener('change', () => {
      row.checked = input.checked;
      row.token += 1; // a result for the previous state is stale, checked or not
      row.value = null;
      row.state = 'idle';
      copyError = null;
      if (row.checked) prepare(row);
      else render();
    });
    retry?.addEventListener('click', () => prepare(row));
    if (row.checked) prepare(row);
  }

  confirm.addEventListener('click', () => {
    if (closed || confirm.disabled) return;
    let text;
    try {
      text = buildExportText();
    } catch {
      copyError = 'Data was not ready. Retry the option you want to include.';
      render();
      return;
    }
    // Restore the share trigger before copying so both the legacy textarea
    // and manual fallback use the same focus and feedback path as other entries.
    close('confirm');
    onCopy(text);
  });

  render();
  return close;
}
