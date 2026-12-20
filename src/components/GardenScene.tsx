import { useEffect, useMemo, useRef, useState } from 'react';
import { Image } from 'expo-image';
import { LayoutChangeEvent, ScrollView, ScrollViewInstance, StyleSheet, View } from 'react-native';

import type { Entry } from '@/lib/garden';
import { assignSpots, hash } from '@/lib/spots';
import { timeOfDayAt } from '@/lib/timeOfDay';
import { useDragScroll } from '@/lib/useDragScroll';
import { growthStage, visualStage } from '@/lib/growth';
import { brand, emotion, gardenScene as g, space } from '@/theme/theme';

import { AppText } from './AppText';
import { GroundTiles, Sky } from './GardenBackdrop';
import { PlantIllustration } from './illustrations';
import { AutonomousPingongi } from './AutonomousPingongi';

type Props = {
  entries: Entry[];
  now: number;
  /** 핑옹이 보이기 (사진 모드에서 숨길 수 있음) */
  showPingongi?: boolean;
  /** false면 사진 모드 (화면 높이 고정용) */
  interactive?: boolean;
};

/**
 * 정원 (2026-11-28 보스 손그림 구도)
 * - 옆에서 본 정원. 위 75%는 하늘, 지평선에 꽃이 한 줄로 서고, 아래 땅에 핑옹이가 걸어다님.
 * - 좌우로 넘겨 볼 수 있음. 처음엔 '첫 화면'만 보이고, 기록이 쌓이면 가운데서 바깥으로 넓어짐.
 * - 나무는 꽃 뒤에 섬. 벤치·우편함·울타리는 레트로 CG 렌더 이미지(assets/images/props, 원본: 프로젝트 파일 garden-props/).
 *
 * 좌표는 '첫 화면'(앱을 켜면 보이는 한 화면, 0~화면 너비) 기준으로 계산한 뒤,
 * 왼쪽으로 넘친 만큼 전체를 밀어서 그립니다.
 */
export function GardenScene({ entries, now, showPingongi = true, interactive = true }: Props) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  // 지평선은 처음 잰 높이로 고정 — 사진 모드에서 탭바가 사라져도 하늘·꽃은 그대로, 땅만 아래로 늘어남
  const [baseH, setBaseH] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox({ w: width, h: height });
    if (interactive) setBaseH(height);
  };
  const vw = box.w;
  // 핑옹이 발끝은 고정, 지평선(땅선)은 화면 높이의 skyRatio 지점 — 땅이 넉넉해야 앞쪽 꽃줄·핑옹이·+버튼이 안 겹침
  const feetY = (baseH || box.h) * g.pingongiFeet;
  const horizon = (baseH || box.h) * g.skyRatio;
  // 꽃이 서는 선 (지평선보다 앞쪽). 나무는 지평선 조금 아래에 서서 뒤로 물러나 보임
  const frontLine = horizon + g.frontOffset;
  const treeLine = horizon + g.treeOffset;
  // 3D 소품(울타리·벤치·우편함)이 서는 선 — 꽃 앞줄보다 앞(아래)
  const propLine = frontLine + g.propLineOffset;

  // 핑옹이가 앉을 벤치 자리: 벤치 그림(contain)에서 앉는 면 높이를 찾아 화면 px로 바꿈. 벤치 크기·위치를 바꿔도 따라옴
  const benchTop = propLine + g.propOffset - g.bench.height + space[1];
  const benchImgH = Math.min(g.bench.height, (g.bench.width * BENCH_IMG.h) / BENCH_IMG.w);
  const benchSeatY = benchTop + (g.bench.height - benchImgH) / 2 + benchImgH * (BENCH_IMG.seat / BENCH_IMG.h);

  const tod = timeOfDayAt(now);
  const layout = useMemo(() => (vw > 0 ? computeLayout(vw, entries, now) : null), [vw, entries, now]);

  // 앱을 켜면 '첫 화면'이 보이도록 스크롤 위치 맞추기
  const scroll = useRef<ScrollViewInstance>(null);
  const shift = layout?.shift ?? 0;
  const benchSeat = layout ? { x: layout.props.bench, seatY: benchSeatY } : undefined;
  useDragScroll(scroll, !!layout);
  useEffect(() => {
    if (layout) scroll.current?.scrollTo({ x: shift, animated: false });
  }, [layout, shift]);

  return (
    <View style={styles.scene} onLayout={onLayout}>
      {vw > 0 ? <Sky tod={tod} width={vw} horizon={horizon} /> : null}
      {layout ? (
        <ScrollView
          ref={scroll}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: shift, y: 0 }}
          style={StyleSheet.absoluteFill}
          contentContainerStyle={[styles.world, { width: layout.worldW, height: box.h }]}>
          {/* 땅 — 이미지를 좌우로 이어 붙임 */}
          <GroundTiles tod={tod} top={horizon} height={box.h - horizon} worldWidth={layout.worldW} tileWidth={vw * g.groundTileScale} />
          {/* 정원 단계(고리)는 월드 너비 계산에만 쓰고, 땅 위에 경계선은 그리지 않음 — 땅은 어디까지든 끊김 없이 이어짐 */}

          {/* 원근 (뒤 → 앞): 나무 → 꽃 → 울타리 → 벤치·우편함 → 핑옹이. 노을·밤엔 필터로 같이 물들임 */}
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { filter: g.timeFilter[tod] }]}>
          {layout.trees.map((p) => renderPlant(p))}

          {layout.flowers.map((p) => renderPlant(p))}

          {layout.fences.map((f, i) => (
            <Fence key={`f${i}`} left={f.from + shift} width={f.to - f.from} bottom={propLine} />
          ))}

          <Prop source={PROPS.bench} label="벤치" x={layout.props.bench + shift} bottom={propLine + g.propOffset} size={g.bench} />
          <Prop source={PROPS.mailbox} label="우편함" x={layout.props.mailbox + shift} bottom={propLine + g.propOffset} size={g.mailbox} />

          </View>

          {/* 핑옹이 — 첫 화면의 땅 위를 걸어다님.
              필터 묶음 밖에 따로 두고 핑옹이에게만 같은 필터를 줌: 웹에서 큰 묶음에 필터가 걸려 있으면
              핑옹이 프레임이 바뀔 때마다 꽃 전체를 다시 칠해서 끊겨 보임 */}
          {showPingongi ? (
            <View pointerEvents="none" style={[styles.homeScreen, { left: shift, width: vw, height: box.h, filter: g.timeFilter[tod] }]}>
              <AutonomousPingongi width={vw} height={box.h} fromX={14} toX={62} groundY={(feetY / box.h) * 100} bench={benchSeat} />
            </View>
          ) : null}

          {entries.length === 0 ? (
            <View pointerEvents="none" style={[styles.empty, { left: shift, width: vw, top: horizon * 0.42 }]}>
              <AppText variant="body" color={brand.primaryInk} align="center">
                아직 정원이 비어 있어요
              </AppText>
              <AppText variant="bodySmall" tone="tertiary" align="center">
                {'오른쪽 아래 + 를 눌러\n첫 씨앗을 심어 보아요 🌱'}
              </AppText>
            </View>
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );

  function renderPlant({ e, x, size, stage, dy = 0, shade = 1 }: Placed) {
    return (
      // 정원의 식물은 보기만 — 겹치면 누르기 어려워서 상세로 넘어가지 않음 (상세는 목록에서)
      <View
        key={e.id}
        pointerEvents="none"
        accessibilityLabel={`${emotion[e.emotion].label} 감정`}
        style={[styles.plant, { left: x + shift - size / 2, top: (e.kind === 'flower' ? frontLine : treeLine) - size + space[1] + dy }, shade < 1 && { filter: [{ brightness: shade }] }]}>
        <PlantIllustration emotion={e.emotion} kind={e.kind} stage={stage} size={size} />
      </View>
    );
  }
}

/** 기점에서 양옆으로 번갈아 퍼지는 칸 위치: 기점 → 왼쪽 1 → 오른쪽 1 → 왼쪽 2 → … */
function spreadFrom(origin: number, step: number) {
  let k = 0;
  return () => {
    const n = k === 0 ? 0 : k % 2 === 1 ? -Math.ceil(k / 2) : k / 2;
    k += 1;
    return origin + n * step;
  };
}

type Placed = { e: Entry; x: number; size: number; stage: ReturnType<typeof visualStage>; dy?: number; shade?: number };

type Row = { dy: number; scale: number; dx: number; shade?: number };

/**
 * 저장된 자리(spot)대로 심기: col번째 칸의 row번째 줄. 칸 위치는 nextSlot 순서로 정해짐.
 * 뒷줄부터 그려지도록 정렬해서 돌려줌.
 */
function placeBySpot(list: Entry[], nextSlot: () => number, step: number, rows: readonly Row[], jitterX: number, jitterH: number, now: number): Placed[] {
  const maxCol = Math.max(-1, ...list.map((e) => e.spot?.col ?? -1));
  const colX = Array.from({ length: maxCol + 1 }, () => nextSlot());
  return list
    .filter((e) => e.spot)
    .map((e) => {
      const { col, row: ri } = e.spot!;
      const row = rows[Math.min(ri, rows.length - 1)];
      const stage = visualStage(e.kind, growthStage(e.kind, e.createdAt, now));
      const x = colX[col] + (row.dx + (hash(e.id) - 0.5) * 2 * jitterX) * step;
      // 키 들쭉날쭉: 가로 흐트러짐과 다른 값이 나오도록 id 뒤에 글자를 붙여서
      const h = 1 + (hash(e.id + '~') - 0.5) * 2 * jitterH;
      return { e, x, size: g.plantSize[stage] * row.scale * h, stage, dy: row.dy, shade: row.shade };
    })
    .sort((a, b) => (a.dy ?? 0) - (b.dy ?? 0));
}


/**
 * 자리 계산 (모두 '첫 화면' 기준 x).
 * 꽃·나무는 기준점에서 가운데 → 왼쪽 → 오른쪽 → 더 왼쪽 … 순서로 자리를 잡아서
 * 기록이 쌓일수록 정원이 바깥으로 넓어집니다. 꽃은 벤치~우편함 앞자리는 건너뜀.
 */
function computeLayout(vw: number, entries: Entry[], now: number) {
  const mailboxRight = vw - space[4]; // 오른쪽 여백 16 (보스 지정)
  const props = {
    bench: vw * 0.625,
    mailbox: mailboxRight - g.mailbox.width / 2,
  };
  const propsRight = props.mailbox + g.mailbox.width / 2 + space[2];

  // 꽃: 벤치 왼쪽 끝을 기점으로 양옆으로 번갈아 퍼짐
  const flowerSlots = spreadFrom(props.bench - g.bench.width / 2 - g.flowerStep / 2, g.flowerStep);
  // 나무: 벤치 오른쪽 끝을 기점으로 양옆으로 번갈아 퍼짐
  const treeSlots = spreadFrom(props.bench + g.bench.width / 2 + g.treeStep / 2, g.treeStep);

  // 오래된 기록부터 가운데 자리 차지 (새 기록이 바깥으로)
  // 자리는 기록에 저장돼 있음 (혹시 없는 기록이 있으면 여기서 임시로 채움)
  const spotted = assignSpots(entries);
  // 꽃·나무는 한 칸에 여러 줄(뒤 → 앞)로 겹쳐 심음 — 칸 하나의 줄을 다 채운 뒤 다음 칸으로
  const flowers = placeBySpot(spotted.filter((e) => e.kind === 'flower'), flowerSlots, g.flowerStep, g.flowerRows, g.flowerJitter, 0, now);
  const trees = placeBySpot(spotted.filter((e) => e.kind === 'tree'), treeSlots, g.treeStep, g.treeRows, g.flowerJitter, g.treeHeightJitter, now);

  // 정원 고리: 벤치가 정원 가운데 (왼쪽으로 꽃, 오른쪽으로 나무).
  // 가장 바깥에 놓인 꽃·나무가 속한 고리까지 열림 (최소 1고리)
  const anchor = props.bench;
  const ringOf = (x: number) => {
    const d = Math.round(Math.abs(x - anchor) / g.flowerStep);
    const i = g.ringReach.findIndex((reach) => d <= reach);
    return i === -1 ? g.ringReach.length : i + 1;
  };
  const openRings = Math.max(1, ...[...flowers, ...trees].map((p) => ringOf(p.x)));
  const rings = g.ringReach.slice(0, openRings).map((reach, i) => {
    const half = (reach + 0.5) * g.flowerStep;
    return { ring: i + 1, from: anchor - half, to: anchor + half };
  });

  const edges = [...flowers, ...trees].flatMap((p) => [p.x - p.size / 2, p.x + p.size / 2]).concat(rings.flatMap((r) => [r.from, r.to]));
  const minX = Math.min(0, ...edges) - space[6];
  const maxX = Math.max(vw, propsRight, ...edges) + space[6];
  const worldW = maxX - minX;
  const shift = -minX;

  const midFenceTo = vw + space[16];
  const fences = [
    { from: vw * 0.8, to: midFenceTo },
    { from: minX, to: minX + 70 },
    // 맨 오른쪽 울타리는 두 칸 길이(90px × 2)로 이어서 — 정원 가운데와 겹치면 가운데 울타리 끝에서 멈춤
    { from: Math.max(maxX - 180, midFenceTo), to: maxX },
  ].filter((f) => f.to > f.from);

  return { props, flowers, trees, fences, rings, worldW, shift };
}


/** 벤치 그림(bench.webp) 원본 크기와, 앉는 면(엉덩이가 닿는 곳) 높이 — 그림을 바꾸면 여기만 고치면 됨 */
const BENCH_IMG = { w: 420, h: 203, seat: 118 } as const;

const PROPS = {
  bench: require('../../assets/images/props/bench.webp'),
  mailbox: require('../../assets/images/props/mailbox.webp'),
  fence: require('../../assets/images/props/fence.webp'),
} as const;

/** 울타리: 말뚝 5개짜리 이미지를 옆으로 이어 붙이고, 넘치는 부분은 잘라냄 */
function Fence({ left, width, bottom }: { left: number; width: number; bottom: number }) {
  const tileW = g.fenceHeight * g.fenceTileRatio;
  const tiles = Math.max(1, Math.ceil(width / tileW));
  return (
    <View pointerEvents="none" style={[styles.fence, { left, width, top: bottom - g.fenceHeight + space[1] }]}>
      {Array.from({ length: tiles }, (_, i) => (
        <Image key={i} source={PROPS.fence} style={{ width: tileW, height: g.fenceHeight }} contentFit="fill" />
      ))}
    </View>
  );
}

/** 벤치·우편함 — 바닥이 지평선에 살짝 묻히게 세움 */
function Prop({ source, label, x, bottom, size }: { source: number; label: string; x: number; bottom: number; size: { width: number; height: number } }) {
  return (
    <Image
      source={source}
      accessibilityLabel={label}
      contentFit="contain"
      style={[styles.prop, { left: x - size.width / 2, top: bottom - size.height + space[1], width: size.width, height: size.height }]}
    />
  );
}

const styles = StyleSheet.create({
  scene: { flex: 1, overflow: 'hidden', backgroundColor: g.ground },
  world: { overflow: 'hidden' },
  plant: { position: 'absolute' },
  homeScreen: { position: 'absolute', top: 0 },
  empty: { position: 'absolute', gap: space[1], paddingHorizontal: space[8] },
  fence: { position: 'absolute', height: g.fenceHeight, flexDirection: 'row', overflow: 'hidden' },
  prop: { position: 'absolute' },
});
