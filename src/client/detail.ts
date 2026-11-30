import { boxSpec, carveTile, readPics } from './tiles.ts';
import { currentPick, pickedSeq, scrollToPicked, setPick } from './pick.ts';

/* 상세 창. 글은 #details의 article을 복제해 쓴다(문구는 모두 빌드 때 마크업에 들어 있다).
   주소: 장면 id, 사건 주소(li id), year-YYYY, 장면 별칭. 열면 주소를 바꾸고 닫으면 지운다(방문 기록은 쌓지 않는다) */
export function initDetail(): void {
  const dlg = document.getElementById('detail') as HTMLDialogElement | null;
  const wall = document.querySelector<HTMLElement>('.wall');
  if (!dlg || !wall) return;
  const $ = <T extends Element>(s: string) => dlg.querySelector<T>(s)!;
  const cv = $<HTMLCanvasElement>('.dcv'), body = $<HTMLElement>('.dbody'), src = $<HTMLElement>('.dsrc');
  const fix = $<HTMLAnchorElement>('a.fix'), prev = $<HTMLButtonElement>('.prev'), next = $<HTMLButtonElement>('.next'), pos = $<HTMLElement>('.pos');
  const dtools = dlg.querySelector<HTMLElement>('.dtools');
  const pics = readPics(), langs = [...document.querySelectorAll<HTMLAnchorElement>('nav.lang a')];
  const boxOf = new Map([...wall.querySelectorAll<HTMLElement>('a.box')].map(b => [b.dataset.addr!, b]));
  /* 앞뒤 순서는 격자의 DOM 순서(최신이 앞, 연도 판 제외). 앞(이전 인덱스)이 다음 사건, 뒤가 이전(과거) 사건.
     넘기는 곳은 사건뿐이다. 장면 상자는 같은 글을 한 번 더 보여 줄 뿐이라 건너뛴다(장면 카드에서 출발할 수는 있다) */
  const all = [...wall.querySelectorAll<HTMLElement>('.box:not(.year)')];
  const seq = all.map(b => b.dataset.addr!);
  const items = new Set(all.filter(b => b.dataset.kind === 'item').map(b => b.dataset.addr!));
  const inSceneBundle = (addr: string) => {
    const p = currentPick();
    return (p?.kind === 'recent' || p?.kind === 'edition' || p?.kind === 'trail' || p?.kind === 'pins') && !!boxOf.get(addr)?.matches('.scene.on');
  };
  /* 강조(주제·시기·검색·새 상자·판·최근·산책로·갈피)가 켜져 있고 지금 주소가 그 안에 있으면 그 사건(또는 장면)들 사이에서만 움직인다. 밖이면 전체 순서 */
  const orderFor = (addr: string) => {
    const p = currentPick();
    if (inSceneBundle(addr)) {
      if (p?.kind === 'trail') {
        const chips = [...document.querySelectorAll<HTMLAnchorElement>(`#pickbar [data-bundle="trail-${CSS.escape(p.id)}"] .pb-chip[data-scene]`)];
        if (chips.length) return chips.map(c => c.dataset.scene!).reverse();
      }
      return [...wall.querySelectorAll<HTMLElement>('.box.scene.on')].map(b => b.dataset.addr!);
    }
    const ps = pickedSeq(), inPick = !!ps && ps.includes(addr);
    const ok = new Set(inPick ? ps!.filter(a => items.has(a)) : items);
    return seq.filter(a => a === addr || ok.has(a));
  };
  const alias = new Map<string, string>();
  document.querySelectorAll<HTMLElement>('#details article[data-aliases]').forEach(a =>
    a.dataset.aliases!.split(/\s+/).filter(Boolean).forEach(k => alias.set(k, a.dataset.addr!)));
  /* cur: 지금 보이는 주소. opener: 창을 연 상자(앞뒤로 옮겨 다녀도 바뀌지 않는다. 닫으면 여기로 초점을 돌린다) */
  let cur: string | null = null, opener: HTMLElement | undefined;
  let shareMod: typeof import('./share-card.ts') | null = null;

  /* 주소를 글(장면·연도 article, 사건이면 그 li)로 바꾼다. 모르는 주소면 null */
  function resolve(addr: string): { article: HTMLElement; li?: HTMLElement } | null {
    const el = document.getElementById(alias.get(addr) ?? addr);
    if (!el?.closest('#details')) return null;
    if (el.matches('article.detail')) return { article: el };
    if (el.matches('ol.items > li')) return { article: el.closest<HTMLElement>('article')!, li: el };
    return null;
  }
  /* 언어 링크(위 막대·맺음·창 안)가 지금 연 주소를 들고 간다 */
  const syncLang = (h: string) => langs.forEach(a => a.setAttribute('href', a.getAttribute('href')!.replace(/#.*$/, '') + h));
  /* Safari는 replaceState를 너무 자주 부르면 SecurityError를 던진다. 주소만 못 바꾸고 창은 그대로 둔다 */
  const setUrl = (u: string) => { try { history.replaceState(null, '', u); } catch { /* 무시 */ } };

  /* back: 창을 닫은 뒤 초점을 돌려줄 곳. 주지 않으면 그 주소의 상자, null이면 초점을 옮기지 않는다(표지 뽑기) */
  function show(addr: string, back?: HTMLElement | null): boolean {
    const r = resolve(addr);
    if (!r) return false;
    const { article, li } = r, at = (li ?? article).dataset.addr!, year = article.classList.contains('year');
    /* 복제한 글: id는 지우고(겹치지 않게) 제목에만 detail-title. 출처는 .dsrc 한 곳에 모은다 */
    const c = article.cloneNode(true) as HTMLElement;
    c.removeAttribute('id');
    c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    c.querySelectorAll('.src').forEach(e => e.remove());
    if (document.getElementById('details')?.dataset.order === 'asc') {
      const ol = c.querySelector('ol.items');
      if (ol && ol.children.length > 1) ol.replaceChildren(...[...ol.children].reverse());
    }
    const h = c.querySelector<HTMLElement>('h2');
    if (h) { h.id = 'detail-title'; h.tabIndex = -1; }   // 초점을 둘 곳이 없을 때 제목으로 옮긴다
    /* 목록의 사건은 키보드로도 고를 수 있다(Tab, Enter·Space) */
    c.querySelectorAll<HTMLElement>('ol.items > li').forEach(x => {
      x.classList.toggle('hl', !!li && x.dataset.addr === at);
      x.tabIndex = 0;
    });
    const meta = c.querySelector('.meta');
    if (li && meta) meta.textContent = li.dataset.meta!;
    /* 다시 그리면 초점이 있던 글이 사라진다. 새 글의 같은 항목, 없으면(다른 장면) 강조한 항목, 그것도 없으면 제목으로 옮긴다 */
    const act = document.activeElement as HTMLElement | null;
    const had = !!act && body.contains(act), was = had ? act!.dataset.addr : undefined;
    body.replaceChildren(c);
    if (had) ((was && [...c.querySelectorAll<HTMLElement>('ol.items > li')].find(x => x.dataset.addr === was))
      || c.querySelector<HTMLElement>('li.hl') || h)?.focus();
    /* 출처: 사건 출처가 있으면 그것, 없으면 장면 출처, 둘 다 없으면 비워서 숨긴다(:empty).
       사건 카드가 장면 출처를 빌려 오면 그 사건의 출처로 읽히지 않게 '이 장면의 출처'라고 적는다 */
    const own = li && [...article.querySelectorAll<HTMLElement>('p.src[data-for]')].find(p => p.dataset.for === at);
    const from = own || article.querySelector<HTMLElement>('p.src:not([data-for])');
    src.replaceChildren(...(from ? [...from.children].map(x => x.cloneNode(true)) : []));
    const label = li && !own ? src.dataset.borrowed : from?.dataset.label;
    if (label) src.dataset.label = label;
    /* 정정 링크·공유 도구·앞뒤: 연도 판에는 없다 */
    fix.hidden = year;
    if (dtools) {
      dtools.hidden = year;
      dtools.querySelectorAll<HTMLButtonElement>('button[data-share]').forEach(b => {
        delete b.dataset.state;
        if (b.dataset.label) b.textContent = b.dataset.label;
      });
    }
    if (!year) fix.href = (li ?? article).dataset.fix!;
    const order = orderFor(at), i = year ? -1 : order.indexOf(at);
    prev.disabled = i < 0 || i >= order.length - 1;
    next.disabled = i <= 0;
    /* 위치: 가장 오래된 항목이 1. 단일 장면·연도 카드에는 적지 않는다 */
    pos.textContent = (items.has(at) || (inSceneBundle(at) && order.length > 1)) ? `${order.length - i} / ${order.length}` : '';
    const box = boxOf.get(at);
    if (box) {
      try { carveTile(cv, boxSpec(box, pics), 280, 280); } catch (e) { console.error(e); }
    }
    cur = at;
    setUrl('#' + at);
    syncLang('#' + at);
    document.dispatchEvent(new CustomEvent('detail-open', { detail: at }));
    if (!dlg!.open) { opener = back === undefined ? box : back ?? undefined; dlg!.showModal(); }
    /* 창이 열릴 때 공유 모듈과 판화 카드를 미리 준비한다(iOS 탭 직후 공유 시트가 막히지 않게) */
    if (!year) {
      void import('./share-card.ts').then(m => {
        shareMod = m;
        if (cur === at) m.warmShareCard(at, dlg!, body, boxOf);
      }).catch(() => {});
    }
    return true;
  }
  const step = (d: number) => {
    if (cur === null) return;
    const order = orderFor(cur), i = order.indexOf(cur);
    if (i >= 0 && order[i + d]) show(order[i + d]);
  };

  wall.addEventListener('click', e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // 새 탭 열기 등은 그대로
    const b = (e.target as Element).closest<HTMLElement>('a.box');
    if (b && show(b.dataset.addr!)) e.preventDefault();
  });
  const itemOf = (e: Event) => (e.target as Element).closest<HTMLElement>('ol.items > li')?.dataset.addr;
  body.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const tp = (e.target as Element).closest<HTMLAnchorElement>('.dtopics a[data-topic]');
    if (tp) {
      e.preventDefault();
      dlg.close();
      setPick({ kind: 'topic', id: tp.dataset.topic! });
      scrollToPicked();
      return;
    }
    const rel = (e.target as Element).closest<HTMLAnchorElement>('.drel-a[data-scene]');
    if (rel) {
      e.preventDefault();
      if (show(rel.dataset.scene!)) dlg.scrollTop = 0;
      return;
    }
    const a = itemOf(e);
    if (a) show(a);
  });
  body.addEventListener('keydown', e => {
    const a = itemOf(e);
    if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(a); }
  });
  prev.addEventListener('click', () => step(1));
  next.addEventListener('click', () => step(-1));
  $<HTMLButtonElement>('.x').addEventListener('click', () => dlg.close());

  /* 공유 도구: 링크 복사, 인용 복사, 판화 카드(PNG) 지연 합성 저장 */
  const flashBtn = (btn: HTMLButtonElement) => {
    btn.dataset.state = 'done';
    if (btn.dataset.ok) btn.textContent = btn.dataset.ok;
    window.setTimeout(() => {
      delete btn.dataset.state;
      if (btn.dataset.label) btn.textContent = btn.dataset.label;
    }, 1500);
  };
  dtools?.addEventListener('click', e => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-share]');
    if (!btn || !cur) return;
    const kind = btn.dataset.share!;
    if (kind === 'card' && shareMod) {
      /* 이미 불러온 모듈로 await 없이 즉시 호출해 iOS 사용자 활성화를 지킨다 */
      void shareMod.shareOrDownloadCard(cur, dlg, body, boxOf).then(ok => { if (ok) flashBtn(btn); }).catch(() => {});
      return;
    }
    void import('./share-card.ts').then(m => {
      shareMod = m;
      return kind === 'card'
        ? m.shareOrDownloadCard(cur!, dlg, body, boxOf)
        : m.runTextShare(kind, cur!, dlg, body, src);
    }).then(ok => { if (ok) flashBtn(btn); }).catch(() => {});
  });
  /* ← 과거, → 최신. 끝에서 버튼이 꺼지면 초점이 창 밖으로 빠질 수 있어 문서에서 듣는다 */
  document.addEventListener('keydown', e => {
    if (!dlg.open || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
  });
  /* 바깥(배경) 클릭. 카드 안쪽 여백도 target이 dialog라서 좌표로 가린다.
     글을 고르다 바깥에서 손을 떼도 click이 dialog로 오므로, 누른 곳도 바깥이어야 닫는다 */
  const outside = (e: MouseEvent) => {
    if (e.target !== dlg) return false;
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let downOut = false;
  dlg.addEventListener('pointerdown', e => { downOut = outside(e); });
  dlg.addEventListener('click', e => {
    if (downOut && outside(e)) dlg.close();
    downOut = false;
  });
  /* Esc·×·바깥 클릭이 모두 여기로 온다. 주소를 지우고 창을 연 상자로 초점을 돌린다 */
  dlg.addEventListener('close', () => {
    setUrl(location.pathname + location.search);
    syncLang('');
    const b = opener;
    cur = null; opener = undefined;
    b?.focus();
  });

  /* 주소로 들어왔거나 주소를 손으로 고치면 연다. 디코딩에 실패하거나 모르는 주소면 무시하고, 주소를 비우면 닫는다.
     replaceState는 hashchange를 부르지 않는다 */
  const fromHash = () => {
    let h = '';
    try { h = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    if (h) show(h);
    else if (dlg.open) dlg.close();
  };
  window.addEventListener('hashchange', fromHash);
  /* 다른 모듈이 상자를 열 때(표지 뽑기). 닫아도 그 상자로 내려가지 않게 초점은 옮기지 않는다 */
  document.addEventListener('open-addr', e => { show((e as CustomEvent<string>).detail, null); });
  fromHash();
}
