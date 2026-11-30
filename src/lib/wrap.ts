/* 공백 없는 긴 단어도 maxW 안에서 글자 단위로 쪼개 줄을 바꾼다(서버 OG 이미지와 브라우저 판화 카드 공용) */
export function wrapTextByWidth(
  measure: (s: string) => number,
  text: string,
  maxW: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';

  const splitLongWord = (word: string): string => {
    let chunk = '';
    for (const ch of word) {
      if (chunk && measure(chunk + ch) > maxW) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk += ch;
      }
    }
    return chunk;
  };

  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (measure(cand) <= maxW) {
      cur = cand;
    } else {
      if (cur) lines.push(cur);
      cur = measure(w) > maxW ? splitLongWord(w) : w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= maxLines) return lines;

  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1]!;
  while (last.length > 1 && measure(`${last}…`) > maxW) {
    last = [...last].slice(0, -1).join('').trimEnd();
  }
  kept[maxLines - 1] = `${last}…`;
  return kept;
}
