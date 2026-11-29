import type { Content } from './content.ts';
import { itemAddresses } from './grid.ts';
import type { Scene } from './schema.ts';

export interface ActorDef {
  id: string;
  name: string;
  ledger?: string;
  terms: string[];
}

/* 주요 연구소·기업 색인 규칙. 장면 본문(영어 공식 표기)에서 단어 경계로 찾는다 */
export const ACTORS: readonly ActorDef[] = [
  { id: 'openai', name: 'OpenAI', ledger: 'OpenAI', terms: ['OpenAI', 'ChatGPT', 'GPT-4', 'GPT-5', 'GPT-6', 'Sora'] },
  { id: 'anthropic', name: 'Anthropic', ledger: 'Anthropic', terms: ['Anthropic', 'Claude', 'Mythos'] },
  { id: 'google', name: 'Google', ledger: 'Google', terms: ['Google', 'Gemini', 'Bard', 'DeepMind'] },
  { id: 'meta', name: 'Meta', ledger: 'Meta', terms: ['Meta', 'LLaMA', 'Llama', 'Muse Spark', 'Muse Wonder'] },
  { id: 'nvidia', name: 'NVIDIA', ledger: 'NVIDIA', terms: ['NVIDIA', 'Nemotron'] },
  { id: 'microsoft', name: 'Microsoft', terms: ['Microsoft', 'Bing'] },
  { id: 'deepseek', name: 'DeepSeek', ledger: 'DeepSeek', terms: ['DeepSeek'] },
  { id: 'xai', name: 'xAI', ledger: 'xAI · SpaceXSI', terms: ['xAI', 'Grok', 'SpaceXSI', 'SpaceXAI'] },
  { id: 'alibaba', name: 'Alibaba · Qwen', ledger: 'Alibaba · Qwen', terms: ['Alibaba', 'Qwen', 'Tongyi'] },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ACTOR_PATTERNS = ACTORS.map(a => ({
  id: a.id,
  re: new RegExp(a.terms.map(t => `(?<![A-Za-z0-9])${esc(t)}(?![A-Za-z0-9])`).join('|'), 'i'),
}));

export function actorsForScene(s: Scene): string[] {
  const text = [s.en.title, s.en.lede, ...s.items.map(it => it.en)].join(' ');
  return ACTOR_PATTERNS.filter(p => p.re.test(text)).map(p => p.id);
}

/* 모델 계보(ledger.yaml)와 벽을 잇는 주소표: 연구소 이름은 ?actor= 또는 ?q=, 모델 이름은 관련 사건·장면 #주소 또는 ?q= */
export function buildLedgerLinks(c: Content): { labHref: Record<string, string>; modelHref: Record<string, string> } {
  const labHref: Record<string, string> = {};
  const modelHref: Record<string, string> = {};
  const byLedger = new Map(ACTORS.filter(a => a.ledger).map(a => [a.ledger!, a.id]));
  const sceneActors = new Map(c.scenes.map(s => [s.id, actorsForScene(s)]));

  for (const l of c.ledger) {
    const key = l.lab.en;
    const actorId = byLedger.get(key);
    if (actorId && c.scenes.some(s => sceneActors.get(s.id)?.includes(actorId))) {
      labHref[key] = `?actor=${actorId}`;
    } else {
      const q = key.split('·')[0]!.trim();
      labHref[key] = `?q=${encodeURIComponent(q)}`;
    }

    for (const m of l.models) {
      const clean = m.name.replace(/\s*\([^)]*\)/g, '').trim();
      const ym = m.date.slice(0, 7);
      const tokenRe = new RegExp(`(?<![A-Za-z0-9.])${esc(clean)}(?![A-Za-z0-9.])`, 'i');
      let found: string | undefined;
      for (const s of c.scenes) {
        const addrs = itemAddresses(s.id, s.items.map(it => it.date));
        for (let k = 0; k < s.items.length; k++) {
          const it = s.items[k]!;
          if (it.date.slice(0, 7) === ym && tokenRe.test(it.en)) { found = `#${addrs[k]}`; break; }
        }
        if (found) break;
        if (s.date.slice(0, 7) === ym && tokenRe.test(`${s.en.title} ${s.en.lede}`)) { found = `#${s.id}`; break; }
      }
      if (!found) {
        for (const s of c.scenes) {
          if (tokenRe.test(`${s.en.title} ${s.en.lede} ${s.items.map(it => it.en).join(' ')}`)) {
            found = `#${s.id}`;
            break;
          }
        }
      }
      if (found) modelHref[`${key}::${m.name}`] = found;
    }
  }
  return { labHref, modelHref };
}
