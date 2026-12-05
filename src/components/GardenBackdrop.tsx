import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import type { TimeOfDay } from '@/lib/timeOfDay';
import { gardenScene as g } from '@/theme/theme';

/**
 * 정원 배경 이미지 (Figma 이미지 생성 → assets/images/backdrop)
 * - 하늘·구름은 화면에 고정(좌우로 넘겨도 안 움직임 = 아주 먼 하늘). 구름만 스스로 천천히 흘러감.
 * - 땅은 좌우로 이어 붙임(거울 반복이라 이음새 없음).
 * 시간대: day / dusk / night (lib/timeOfDay.ts)
 */
const SKY = {
  day: require('../../assets/images/backdrop/sky_day.webp'),
  dusk: require('../../assets/images/backdrop/sky_dusk.webp'),
  night: require('../../assets/images/backdrop/sky_night.webp'),
} as const;

const GROUND = {
  day: require('../../assets/images/backdrop/ground_day.webp'),
  dusk: require('../../assets/images/backdrop/ground_dusk.webp'),
  night: require('../../assets/images/backdrop/ground_night.webp'),
} as const;

const CLOUDS = {
  day: [require('../../assets/images/backdrop/clouds_day_A_x2.webp'), require('../../assets/images/backdrop/clouds_day_B_x2.webp')],
  dusk: [require('../../assets/images/backdrop/clouds_dusk_A_x2.webp'), require('../../assets/images/backdrop/clouds_dusk_B_x2.webp')],
  night: [require('../../assets/images/backdrop/clouds_night_A_x2.webp'), require('../../assets/images/backdrop/clouds_night_B_x2.webp')],
} as const;

/** 하늘 (화면 고정) */
export function Sky({ tod, width, horizon }: { tod: TimeOfDay; width: number; horizon: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Image source={SKY[tod]} contentFit="cover" contentPosition={{ bottom: 0 }} style={{ width, height: horizon + 2 }} />
      {CLOUDS[tod].map((src, i) => (
        <DriftingClouds key={i} source={src} width={width} height={horizon} seconds={g.cloudLoopSeconds[i]} />
      ))}
    </View>
  );
}

/** 구름 한 층 — 화면 너비만큼 옆으로 가면 처음으로 돌아와서 끊김 없이 계속 흐름 */
function DriftingClouds({ source, width, height, seconds }: { source: number; width: number; height: number; seconds: number }) {
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = 0;
    x.value = withRepeat(withTiming(-width, { duration: seconds * 1000, easing: Easing.linear }), -1, false);
  }, [x, width, seconds]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Animated.View style={[styles.clouds, { width: width * 2, height }, style]}>
      {/* 한 주기 그림을 두 번 이어 붙여 한 장으로 구워 둠 → 런타임에 타일 이음새가 생기지 않음 */}
      <Image source={source} contentFit="fill" style={{ width: width * 2, height }} />
    </Animated.View>
  );
}

/** 땅 — 월드 너비만큼 좌우로 이어 붙임 */
export function GroundTiles({ tod, top, height, worldWidth, tileWidth: rawTileWidth }: { tod: TimeOfDay; top: number; height: number; worldWidth: number; tileWidth: number }) {
  const tileWidth = Math.round(rawTileWidth);
  const n = Math.max(1, Math.ceil(worldWidth / tileWidth));
  return (
    <View pointerEvents="none" style={[styles.ground, { top, height, width: worldWidth }]}>
      {Array.from({ length: n }, (_, i) => (
        <Image key={i} source={GROUND[tod]} contentFit="fill" style={{ position: 'absolute', left: i * tileWidth, width: tileWidth, height }} />
      ))}
      {/* 뒤(지평선 쪽)로 갈수록 어둡게 — 원근감 */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="depth" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={g.groundDepth.color} stopOpacity={g.groundDepth.back} />
            <Stop offset="1" stopColor={g.groundDepth.color} stopOpacity={g.groundDepth.front} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#depth)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  clouds: { position: 'absolute', left: 0, top: 0 },
  ground: { position: 'absolute', left: 0, overflow: 'hidden' },
});
