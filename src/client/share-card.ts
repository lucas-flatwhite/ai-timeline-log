import { boxSpec, carveTile, readPics } from './tiles.ts';

export interface CardPayload {
  addr: string;
  box: HTMLElement;
  meta: string;
  title: string;
  summary: string;
  siteName: string;
  shareUrl: string;
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (!cur || ctx.measureText(cand).width <= maxW) {
      cur = cand;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1]!;
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxW) {
    last = [...last].slice(0, -1).join('').trimEnd();
  }
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

/* 1080x1080 정사각형 목판화 카드를 브라우저에서 합성해 PNG로 저장한다(지연 로딩 전용) */
export async function saveShareCard(p: CardPayload): Promise<boolean> {
  const S = 1080;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const g = cv.getContext('2d');
  if (!g) return false;

  const PAPER = '#E3E1D9', WOOD = '#D3D0C6', INK = '#111110', INK2 = '#3B3A35', GHOST = '#A3A097';
  const rootStyle = getComputedStyle(document.documentElement);
  const displayFont = rootStyle.getPropertyValue('--display').trim() || 'sans-serif';
  const bodyFont = rootStyle.getPropertyValue('--body').trim() || 'serif';
  const monoFont = rootStyle.getPropertyValue('--mono').trim() || 'monospace';

  g.fillStyle = PAPER;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(32, 32, S - 64, S - 64);

  /* 네 귀퉁이 교정지 재단선 */
  g.lineWidth = 2;
  for (const [cx, cy] of [[32, 32], [S - 32, 32], [32, S - 32], [S - 32, S - 32]] as const) {
    g.beginPath();
    g.moveTo(cx - 14, cy); g.lineTo(cx + 14, cy);
    g.moveTo(cx, cy - 14); g.lineTo(cx, cy + 14);
    g.stroke();
  }

  /* 위쪽 목판화 타일(440x440) */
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

  /* 날짜·분류 줄 */
  g.fillStyle = INK2;
  g.font = `500 22px ${monoFont}`;
  g.fillText(p.meta, padX, y);
  y += 56;

  /* 제목 */
  g.fillStyle = INK;
  let titleSize = 48;
  g.font = `400 ${titleSize}px ${displayFont}`;
  let titleLines = wrapCanvasText(g, p.title, textW, 2);
  if (titleLines.length >= 2 && titleLines[1]!.endsWith('…')) {
    titleSize = 40;
    g.font = `400 ${titleSize}px ${displayFont}`;
    titleLines = wrapCanvasText(g, p.title, textW, 2);
  }
  for (const ln of titleLines) {
    g.fillText(ln, padX, y);
    y += Math.round(titleSize * 1.22);
  }
  y += 14;

  /* 요약 또는 사건 문장 */
  g.fillStyle = INK2;
  g.font = `400 25px ${bodyFont}`;
  const maxBodyLines = Math.max(2, Math.floor((936 - y) / 38));
  for (const ln of wrapCanvasText(g, p.summary, textW, maxBodyLines)) {
    g.fillText(ln, padX, y);
    y += 38;
  }

  /* 아래 먹 배지와 출처 주소 */
  g.strokeStyle = GHOST;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(padX, 954);
  g.lineTo(S - padX, 954);
  g.stroke();

  g.font = `400 24px ${displayFont}`;
  const bw = Math.ceil(g.measureText(p.siteName).width + 28);
  g.fillStyle = INK;
  g.fillRect(padX, 974, bw, 40);
  g.fillStyle = PAPER;
  g.fillText(p.siteName, padX + 14, 1002);

  const shortUrl = p.shareUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  g.fillStyle = INK2;
  g.font = `500 18px ${monoFont}`;
  g.fillText(shortUrl, padX + bw + 16, 1000);

  const blob = await new Promise<Blob | null>(resolve => cv.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  const fileName = `${p.addr.replace(/~/g, '-')}.png`;

  /* 터치 기기에서 파일 공유 시트를 지원하면 공유 창을 먼저 띄운다 */
  if (matchMedia('(pointer: coarse)').matches && typeof navigator.canShare === 'function' && typeof File === 'function') {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: p.title, url: p.shareUrl });
        return true;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return false;
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

export async function runDetailShare(
  kind: string,
  cur: string,
  dlg: HTMLElement,
  body: HTMLElement,
  src: HTMLElement,
  boxOf: Map<string, HTMLElement>,
): Promise<boolean> {
  const sceneId = cur.split('~')[0]!;
  const prefix = dlg.dataset.sharePrefix || '/ai-timeline-log/s/';
  const siteName = dlg.dataset.siteName || 'AI Timeline Log';
  const shareUrl = `${location.origin}${prefix}${sceneId}/${cur.includes('~') ? '#' + cur : ''}`;
  const hl = body.querySelector<HTMLElement>('ol.items > li.hl');
  const title = body.querySelector('#detail-title')?.textContent?.trim() ?? '';
  const lede = body.querySelector('.lede')?.textContent?.trim() ?? '';
  const rawMeta = body.querySelector('.meta')?.textContent?.trim() ?? '';
  const firstDate = rawMeta.split(' · ')[0]?.trim() ?? '';
  const itemDate = hl?.querySelector('.date')?.textContent?.trim() ?? firstDate;
  const itemText = hl?.querySelector('.text')?.textContent?.trim() ?? '';
  const firstSrc = src.querySelector<HTMLAnchorElement>('a');
  const srcPart = firstSrc ? `${firstSrc.textContent?.trim()} (${firstSrc.href}) · ` : '';

  if (kind === 'link') {
    await navigator.clipboard.writeText(shareUrl);
    return true;
  }
  if (kind === 'cite') {
    const quote = hl
      ? `${itemDate} · ${itemText} (${srcPart}${siteName} ${shareUrl})`
      : `${firstDate} · ${title}: ${lede} (${srcPart}${siteName} ${shareUrl})`;
    await navigator.clipboard.writeText(quote);
    return true;
  }
  if (kind === 'card') {
    const targetBox = boxOf.get(cur) ?? boxOf.get(sceneId);
    if (!targetBox) return false;
    return saveShareCard({
      addr: cur,
      box: targetBox,
      meta: rawMeta.split(' · ').slice(0, 2).join(' · '),
      title,
      summary: hl ? itemText : lede,
      siteName,
      shareUrl: `${location.origin}${prefix}${sceneId}/`,
    });
  }
  return false;
}
