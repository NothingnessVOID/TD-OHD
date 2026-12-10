import { formatChartDataExport } from './chart-data-export.js';
import { openOperationDialog, renderDialogHeader } from './operation-dialog.js';
import { mountTransitTimeControl } from './transit-time-control.js';
import { esc } from './format.js';
import { t, translatePage } from './i18n.js';

const optionMarkup = (id, title, checked) => `
  <div class="copy-data-option">
    <input type="checkbox" id="copy-data-${id}" aria-describedby="copy-data-${id}-note"${checked ? ' checked' : ''}>
    <div class="copy-data-option-body">
      <label class="copy-data-option-title" for="copy-data-${id}">${esc(t(title))}</label>
      <p class="copy-data-option-note" id="copy-data-${id}-note"></p>
    </div>
  </div>`;

/** Prepare a single sky snapshot for the selected moment and reuse it in both sections. */
export function openCopyDataDialog({ chart, initialMoment, includeTransit, includeSleep, comparison,
  computeTransit, getSleep, onCopy, onClose }) {
  const content = `<section class="modal copy-data-dialog" id="copy-data-dialog" aria-label="${esc(t('Copy data'))}">
    ${renderDialogHeader(t('Copy data'))}
    <p class="copy-data-intro">${esc(t('Natal chart data is always included.'))}</p>
    ${comparison ? `<p class="copy-data-banner">${esc(t('In comparison mode, the export covers the current person only.'))}</p>` : ''}
    <fieldset class="copy-data-time">
      <legend>${esc(t('Export time'))}</legend>
      <div class="tl" data-export-time></div>
    </fieldset>
    <div class="copy-data-options">
      ${optionMarkup('transit', 'Transit', includeTransit)}
      ${optionMarkup('dream', 'Sleep chart', includeSleep)}
    </div>
    <p class="operation-message copy-data-status" id="copy-data-status" role="status"></p>
    <div class="modal-actions">
      <button type="button" class="btn-secondary hidden" data-retry>${esc(t('Retry'))}</button>
      <button type="button" class="btn-primary" id="copy-data-confirm">${esc(t('Copy'))}</button>
    </div>
  </section>`;

  let closed = false;
  let control;
  const { root, overlay, close } = openOperationDialog({
    content,
    initialFocus: '#copy-data-transit',
    onClose: () => {
      closed = true;
      control.destroy();
      onClose();
    },
  });
  overlay.addEventListener('click', event => event.stopPropagation());

  const transit = root.querySelector('#copy-data-transit');
  const dream = root.querySelector('#copy-data-dream');
  const transitNote = root.querySelector('#copy-data-transit-note');
  const dreamNote = root.querySelector('#copy-data-dream-note');
  const status = root.querySelector('#copy-data-status');
  const confirm = root.querySelector('#copy-data-confirm');
  const retry = root.querySelector('[data-retry]');
  let moment;
  let sky = null;
  let sleep = null;
  let formatError = false;

  const needsSky = () => transit.checked || dream.checked;
  const note = (key, checked) => `${t(key)} · ${t(checked ? 'Included.' : 'Excluded.')}`;

  function render() {
    const skyRequired = needsSky();
    const canRetry = moment && ((skyRequired && sky?.failed) || (dream.checked && sleep?.failed));
    let message = 'Ready to copy.';
    if (!skyRequired) message = 'Natal chart data only.';
    else if (!moment) message = 'Choose a valid export time.';
    else if (sky?.failed) message = 'The export sky could not be calculated. Retry or clear both options.';
    else if (dream.checked && sleep?.failed) message = 'Sleep chart data could not be prepared. Retry or untick Sleep chart.';
    else if (!sky?.value || (dream.checked && !sleep?.value)) message = 'Preparing the data…';
    if (formatError) message = 'Data was not ready. Retry the option you want to include.';
    transitNote.textContent = note('Adds planetary activations at the export time.', transit.checked);
    dreamNote.textContent = note('Adds the personal Sleep chart and its transit overlay at the same export time.', dream.checked);
    status.textContent = t(message);
    retry.classList.toggle('hidden', !canRetry);
    confirm.disabled = skyRequired && (!moment || !sky?.value || (dream.checked && !sleep?.value));
  }

  function load(read) {
    const result = {};
    // Store a distinct result per request. Older completions can only write to their own result.
    Promise.resolve().then(read).then(value => {
      result.value = value;
      result.failed = !value;
    }, () => { result.failed = true; }).finally(() => { if (!closed) render(); });
    return result;
  }

  function prepare() {
    formatError = false;
    const selection = moment;
    if (selection && needsSky()) sky ??= load(() => computeTransit?.(selection));
    if (moment && dream.checked) sleep ??= load(() => getSleep?.());
    render();
  }

  function selectMoment(selection) {
    if (moment?.instant !== selection?.instant) sky = null;
    moment = selection;
    prepare();
  }

  control = mountTransitTimeControl({
    host: root.querySelector('[data-export-time]'),
    idPrefix: 'copy-export-time',
    initialMoment,
    onChange: selectMoment,
  });
  translatePage(root);
  selectMoment(control.getResolved());
  transit.addEventListener('change', prepare);
  dream.addEventListener('change', prepare);
  retry.addEventListener('click', () => {
    if (sky?.failed) sky = null;
    if (sleep?.failed) sleep = null;
    prepare();
  });

  confirm.addEventListener('click', () => {
    if (closed || confirm.disabled) return;
    let text;
    try {
      text = formatChartDataExport({
        chart,
        transit: transit.checked ? sky.value.activations : null,
        transitMoment: transit.checked ? sky.value : null,
        sleep: dream.checked ? sleep.value : null,
        sleepTransit: dream.checked ? sky.value : null,
      });
    } catch {
      formatError = true;
      render();
      return;
    }
    // Closing restores the share trigger before the synchronous clipboard handoff.
    close('confirm');
    onCopy(text);
  });

  return close;
}
