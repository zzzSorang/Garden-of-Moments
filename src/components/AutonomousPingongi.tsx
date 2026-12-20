import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { type FrameInfo, type SharedValue, useAnimatedStyle, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { size as sizes } from '@/theme/theme';
import { CLIPS, type ClipId } from '@/lib/pingongClips';
import { createBrain } from '@/lib/pingongBrain';
import { onPlayPingong, type PingongAction } from '@/lib/pingongPlay';

/** 걷기 프레임(240px 폭) 기준으로 정원 핑옹이 크기에 맞추는 배율 — WalkingPingongi와 같은 값 */
const FRAME_SCALE = 1.35;
const BASE_FRAME_W = 240;
/** 이전 걷기(한쪽 7초)와 같은 속도: 걷는 범위 전체를 7초에 */
const WALK_MS_FOR_FULL_RANGE = 7000;
/** 앞모습 동작 앞뒤로 도는 시간(ms) — turn 시트 길이와 같아야 함 */
const TURN_MS = CLIPS.turn.ms;
/** 벤치에 앉은 핑옹이 크기 배율 — 벤치 그림(130×62)과 나란히 놓았을 때 비율이 맞는 값 */
const BENCH_SCALE = 0.85;
/** 구워 둔 앉은 자세에서 '엉덩이(앉는 점)'가 발바닥 기준점보다 위로 올라간 높이(원본 px) */
const SEAT_RISE = 89;
/** 계속 반복해서 재생하는 시트 */
const LOOPING: ReadonlySet<ClipId> = new Set<ClipId>(['walk', 'idle', 'doze_loop']);
/** 시트 순서 — 지금 보이는 시트를 번호 하나(activeIdx)로 가리킴 */
const CLIP_IDS = Object.keys(CLIPS) as ClipId[];
/**
 * 늘 올려 두는 시트 — 몇 초마다 번갈아 쓰는 기본 동작(걷기·쉬기·돌아서기).
 * 이걸 매번 뗐다 붙이면 붙일 때마다 큰 그림을 다시 풀고(디코딩) 화면에 올리느라
 * 걷는 도중에 화면이 잠깐 멈춰서 '렉 걸린 것처럼' 보였음.
 * 가끔 나오는 동작(물주기·나비·벤치·인사·통통)만 필요할 때 올렸다 내림.
 */
const ALWAYS: ReadonlySet<ClipId> = new Set<ClipId>(['walk', 'idle', 'look', 'wag', 'turn']);
/** 다음 시트가 아직 안 풀렸으면 지금 자세로 기다리는 최대 시간(ms) — 넘으면 그냥 넘어감 */
const MAX_WAIT_READY_MS = 1500;
/** 걷기 한 바퀴(두 걸음) 길이 — 걷는 시간을 이 배수로 맞춰서 항상 같은 자세(첫 프레임)에서 멈춤 */
const STRIDE_MS = CLIPS.walk.ms;
/** 졸기 한 바퀴(ms). 깨어나는 동작은 반복 시작 1.8초 지점에서 이어지게 구워져 있어서 마지막에 1.8초를 더함 */
const DOZE_LOOP_MS = CLIPS.doze_loop.ms;
const DOZE_WAKE_LEAD_MS = 1800;
/** UI 스레드에 미리 쌓아 두는 토막 수 — 자바스크립트가 몇 초 멈춰도 핑옹이는 계속 움직임 */
const AHEAD = 6;
/** 프레임이 이만큼(ms) 넘게 밀리면(앱이 백그라운드였다 돌아옴 등) 밀린 토막을 건너뛰지 않고 지금부터 다시 시작 */
const MAX_CATCH_UP_MS = 250;

/**
 * 한 토막 — 시트 하나를 재생. UI 스레드로 보내는 값이라 숫자만 담음.
 * walk=1이면 걷기: 길이(ms)와 방향은 UI 스레드에서 출발할 때 실제 위치로 계산.
 */
type Seg = { clip: number; ms: number; rev: 0 | 1; soft: 0 | 1; walk: 0 | 1; toFrac: number; bench: 0 | 1 };
type Pose = { x: number; l: number; g: number };
type Geo = { x0: number; span: number; y: number; s: number; hasBench: 0 | 1; benchX: number; seatY: number };

type Props = {
  /** 정원 영역 크기 */
  width: number;
  height: number;
  /** 걸어다니는 가로 범위 (%), 발끝이 닿는 세로 위치 (%) */
  fromX: number;
  toX: number;
  groundY: number;
  /** 벤치: 가운데 x(px)와, 앉는 면(엉덩이가 닿는 높이) y(px) — 없으면 벤치에 앉지 않음 */
  bench?: { x: number; seatY: number };
};

const seg = (clip: ClipId, ms = CLIPS[clip].ms, extra: Partial<Seg> = {}): Seg => ({ clip: CLIP_IDS.indexOf(clip), ms, rev: 0, soft: 0, walk: 0, toFrac: 0, bench: 0, ...extra });
const walkSeg = (toFrac: number, extra: Partial<Seg> = {}): Seg => seg('walk', 0, { walk: 1, toFrac, ...extra });

/**
 * 스스로 움직이는 핑옹이 (걷기·숨쉬기·두리번·꼬리 살랑 + 앞모습 동작: 물주기·나비 + 벤치 방문).
 * - 벤치 방문: 벤치로 걸어가며 살짝 작아지고(뒤로 감) → 돌아서 앉기 → 졸기 또는 나비 보기 → 일어나 다시 걸어 나옴.
 * - 앞모습 동작은 '돌아서기 → 동작 → 되돌아오기' 세 토막으로 이어 붙여요.
 * - 무엇을 할지는 pingongBrain(자바스크립트)이 정해서 토막 몇 개를 UI 스레드에 미리 쌓아 둬요.
 *   토막을 넘기는 일·위치·프레임은 전부 UI 스레드의 화면 갱신마다 한 시계로 계산해서,
 *   자바스크립트가 바빠도 멈칫하거나(타이머 지연) 위치가 툭 튀지(두 시계 어긋남) 않아요.
 * - 기본 동작(걷기·쉬기·돌아서기) 시트는 늘 올려 두고, 가끔 나오는 동작 시트만 바로 다음 두 토막 것까지 올려 둬요.
 * - 다음 시트 그림이 아직 안 풀렸으면 지금 자세로 잠깐 기다렸다 넘어가요 (빈 프레임 방지).
 * 터치는 통과시켜 뒤 식물을 누를 수 있어요.
 */
export function AutonomousPingongi({ width, height, fromX, toX, groundY, bench }: Props) {
  const s = (sizes.mascotGarden * FRAME_SCALE) / BASE_FRAME_W;
  const x0 = (fromX / 100) * width;
  const span = ((toX - fromX) / 100) * width;
  const y = (groundY / 100) * height;

  // 그리는 값 — UI 스레드의 프레임 콜백만 씀
  const posX = useSharedValue(x0);
  const lift = useSharedValue(0); // 땅 위치에서 위로 올라간 높이(px, 위가 음수) — 벤치 쪽으로 걸어갈 때
  const grow = useSharedValue(1); // 몸 배율 — 벤치 쪽(뒤)으로 갈수록 살짝 작아짐
  const face = useSharedValue(1);
  // 어떤 시트를 보일지·몇 번째 프레임인지·거꾸로인지 — 같은 프레임 콜백에서 함께 바꿔서
  // 동작이 바뀌는 순간 '빈 프레임'이나 '반대 자세로 튀는 프레임'이 없음
  const activeIdx = useSharedValue(CLIP_IDS.indexOf('idle'));
  const clock = useSharedValue(0);
  const rev = useSharedValue(0);
  // 화면에 그릴 준비가 끝난(그림이 풀린) 시트 — 비트 하나가 시트 하나 (CLIP_IDS 순서)
  const ready = useSharedValue(0);

  // UI 스레드의 재생 상태
  const segs = useSharedValue<Seg[]>([]); // [0] = 지금 토막
  const pending = useSharedValue<Seg[]>([]); // 부른 동작(인사·통통) — 끊어도 되는 자리에서 끼워 넣음
  const segStart = useSharedValue(-1);
  const segMs = useSharedValue(0);
  const from = useSharedValue<Pose>({ x: x0, l: 0, g: 1 });
  const to = useSharedValue<Pose>({ x: x0, l: 0, g: 1 });
  const geo = useSharedValue<Geo>({ x0, span, y, s, hasBench: bench ? 1 : 0, benchX: bench?.x ?? 0, seatY: bench?.seatY ?? 0 });

  useEffect(() => {
    geo.set({ x0, span, y, s, hasBench: bench ? 1 : 0, benchX: bench?.x ?? 0, seatY: bench?.seatY ?? 0 });
  }, [geo, x0, span, y, s, bench]);

  const [live, setLive] = useState<ClipId[]>(['idle', 'turn']);

  // UI 스레드 → 자바스크립트 알림. 프레임 콜백이 붙잡는 함수라 주소가 안 바뀌게 ref로 감쌈
  const handlers = useRef({
    begin: (_cur: number, _n1: number, _n2: number, _remaining: number, _remainingMs: number) => {},
    cut: (_frac: number, _walkAhead: boolean) => {},
  });
  const notifyBegin = useCallback((cur: number, n1: number, n2: number, remaining: number, remainingMs: number) => handlers.current.begin(cur, n1, n2, remaining, remainingMs), []);
  const notifyCut = useCallback((frac: number, walkAhead: boolean) => handlers.current.cut(frac, walkAhead), []);

  const tick = useCallback(
    (info: FrameInfo) => {
      'worklet';
      const now = info.timestamp;
      let list = segs.get();
      if (list.length === 0) return;
      const G = geo.get();

      const startSeg = (t: number) => {
        const cur = list[0];
        const fx = posX.get();
        const fl = lift.get();
        const fg = grow.get();
        let tx = fx;
        let tl = fl;
        let tg = fg;
        let ms = cur.ms;
        if (cur.walk) {
          if (cur.bench && G.hasBench) {
            // 벤치에 앉은 자세의 엉덩이가 앉는 면에 오도록, 서 있는 발 위치를 그만큼 아래로 잡음
            tx = G.benchX;
            tl = G.seatY + SEAT_RISE * G.s * BENCH_SCALE - G.y;
            tg = BENCH_SCALE;
          } else {
            tx = G.x0 + cur.toFrac * G.span;
            tl = 0;
            tg = 1;
          }
          const raw = (Math.hypot(tx - fx, tl - fl) / Math.max(1, G.span)) * WALK_MS_FOR_FULL_RANGE;
          // 걸음 한 바퀴 단위로 반올림 — 걸음 중간(한 발 든 자세)에서 멈추면 다음 동작으로 넘어갈 때 자세가 툭 튐
          ms = Math.max(1, Math.round(raw / STRIDE_MS)) * STRIDE_MS;
          if (Math.abs(tx - fx) > 1) face.set(tx >= fx ? 1 : -1);
        }
        segStart.set(t);
        segMs.set(ms);
        from.set({ x: fx, l: fl, g: fg });
        to.set({ x: tx, l: tl, g: tg });
        activeIdx.set(cur.clip);
        rev.set(cur.rev);
        let remainingMs = 0;
        for (let i = 1; i < list.length; i++) remainingMs += list[i].walk ? 3000 : list[i].ms;
        scheduleOnRN(notifyBegin, cur.clip, list.length > 1 ? list[1].clip : -1, list.length > 2 ? list[2].clip : -1, list.length - 1, remainingMs);
      };

      const placeAt = (k: number) => {
        const a = from.get();
        const b = to.get();
        posX.set(a.x + (b.x - a.x) * k);
        lift.set(a.l + (b.l - a.l) * k);
        grow.set(a.g + (b.g - a.g) * k);
      };

      if (segStart.get() < 0) startSeg(now);

      for (let guard = 0; guard < 8; guard++) {
        const cur = list[0];
        const el = now - segStart.get();
        const hasPending = pending.get().length > 0;
        // 부름이 있고 지금 토막이 끊어도 되는 것(쉬기·걷기)이면: 쉬기는 바로, 걷기는 걸음 한 바퀴가 끝나는 자리에서 끊음
        let endMs = segMs.get();
        const cutting = hasPending && cur.soft === 1;
        if (cutting) endMs = cur.walk ? Math.min(endMs, Math.ceil(Math.max(0, el) / STRIDE_MS) * STRIDE_MS) : Math.min(endMs, Math.max(0, el));
        if (el < endMs) break;
        // 지금 토막을 마무리 — 다음 토막이 정확히 이 자세에서 출발하도록 끝 위치를 그대로 둠
        if (cur.walk) placeAt(segMs.get() > 0 ? Math.min(1, endMs / segMs.get()) : 1);
        let next = list.slice(1);
        // 부른 동작 끼워 넣기: 지금 토막을 끊었거나, 다음 토막이 끊어도 되는 것이거나, 다음이 없을 때
        const merge = hasPending && (cutting || next.length === 0 || next[0].soft === 1);
        const first = merge ? pending.get()[0] : next[0];
        if (!first) break; // 다음 토막이 아직 안 왔으면 끝 자세 그대로 기다림
        // 다음 시트 그림이 아직 안 풀렸으면 끝 자세 그대로 잠깐 기다림 — 빈 칸(핑옹이가 사라지는 프레임) 방지.
        // 반복 시트는 끝 = 첫 프레임, 걷기는 걸음 한 바퀴 끝이라 기다리는 동안 자세가 튀지 않음
        if ((ready.get() & (1 << first.clip)) === 0 && now - (segStart.get() + endMs) < MAX_WAIT_READY_MS) break;
        if (merge) {
          next = pending.get().concat(next);
          pending.set([]);
          if (cutting && cur.walk) {
            let walkAhead = false;
            for (let i = 0; i < next.length; i++) if (next[i].walk) walkAhead = true;
            scheduleOnRN(notifyCut, (posX.get() - G.x0) / Math.max(1, G.span), walkAhead);
          }
        }
        segs.set(next);
        list = next;
        const at = segStart.get() + endMs;
        startSeg(now - at > MAX_CATCH_UP_MS ? now : at);
      }

      // 지금 토막 그리기 — 시계는 토막 길이에서 멈춤 (반복 시트는 첫 프레임, 걷기는 도착한 자리)
      const ms = segMs.get();
      const t = Math.min(ms, Math.max(0, now - segStart.get()));
      clock.set(t);
      if (list[0].walk) placeAt(ms > 0 ? t / ms : 1);
    },
    [segs, pending, segStart, segMs, from, to, geo, posX, lift, grow, face, activeIdx, clock, rev, ready, notifyBegin, notifyCut],
  );
  useFrameCallback(tick);

  useEffect(() => {
    const brain = createBrain(Math.random, () => geo.get().hasBench === 1);
    let alive = true;
    let planFrac = 0; // 쌓아 둔 토막을 다 했을 때의 위치(걷는 범위 안 0~1)
    let queued = 0; // UI 스레드에 쌓여 있는 (아직 시작 안 한) 토막 수
    let queuedMs = 0; // 그 토막들의 대략 길이 — 쿨다운 계산용
    let waitingAction: PingongAction | null = null;

    const push = (items: Seg[]) => {
      queued += items.length;
      for (const it of items) queuedMs += it.walk ? 3000 : it.ms;
      scheduleOnUI((add: Seg[]) => {
        'worklet';
        segs.set(segs.get().concat(add));
      }, items);
    };

    // 미리 AHEAD개 토막을 쌓아 둠 — 자바스크립트가 늦어도 UI 스레드가 바로 이어서 재생
    const fill = () => {
      const batch: Seg[] = [];
      while (queued + batch.length < AHEAD) {
        const step = brain.next(planFrac, Date.now() + queuedMs + batch.reduce((sum, p) => sum + (p.walk ? 3000 : p.ms), 0));
        if (step.kind === 'walk') {
          batch.push(walkSeg(step.toX, { soft: 1 }));
          planFrac = step.toX;
        } else if (step.kind === 'water' || step.kind === 'fly') {
          batch.push(seg('turn'), seg(step.clip, step.ms), seg('turn', TURN_MS, { rev: 1 }));
        } else if (step.kind === 'bench') {
          batch.push(walkSeg(0.5, { bench: 1 }), seg('turn'), seg('sitdown'));
          if (step.variant === 'doze') {
            batch.push(seg('doze_start'), seg('doze_loop', step.loops * DOZE_LOOP_MS + DOZE_WAKE_LEAD_MS), seg('doze_wake'), seg('standup_doze'));
          } else {
            batch.push(seg('flywatch'), seg('standup_fly'));
          }
          batch.push(seg('turn', TURN_MS, { rev: 1 }), walkSeg(step.leaveX));
          planFrac = step.leaveX;
        } else {
          batch.push(seg(step.clip, step.ms, { soft: 1 }));
        }
      }
      if (batch.length) push(batch);
    };

    const mount = (ids: number[]) => {
      const want = new Set<ClipId>(['turn']);
      for (const i of ids) if (i >= 0) want.add(CLIP_IDS[i]);
      if (waitingAction) want.add(waitingAction);
      const nextLive = Array.from(want);
      setLive((prev) => (prev.length === nextLive.length && nextLive.every((c) => prev.includes(c)) ? prev : nextLive));
    };

    handlers.current = {
      begin: (cur, n1, n2, remaining, remainingMs) => {
        if (!alive) return;
        queued = remaining;
        queuedMs = remainingMs;
        // 부른 동작이 시작됐으면 따로 올려 둘 필요 없음
        if (waitingAction && CLIP_IDS[cur] === waitingAction) waitingAction = null;
        // 가끔 나오는 동작은 지금 토막 + 바로 다음 두 토막 시트만 올림 (기본 동작 시트는 ALWAYS로 늘 올라가 있음)
        mount([cur, n1, n2]);
        fill();
      },
      cut: (frac, walkAhead) => {
        // 걷다가 멈췄으면 다음 걷기 목적지를 실제 위치 기준으로 고름
        if (alive && !walkAhead) planFrac = Math.min(1, Math.max(0, frac));
      },
    };

    fill();

    // 부름: 끊어도 되는 토막(쉬기·걷기)이면 바로, 아니면 그게 끝나는 대로 — 판단은 UI 스레드에서
    const off = onPlayPingong((action, opts) => {
      if (!alive) return;
      const count = Math.max(1, Math.min(4, Math.round(opts?.count ?? 1)));
      const body = Array.from({ length: action === 'hop' ? count : 1 }, () => seg(action));
      const items = [seg('turn'), ...body, seg('turn', TURN_MS, { rev: 1 })];
      waitingAction = action;
      setLive((prev) => (prev.includes(action) ? prev : [...prev, action])); // 돌아서는 동안 시트가 올라오도록 바로 올림
      scheduleOnUI((add: Seg[]) => {
        'worklet';
        pending.set(add);
      }, items);
    });

    return () => {
      alive = false;
      off();
      scheduleOnUI(() => {
        'worklet';
        segs.set([]);
        pending.set([]);
        segStart.set(-1);
      });
    };
  }, [geo, segs, pending, segStart]);

  const moveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: posX.get() }, { translateY: lift.get() }, { scaleX: face.value }, { scale: grow.get() }],
  }));

  return (
    <Animated.View style={[styles.anchor, { top: y - 0.5 }, moveStyle]} accessibilityLabel="핑옹이">
      {CLIP_IDS.map((id, idx) => (
        <ClipLayer key={id} id={id} idx={idx} scale={s} mounted={ALWAYS.has(id) || live.includes(id)} ready={ready} activeIdx={activeIdx} clock={clock} rev={rev} />
      ))}
    </Animated.View>
  );
}

/** 시트 한 장 — activeIdx가 자기 번호일 때만 보이고, 공유 시계로 프레임을 넘김 */
function ClipLayer({ id, idx, scale, mounted, ready, activeIdx, clock, rev }: { id: ClipId; idx: number; scale: number; mounted: boolean; ready: SharedValue<number>; activeIdx: SharedValue<number>; clock: SharedValue<number>; rev: SharedValue<number> }) {
  const clip = CLIPS[id];
  const loops = LOOPING.has(id);

  // 칸 크기를 정수 px로 — 소수점이면 프레임을 넘길 때마다 그림이 반 픽셀씩 흔들려 끊겨 보임
  // (시트를 줄여 만든 클립은 줄인 만큼 키워서 그림)
  const sc = scale / (clip.res ?? 1);
  const cw = Math.round(clip.cw * sc);
  const ch = Math.round(clip.ch * sc);

  // 보이기와 프레임 위치를 한 스타일에서 같이 계산 → 같은 화면 갱신에 함께 반영
  const style = useAnimatedStyle(() => {
    if (activeIdx.value !== idx) return { opacity: 0 };
    const t = clock.value;
    const fw = loops ? Math.floor(((t % clip.ms) / 1000) * clip.fps) % clip.frames : Math.min(clip.frames - 1, Math.floor((t / 1000) * clip.fps));
    const f = rev.value ? clip.frames - 1 - fw : fw; // rev: 되돌아오기(돌아서기를 거꾸로)
    return { opacity: 1, transform: [{ translateX: -(f % clip.cols) * cw }, { translateY: -Math.floor(f / clip.cols) * ch }] };
  });

  // 그림이 다 풀리면 '준비됨' 표시, 내려가면 지움 — 재생 쪽은 준비된 시트로만 넘어감
  const bit = 1 << idx;
  const markReady = useCallback(() => {
    scheduleOnUI(() => {
      'worklet';
      ready.set(ready.get() | bit);
    });
  }, [ready, bit]);
  useEffect(() => {
    if (!mounted) return;
    return () => {
      scheduleOnUI(() => {
        'worklet';
        ready.set(ready.get() & ~bit);
      });
    };
  }, [mounted, ready, bit]);

  if (!mounted) return null;
  return (
    <Animated.View style={[styles.cell, { left: 0.5 - clip.ax * sc, top: 0.5 - clip.ay * sc, width: cw, height: ch }]}>
      <Animated.View style={[{ width: clip.cols * cw, height: clip.rows * ch }, style]}>
        <Image source={clip.source} style={styles.fill} contentFit="fill" onLoad={markReady} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // 크기 1px 기준점(발바닥) — 여기를 중심으로 좌우 반전하고, 시트는 이 점에 발이 오도록 놓음
  anchor: { position: 'absolute', left: -0.5, width: 1, height: 1, pointerEvents: 'none' },
  cell: { position: 'absolute', overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
});
