/* 갈피로 고른 장면들을 날짜순 마크다운 표로 만들어 클립보드에 복사한다(지연 로딩 전용) */
const escCell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

export async function copyPinsMarkdownTable(
  ids: string[],
  sceneMap: Map<string, HTMLElement>,
  cols: [string, string, string],
): Promise<boolean> {
  const articles = ids
    .map(id => sceneMap.get(id))
    .filter((a): a is HTMLElement => !!a);
  if (!articles.length) return false;

  /* 표는 시간순(오래된 사건부터)으로 읽히게 정렬한다 */
  const rows = articles
    .map(art => {
      const date = art.querySelector('.meta')?.textContent?.split(' · ')[0]?.trim() ?? '';
      const title = art.querySelector('h2')?.textContent?.trim() ?? '';
      const lede = art.querySelector('.lede')?.textContent?.trim() ?? '';
      const srcs = [...art.querySelectorAll<HTMLAnchorElement>('p.src:not([data-for]) a')]
        .slice(0, 2)
        .map(a => `[${escCell(a.textContent ?? 'Source')}](${a.href})`)
        .join(', ');
      return { date, summary: `**${escCell(title)}**: ${escCell(lede)}`, srcs: srcs || '-' };
    })
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const lines = [
    `| ${cols.map(escCell).join(' | ')} |`,
    `| --- | --- | --- |`,
    ...rows.map(r => `| ${escCell(r.date)} | ${r.summary} | ${r.srcs} |`),
  ];
  await navigator.clipboard.writeText(lines.join('\n'));
  return true;
}
