/** The header's share menu follows the visible view, not the last rendered chart. */
import { copyFromButton, setButtonFeedback } from './clipboard.js';
import { openCopyDataDialog } from './copy-data-dialog.js';
import { t } from './i18n.js';
import { birthToParams, connectionUrl, shareUrl } from './share.js';
import { fontCssForExport } from './font-export.js';
import { getFontPreference } from './font-preference.js';

const menu = () => document.getElementById('chart-share-menu');
const actions = () => menu().querySelector('.chart-share-actions');
let dismissalBound = false;
let closeCopyDialog = null;

function siteColor(token) {
  const color = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (!color) throw new Error(`Missing appearance token: ${token}`);
  return color;
}

function bindShareMenuDismissal() {
  if (dismissalBound) return;
  dismissalBound = true;
  document.addEventListener('click', event => {
    const shareMenu = menu();
    if (shareMenu?.open && !shareMenu.contains(event.target)) shareMenu.open = false;
  });
  document.addEventListener('keydown', event => {
    const shareMenu = menu();
    if (event.key !== 'Escape' || !shareMenu?.open) return;
    shareMenu.open = false;
    shareMenu.querySelector('summary')?.focus();
  });
}

function downloadPng(blob, filename) {
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

async function renderLocalChartPng() {
  const original = document.querySelector('#bodygraph-container svg');
  if (!original) throw new Error('Bodygraph unavailable');
  const fontCss = await fontCssForExport(original);
  const clone = original.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const originals = [original, ...original.querySelectorAll('*')];
  const copies = [clone, ...clone.querySelectorAll('*')];
  for (let index = 0; index < originals.length; index++) {
    const style = getComputedStyle(originals[index]);
    for (const property of ['fill', 'stroke', 'stroke-width', 'opacity', 'color', 'font-family', 'font-size', 'font-weight', 'display']) {
      const value = style.getPropertyValue(property);
      if (value) copies[index].style.setProperty(property, value);
    }
  }
  // Capture the finished graph even when the user exports during its entrance animation.
  clone.querySelectorAll('.bg-reveal, .bg-reveal-paths').forEach(node => {
    node.classList.remove('bg-reveal', 'bg-reveal-paths');
    node.style.setProperty('animation', 'none');
    node.style.setProperty('opacity', '1');
  });
  if (fontCss) { const style = document.createElementNS('http://www.w3.org/2000/svg', 'style'); style.textContent = fontCss; clone.prepend(style); }
  const svgUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = svgUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const context = canvas.getContext('2d');
    context.fillStyle = siteColor('--bg');
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = siteColor('--text');
    context.textAlign = 'center';
    context.font = '52px sans-serif';
    context.fillText('Human Design', 540, 150);
    const ratio = Math.min(900 / image.width, 1450 / image.height);
    const width = image.width * ratio;
    const height = image.height * ratio;
    context.drawImage(image, (1080 - width) / 2, 280 + (1450 - height) / 2, width, height);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png'));
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

async function renderViewPng(view) {
  const root = document.getElementById(`${view}-view`);
  if (!root || root.classList.contains('hidden')) throw new Error('View unavailable');
  // Keep the screenshot local. Loading the renderer on demand avoids adding it
  // to the initial chart, transit, and timeline bundles.
  const { toBlob } = await import('html-to-image');
  const fontEmbedCSS = await fontCssForExport(root);
  const width = Math.ceil(root.getBoundingClientRect().width);
  const height = Math.ceil(root.getBoundingClientRect().height);
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(24_000_000 / Math.max(width * height, 1)));
  const blob = await toBlob(root, {
    backgroundColor: siteColor('--bg'),
    pixelRatio,
    fontEmbedCSS,
    skipFonts: !fontEmbedCSS,
    // Export the visible view as it is, including its current scroll position.
    width,
    height,
  });
  if (!blob) throw new Error('PNG export failed');
  return blob;
}

export async function saveViewImage(view) {
  downloadPng(await renderViewPng(view), `td-ohd-${view}.png`);
}

/** One copy path for the menu: shared helper, then keep focus in the header. */
async function copyFromEntry(button, text, { success, reset }) {
  const copied = await copyFromButton(button, text, { success, reset });
  // Clicks inside the manual dialog dismiss the share menu (and the "more" menu
  // that holds it), so restore focus to whatever of them is still on screen
  // instead of letting the dialog drop it onto the body.
  if (!copied) focusShareTrigger(button);
  return copied;
}

/** The first visible menu trigger, so focus never lands on the document body. */
function focusShareTrigger(button) {
  const shareMenu = menu();
  const candidates = [button, shareMenu?.querySelector('summary'), document.getElementById('more-toggle')];
  for (const node of candidates) {
    if (!node?.isConnected || !node.getClientRects().length) continue;
    node.focus({ preventScroll: true });
    if (document.activeElement === node) return;
  }
}

/**
 * The per-page facts the copy-data dialog needs, as plain accessors.
 *
 * Transit is resolved differently on each page, and that difference is the
 * product: the Transits and Timeline pages export the snapshot they already
 * rendered; the chart exports the moment the Transit page has selected, solved
 * lazily without touching that page; the Sleep chart page exports the moment of
 * its own control, or the Transit page's when a comparison is on screen (a
 * composite has no overlay moment of its own). The sleep section is always the
 * personal sleeping design, which never needs a moment.
 */
function copyDataOptions(view, providers) {
  const copy = providers.copy || {};
  const dream = copy.dream || {};
  const rendered = typeof providers[view] === 'function' ? providers[view] : null;
  const transitSelection = () => (typeof copy.transitSelection === 'function' ? copy.transitSelection() : null);
  const dreamState = () => (typeof dream.state === 'function' ? dream.state() : { comparison: false, selection: null });
  const computeTransit = selection => (typeof copy.computeTransit !== 'function' || !selection
    ? Promise.resolve(null) : copy.computeTransit(selection));

  const transit = {
    id: 'transit',
    domId: 'copy-data-transit',
    titleKey: 'Transit',
    defaultChecked: view === 'transits' || view === 'timeline',
    note: { key: 'Uses the transit moment shown on this page.' },
    unavailableKey: 'Transit data is not ready yet',
    errorKey: 'Transit data could not be prepared. Retry or untick Transit.',
    sync: null,
    load: null,
  };
  if (view === 'transits' || view === 'timeline') {
    // The rendered snapshot is the only transit this page may export: no
    // calculation happens when copying, and a stale render yields null.
    transit.sync = rendered ? () => rendered() : null;
  } else if (view === 'chart') {
    transit.note = { key: 'Uses the moment selected on the Transit page.' };
    transit.load = async () => {
      const selection = transitSelection();
      const snapshot = await computeTransit(selection);
      // The Transit page's moment moved while this solve was running.
      if (!selection || transitSelection()?.instant !== selection.instant) return null;
      return snapshot;
    };
  } else if (view === 'dream') {
    transit.note = { key: 'Uses the moment selected on the Sleep chart page.' };
    transit.load = async () => {
      const before = dreamState();
      const selection = before.comparison ? transitSelection() : before.selection;
      const snapshot = await computeTransit(selection);
      const after = dreamState();
      const latest = after.comparison ? transitSelection() : after.selection;
      if (!selection || latest?.instant !== selection.instant) return null;
      return snapshot;
    };
  }

  const comparison = view === 'dream' && dreamState().comparison;
  if (comparison) {
    transit.note = { key: 'Uses the moment selected on the Transit page; a comparison has no moment of its own.' };
  }
  const sleep = {
    id: 'dream',
    domId: 'copy-data-dream',
    titleKey: 'Sleep chart',
    defaultChecked: view === 'dream',
    note: { key: 'Adds the current person’s sleep type, defined centers, complete channels and planetary Gate.Line activations.' },
    unavailableKey: 'Sleep chart data is not ready yet.',
    errorKey: 'Sleep chart data could not be prepared. Retry or untick Sleep chart.',
    // A rendered model is reused when it matches the loaded chart; otherwise the
    // personal design is solved again with no overlay and no page side effects.
    sync: typeof dream.cachedSleep === 'function' ? () => dream.cachedSleep() : null,
    load: typeof dream.computeSleep === 'function' ? () => dream.computeSleep() : null,
  };

  return {
    options: [transit, sleep],
    banner: comparison
      ? { key: 'In comparison mode, the export covers the current person only.' }
      : null,
  };
}

export function configureShareMenu(view, currentData, providers = {}) {
  const birth = currentData?.birth;
  const chart = currentData?.chart;
  const copyDataAvailable = Boolean(chart) && ['chart', 'transits', 'timeline', 'dream'].includes(view);
  // A reconfiguration means a new page or a new chart: any export dialog left
  // over describes data that is no longer on screen.
  closeCopyDialog?.();
  closeCopyDialog = null;
  bindShareMenuDismissal();
  const shareMenu = menu();
  const available = view === 'library' || Boolean(birth);
  shareMenu.open = false;
  shareMenu.classList.toggle('hidden', !available);
  if (!available) {
    actions().replaceChildren();
    return;
  }

  actions().innerHTML = `${view === 'chart' ? `<button id="share-chart" class="btn-secondary btn-small">${t('Copy chart link')}</button>` : ''}
    ${copyDataAvailable ? `<button id="copy-data" class="btn-secondary btn-small">${t('Copy data')}</button>` : ''}
    <button id="save-image" class="btn-secondary btn-small">${t('Save image')}</button>
    ${view === 'chart' ? `<button id="invite-compare" class="btn-secondary btn-small">${t('Invite to compare')}</button>` : ''}`;

  if (copyDataAvailable) {
    document.getElementById('copy-data').addEventListener('click', event => {
      const button = event.currentTarget;
      closeCopyDialog = openCopyDataDialog({
        chart,
        ...copyDataOptions(view, providers),
        onCopy: text => copyFromEntry(button, text, { success: 'Data copied ✓', reset: 'Copy data' }),
        onClose: () => {
          closeCopyDialog = null;
          focusShareTrigger(button);
        },
      });
    });
  }

  if (view === 'chart') {
    document.getElementById('share-chart').addEventListener('click', async event => {
      const button = event.currentTarget;
      try {
        await copyFromEntry(button, shareUrl(birth), { success: 'Link copied ✓', reset: 'Copy chart link' });
      } catch {
        setButtonFeedback(button, 'Copy blocked — please try again', 'Copy chart link');
      }
    });
    document.getElementById('invite-compare').addEventListener('click', async event => {
      const button = event.currentTarget;
      try {
        await copyFromEntry(button, connectionUrl(birth), { success: 'Invite copied ✓', reset: 'Invite to compare' });
      } catch {
        setButtonFeedback(button, 'Copy blocked — please try again', 'Invite to compare');
      }
    });
  }

  document.getElementById('save-image').addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = t('Preparing…');
    try {
      if (view !== 'chart') {
        await saveViewImage(view);
      } else if (getFontPreference() !== 'original' || ['static', 'desktop'].includes(import.meta.env.MODE)) {
        downloadPng(await renderLocalChartPng(), 'human-design-chart.png');
      } else {
        try {
          const params = birthToParams(birth);
          params.set('format', 'story');
          if (document.documentElement.getAttribute('data-theme') === 'dark') params.set('theme', 'dark');
          const response = await fetch(`/og/card.png?${params}`);
          if (!response.ok || !response.headers.get('content-type')?.startsWith('image/png')) throw new Error('render failed');
          downloadPng(await response.blob(), 'human-design-chart.png');
        } catch {
          downloadPng(await renderLocalChartPng(), 'human-design-chart.png');
        }
      }
      setButtonFeedback(button, 'Saved ✓', 'Save image');
    } catch {
      setButtonFeedback(button, 'Image unavailable here', 'Save image');
    } finally {
      button.disabled = false;
    }
  });
}
