import type { GrowthStage } from '@/theme/theme';

export type PlantKind = 'flower' | 'tree';

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;
/** 메모 최대 글자 수 */
export const MEMO_MAX = 500;

/** 기록 시각부터 각 단계에 도달하는 데 걸리는 시간 (ms) — 기획 결정값 */
// 꽃 (2026-12 5단계): 씨앗 = 심은 당일(0일), 새싹 = 1~3일, 봉오리1 = 4~5일, 봉오리2 = 6일, 꽃 = 7일부터
// (봉오리1·2·꽃 날짜는 임시 — 꽃 피는 날을 예전처럼 7일째로 맞춤)
// 나무는 아직 4단계: bud2 = bloom 으로 두어서 봉오리2 단계를 건너뜀
export const GROWTH_THRESHOLDS: Record<PlantKind, { sprout: number; bud: number; bud2: number; bloom: number }> = {
  flower: { sprout: 1 * DAY, bud: 4 * DAY, bud2: 6 * DAY, bloom: 7 * DAY },
  tree: { sprout: 7 * DAY, bud: 32 * DAY, bud2: 60 * DAY, bloom: 60 * DAY },
};

export const KIND_LABEL: Record<PlantKind, string> = { flower: '꽃', tree: '나무' };

export const STAGE_LABEL: Record<PlantKind, Record<GrowthStage, string>> = {
  flower: { seed: '씨앗', sprout: '새싹', bud: '봉오리1', bud2: '봉오리2', bloom: '꽃' },
  tree: { seed: '씨앗', sprout: '새싹', bud: '묘목', bud2: '묘목', bloom: '나무' },
};

/** 메모를 고칠 수 있는 시간 — 기록 후 24시간 */
export const MEMO_EDIT_WINDOW = 24 * HOUR;

export function growthStage(kind: PlantKind, createdAt: number, now: number): GrowthStage {
  const t = GROWTH_THRESHOLDS[kind];
  const elapsed = now - createdAt;
  if (elapsed >= t.bloom) return 'bloom';
  if (elapsed >= t.bud2) return 'bud2';
  if (elapsed >= t.bud) return 'bud';
  if (elapsed >= t.sprout) return 'sprout';
  return 'seed';
}

/** 다음 단계까지 남은 시간 (ms). 다 자랐으면 null */
export function timeToNextStage(kind: PlantKind, createdAt: number, now: number): number | null {
  const t = GROWTH_THRESHOLDS[kind];
  const elapsed = now - createdAt;
  for (const v of [t.sprout, t.bud, t.bud2, t.bloom]) if (elapsed < v) return v - elapsed;
  return null;
}

export function canEditMemo(createdAt: number, now: number) {
  return now - createdAt < MEMO_EDIT_WINDOW;
}

/** "3일 4시간 12분" 형식의 정확한 경과 시간 */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(total / 1440);
  const h = Math.floor((total % 1440) / 60);
  const m = total % 60;
  const parts = [];
  if (d) parts.push(`${d}일`);
  if (h) parts.push(`${h}시간`);
  parts.push(`${m}분`);
  return parts.join(' ');
}

/** 한국 시간(KST, UTC+9) 기준 날짜 조각 — 기기 시간대와 상관없이 항상 한국 시간으로 보여 줌 */
function kstParts(ts: number) {
  const d = new Date(ts + 9 * 3_600_000);
  return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
}
const pad = (n: number) => String(n).padStart(2, '0');

/** "2026.11.22 14:05" (한국 시간) */
export function formatDate(ts: number): string {
  const p = kstParts(ts);
  return `${p.y}.${pad(p.mo)}.${pad(p.d)} ${pad(p.h)}:${pad(p.mi)}`;
}


/** 그림·점 색에 쓰는 단계 (나무의 bud/bloom 은 묘목/나무 그림) */
export type VisualStage = 'seed' | 'sprout' | 'bud' | 'bud2' | 'bloom' | 'sapling' | 'tree';
export function visualStage(kind: PlantKind, stage: GrowthStage): VisualStage {
  if (kind === 'tree' && (stage === 'bud' || stage === 'bud2')) return 'sapling';
  if (kind === 'tree' && stage === 'bloom') return 'tree';
  return stage;
}

/** 단계별 한 줄 문구 (Make) */
export const STAGE_MESSAGE: Record<VisualStage, string> = {
  seed: '씨앗이 땅 속에서 잠들어 있어요',
  sprout: '조용히 고개를 들기 시작했어요',
  bud: '작은 봉오리가 맺혔어요',
  bud2: '곧 피어날 준비를 하고 있어요',
  bloom: '아, 내가 이걸 이겨냈구나 🌸',
  sapling: '든든하게 뿌리를 내리고 있어요',
  tree: '긴 시간을 견뎌낸 나무가 되었어요 🌳',
};

/** 다 자라는 데 걸리는 날 (꽃 7일, 나무 60일) */
export const TOTAL_DAYS: Record<PlantKind, number> = { flower: 7, tree: 60 };
