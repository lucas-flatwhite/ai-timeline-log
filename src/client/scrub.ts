import { isReadView } from './viewmode.ts';
import { scrollToPicked, setPick } from './pick.ts';

/* 연도 눈금자(Scrubber)와 맺음의 모델 계보(Ledger) 클릭 연결 */
export function initScrub(): void {
  const nav = document.querySelector<HTMLElement>('nav.scrub');
  if (nav) {
    const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[data-scrub-year]')];
    const targetFor = (year: string): HTMLElement | null =>
      isReadView()
        ? document.querySelector<HTMLElement>(`#details [data-year-group="${year}"]`)
        : document.querySelector<HTMLElement>(`.wall .box[data-addr="year-${year}"]`);

    nav.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-scrub-year]');
      if (!a) return;
      const t = targetFor(a.dataset.scrubYear!);
      if (!t) return;
      e.preventDefault();
      const over = [...document.querySelectorAll<HTMLElement>('.top, #pickbar')].reduce((h, x) => h + (x.hidden ? 0 : x.offsetHeight), 0);
      const top = t.getBoundingClientRect().top + scrollY - over - 12;
      scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });

    let raf = 0;
    const sync = () => {
      raf = 0;
      const line = innerHeight * 0.28;
      const asc = isReadView() && document.getElementById('details')?.dataset.order === 'asc';
      const ordered = asc ? [...links].reverse() : links;
      let active = ordered[0]?.dataset.scrubYear ?? '';
      for (const a of ordered) {
        const y = a.dataset.scrubYear!;
        const t = targetFor(y);
        if (t && t.getBoundingClientRect().top <= line) active = y;
      }
      links.forEach(a => {
        if (a.dataset.scrubYear === active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(sync); };
    addEventListener('scroll', queue, { passive: true });
    document.addEventListener('viewchange', queue);
    document.addEventListener('pick', queue);
    sync();
  }

  /* 모델 계보(#ledger): 연구소 링크는 주체·검색 강조로 올리고, 모델 링크(#주소)는 상세 창으로 연다 */
  const ledger = document.getElementById('ledger');
  ledger?.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-ledger]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) {
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('open-addr', { detail: href.slice(1) }));
    } else if (href.startsWith('?actor=')) {
      e.preventDefault();
      setPick({ kind: 'actor', id: decodeURIComponent(href.slice(7)) });
      scrollToPicked();
    } else if (href.startsWith('?q=')) {
      e.preventDefault();
      setPick({ kind: 'q', q: decodeURIComponent(href.slice(3)) });
      scrollToPicked();
    }
  });
}
