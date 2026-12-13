import type { ClipId } from './pingongClips';

/**
 * 핑옹이의 행동 스케줄러 — 무엇을 할지만 정함 (화면·애니메이션과 무관한 순수 계산).
 * 3D 뷰어의 '자율 모드'와 같은 규칙:
 *  - 같은 동작을 연달아 하지 않음
 *  - 걷거나 앞모습 동작(물주기·나비)을 하고 나면 반드시 쉬는 동작(숨쉬기·두리번·꼬리)이 옴
 *  - 가중치로 골라서, 쉬는 동작이 더 자주 나옴
 *  - 물주기·나비·벤치는 한 번 하면 한동안 쉬었다가 다시 나옴 (쿨다운)
 *  - 벤치는 앱에 벤치가 있을 때만, 앉을 때마다 '졸기' 아니면 '나비 보기' 중 하나만 (섞지 않음)
 */
export type Step =
  | { kind: 'idle' | 'look' | 'wag'; clip: ClipId; ms: number }
  | { kind: 'walk'; clip: 'walk'; toX: number }
  /** 앞모습 동작: 돌아서기(turn) → 동작 → 되돌아오기(turn 거꾸로) 로 이어서 재생 */
  | { kind: 'water' | 'fly'; clip: 'water' | 'fly'; ms: number }
  /** 벤치 방문: 걸어가 앉고 → (졸기 | 나비 보기) → 일어나 걸어 나옴. loops = 졸기를 몇 바퀴 돌릴지, leaveX = 일어난 뒤 걸어갈 곳(0~1) */
  | { kind: 'bench'; variant: 'doze' | 'fly'; loops: number; leaveX: number };

type Kind = Step['kind'];
type Rng = () => number;

/** 서 있는 동작 클립 한 번의 길이(ms) — 숨쉬기 2번 = 꼬리 3번 = 4.8초라서 어느 클립이든 이음새 없이 이어짐 */
export const REST_LOOP_MS = 4800;

const WEIGHT: Record<Kind, number> = { idle: 30, look: 14, wag: 10, walk: 28, water: 7, fly: 8, bench: 6 };
const REST: Kind[] = ['idle', 'look', 'wag'];
/** 앞모습 동작 — 하고 나면 쉬는 동작이 와야 함 */
const FRONT: Kind[] = ['water', 'fly', 'bench'];
/** 같은 동작이 다시 나오기까지 최소 간격(ms) */
const COOLDOWN_MS: Partial<Record<Kind, number>> = { water: 40000, fly: 30000, bench: 150000 };
/** 앞모습 동작 클립의 길이(ms) — pingongClips의 ms와 같아야 함 */
const FRONT_MS = { water: 5200, fly: 7500 } as const;
/** 걸을 때 최소 이동 거리 (걷는 범위 전체를 1로 본 비율) */
const MIN_WALK = 0.2;

/** canBench: 지금 앉을 벤치가 있는지 (레이아웃이 잡히기 전에는 false) */
export function createBrain(rng: Rng = Math.random, canBench: () => boolean = () => true) {
  // 시작은 쉬는 동작부터 — 켜자마자 걷기 시작하면 갑작스러워 보임
  let prev: Kind = 'walk';
  const lastAt: Partial<Record<Kind, number>> = {};
  return {
    /** x = 지금(이 동작이 끝난 뒤) 위치, 걷는 범위 안 0~1 / now = 이 동작이 시작될 대략의 시각(ms) */
    next(x: number, now = 0): Step {
      let kinds = (Object.keys(WEIGHT) as Kind[]).filter((k) => k !== prev);
      if (!canBench()) kinds = kinds.filter((k) => k !== 'bench');
      kinds = kinds.filter((k) => {
        const cd = COOLDOWN_MS[k];
        return !(cd && lastAt[k] !== undefined && now - (lastAt[k] as number) < cd);
      });
      if (prev === 'walk' || FRONT.includes(prev)) kinds = kinds.filter((k) => REST.includes(k));
      let r = rng() * kinds.reduce((s, k) => s + WEIGHT[k], 0);
      let kind = kinds[kinds.length - 1];
      for (const k of kinds) {
        r -= WEIGHT[k];
        if (r <= 0) {
          kind = k;
          break;
        }
      }
      prev = kind;
      lastAt[kind] = now;
      if (kind === 'walk') {
        let toX = x;
        for (let n = 0; n < 12; n++) {
          toX = rng();
          if (Math.abs(toX - x) >= MIN_WALK) break;
        }
        return { kind, clip: 'walk', toX };
      }
      if (kind === 'bench') {
        const variant = rng() < 0.5 ? 'doze' : 'fly';
        return { kind, variant, loops: variant === 'doze' ? (rng() < 0.5 ? 6 : 7) : 0, leaveX: 0.1 + rng() * 0.6 };
      }
      if (kind === 'water' || kind === 'fly') return { kind, clip: kind, ms: FRONT_MS[kind] };
      // 숨쉬기는 1~2번 돌려서 길이에 변화를 줌
      const ms = kind === 'idle' ? REST_LOOP_MS * (rng() < 0.5 ? 1 : 2) : REST_LOOP_MS;
      return { kind, clip: kind, ms };
    },
  };
}
