import { gardenScene as g } from '@/theme/theme';

import type { Entry } from './garden';

/**
 * 정원 자리 — 식물을 처음 심을 때 한 번 정해서 기록에 저장해요.
 * 이후 기록이 늘거나 지워져도 이미 심은 식물은 자리가 바뀌지 않아요.
 * - col: 몇 번째 칸인지 (0 = 정원 가운데, 그다음부터 바깥으로 번갈아)
 * - row: 칸 안에서 몇 번째 줄인지 (0 = 맨 뒤)
 */
export type Spot = { col: number; row: number };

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

/** 꽃 덤불 크기 (2~4송이) — 덤불 첫 꽃 id로 고정 */
function clumpSize(firstId: string) {
  const { min, max } = g.flowerClump;
  return Math.min(g.flowerRows.length, min + Math.floor(hash(firstId + 'c') * (max - min + 1)));
}

/**
 * 자리가 없는 기록에만 자리를 붙여 돌려줘요 (이미 있는 자리는 그대로).
 * 꽃: 같은 감정 덤불 중 아직 덜 찬 곳이 있으면 거기로, 없으면 바깥에 새 칸.
 * 나무: 두 그루씩 한 칸.
 */
export function assignSpots(entries: Entry[]): Entry[] {
  if (entries.every((e) => e.spot)) return entries;
  const assigned = new Map<string, Spot>();

  for (const kind of ['flower', 'tree'] as const) {
    const mine = entries.filter((e) => e.kind === kind).sort((a, b) => a.createdAt - b.createdAt);
    // 칸 상태: 첫 식물, 감정, 들어간 수
    const cols = new Map<number, { first: Entry; count: number }>();
    for (const e of mine) {
      if (!e.spot) continue;
      const c = cols.get(e.spot.col);
      if (!c) cols.set(e.spot.col, { first: e, count: 1 });
      else {
        c.count++;
        if (e.createdAt < c.first.createdAt) c.first = e;
      }
    }
    let nextCol = cols.size ? Math.max(...cols.keys()) + 1 : 0;

    for (const e of mine) {
      if (e.spot) continue;
      let spot: Spot | null = null;
      if (kind === 'flower') {
        // 같은 감정이면서 아직 덜 찬 덤불 (가장 최근 칸부터)
        const open = [...cols.entries()]
          .filter(([, c]) => c.first.emotion === e.emotion && c.count < clumpSize(c.first.id))
          .sort((a, b) => b[0] - a[0])[0];
        if (open) {
          const [col, c] = open;
          spot = { col, row: spread(clumpSize(c.first.id), g.flowerRows.length)[c.count] };
          c.count++;
        }
      } else {
        const last = cols.get(nextCol - 1);
        if (last && last.count < g.treeRows.length) {
          spot = { col: nextCol - 1, row: last.count };
          last.count++;
        }
      }
      if (!spot) {
        const col = nextCol++;
        cols.set(col, { first: e, count: 1 });
        spot = { col, row: kind === 'flower' ? spread(clumpSize(e.id), g.flowerRows.length)[0] : 0 };
      }
      assigned.set(e.id, spot);
    }
  }

  return entries.map((e) => (assigned.has(e.id) ? { ...e, spot: assigned.get(e.id) } : e));
}
