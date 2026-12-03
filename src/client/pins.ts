import { currentPick, scrollToPicked, setPick } from './pick.ts';

const PIN_KEY = 'atl:pins';

function loadSaved(valid: Set<string>): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(PIN_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && valid.has(x)) : [];
  } catch { return []; }
}

function storeSaved(ids: string[]): void {
  try {
    if (ids.length) localStorage.setItem(PIN_KEY, JSON.stringify(ids));
    else localStorage.removeItem(PIN_KEY);
  } catch { /* 저장소 차단 시 메모리만 유지 */ }
}

export function initPins(): void {
  const sceneMap = new Map([...document.querySelectorAll<HTMLElement>('#details article.detail:not(.year)')].map(a => [a.dataset.addr!, a]));
  const validScenes = new Set(sceneMap.keys());
  let saved = loadSaved(validScenes), curScene = '';

  const tpPins = document.querySelector<HTMLElement>('.tp-pins');
  const pnTopBtn = document.querySelector<HTMLButtonElement>('.pn-btn');
  const chipsEl = document.getElementById('pins-chips');
  const dlgBtn = document.querySelector<HTMLButtonElement>('#detail [data-pin-btn]');

  const renderChips = (ids: string[]) => chipsEl?.replaceChildren(...ids.flatMap(id => {
    const art = sceneMap.get(id);
    if (!art) return [];
    const a = Object.assign(document.createElement('a'), { href: `#${id}`, className: 'pb-chip' });
    a.dataset.scene = id;
    const g = Object.assign(document.createElement('span'), { className: 'pb-chip-glyph', textContent: art.querySelector('.dglyph')?.textContent ?? '' });
    const t = Object.assign(document.createElement('span'), { className: 'pb-chip-title', textContent: art.querySelector('h2')?.textContent ?? id });
    a.append(g, t);
    return [a];
  }));

  const markBtn = (b: HTMLElement, on: boolean) => {
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? b.dataset.pinned! : b.dataset.pin!;
  };

  const sync = () => {
    const set = new Set(saved);
    document.querySelectorAll<HTMLElement>('.wall .box[data-scene]').forEach(b => b.classList.toggle('pinned', set.has(b.dataset.scene!)));
    document.querySelectorAll<HTMLElement>('#details button[data-pin-scene]').forEach(b => markBtn(b, set.has(b.dataset.pinScene!)));
    if (dlgBtn && curScene) markBtn(dlgBtn, set.has(curScene));
    if (tpPins) {
      tpPins.hidden = !saved.length;
      const b = tpPins.querySelector('button');
      if (b && tpPins.dataset.tpl) b.textContent = tpPins.dataset.tpl.replace('{n}', String(saved.length));
    }
    if (pnTopBtn) {
      const has = saved.length > 0;
      if (has) {
        delete pnTopBtn.dataset.empty;
        pnTopBtn.removeAttribute('tabindex');
        pnTopBtn.removeAttribute('aria-hidden');
      } else {
        pnTopBtn.dataset.empty = '1';
        pnTopBtn.tabIndex = -1;
        pnTopBtn.setAttribute('aria-hidden', 'true');
      }
      if (pnTopBtn.dataset.tpl) pnTopBtn.textContent = pnTopBtn.dataset.tpl.replace('{n}', String(saved.length));
    }
  };

  const toggle = (id: string) => {
    if (!validScenes.has(id)) return;
    saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
    storeSaved(saved);
    sync();
    const p = currentPick();
    if (p?.kind === 'pins' && !p.shared) {
      if (saved.length) { renderChips(saved); setPick({ kind: 'pins', ids: [...saved] }); }
      else setPick(null);
    }
  };

  dlgBtn?.addEventListener('click', () => curScene && toggle(curScene));
  document.getElementById('details')?.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('button[data-pin-scene]');
    if (b) toggle(b.dataset.pinScene!);
  });
  document.addEventListener('detail-open', e => { curScene = (e as CustomEvent<string>).detail.split('~')[0]!; sync(); });
  const openPins = () => {
    if (!saved.length) return;
    renderChips(saved);
    setPick({ kind: 'pins', ids: [...saved] });
    scrollToPicked();
  };
  document.addEventListener('show-pins', openPins);
  pnTopBtn?.addEventListener('click', () => {
    const p = currentPick();
    if (p?.kind === 'pins' && !p.shared) setPick(null);
    else openPins();
  });
  const bundle = document.getElementById('bundle-pins');
  const clearBtn = bundle?.querySelector<HTMLButtonElement>('button[data-pin-act="clear"]');
  const closeBtn = bundle?.querySelector<HTMLButtonElement>('button[data-pin-act="close"]');
  document.addEventListener('pick', () => {
    const p = currentPick();
    const shared = p?.kind === 'pins' && !!p.shared;
    pnTopBtn?.setAttribute('aria-pressed', String(p?.kind === 'pins' && !shared));
    if (clearBtn) clearBtn.hidden = shared;
    if (closeBtn) closeBtn.hidden = !shared;
    if (p?.kind === 'pins') renderChips(p.ids);
  });

  bundle?.addEventListener('click', async e => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-pin-act]');
    if (!btn) return;
    const act = btn.dataset.pinAct!, p = currentPick(), ids = p?.kind === 'pins' ? p.ids : saved;
    const flash = () => {
      if (!btn.dataset.ok) return;
      const orig = btn.dataset.label || btn.textContent || '';
      btn.textContent = btn.dataset.ok;
      setTimeout(() => { btn.textContent = orig; }, 1500);
    };
    if (act === 'share') {
      const u = new URL(location.href); u.hash = ''; u.searchParams.set('pins', ids.join(','));
      try { await navigator.clipboard.writeText(u.href); flash(); } catch { /* 무시 */ }
    } else if (act === 'table') {
      try {
        const { copyPinsMarkdownTable } = await import('./export-pins.ts');
        if (await copyPinsMarkdownTable(ids, sceneMap, JSON.parse(bundle.dataset.cols || '[]'))) flash();
      } catch { /* 무시 */ }
    } else if (act === 'close') {
      setPick(null);
    } else if (act === 'clear') {
      if (p?.kind === 'pins' && p.shared) { setPick(null); return; }
      saved = []; storeSaved(saved); sync(); setPick(null);
    }
  });

  sync();
  const pn = new URLSearchParams(location.search).get('pins');
  if (pn) {
    const ids = [...new Set(pn.split(',').map(s => s.trim()).filter(id => validScenes.has(id)))];
    if (ids.length) { renderChips(ids); setPick({ kind: 'pins', ids, shared: true }); scrollToPicked(); }
  }
}
