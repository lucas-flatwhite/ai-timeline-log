/* 강조 하나: 주제, 시기, 찾기, 지난 방문 이후 새 상자. 한 번에 하나만 켜진다.
   .wall에 .pick, 고른 상자에 .on을 붙이고 나머지는 CSS가 흐리게 한다. 바뀔 때마다 document에 'pick'을 보낸다.
   주소에는 ?topic=, ?era=YYYY-MM, ?q=를 남기고(해시는 상세 창 주소가 쓴다) 언어 링크도 같은 쿼리를 들고 간다. 새 상자는 남기지 않는다 */
export type Pick =
  | { kind: 'topic'; id: string }
  | { kind: 'actor'; id: string }
  | { kind: 'trail'; id: string }
  | { kind: 'pins'; ids: string[] }
  | { kind: 'era'; from: string }
  | { kind: 'q'; q: string }
  | { kind: 'new' }
  | { kind: 'recent' }
  | { kind: 'edition'; n: number }
  | null;
type On = NonNullable<Pick>;

/* 상자가 강조에 드는지. 시기와 찾기는 그 모듈이 붙인다(시기 범위, 찾기 글이 거기 있다) */
const match: { [K in On['kind']]?: (b: HTMLElement, p: Extract<On, { kind: K }>) => boolean } = {
  topic: (b, p) => (b.dataset.topics ?? '').split(' ').includes(p.id),
  actor: (b, p) => (b.dataset.actors ?? '').split(' ').includes(p.id),
  pins: (b, p) => p.ids.includes(b.dataset.addr!) || (!!b.dataset.scene && p.ids.includes(b.dataset.scene)),
  new: b => b.classList.contains('new'),
  recent: b => b.dataset.recent === '1',
  edition: (b, p) => b.dataset.edition === String(p.n),
};
export function addMatch<K extends On['kind']>(kind: K, f: (b: HTMLElement, p: Extract<On, { kind: K }>) => boolean): void {
  (match as Record<string, unknown>)[kind] = f;
}

let cur: Pick = null;

const param = (p: Pick): [string, string] | null =>
  p?.kind === 'topic' ? ['topic', p.id]
    : p?.kind === 'actor' ? ['actor', p.id]
      : p?.kind === 'trail' ? ['trail', p.id]
        : p?.kind === 'pins' && p.ids.length ? ['pins', p.ids.join(',')]
          : p?.kind === 'era' ? ['era', `${p.from.slice(0, 4)}-${p.from.slice(4)}`]
            : p?.kind === 'q' ? ['q', p.q] : null;

/* 주소와 언어 링크의 쿼리만 바꾼다(해시는 그대로) */
function withPick(href: string): string {
  const u = new URL(href, location.href);
  for (const k of ['topic', 'actor', 'trail', 'pins', 'era', 'q']) u.searchParams.delete(k);
  const kv = param(cur);
  if (kv) u.searchParams.set(kv[0], kv[1]);
  return u.pathname + u.search + u.hash;
}

export function setPick(p: Pick): void {
  const wall = document.querySelector<HTMLElement>('.wall');
  if (!wall) return;
  cur = p;
  const f = p && (match[p.kind] as ((b: HTMLElement, p: On) => boolean) | undefined);
  wall.classList.toggle('pick', !!p);
  const onAddrs = new Set<string>();
  wall.querySelectorAll<HTMLElement>('.box').forEach(b => {
    const on = !!p && !!f && b.dataset.kind !== 'year' && f(b, p);
    b.classList.toggle('on', on);
    if (on) {
      onAddrs.add(b.dataset.addr!);
      if (b.dataset.scene) onAddrs.add(b.dataset.scene);
    }
  });
  const details = document.getElementById('details');
  if (details) {
    details.classList.toggle('pick', !!p);
    const activeYears = new Set<string>();
    details.querySelectorAll<HTMLElement>('article.detail:not(.year)').forEach(a => {
      const on = !!p && onAddrs.has(a.dataset.addr!);
      a.classList.toggle('on', on);
      if (on && a.dataset.year) activeYears.add(a.dataset.year);
    });
    details.querySelectorAll<HTMLElement>('article.detail.year').forEach(y => {
      y.classList.toggle('on', !!p && !!y.dataset.year && activeYears.has(y.dataset.year));
    });
    details.querySelectorAll<HTMLElement>('.yr-group').forEach(g => {
      g.classList.toggle('on', !!p && !!g.dataset.yearGroup && activeYears.has(g.dataset.yearGroup));
    });
  }
  try { history.replaceState(null, '', withPick(location.href)); } catch { /* Safari가 너무 잦은 호출을 막는다. 주소만 못 바꾼다 */ }
  document.querySelectorAll<HTMLAnchorElement>('nav.lang a').forEach(a => a.setAttribute('href', withPick(a.getAttribute('href')!)));
  document.dispatchEvent(new CustomEvent('pick'));
}

export function currentPick(): Pick {
  return cur;
}

/** 강조가 켜져 있으면 고른 상자의 주소(격자 순서, 최신이 앞), 꺼져 있으면 null */
export function pickedSeq(): string[] | null {
  if (!cur) return null;
  return [...document.querySelectorAll<HTMLElement>('.wall .box.on')].map(b => b.dataset.addr!);
}

/** 고른 상자 가운데 첫(가장 최신) 상자가 위 막대와 강조 띠 바로 아래에 오도록 내린다 */
export function scrollToPicked(): void {
  const read = document.documentElement.dataset.view === 'read';
  const asc = document.getElementById('details')?.dataset.order === 'asc';
  const list = read ? [...document.querySelectorAll<HTMLElement>('#details article.detail.on:not(.year)')] : [];
  const b = read ? (asc ? list.at(-1) : list[0]) : document.querySelector<HTMLElement>('.wall .box.on');
  if (!b) return;
  const over = [...document.querySelectorAll<HTMLElement>('.top, #pickbar')].reduce((h, e) => h + (e.hidden ? 0 : e.offsetHeight), 0);
  /* 휴대폰에서는 시기 글이 띠 아래에 겹쳐 뜬다(흐름 밖). 그 높이만큼 더 비워 둔다 */
  const body = document.querySelector<HTMLElement>('#pickbar:not([hidden]) .pb-body');
  const extra = body && getComputedStyle(body).position === 'absolute' ? body.offsetHeight : 0;
  const top = b.getBoundingClientRect().top + scrollY - over - extra - 12;
  scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
