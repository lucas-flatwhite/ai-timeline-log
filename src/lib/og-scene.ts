import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as hbModule from 'harfbuzzjs';
import { Resvg, initWasm } from '@resvg/resvg-wasm';
import sharp from 'sharp';
import type { Content } from './content.ts';
import { formatDot, type Locale } from './dates.ts';
import { hashSeed } from './grid.ts';
import type { Scene } from './schema.ts';
import { engrave, type PathLike } from '../engine/engrave.ts';
import { mulberry } from '../engine/random.ts';

type Role = 'display' | 'body' | 'bodyBold' | 'mono';
interface FaceEntry { font: any; upem: number }
interface FontSet { hb: any; chains: Record<Role, FaceEntry[]> }

const PAPER = '#E3E1D9';
const WOOD = '#D3D0C6';
const INK = '#111110';
const INK2 = '#3B3A35';
const GHOST = '#A3A097';

let fontPromise: Promise<FontSet> | null = null;
let wasmPromise: Promise<void> | null = null;

function ensureFonts(): Promise<FontSet> {
  fontPromise ??= Promise.resolve().then(() => {
    const hb: any = (hbModule as any).default ?? hbModule;
    const fontDir = join(process.cwd(), 'skills', 'ai-lineage', 'fonts');
    const open = (file: string) => {
      const bytes = new Uint8Array(readFileSync(join(fontDir, file)));
      const face = new hb.Face(new hb.Blob(bytes), 0);
      return { face, upem: face.upem as number };
    };
    const hahmlet = open('Hahmlet-wght.ttf');
    const weighted = (wght: number): FaceEntry => {
      const font = new hb.Font(hahmlet.face);
      font.setVariations([new hb.Variation('wght', wght)]);
      return { font, upem: hahmlet.upem };
    };
    const plain = (file: string): FaceEntry => {
      const f = open(file);
      return { font: new hb.Font(f.face), upem: f.upem };
    };
    const body = weighted(400);
    const bold = weighted(600);
    return {
      hb,
      chains: {
        display: [plain('BlackHanSans-Regular.ttf'), bold],
        body: [body],
        bodyBold: [bold],
        mono: [plain('IBMPlexMono-Regular.ttf'), body],
      },
    };
  });
  return fontPromise;
}

function ensureWasm(): Promise<void> {
  wasmPromise ??= initWasm(readFileSync(join(process.cwd(), 'node_modules', '@resvg', 'resvg-wasm', 'index_bg.wasm')));
  return wasmPromise;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function shapeLine(fonts: FontSet, role: Role, text: string, size: number, x: number, baseline: number): { d: string; width: number } {
  const { hb } = fonts;
  const chain = fonts.chains[role];
  const runs: { idx: number; text: string }[] = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    let idx = chain.findIndex(f => f.font.nominalGlyph(cp) !== undefined);
    if (idx < 0) idx = 0;
    const last = runs.at(-1);
    if (last && last.idx === idx) last.text += ch;
    else runs.push({ idx, text: ch });
  }
  let pen = 0;
  const parts: string[] = [];
  for (const run of runs) {
    const { font, upem } = chain[run.idx]!;
    const scale = size / upem;
    const buf = new hb.Buffer();
    try {
      buf.addText(run.text);
      buf.guessSegmentProperties();
      hb.shape(font, buf);
      for (const g of buf.getGlyphInfosAndPositions()) {
        if (g.codepoint !== 0) {
          for (const seg of font.glyphToJson(g.codepoint)) {
            if (seg.type === 'Z') {
              parts.push('Z');
              continue;
            }
            const vals = (seg.values as number[]).map((v, i) =>
              i % 2 === 0
                ? r1(x + pen + ((g.xOffset ?? 0) + v) * scale)
                : r1(baseline - ((g.yOffset ?? 0) + v) * scale),
            );
            parts.push(`${seg.type}${vals.join(' ')}`);
          }
        }
        pen += g.xAdvance * scale;
      }
    } finally {
      buf.destroy?.();
    }
  }
  return { d: parts.join(''), width: pen };
}

function measureWidth(fonts: FontSet, role: Role, text: string, size: number): number {
  return shapeLine(fonts, role, text, size, 0, 0).width;
}

function wrapText(fonts: FontSet, role: Role, text: string, size: number, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  const pushWord = (w: string) => {
    const cand = cur ? `${cur} ${w}` : w;
    if (!cur || measureWidth(fonts, role, cand, size) <= maxWidth) {
      cur = cand;
      return;
    }
    lines.push(cur);
    cur = w;
    if (measureWidth(fonts, role, cur, size) > maxWidth) {
      let chunk = '';
      for (const ch of cur) {
        if (chunk && measureWidth(fonts, role, chunk + ch, size) > maxWidth) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      cur = chunk;
    }
  };
  for (const w of words) pushWord(w);
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1]!;
  while (last.length > 1 && measureWidth(fonts, role, `${last}…`, size) > maxWidth) {
    last = [...last].slice(0, -1).join('').trimEnd();
  }
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

function motifSvg(kind: Scene['print']['motif'], w: number, h: number, seed: number): string {
  const cx = w / 2, cy = h / 2, rng = mulberry(seed * 131 + 7);
  if (kind === 'disc') {
    return `<circle cx="${cx}" cy="${cy}" r="${r1(w * 0.34)}" fill="rgba(0,0,0,0.34)"/>`;
  }
  if (kind === 'grid') {
    const out: string[] = [];
    const step = w / 6;
    for (let i = 1; i < 6; i++) {
      const p = r1(i * step);
      out.push(`<line x1="${p}" y1="16" x2="${p}" y2="${h - 16}" stroke="rgba(0,0,0,0.28)" stroke-width="5"/>`);
      out.push(`<line x1="16" y1="${p}" x2="${w - 16}" y2="${p}" stroke="rgba(0,0,0,0.28)" stroke-width="5"/>`);
    }
    return out.join('');
  }
  if (kind === 'rays') {
    const out: string[] = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rng() * 0.08;
      out.push(`<line x1="${cx}" y1="${cy}" x2="${r1(cx + Math.cos(a) * w * 0.46)}" y2="${r1(cy + Math.sin(a) * h * 0.46)}" stroke="rgba(0,0,0,0.28)" stroke-width="6"/>`);
    }
    return out.join('');
  }
  if (kind === 'fall' || kind === 'rise') {
    const y1 = kind === 'fall' ? h * 0.24 : h * 0.76;
    const y2 = kind === 'fall' ? h * 0.78 : h * 0.22;
    return `<line x1="${r1(w * 0.16)}" y1="${r1(y1)}" x2="${r1(w * 0.84)}" y2="${r1(y2)}" stroke="rgba(0,0,0,0.34)" stroke-width="18" stroke-linecap="square"/>`;
  }
  return '';
}

function carveScenePath(fonts: FontSet, s: Scene, locale: Locale, tileSize: number): string {
  const sw = 230, sh = 230;
  const scale = sw / tileSize;
  const seed = hashSeed(s.id);
  const rng = mulberry(seed * 131 + 7);
  const rawGlyph = s[locale].glyph ?? s.print.glyph;
  const glyphLines = rawGlyph.split('\n');
  const pad = sw * 0.12;
  const availW = sw - pad * 2;
  const availH = sh - pad * 2;

  let fontSize = glyphLines.length > 1 ? 68 : 92;
  while (fontSize > 22) {
    const maxW = Math.max(...glyphLines.map(ln => measureWidth(fonts, 'display', ln, fontSize)));
    const totalH = glyphLines.length * fontSize * 1.06;
    if (maxW <= availW && totalH <= availH) break;
    fontSize -= 3;
  }
  const lineH = fontSize * 1.06;
  const startY = (sh - glyphLines.length * lineH) / 2 + fontSize * 0.82;
  const glyphPaths = glyphLines.map((ln, idx) => {
    const w = measureWidth(fonts, 'display', ln, fontSize);
    const { d } = shapeLine(fonts, 'display', ln, fontSize, (sw - w) / 2, startY + idx * lineH);
    return `<path d="${d}" fill="#000"/>`;
  }).join('');

  const underSvg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sw}" height="${sh}" viewBox="0 0 ${sw} ${sh}">`,
    `<rect width="${sw}" height="${sh}" fill="#fff"/>`,
    `<rect width="${sw}" height="${sh}" fill="rgba(0,0,0,0.11)"/>`,
    motifSvg(s.print.motif, sw, sh, seed),
    `<rect width="${sw}" height="${sh}" fill="rgba(255,255,255,0.36)"/>`,
    glyphPaths,
    `<rect x="3" y="3" width="${sw - 6}" height="${sh - 6}" fill="none" stroke="#000" stroke-width="6"/>`,
    `</svg>`,
  ].join('');

  const resvg = new Resvg(underSvg, { fitTo: { mode: 'width', value: sw }, font: { loadSystemFonts: false } });
  const img = resvg.render();
  const rgba = img.pixels;
  const density = new Uint8Array(sw * sh);
  for (let i = 0, j = 0; i < density.length; i++, j += 4) density[i] = 255 - rgba[j]!;
  img.free?.();
  resvg.free?.();

  const smp = (x: number, y: number): number => {
    const fx = x * scale - 0.5, fy = y * scale - 0.5;
    if (fx < 0 || fy < 0 || fx >= sw - 1 || fy >= sh - 1) return 0;
    const ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy, o = iy * sw + ix;
    const a = density[o]!, b = density[o + 1]!, cc = density[o + sw]!, e = density[o + sw + 1]!;
    return ((a + (b - a) * ax) * (1 - ay) + (cc + (e - cc) * ax) * ay) / 255;
  };

  interface SvgPathAcc extends PathLike { d: string[] }
  const makePath = (): SvgPathAcc => ({
    d: [],
    moveTo(x, y) { this.d.push(`M${r1(x)} ${r1(y)}`); },
    lineTo(x, y) { this.d.push(`L${r1(x)} ${r1(y)}`); },
    closePath() { this.d.push('Z'); },
  });

  const TAU = 6.2832;
  const buckets = engrave({
    w: tileSize,
    h: tileSize,
    s: 7.4,
    src: smp,
    mode: s.print.pattern === 'c' ? 'rings' : 'lines',
    ang: s.print.pattern === 'd' ? ((s.print.angle || 12) * Math.PI) / 180 : 0,
    wave: s.print.pattern === 'w' ? { f: TAU / ((380 + rng() * 260) * (tileSize / 1000)), g: 0.005, ph: rng() * 6.28 } : null,
    cx: tileSize / 2,
    cy: tileSize / 2,
    maxR: 0.9,
    seed: seed + 1,
    sweep: rng() * TAU,
  }, makePath) as SvgPathAcc[];

  return buckets.map(b => b.d.join('')).join('');
}

export async function renderSceneOgPng(c: Content, s: Scene, locale: Locale): Promise<Buffer> {
  const [fonts] = await Promise.all([ensureFonts(), ensureWasm()]);
  const W = 1200, H = 630;
  const tileSize = 466, tileX = 62, tileY = 82;
  const carvedD = carveScenePath(fonts, s, locale, tileSize);

  const text = s[locale];
  const rightX = 572, rightW = 564;
  const dateStr = formatDot(s.date);
  const metaLine = `${dateStr} · ${text.kicker}`;
  const metaShaped = shapeLine(fonts, 'mono', metaLine, 21, rightX, 118);

  let titleSize = 50;
  let titleLines = wrapText(fonts, 'display', text.title, titleSize, rightW, 3);
  if (titleLines.length >= 3 && titleLines[2]!.endsWith('…')) {
    titleSize = 42;
    titleLines = wrapText(fonts, 'display', text.title, titleSize, rightW, 3);
  }
  const titleLineH = Math.round(titleSize * 1.2);
  const titleBaseY = 186;
  const titlePaths = titleLines.map((ln, i) =>
    `<path d="${shapeLine(fonts, 'display', ln, titleSize, rightX, titleBaseY + i * titleLineH).d}" fill="${INK}"/>`,
  ).join('');

  const ledeStartY = titleBaseY + titleLines.length * titleLineH + 22;
  const ledeSize = 24, ledeLineH = 38;
  const maxLedeLines = Math.max(2, Math.floor((490 - ledeStartY) / ledeLineH) + 1);
  const ledeLines = wrapText(fonts, 'body', text.lede, ledeSize, rightW, maxLedeLines);
  const ledePaths = ledeLines.map((ln, i) =>
    `<path d="${shapeLine(fonts, 'body', ln, ledeSize, rightX, ledeStartY + i * ledeLineH).d}" fill="${INK2}"/>`,
  ).join('');

  const badgeText = shapeLine(fonts, 'display', c.site.name, 24, rightX + 14, 536);
  const badgeW = Math.ceil(badgeText.width + 28);
  const countNote = locale === 'ko' ? `사건 ${s.items.length}개 · 출처 수록` : `${s.items.length} events · primary sources`;
  const countShaped = shapeLine(fonts, 'mono', countNote, 18, rightX + badgeW + 16, 534);

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="${PAPER}"/>`,
    `<rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${INK}" stroke-width="2"/>`,
    `<path d="M18 26h16M26 18v16M${W - 34} 26h16M${W - 26} 18v16M18 ${H - 26}h16M26 ${H - 34}v16M${W - 34} ${H - 26}h16M${W - 26} ${H - 34}v16" stroke="${INK}" stroke-width="1.2"/>`,
    `<rect x="${tileX}" y="${tileY}" width="${tileSize}" height="${tileSize}" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>`,
    `<g transform="translate(${tileX} ${tileY})"><path d="${carvedD}" fill="${INK}"/></g>`,
    `<path d="${metaShaped.d}" fill="${INK2}"/>`,
    titlePaths,
    ledePaths,
    `<line x1="${rightX}" y1="496" x2="${rightX + rightW}" y2="496" stroke="${GHOST}" stroke-width="1.5"/>`,
    `<rect x="${rightX}" y="510" width="${badgeW}" height="36" fill="${INK}"/>`,
    `<path d="${badgeText.d}" fill="${PAPER}"/>`,
    `<path d="${countShaped.d}" fill="${INK2}"/>`,
    `</svg>`,
  ].join('');

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: false } });
  const rendered = resvg.render();
  const rawPng = rendered.asPng();
  rendered.free?.();
  resvg.free?.();

  return sharp(rawPng).png({ palette: true, colors: 32, compressionLevel: 9 }).toBuffer();
}
