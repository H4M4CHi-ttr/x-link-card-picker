// ==UserScript==
// @name            X リンクカード選択
// @name:en         X Link Card Picker
// @name:ja         X リンクカード選択
// @namespace       https://x.com/
// @version         1.3.0
// @description     X の投稿で複数のリンクからカードに表示するリンクを選べます。
// @description:en  Choose which link card appears when composing an X post with multiple links.
// @description:ja  X の投稿で複数のリンクからカードに表示するリンクを選べます。
// @author          H4M4CHi-ttr
// @license         MIT
// @homepageURL     https://github.com/H4M4CHi-ttr/x-link-card-picker
// @supportURL      https://github.com/H4M4CHi-ttr/x-link-card-picker/issues
// @match           https://x.com/*
// @run-at          document-idle
// @grant           none
// @sandbox         raw
// @noframes
// ==/UserScript==

(() => {
  'use strict';

/*
MIT License

Copyright (c) 2026 H4M4CHi-ttr

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

/**
 * Create an inactive picker. Run in the page's main world after DOMContentLoaded.
 * Each provider owns its own marker so disabling one cannot unregister another.
 */
function createLinkCardPicker({ provider = 'extension' } = {}) {
  if (!['extension', 'userscript'].includes(provider)) throw new TypeError('Invalid provider');
  const attribute = 'data-x-link-card-picker-provider';
  const event = 'x-link-card-picker:providers-changed';
  const marker = document.createElement('meta');
  marker.setAttribute(attribute, provider);
  const monitor = new MutationObserver(reconcile);
  let stop;
  let enabled = false;
  let destroyed = false;

  function reconcile() {
    if (!enabled) return;
    const external = document.documentElement.getAttribute(attribute) === 'extension';
    const first = document.head.querySelector('meta[' + attribute + '="extension"]')
      ?? document.head.querySelector('meta[' + attribute + '="userscript"]');
    if (external || first !== marker) {
      stop?.();
      stop = undefined;
    } else if (!stop && !document.querySelector('style[data-x-link-card-picker]')) {
      stop = startPicker();
    }
  }

  function enable() {
    if (destroyed || enabled) return;
    enabled = true;
    monitor.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
    monitor.observe(document.head, { childList: true });
    document.addEventListener(event, reconcile);
    document.head.append(marker);
    document.dispatchEvent(new Event(event));
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    monitor.disconnect();
    document.removeEventListener(event, reconcile);
    stop?.();
    stop = undefined;
    marker.remove();
    document.dispatchEvent(new Event(event));
  }

  function destroy() {
    destroyed = true;
    disable();
  }

  return { enable, disable, destroy, get active() { return Boolean(stop); } };
}

function startPicker() {
  const toolbarClass = 'x-link-card-picker';
  const japanese = document.documentElement.lang.toLowerCase().startsWith('ja');
  const labels = japanese
    ? { card: 'リンクカード', prev: '前のリンクカード', next: '次のリンクカード' }
    : { card: 'Link card', prev: 'Previous link card', next: 'Next link card' };

  const style = document.createElement('style');
  style.dataset.xLinkCardPicker = '';
  style.textContent = `
    .${toolbarClass} {
      --picker-surface: #f4f7f9;
      --picker-text: #0f1419;
      --picker-muted: #466073;
      --picker-border: #cdd8e1;
      --picker-accent: #12699e;
      box-sizing: border-box;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: stretch;
      width: 100%;
      margin: 4px 0 8px;
      border: 1px solid var(--picker-border);
      border-radius: 12px;
      background: var(--picker-surface);
      color: var(--picker-text);
      color-scheme: light;
      font-family: inherit;
    }
    .${toolbarClass}[data-theme="dark"] {
      --picker-surface: #10151a;
      --picker-text: #e7e9ea;
      --picker-muted: #a2afbb;
      --picker-border: #2f3942;
      --picker-accent: #68bdf4;
      color-scheme: dark;
    }
    .${toolbarClass}[data-theme="dim"] {
      --picker-surface: #1e2d3c;
      --picker-text: #e7e9ea;
      --picker-muted: #a7b8c8;
      --picker-border: #3a4a59;
      --picker-accent: #83c9fa;
      color-scheme: dark;
    }
    .${toolbarClass}-choice {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 12px;
      grid-template-rows: auto auto;
      align-content: center;
      align-items: center;
      column-gap: 10px;
      row-gap: 1px;
      box-sizing: border-box;
      min-width: 0;
      min-height: 53px;
      padding: 7px 12px 7px 14px;
      border-radius: 11px 0 0 11px;
      text-align: start;
    }
    .${toolbarClass}-choice::before {
      content: "";
      position: absolute;
      inset-block: 11px;
      inset-inline-start: 0;
      width: 2px;
      border-radius: 0 2px 2px 0;
      background: var(--picker-accent);
    }
    .${toolbarClass}-meta {
      grid-area: 1 / 1;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 8px;
      color: var(--picker-muted);
      font-size: 11px;
      font-weight: 550;
      line-height: 1.35;
    }
    .${toolbarClass}-meta output {
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .${toolbarClass}-title {
      grid-area: 2 / 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 14px;
      font-weight: 650;
      line-height: 1.4;
    }
    .${toolbarClass} select {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      opacity: 0;
      color: var(--picker-text);
      background-color: var(--picker-surface);
      font: inherit;
      cursor: pointer;
    }
    .${toolbarClass}-navigation { display: flex; }
    .${toolbarClass} button {
      display: grid;
      place-items: center;
      box-sizing: border-box;
      width: 44px;
      padding: 0;
      border: 0;
      border-inline-start: 1px solid var(--picker-border);
      color: var(--picker-text);
      background: transparent;
      cursor: pointer;
    }
    .${toolbarClass} button:last-child { border-radius: 0 11px 11px 0; }
    .${toolbarClass}-arrow {
      display: block;
      width: 7px;
      height: 7px;
      border-block-end: 1.75px solid currentColor;
      border-inline-end: 1.75px solid currentColor;
    }
    .${toolbarClass}-arrow.down {
      grid-area: 1 / 2 / 3 / 3;
      justify-self: center;
      color: var(--picker-muted);
      transform: translateY(-2px) rotate(45deg);
    }
    .${toolbarClass}-arrow.previous { transform: rotate(135deg); }
    .${toolbarClass}-arrow.next { transform: rotate(-45deg); }
    .${toolbarClass}-choice:hover, .${toolbarClass} button:hover {
      background: color-mix(in srgb, var(--picker-accent) 10%, var(--picker-surface));
    }
    .${toolbarClass}-choice:has(select:focus-visible), .${toolbarClass} button:focus-visible {
      position: relative;
      z-index: 1;
      outline: 2px solid var(--picker-accent);
      outline-offset: -3px;
    }
    @media (forced-colors: active) {
      .${toolbarClass}-choice:has(select:focus-visible), .${toolbarClass} button:focus-visible {
        outline-color: Highlight;
      }
    }
  `;
  document.head.append(style);

  const records = new Map();
  let stopped = false;
  let frame = null;
  let nextId = 0;

  function schedule() {
    if (stopped || frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      refresh();
    });
  }

  function locateComposer(card) {
    const fiberKey = Object.keys(card).find(key => key.startsWith('__reactFiber$'));
    let preview;
    let store;
    for (let fiber = card[fiberKey]; fiber; fiber = fiber.return) {
      const instance = fiber.stateNode;
      const props = instance?.props;
      if (Number.isInteger(props?.index) && Array.isArray(props.urls) &&
          typeof props.updateTweetComposer === 'function' &&
          typeof props.fetchCardPreviewIfNeeded === 'function' &&
          typeof instance._getCards === 'function' && !instance._isDMComposer) {
        preview ??= instance;
      }
      const candidateStore = fiber.memoizedProps?.value?.store;
      if (typeof candidateStore?.getState === 'function' && candidateStore.getState().entities?.cards) {
        store ??= candidateStore;
      }
      if (preview && store && Array.isArray(props?.composerData) &&
          typeof props.composerData[preview.props.index]?.text === 'string') {
        return { preview, store, composer: instance };
      }
    }
    return undefined;
  }

  function readOptions({ preview, store }) {
    const entities = store.getState().entities;
    const urls = [...new Set(preview.props.urls)];
    return urls.flatMap(url => {
      if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return [];
      const legacyCard = entities.cards?.entities?.[url];
      const merged = entities.legacyAndUnifiedCards?.entities?.[url];
      const legacy = legacyCard?.name ? legacyCard : merged?.legacyCard;
      const unified = merged?.unifiedCard;
      if (!legacy?.name && !unified) return [];
      const title = legacy?.binding_values?.title?.string_value;
      let display = url;
      try { display = decodeURI(url); } catch { /* Keep the original URL. */ }
      return [{ url, label: title || display, legacyCard: legacy, unifiedCard: unified }];
    });
  }

  function readDraft(record) {
    return record.composer.props.composerData[record.preview.props.index];
  }

  function writeCardUrl(record, url) {
    const { preview } = record;
    preview.props.updateTweetComposer({ index: preview.props.index, updates: { cardUrl: url } });
    preview.forceUpdate();
  }

  function selectUrl(record, url) {
    if (stopped || record.preview.props.isCardPreviewTombstoned || !readOptions(record).some(option => option.url === url)) return;
    record.selection = url;
    writeCardUrl(record, url);
    schedule();
  }

  function makeToolbar(onSelect) {
    const element = document.createElement('div');
    element.className = toolbarClass;
    element.setAttribute('role', 'group');
    element.setAttribute('aria-label', labels.card);

    const choice = document.createElement('div');
    choice.className = toolbarClass + '-choice';
    const meta = document.createElement('span');
    meta.className = toolbarClass + '-meta';
    const label = document.createElement('label');
    label.textContent = labels.card;
    const counter = document.createElement('output');
    const title = document.createElement('span');
    title.className = toolbarClass + '-title';
    title.setAttribute('aria-hidden', 'true');
    const select = document.createElement('select');
    select.id = toolbarClass + '-' + ++nextId;
    counter.id = select.id + '-position';
    counter.htmlFor.value = select.id;
    label.htmlFor = select.id;
    select.setAttribute('aria-describedby', counter.id);
    counter.setAttribute('aria-live', 'polite');

    function arrow(direction) {
      const icon = document.createElement('span');
      icon.className = toolbarClass + '-arrow ' + direction;
      icon.setAttribute('aria-hidden', 'true');
      return icon;
    }

    function button(direction, name, step) {
      const control = document.createElement('button');
      control.type = 'button';
      control.append(arrow(direction));
      control.setAttribute('aria-label', name);
      control.addEventListener('click', () => {
        const size = select.options.length;
        const option = select.options[(select.selectedIndex + step + size) % size];
        if (option) onSelect(option.value);
      });
      return control;
    }

    const navigation = document.createElement('div');
    navigation.className = toolbarClass + '-navigation';
    meta.append(label, counter);
    choice.append(meta, title, arrow('down'), select);
    navigation.append(button('previous', labels.prev, -1), button('next', labels.next, 1));
    select.addEventListener('change', () => onSelect(select.value));
    element.append(choice, navigation);
    return { element, select, counter, title, signature: '' };
  }

  function composerTheme(element) {
    for (let node = element; node; node = node.parentElement) {
      const channels = getComputedStyle(node).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (!channels || channels.length < 3 || channels[3] === 0) continue;
      const [red, green, blue] = channels;
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      if (luminance < 22) return 'dark';
      return luminance < 120 ? 'dim' : 'light';
    }
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function dropToolbar(record) {
    record.toolbar?.element.remove();
    record.toolbar = undefined;
  }

  function showClassicToolbar(record, card, options) {
    const native = record.preview.props;
    const active = options.find(option => option.url === readDraft(record)?.cardUrl)
      ?? options.find(option => option.url === native.card?.url || option.unifiedCard && option.unifiedCard === native.legacyAndUnifiedCard?.unifiedCard)
      ?? options.at(-1);
    showToolbar(record, card.parentElement, options, active, url => selectUrl(record, url));
  }

  function updateChoice(toolbar, url) {
    const { select, counter, title } = toolbar;
    if (select.value !== url) select.value = url;
    const option = select.selectedOptions[0];
    if (!option) return;
    const count = (select.selectedIndex + 1) + ' / ' + select.options.length;
    if (counter.value !== count) counter.value = count;
    if (select.title !== url) select.title = url;
    if (title.textContent !== option.text) title.textContent = option.text;
  }

  function showToolbar(record, wrapper, options, active, onSelect) {
    const toolbar = record.toolbar ??= makeToolbar(onSelect);
    const signature = JSON.stringify(options.map(({ url, label }) => [url, label]));
    if (signature !== toolbar.signature) {
      toolbar.select.replaceChildren(...options.map(option => {
        const item = new Option(option.label, option.url);
        item.title = option.url;
        return item;
      }));
      toolbar.signature = signature;
    }
    updateChoice(toolbar, active.url);

    if (wrapper && wrapper.previousElementSibling !== toolbar.element) {
      toolbar.element.dataset.theme = composerTheme(wrapper);
      wrapper.before(toolbar.element);
    }
  }

  // x-web stores the displayed URL in cardPreview. Its composer derives the
  // preview order separately from the editor text using a React store selector.
  const modernPickers = new Map();

  function findModernComposer(wrapper) {
    const key = Object.keys(wrapper).find(name => name.startsWith('__reactFiber$'));
    const host = wrapper[key];
    for (const node of [host, host?.alternate]) {
      const owner = node?.return;
      const snapshot = owner?.memoizedState?.queue;
      if (typeof snapshot?.value !== 'string' || !snapshot.value.includes(' ')) continue;
      const rows = owner.updateQueue?.memoCache?.data;
      const binding = rows?.find(row => row.includes(snapshot.getSnapshot));
      if (!binding || typeof snapshot.getSnapshot !== 'function') continue;

      // The compiler caches [selector, store, getSnapshot] together.
      const index = binding.indexOf(snapshot.getSnapshot);
      const store = binding[index - 1];
      const selector = binding[index - 2];
      if (typeof selector !== 'function' || typeof store?.getState !== 'function' ||
          typeof store.updateSlice !== 'function' ||
          typeof store?.select !== 'function' || typeof store?.subscribe !== 'function') continue;
      const state = store.getState();
      if (!state.cardPreview || state.cardPreview.dismissed || typeof state.text !== 'string') continue;

      // Use this composer's own loaded query, so X controls card support and caching.
      let renderedUrls;
      for (let child = node.child; child; child = child.child) {
        if (Array.isArray(child.memoizedProps?.urls)) renderedUrls ??= child.memoizedProps.urls;
        const query = child.memoizedProps?.queryRef;
        if (query?.name !== 'composerCardPreviewQuery' || !renderedUrls) continue;
        for (let hook = child.memoizedState; hook; hook = hook.next) {
          const relay = hook.memoizedState?.snapshot?.selector;
          const request = relay?.owner?.node;
          if (request?.params?.name !== query.name) continue;
          const cacheRow = child.return.updateQueue?.memoCache?.data?.find(row => row.includes(request));
          const cache = cacheRow?.find(item => typeof item?.preload === 'function');
          if (cache && query.environment?.lookup && query.environment.subscribe) {
            return { store, selector, relay, request, cache, environment: query.environment, renderedUrls };
          }
        }
      }
    }
  }

  function modernUrls(record) {
    const raw = record.originalSelect.call(record.store, record.selector);
    if (typeof raw !== 'string') return [];
    return [...new Set(raw.split(' ').filter(url => /^https?:\/\//i.test(url)))];
  }

  function modernOptions(record, urls = modernUrls(record)) {
    const { environment, relay } = record;
    return urls.flatMap(url => {
      const result = environment.lookup({ ...relay, variables: { ...relay.variables, url } });
      const card = result.data?.card_by_card_uri?.url_card_preview?.card;
      if (!card || result.data.jetfuel_attachment_composer) return [];
      return [{ url, label: card.title || card.displayUrl || url }];
    });
  }

  function watchCards(record, urls) {
    const { relay, environment, cache, request } = record;
    for (const [url, subscription] of record.watches) {
      if (urls.includes(url)) continue;
      subscription.dispose();
      record.watches.delete(url);
    }
    for (const url of urls) {
      if (record.watches.has(url)) continue;
      const variables = { ...relay.variables, url };
      const snapshot = environment.lookup({ ...relay, variables });
      record.watches.set(url, environment.subscribe(snapshot, schedule));
      if (!snapshot.isMissingData) continue;
      try {
        cache.preload(request, variables, { fetchKey: 0, fetchPolicy: 'store-or-network' });
      } catch {
        // An unavailable card should not block the other candidates.
        continue;
      }
    }
  }

  // An explicit choice among loaded cards needs no typing delay. Only advance
  // X's preview state if the URL set is unchanged and the hook is recognizable.
  function advancePreview(record) {
    const { wrapper, store, selector } = record;
    const key = Object.keys(wrapper).find(name => name.startsWith('__reactFiber$'));
    const owner = wrapper[key]?.return;
    const urlsKey = store.select(selector);
    if (owner?.memoizedState?.queue?.getSnapshot?.() !== urlsKey) return;
    const links = new Set(urlsKey.split(' '));
    for (let hook = owner.memoizedState; hook; hook = hook.next) {
      const previous = hook.memoizedState;
      if (typeof previous?.urlsKey !== 'string' || Object.keys(previous).length !== 1 ||
          typeof hook.queue?.dispatch !== 'function') continue;
      const before = new Set(previous.urlsKey.split(' '));
      if (before.size === links.size && [...before].every(url => links.has(url))) {
        hook.queue.dispatch({ urlsKey });
      }
      return;
    }
  }

  function selectModern(record, url) {
    if (stopped) return;
    const { store, selector, originalSelect } = record;
    const state = store.getState();
    if (state.cardPreview.dismissed || !record.wrapper.isConnected ||
        !modernOptions(record).some(item => item.url === url)) return;
    if (!record.select) {
      if (store.select !== originalSelect) return;
      record.select = function (key) {
        const value = originalSelect.call(this, key);
        if (key !== selector || !record.selection) return value;
        const list = value.split(' ');
        if (!list.includes(record.selection)) return value;
        return [record.selection, ...list.filter(link => link !== record.selection)].join(' ');
      };
      store.select = record.select;
    }
    record.selection = url;
    // React defers the preview. Advance the controls immediately for fast repeated clicks.
    updateChoice(record.toolbar, url);
    store.updateSlice('cardPreview', { ...state.cardPreview, shownCardUrl: url });
    advancePreview(record);
    schedule();
  }

  function releaseModern(record, handoff = false) {
    const { store, originalSelect, select, selection } = record;
    record.unsubscribe();
    for (const subscription of record.watches.values()) subscription.dispose();
    if (select && store.select === select) store.select = originalSelect;
    modernPickers.delete(store);
    dropToolbar(record);
    const preview = store.getState().cardPreview;
    if (!handoff && selection && preview?.shownCardUrl === selection && !modernUrls(record).includes(selection)) {
      store.updateSlice('cardPreview', { ...preview, shownCardUrl: null });
    }
  }

  function refreshModern() {
    const visible = new Set();
    for (const wrapper of document.querySelectorAll('form [class~="empty:hidden"]')) {
      const located = findModernComposer(wrapper);
      if (!located) continue;
      const { store } = located;
      let record = modernPickers.get(store);
      if (!record) {
        record = {
          ...located, wrapper, editor: wrapper.parentElement.querySelector('textarea'),
          originalSelect: store.select, watches: new Map(),
          unsubscribe: store.subscribe(schedule)
        };
        modernPickers.set(store, record);
      }
      record.wrapper = wrapper;
      const urls = modernUrls(record);
      if (urls.length < 2) continue;
      visible.add(store);
      if (record.selection && !urls.includes(record.selection)) {
        record.selection = undefined;
      }
      // Wait for X's debounced parser before asking for previews of additional URLs.
      if (urls.every(url => located.renderedUrls.includes(url))) watchCards(record, urls);
      const options = modernOptions(record, urls);
      const shown = store.getState().cardPreview.shownCardUrl;
      const active = options.find(option => option.url === shown);
      if (!active || options.length < 2) dropToolbar(record);
      else {
        showToolbar(record, wrapper, options, active, url => selectModern(record, url));
        // Keep a non-default preview chosen by the previous provider.
        if (!record.select && shown !== urls[0] && located.renderedUrls[0] === shown) {
          selectModern(record, shown);
        }
      }
    }
    for (const record of modernPickers.values()) {
      if (visible.has(record.store)) continue;
      const { store, selection } = record;
      const urls = modernUrls(record);
      // X temporarily removes the preview while it debounces an edit to another link.
      if (selection && !store.abortSignal?.aborted && !store.getState().cardPreview?.dismissed &&
          record.editor?.isConnected && urls.length > 1 && urls.includes(selection)) {
        dropToolbar(record);
        continue;
      }
      releaseModern(record);
    }
  }

  function releaseClassic(record) {
    const { preview, getCards, override } = record;
    record.unsubscribe();
    dropToolbar(record);
    if (preview._getCards === override) {
      if (record.ownMethod) preview._getCards = getCards;
      else delete preview._getCards;
    }
    records.delete(preview);
  }

  function refresh() {
    refreshModern();
    const visible = new Set();
    for (const card of document.querySelectorAll('[data-testid="card.wrapper"]')) {
      const located = locateComposer(card);
      if (!located || !card.getClientRects().length) continue;
      const { preview, store } = located;
      if (visible.has(preview)) continue;
      visible.add(preview);
      let record = records.get(preview);
      const options = readOptions(located);
      if (!record && options.length < 2) continue;
      if (!record) {
        const getCards = preview._getCards;
        const selection = readDraft(located)?.cardUrl;
        record = {
          ...located, getCards, selection, ownMethod: Object.hasOwn(preview, '_getCards'),
          unsubscribe: store.subscribe(schedule)
        };
        record.override = function () {
          // X renders its default URL even when the composer has a different cardUrl.
          const requested = readDraft(record)?.cardUrl;
          if (record.selection && requested === record.selection) {
            const selected = readOptions(record).find(option => option.url === requested);
            if (selected) return selected;
          }
          return getCards.call(this);
        };
        preview._getCards = record.override;
        records.set(preview, record);
        if (selection && options.some(option => option.url === selection)) preview.forceUpdate();
      }

      if (record.selection && (options.length < 2 || !options.some(option => option.url === record.selection))) {
        const clear = readDraft(record)?.cardUrl === record.selection;
        record.selection = undefined;
        if (clear) writeCardUrl(record, undefined);
      }
      if (options.length < 2) dropToolbar(record);
      else showClassicToolbar(record, card, options);
    }

    for (const [preview, record] of records) {
      if (visible.has(preview)) continue;
      releaseClassic(record);
    }
  }

  const observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  refresh();

  return () => {
    stopped = true;
    observer.disconnect();
    if (frame !== null) cancelAnimationFrame(frame);
    for (const record of modernPickers.values()) releaseModern(record, true);
    for (const record of records.values()) releaseClassic(record);
    style.remove();
  };
}

createLinkCardPicker({ provider: 'userscript' }).enable();
})();
