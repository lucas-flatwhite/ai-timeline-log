/* 용량 예산을 검사한다: 언어별 판 글꼴 합계, 클라이언트 JS 합계(압축 전, 바이트), 포스터 미리보기 한 장의 크기와 개수.
   빌드 결과(dist/)를 읽으므로 npm run build 뒤에 돈다. 넘으면 종료 코드 1.
   사이트 글(site.yaml의 <언어>)이 있는 언어에 판 글꼴 파일이 하나도 없어도 종료 코드 1이다(조용히 통과하지 않게).
   시험할 때는 BUDGET_FONT, BUDGET_JS, BUDGET_PREVIEW 환경 변수로 한도를 바꾼다. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { parse } from 'yaml';

const dist = new URL('../dist/', import.meta.url);
const site = parse(readFileSync(new URL('../content/site.yaml', import.meta.url), 'utf8')) as Record<string, unknown>;
const EXPECTED = ['ko', 'en'].filter(l => site[l]);   // 판 글꼴이 있어야 하는 언어
const limit = (name: string, fallback: number): number => {
  const v = process.env[name];
  if (v === undefined || v === '') return fallback;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) { console.error(`${name}은(는) 바이트 수여야 합니다: ${v}`); process.exit(2); }
  return n;
};
const FONT = limit('BUDGET_FONT', 40960);        // 40KB, 언어별
const JS = limit('BUDGET_JS', 40960);            // 40KB, 첫 화면 초기 JS 합계
const JS_LAZY = limit('BUDGET_JS_LAZY', 24576);  // 24KB, 누를 때 불러오는 지연 로딩 JS 합계
const PREVIEW = limit('BUDGET_PREVIEW', 102400); // 100KB, 포스터와 데이터 칸의 포스터 미리보기 한 장

const list = (sub: string, ext: string): { name: string; size: number }[] => {
  const dir = new URL(sub, dist);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith(ext)).sort()
    .map(name => ({ name, size: statSync(new URL(name, dir)).size }));
};

const fonts = list('plate/', '.woff2');
const js = list('_astro/', '.js');
if (!fonts.length || !js.length) {
  console.error('dist/plate 또는 dist/_astro에 파일이 없습니다. 먼저 npm run build를 실행하세요.');
  process.exit(2);
}

const rows: { label: string; size: number; limit: number }[] = [];
const byLocale = new Map<string, number>();
for (const f of fonts) {
  const locale = f.name.split('-')[0]!;       // <언어>-<latin|korean>.woff2
  byLocale.set(locale, (byLocale.get(locale) ?? 0) + f.size);
}
for (const [locale, size] of byLocale) rows.push({ label: `판 글꼴 ${locale}`, size, limit: FONT });
const missing = EXPECTED.filter(l => !byLocale.has(l));

/* 초기 JS와 지연 로딩 JS를 가른다: index.html의 모듈 진입점과 정적 import만 따라간 것이 초기 JS, 나머지는 지연 JS */
const initialNames = new Set<string>();
const indexHtmlPath = new URL('index.html', dist);
if (existsSync(indexHtmlPath)) {
  const html = readFileSync(indexHtmlPath, 'utf8');
  const queue: string[] = [];
  for (const m of html.matchAll(/<script\b[^>]*\bsrc=["'][^"']*\/_astro\/([^"'/?#]+\.js)["']/g)) {
    if (!initialNames.has(m[1]!)) { initialNames.add(m[1]!); queue.push(m[1]!); }
  }
  while (queue.length) {
    const cur = queue.shift()!;
    const p = new URL(`_astro/${cur}`, dist);
    if (!existsSync(p)) continue;
    const code = readFileSync(p, 'utf8');
    for (const m of code.matchAll(/\bfrom\s*["']\.\/([^"']+\.js)["']|\bimport\s*["']\.\/([^"']+\.js)["']/g)) {
      const dep = (m[1] ?? m[2])!;
      if (!initialNames.has(dep)) { initialNames.add(dep); queue.push(dep); }
    }
  }
}
const initJs = initialNames.size ? js.filter(f => initialNames.has(f.name)) : js;
const lazyJs = initialNames.size ? js.filter(f => !initialNames.has(f.name)) : [];
rows.push({ label: '클라이언트 JS (초기)', size: initJs.reduce((n, f) => n + f.size, 0), limit: JS });
if (lazyJs.length) {
  rows.push({ label: '클라이언트 JS (지연)', size: lazyJs.reduce((n, f) => n + f.size, 0), limit: JS_LAZY });
}
/* 포스터 미리보기: 마지막 포스터 판의 것만 언어별로 하나(판마다 덮어써서 쌓이지 않는다). 원본 포스터는 GitHub Releases에만 둔다 */
const previews = list('poster/', '');
for (const f of previews) rows.push({ label: `미리보기 ${f.name}`, size: f.size, limit: PREVIEW });

/* 계보 견본: 언어별 하나. 파일 수가 언어 수와 다르면 npm run lineage:sample로 다시 만든다 */
const lineage = list('lineage/', '.avif');
for (const f of lineage) rows.push({ label: `계보 견본 ${f.name}`, size: f.size, limit: PREVIEW });

const w = Math.max(...rows.map(r => r.label.length));
console.log(`${'항목'.padEnd(w)}  ${'크기'.padStart(8)}  ${'한도'.padStart(8)}  결과`);
let failed = false;
for (const r of rows) {
  const ok = r.size <= r.limit;
  if (!ok) failed = true;
  console.log(`${r.label.padEnd(w)}  ${(r.size + 'B').padStart(8)}  ${(r.limit + 'B').padStart(8)}  ${ok ? '통과' : '초과'}`);
}
for (const l of missing) {
  failed = true;
  console.error(`판 글꼴 ${l}: dist/plate/${l}-*.woff2가 없습니다(site.yaml에 ${l} 글이 있음)`);
}
if (previews.length > EXPECTED.length) {
  failed = true;
  console.error(`dist/poster/에 미리보기가 ${previews.length}개 있습니다. 언어별로 하나(${EXPECTED.length}개)만 둡니다: npm run poster:pull`);
}
if (lineage.length !== EXPECTED.length) {
  failed = true;
  console.error(`dist/lineage/에 견본이 ${lineage.length}개 있습니다. 언어별로 하나(${EXPECTED.length}개)여야 합니다: npm run lineage:sample`);
}
process.exit(failed ? 1 : 0);
