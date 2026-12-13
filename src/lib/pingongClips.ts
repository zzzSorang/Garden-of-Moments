/**
 * 핑옹이 동작 클립 — 스프라이트 시트 (한 장에 프레임을 격자로 모은 이미지).
 * 3D 모델(pingong_gc.glb)을 같은 카메라·같은 크기로 렌더해서 만들었어요 (걷기 프레임과 같은 크기·질감).
 * ax, ay = 프레임 안에서 '발바닥 가운데' 위치(px) — 이 점이 땅 위 핑옹이 위치에 오도록 놓습니다.
 * 모든 클립이 같은 기준점이라 동작이 바뀌어도 발이 미끄러지지 않아요.
 * 서 있는 동작(숨쉬기·두리번·꼬리)은 오른쪽 45° 방향, 왼쪽을 볼 때는 좌우 반전해서 씁니다.
 * 벤치 방문(sitdown·doze_*·flywatch·standup_*)은 기준점을 '서 있는 자리 발바닥'으로 똑같이 두고, 앉는 자리(엉덩이)가 그 위쪽에 오도록 구워 두었어요.
 * 인사(greet)·통통 튀기(hop)는 자동으로는 안 나오고 playPingong()으로 부를 때만 재생돼요.
 * 앞모습 동작(물주기·나비)은 'turn'(오른쪽 45° → 정면)으로 돌아선 뒤 재생하고, 끝나면 turn을 거꾸로 돌려 되돌아와요.
 */
export type ClipId = 'walk' | 'idle' | 'look' | 'wag' | 'turn' | 'water' | 'fly' | 'sitdown' | 'doze_start' | 'doze_loop' | 'doze_wake' | 'standup_doze' | 'flywatch' | 'standup_fly' | 'greet' | 'hop';

export type Clip = {
  source: number;
  frames: number;
  fps: number;
  cols: number;
  rows: number;
  /** 프레임 한 장 크기 (원본 px) */
  cw: number;
  ch: number;
  /** 프레임 안 발바닥 기준점 (원본 px) */
  ax: number;
  ay: number;
  /** 한 번 도는 시간(ms) */
  ms: number;
  /** 시트를 원본 크기의 몇 배로 줄여 만들었는지 (메모리 절약용, 기본 1) — 화면에 그릴 땐 이만큼 키워서 맞춤 */
  res?: number;
};

export const CLIPS: Record<ClipId, Clip> = {
  walk: { source: require('../../assets/images/pingong/sheets/walk.webp'), frames: 30, fps: 30, cols: 6, rows: 5, cw: 240, ch: 260, ax: 114.6, ay: 260, ms: 1000 },
  idle: { source: require('../../assets/images/pingong/sheets/idle.webp'), frames: 72, fps: 15, cols: 10, rows: 8, cw: 218, ch: 265, ax: 120, ay: 258, ms: 4800 },
  look: { source: require('../../assets/images/pingong/sheets/look.webp'), frames: 72, fps: 15, cols: 9, rows: 8, cw: 249, ch: 267, ax: 152, ay: 260, ms: 4800 },
  wag: { source: require('../../assets/images/pingong/sheets/wag.webp'), frames: 72, fps: 15, cols: 9, rows: 8, cw: 239, ch: 265, ax: 141, ay: 258, ms: 4800 },
  turn: { source: require('../../assets/images/pingong/sheets/turn.webp'), frames: 8, fps: 15, cols: 4, rows: 2, cw: 214, ch: 261, ax: 110, ay: 254, ms: 533 },
  water: { source: require('../../assets/images/pingong/sheets/water.webp'), frames: 78, fps: 15, cols: 9, rows: 9, cw: 336, ch: 325, ax: 119, ay: 272, ms: 5200 },
  fly: { source: require('../../assets/images/pingong/sheets/fly.webp'), frames: 90, fps: 12, cols: 11, rows: 9, cw: 231, ch: 261, ax: 125, ay: 258, ms: 7500 },
  sitdown: { source: require('../../assets/images/pingong/sheets/sitdown.webp'), frames: 11, fps: 15, cols: 5, rows: 3, cw: 173, ch: 283, ax: 86.4, ay: 280.8, ms: 733, res: 0.8 },
  doze_start: { source: require('../../assets/images/pingong/sheets/doze_start.webp'), frames: 28, fps: 12, cols: 6, rows: 5, cw: 174, ch: 190, ax: 75.2, ay: 255.2, ms: 2333, res: 0.8 },
  doze_loop: { source: require('../../assets/images/pingong/sheets/doze_loop.webp'), frames: 60, fps: 12, cols: 8, rows: 8, cw: 182, ch: 191, ax: 78.4, ay: 255.2, ms: 5000, res: 0.8 },
  doze_wake: { source: require('../../assets/images/pingong/sheets/doze_wake.webp'), frames: 77, fps: 12, cols: 10, rows: 8, cw: 175, ch: 189, ax: 77.6, ay: 252.8, ms: 6417, res: 0.8 },
  standup_doze: { source: require('../../assets/images/pingong/sheets/standup_doze.webp'), frames: 18, fps: 15, cols: 6, rows: 3, cw: 171, ch: 274, ax: 85.6, ay: 272.0, ms: 1200, res: 0.8 },
  flywatch: { source: require('../../assets/images/pingong/sheets/flywatch.webp'), frames: 102, fps: 12, cols: 11, rows: 10, cw: 155, ch: 182, ax: 75.2, ay: 248.0, ms: 8500, res: 0.8 },
  standup_fly: { source: require('../../assets/images/pingong/sheets/standup_fly.webp'), frames: 18, fps: 15, cols: 6, rows: 3, cw: 168, ch: 275, ax: 84.0, ay: 272.8, ms: 1200, res: 0.8 },
  greet: { source: require('../../assets/images/pingong/sheets/greet.webp'), frames: 56, fps: 12, cols: 8, rows: 7, cw: 255, ch: 274, ax: 104, ay: 271, ms: 4667 },
  hop: { source: require('../../assets/images/pingong/sheets/hop.webp'), frames: 23, fps: 15, cols: 6, rows: 4, cw: 222, ch: 283, ax: 111, ay: 280, ms: 1533 },
};
