import { scrollToPicked, setPick } from './pick.ts';

/* 벽(격자) ↔ 글(연대기 목록) 보기 전환과 글 정렬(최신순·시간순). 주소에는 ?view=read, ?order=asc로 남긴다 */
function syncParam(key: string, val: string | null): void {
  const apply = (href: string): string => {
    const u = new URL(href, location.href);
    if (val) u.searchParams.set(key, val);
    else u.searchParams.delete(key);
    return u.pathname + u.search + u.hash;
  };
  try { history.replaceState(null, '', apply(location.href)); } catch { /* 무시 */ }
  document.querySelectorAll<HTMLAnchorElement>('nav.lang a').forEach(a => a.setAttribute('href', apply(a.getAttribute('href')!)));
}

export function isReadView(): boolean {
  return document.documentElement.dataset.view === 'read';
}

export function setReadView(read: boolean): void {
  const html = document.documentElement;
  if (read) html.dataset.view = 'read';
  else delete html.dataset.view;
  document.querySelectorAll<HTMLButtonElement>('[data-view-toggle]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(read));
    btn.textContent = read ? btn.dataset.wall! : btn.dataset.read!;
  });
  syncParam('view', read ? 'read' : null);
  document.dispatchEvent(new CustomEvent('viewchange'));
}

function reverseChildren(el: Element | null): void {
  if (el && el.children.length > 1) el.replaceChildren(...[...el.children].reverse());
}

/* 스크린리더와 Tab 초점 순서도 함께 바뀌도록 실제 HTML(DOM) 순서를 뒤집는다 */
export function setReadOrder(asc: boolean): void {
  const details = document.getElementById('details');
  if (!details) return;
  const wasAsc = details.dataset.order === 'asc';
  if (wasAsc !== asc) {
    reverseChildren(details.querySelector('.rd-groups'));
    details.querySelectorAll('.yr-scenes').forEach(reverseChildren);
    details.querySelectorAll('article.detail:not(.year) > ol.items').forEach(reverseChildren);
  }
  if (asc) details.dataset.order = 'asc';
  else delete details.dataset.order;
  details.querySelectorAll<HTMLButtonElement>('.rd-ord[data-order-set]').forEach(b => {
    b.setAttribute('aria-pressed', String((b.dataset.orderSet === 'asc') === asc));
  });
  syncParam('order', asc ? 'asc' : null);
  document.dispatchEvent(new CustomEvent('viewchange'));
}

export function initViewMode(): void {
  const btns = [...document.querySelectorAll<HTMLButtonElement>('[data-view-toggle]')];
  const details = document.getElementById('details');
  if (!btns.length) return;
  const q = new URLSearchParams(location.search);
  if (q.get('order') === 'asc') setReadOrder(true);
  if (q.get('view') === 'read') setReadView(true);

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      setReadView(!isReadView());
      const tpList = document.getElementById('tp-list');
      if (tpList && !tpList.hidden) {
        tpList.hidden = true;
        document.querySelector('.tp-btn')?.setAttribute('aria-expanded', 'false');
      }
      scrollTo({ top: 0, behavior: 'auto' });
    });
  });

  details?.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const ord = (e.target as Element).closest<HTMLButtonElement>('.rd-ord[data-order-set]');
    if (ord) {
      setReadOrder(ord.dataset.orderSet === 'asc');
      return;
    }
    const tp = (e.target as Element).closest<HTMLAnchorElement>('.dtopics a[data-topic]');
    if (tp) {
      e.preventDefault();
      setPick({ kind: 'topic', id: tp.dataset.topic! });
      scrollToPicked();
      return;
    }
    const openBtn = (e.target as Element).closest<HTMLAnchorElement>('.dopen[data-open]');
    if (openBtn) {
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('open-addr', { detail: openBtn.dataset.open! }));
      return;
    }
    const rel = (e.target as Element).closest<HTMLAnchorElement>('.drel-a[data-scene]');
    if (rel) {
      const target = document.getElementById(rel.dataset.scene!);
      if (target && !target.hidden) {
        e.preventDefault();
        target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }
    }
  });
}
