import { scrollToPicked, setPick } from './pick.ts';

/* 벽(격자) ↔ 글(연대기 목록) 보기 전환. 주소에는 ?view=read로 남기고 기본(벽)일 때는 지운다 */
function syncUrl(read: boolean): void {
  const apply = (href: string): string => {
    const u = new URL(href, location.href);
    if (read) u.searchParams.set('view', 'read');
    else u.searchParams.delete('view');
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
  syncUrl(read);
  document.dispatchEvent(new CustomEvent('viewchange'));
}

export function initViewMode(): void {
  const btns = [...document.querySelectorAll<HTMLButtonElement>('[data-view-toggle]')];
  const details = document.getElementById('details');
  if (!btns.length) return;
  if (new URLSearchParams(location.search).get('view') === 'read') setReadView(true);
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

  /* 글로 읽기 화면에서 주제 칩, 이어지는 장면, 판화로 열기 단추 동작 */
  details?.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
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
