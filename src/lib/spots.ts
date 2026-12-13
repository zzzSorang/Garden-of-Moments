import { gardenScene as g } from '@/theme/theme';

import type { Entry } from './garden';

/**
 * 정원 자리 — 식물을 처음 심을 때 한 번 정해서 기록에 저장해요.
 * 이후 기록이 늘거나 지워져도 이미 심은 식물은 자리가 바뀌지 않아요.
 * - col: 몇 번째 칸인지 (0 = 정원 가운데, 그다음부터 바깥으로 번갈아)
 * - row: 칸 안에서 몇 번째 줄인지 (0 = 맨 뒤)
 */
export type Spot = { col: number; row: number; v?: number };

/**
 * 자리 매기는 규칙의 판 번호 — 규칙을 바꾸면 올려요. 저장된 자리가 다른 판이면 불러올 때 한 번 전부 다시 매겨요.
 * 2: 꽃을 같은 감정끼리 모으지 않고 심은 순서대로 섞어 심음
 */
export const SPOT_VERSION = 2;

/** id로 만드는 0~1 고정값 (같은 id면 항상 같은 값) */
export function hash(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return ((h >>> 0) % 1000) / 1000;
}

/** n송이를 R줄에 고르게 나눌 때 각 송이의 줄 번호 */
function spread(n: number, R: number): number[] {
  if (n <= 1) return [Math.floor(R / 2)];
  return Array.from({ length: n }, (_, j) => Math.round((j * (R - 1)) / (n - 1)));
}

/** 한 칸에 심을 꽃 수 (2~4송이) — 칸마다 빽빽함이 달라 보이게. 칸 첫 꽃 id로 고정 */
function clumpSize(firstId: string) {
  const { min, max } = g.flowerClump;
  return Math.min(g.flowerRows.length, min + Math.floor(hash(firstId + 'c') * (max - min + 1)));
}

/**
 * 자리가 없는 기록에만 자리를 붙여 돌려줘요 (이미 있는 자리는 그대로).
 * 새 식물은 항상 '벤치에 가장 가까운 빈 자리'부터 채워요 — 정원을 열면 바로 보이는 곳에서 새 꽃이 나도록.
 * (칸 번호가 작을수록 기점에 가까움: 0 → 왼쪽 1 → 오른쪽 1 → 왼쪽 2 …)
 * 꽃: 감정과 상관없이 심은 순서대로 — 덜 찬 칸과 빈 칸 중에서 더 가까운 곳으로.
 *   (예전엔 같은 감정끼리 덤불로 모았는데, 은방울꽃 한 줄·장미 한 줄처럼 줄무늬로 보여서 뺌.
 *    이제 가까운 시기에 묻은 감정끼리 이웃해서, 그 시기에 느낀 감정들이 자연스럽게 섞여 보여요)
 * 나무: 두 그루씩 한 칸, 덜 찬 칸과 빈 칸 중에서 더 가까운 곳으로.
 * 기록을 지워서 생긴 빈자리도 다음 식물이 채워요.
 */
export function assignSpots(input: Entry[]): Entry[] {
  // 예전 규칙으로 매긴 자리가 하나라도 있으면 전부 지우고 새 규칙으로 다시 매김 (한 번만 — 다시 매긴 자리는 저장됨)
  const entries: Entry[] = input.some((e) => e.spot && e.spot.v !== SPOT_VERSION) ? input.map((e) => ({ ...e, spot: undefined })) : input;
  if (entries.every((e) => e.spot)) return entries;
  const assigned = new Map<string, Spot>();

  for (const kind of ['flower', 'tree'] as const) {
    const R = kind === 'flower' ? g.flowerRows.length : g.treeRows.length;
    const mine = entries.filter((e) => e.kind === kind).sort((a, b) => a.createdAt - b.createdAt);
    // 칸 상태: 첫 식물(칸 크기 기준), 쓰고 있는 줄들
    const cols = new Map<number, { first: Entry; rows: Set<number> }>();
    for (const e of mine) {
      if (!e.spot) continue;
      const c = cols.get(e.spot.col);
      if (!c) cols.set(e.spot.col, { first: e, rows: new Set([e.spot.row]) });
      else {
        c.rows.add(e.spot.row);
        if (e.createdAt < c.first.createdAt) c.first = e;
      }
    }
    const capacity = (c: { first: Entry }) => (kind === 'flower' ? clumpSize(c.first.id) : R);
    /** 그 칸에서 아직 안 쓴 줄 — 꽃은 덤불 크기에 맞춰 고르게 나눈 줄 중에서 */
    const freeRow = (c: { first: Entry; rows: Set<number> }) => {
      const order = kind === 'flower' ? spread(capacity(c), R) : Array.from({ length: R }, (_, i) => i);
      return order.find((r) => !c.rows.has(r)) ?? Array.from({ length: R }, (_, i) => i).find((r) => !c.rows.has(r));
    };
    const lowestEmptyCol = () => {
      let col = 0;
      while (cols.has(col)) col++;
      return col;
    };

    for (const e of mine) {
      if (e.spot) continue;
      let spot: Spot | null = null;
      // 덜 찬 칸 중 기점에 가장 가까운 곳
      const open = [...cols.entries()]
        .filter(([, c]) => c.rows.size < capacity(c))
        .sort((x, y) => x[0] - y[0])[0];
      // 덜 찬 칸보다 빈 칸이 기점에 더 가까우면 빈 칸으로 (항상 가장 가까운 자리)
      if (open && open[0] < lowestEmptyCol()) {
        const [col, c] = open;
        const row = freeRow(c);
        if (row !== undefined) {
          spot = { col, row, v: SPOT_VERSION };
          c.rows.add(row);
        }
      }
      if (!spot) {
        const col = lowestEmptyCol();
        const c = { first: e, rows: new Set<number>() };
        const row = freeRow(c) ?? 0;
        c.rows.add(row);
        cols.set(col, c);
        spot = { col, row, v: SPOT_VERSION };
      }
      assigned.set(e.id, spot);
    }
  }

  return entries.map((e) => (assigned.has(e.id) ? { ...e, spot: assigned.get(e.id) } : e));
}
