import { boxSpec, carveTile, readPics } from './tiles.ts';
import { wrapTextByWidth } from '../lib/wrap.ts';

export interface CardPayload {
  addr: string;
  box: HTMLElement;
  meta: string;
  title: string;
  summary: string;
  siteName: string;
  shareUrl: string;
}

export interface PreparedCard {
  addr: string;
  blob: Blob;
  file: File | null;
  fileName: string;
  title: string;
  shareUrl: string;
}

function dataUrlToBlobSync(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(',');
  const bin = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
}

function extractPayload(
  cur: string,
  dlg: HTMLElement,
  body: HTMLElement,
  boxOf: Map<string, HTMLElement>,
): CardPayload | null {
  const sceneId = cur.split('~')[0]!;
  const targetBox = boxOf.get(cur) ?? boxOf.get(sceneId);
  if (!targetBox) return null;
  const prefix = dlg.dataset.sharePrefix || '/ai-timeline-log/s/';
  const siteName = dlg.dataset.siteName || 'AI Timeline Log';
  const hl = body.querySelector<HTMLElement>('ol.items > li.hl');
  const title = body.querySelector('#detail-title')?.textContent?.trim() ?? '';
  const lede = body.querySelector('.lede')?.textContent?.trim() ?? '';
  const rawMeta = body.querySelector('.meta')?.textContent?.trim() ?? '';
  const itemText = hl?.querySelector('.text')?.textContent?.trim() ?? '';
  return {
    addr: cur,
    box: targetBox,
    meta: rawMeta.split(' · ').slice(0, 2).join(' · '),
    title,
    summary: hl ? itemText : lede,
    siteName,
    shareUrl: `${location.origin}${prefix}${sceneId}/${cur.includes('~') ? '#' + cur : ''}`,
  };
}

function renderCardSync(p: CardPayload): PreparedCard | null {
  const S = 1080;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const g = cv.getContext('2d');
  if (!g) return null;

  const PAPER = '#E3E1D9', WOOD = '#D3D0C6', INK = '#111110', INK2 = '#3B3A35', GHOST = '#A3A097';
  const rootStyle = getComputedStyle(document.documentElement);
  const displayFont = rootStyle.getPropertyValue('--display').trim() || 'sans-serif';
  const bodyFont = rootStyle.getPropertyValue('--body').trim() || 'serif';
  const monoFont = rootStyle.getPropertyValue('--mono').trim() || 'monospace';
  const measure = (s: string) => g.measureText(s).width;

  g.fillStyle = PAPER;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(32, 32, S - 64, S - 64);

  g.lineWidth = 2;
  for (const [cx, cy] of [[32, 32], [S - 32, 32], [32, S - 32], [S - 32, S - 32]] as const) {
    g.beginPath();
    g.moveTo(cx - 14, cy); g.lineTo(cx + 14, cy);
    g.moveTo(cx, cy - 14); g.lineTo(cx, cy + 14);
    g.stroke();
  }

  const tileSize = 440, tileX = (S - tileSize) / 2, tileY = 76;
  const tileCv = document.createElement('canvas');
  try {
    carveTile(tileCv, boxSpec(p.box, readPics()), tileSize, tileSize);
  } catch { /* 실패 시 나무 바탕만 */ }
  g.fillStyle = WOOD;
  g.fillRect(tileX, tileY, tileSize, tileSize);
  if (tileCv.width > 0) g.drawImage(tileCv, tileX, tileY, tileSize, tileSize);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(tileX, tileY, tileSize, tileSize);

  const padX = 88, textW = S - padX * 2;
  let y = tileY + tileSize + 58;

  g.fillStyle = INK2;
  g.font = `500 22px ${monoFont}`;
  const metaLine = wrapTextByWidth(measure, p.meta, textW, 1)[0] ?? p.meta;
  g.fillText(metaLine, padX, y);
  y += 56;

  g.fillStyle = INK;
  let titleSize = 48;
  g.font = `400 ${titleSize}px ${displayFont}`;
  let titleLines = wrapTextByWidth(measure, p.title, textW, 2);
  if (titleLines.length >= 2 && titleLines[1]!.endsWith('…')) {
    titleSize = 40;
    g.font = `400 ${titleSize}px ${displayFont}`;
    titleLines = wrapTextByWidth(measure, p.title, textW, 2);
  }
  for (const ln of titleLines) {
    g.fillText(ln, padX, y);
    y += Math.round(titleSize * 1.22);
  }
  y += 14;

  g.fillStyle = INK2;
  g.font = `400 25px ${bodyFont}`;
  const maxBodyLines = Math.max(2, Math.floor((936 - y) / 38));
  for (const ln of wrapTextByWidth(measure, p.summary, textW, maxBodyLines)) {
    g.fillText(ln, padX, y);
    y += 38;
  }

  g.strokeStyle = GHOST;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(padX, 954);
  g.lineTo(S - padX, 954);
  g.stroke();

  g.font = `400 24px ${displayFont}`;
  const bw = Math.ceil(measure(p.siteName) + 28);
  g.fillStyle = INK;
  g.fillRect(padX, 974, bw, 40);
  g.fillStyle = PAPER;
  g.fillText(p.siteName, padX + 14, 1002);

  const baseShareUrl = p.shareUrl.replace(/#.*$/, '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  g.fillStyle = INK2;
  g.font = `500 18px ${monoFont}`;
  const fitUrl = wrapTextByWidth(measure, baseShareUrl, textW - bw - 16, 1)[0] ?? baseShareUrl;
  g.fillText(fitUrl, padX + bw + 16, 1000);

  const blob = dataUrlToBlobSync(cv.toDataURL('image/png'));
  const fileName = `${p.addr.replace(/~/g, '-')}.png`;
  const file = typeof File === 'function' ? new File([blob], fileName, { type: 'image/png' }) : null;
  return { addr: p.addr, blob, file, fileName, title: p.title, shareUrl: p.shareUrl };
}

let cached: PreparedCard | null = null;
let warmTimer = 0;

/* 상세 창이 열릴 때 유휴 시간에 미리 판화 카드를 그려 둔다. 탭 순간 비동기 대기 없이 바로 공유할 수 있다 */
export function warmShareCard(
  cur: string,
  dlg: HTMLElement,
  body: HTMLElement,
  boxOf: Map<string, HTMLElement>,
): void {
  clearTimeout(warmTimer);
  if (cached?.addr === cur) return;
  warmTimer = window.setTimeout(() => {
    if (!dlg.hasAttribute('open')) return;
    const p = extractPayload(cur, dlg, body, boxOf);
    if (p) cached = renderCardSync(p);
  }, 20);
}

/* 탭 직후 동기 호출 스택 안에서 navigator.share를 먼저 부른다(iOS Safari 사용자 활성화 유지) */
export function shareOrDownloadCard(
  cur: string,
  dlg: HTMLElement,
  body: HTMLElement,
  boxOf: Map<string, HTMLElement>,
): Promise<boolean> {
  let card = cached?.addr === cur ? cached : null;
  if (!card) {
    const p = extractPayload(cur, dlg, body, boxOf);
    if (!p) return Promise.resolve(false);
    card = renderCardSync(p);
    cached = card;
  }
  if (!card) return Promise.resolve(false);

  const isTouch = matchMedia('(pointer: coarse)').matches;
  if (isTouch && card.file && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
    let shareable = false;
    try { shareable = navigator.canShare({ files: [card.file] }); } catch { shareable = false; }
    if (shareable) {
      /* 여기서 await 전에 즉시 navigator.share를 호출해 사용자 제스처 만료를 막는다 */
      return navigator.share({ files: [card.file], title: card.title, url: card.shareUrl }).then(
        () => true,
        (err: unknown) => {
          if ((err as Error)?.name === 'AbortError') return false;
          return triggerDownload(card!);
        },
      );
    }
  }
  return Promise.resolve(triggerDownload(card));
}

function triggerDownload(card: PreparedCard): boolean {
  const url = URL.createObjectURL(card.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = card.fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

export async function runTextShare(
  kind: string,
  cur: string,
  dlg: HTMLElement,
  body: HTMLElement,
  src: HTMLElement,
): Promise<boolean> {
  const sceneId = cur.split('~')[0]!;
  const prefix = dlg.dataset.sharePrefix || '/ai-timeline-log/s/';
  const siteName = dlg.dataset.siteName || 'AI Timeline Log';
  const shareUrl = `${location.origin}${prefix}${sceneId}/${cur.includes('~') ? '#' + cur : ''}`;
  if (kind === 'link') {
    await navigator.clipboard.writeText(shareUrl);
    return true;
  }
  if (kind === 'cite') {
    const hl = body.querySelector<HTMLElement>('ol.items > li.hl');
    const title = body.querySelector('#detail-title')?.textContent?.trim() ?? '';
    const lede = body.querySelector('.lede')?.textContent?.trim() ?? '';
    const rawMeta = body.querySelector('.meta')?.textContent?.trim() ?? '';
    const firstDate = rawMeta.split(' · ')[0]?.trim() ?? '';
    const itemDate = hl?.querySelector('.date')?.textContent?.trim() ?? firstDate;
    const itemText = hl?.querySelector('.text')?.textContent?.trim() ?? '';
    const firstSrc = src.querySelector<HTMLAnchorElement>('a');
    const srcPart = firstSrc ? `${firstSrc.textContent?.trim()} (${firstSrc.href}) · ` : '';
    const quote = hl
      ? `${itemDate} · ${itemText} (${srcPart}${siteName} ${shareUrl})`
      : `${firstDate} · ${title}: ${lede} (${srcPart}${siteName} ${shareUrl})`;
    await navigator.clipboard.writeText(quote);
    return true;
  }
  return false;
}
