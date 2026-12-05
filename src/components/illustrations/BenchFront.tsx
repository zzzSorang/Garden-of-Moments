import Svg, { Defs, Ellipse, G, LinearGradient, Rect, Stop } from 'react-native-svg';

import { gardenScene } from '@/theme/theme';

/** 정면 벤치 그림의 가로/세로 비율 (viewBox 200×120) */
export const BENCH_FRONT_RATIO = 120 / 200;

const W = gardenScene.benchWood;

/**
 * 정면에서 본 나무 벤치 — 등받이 살 6개, 앉는 판, 팔걸이, 다리, 바닥 그림자.
 * 정원 소품 이미지(레트로 CG)와 같은 나무 색으로 맞춤.
 */
export function BenchFront({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * BENCH_FRONT_RATIO} viewBox="0 0 200 120">
      <Defs>
        <LinearGradient id="benchSeat" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={W.light} />
          <Stop offset="1" stopColor={W.mid} />
        </LinearGradient>
        <LinearGradient id="benchSlat" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={W.mid} />
          <Stop offset="0.45" stopColor={W.light} />
          <Stop offset="1" stopColor={W.mid} />
        </LinearGradient>
      </Defs>

      {/* 바닥 그림자 */}
      <Ellipse cx={100} cy={113} rx={86} ry={5} fill={W.shadow} />

      {/* 뒤 다리 (앉는 판 뒤로 살짝 보임) */}
      <Rect x={30} y={78} width={7} height={30} rx={1.5} fill={W.dark} />
      <Rect x={163} y={78} width={7} height={30} rx={1.5} fill={W.dark} />

      {/* 등받이: 기둥 2개 + 위 가로대 + 살 6개 + 아래 가로대 */}
      <G>
        <Rect x={22} y={8} width={11} height={70} rx={2} fill={W.mid} />
        <Rect x={167} y={8} width={11} height={70} rx={2} fill={W.mid} />
        <Rect x={22} y={10} width={156} height={12} rx={3} fill="url(#benchSlat)" />
        <Rect x={22} y={10} width={156} height={3} rx={1.5} fill={W.highlight} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Rect key={i} x={42 + i * 21.6} y={22} width={12} height={38} fill="url(#benchSlat)" />
        ))}
        <Rect x={22} y={58} width={156} height={8} rx={2} fill={W.mid} />
      </G>

      {/* 앉는 판: 윗면 + 앞 모서리 */}
      <Rect x={14} y={66} width={172} height={10} rx={2} fill="url(#benchSeat)" />
      <Rect x={14} y={66} width={172} height={2.5} rx={1.2} fill={W.highlight} />
      <Rect x={12} y={75} width={176} height={7} rx={2} fill={W.dark} />

      {/* 팔걸이 (정면이라 양옆 기둥 위 짧은 판으로 보임) */}
      <Rect x={8} y={44} width={24} height={7} rx={3} fill={W.light} />
      <Rect x={14} y={50} width={8} height={26} rx={1.5} fill={W.mid} />
      <Rect x={168} y={44} width={24} height={7} rx={3} fill={W.light} />
      <Rect x={178} y={50} width={8} height={26} rx={1.5} fill={W.mid} />

      {/* 앞 다리 */}
      <Rect x={18} y={82} width={10} height={30} rx={2} fill={W.mid} />
      <Rect x={172} y={82} width={10} height={30} rx={2} fill={W.mid} />
      <Rect x={18} y={82} width={3} height={30} rx={1.5} fill={W.light} />
      <Rect x={172} y={82} width={3} height={30} rx={1.5} fill={W.light} />
    </Svg>
  );
}
