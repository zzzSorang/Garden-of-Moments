import { Image } from 'expo-image';
import { ReactNode, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

const TILES = [
  require('../../assets/images/frame/tile1.webp'),
  require('../../assets/images/frame/tile2.webp'),
  require('../../assets/images/frame/tile3.webp'),
  require('../../assets/images/frame/tile4.webp'),
];
const CAP_TOP = require('../../assets/images/frame/cap-top.webp');
const CAP_BOTTOM = require('../../assets/images/frame/cap-bottom.webp');

/** 원본 이미지(가로 804px 기준) 치수 — 타일 한 줄 = 칸 2개 */
const SRC = { w: 804, tileH: 378, capH: 24, cellX: [48, 426], cellY: 24, cell: 330 } as const;

/** 기억함 틀의 열 수 (타일 이미지가 2열로 만들어져 있음) */
export const MEMORY_FRAME_COLUMNS = 2;

/**
 * 줄마다 쓸 타일 번호 — 결이 다른 4종을 섞되, 같은 번호가 연속으로 오지 않게 함.
 * 줄 번호만으로 정해지므로 다시 그려도 모양이 바뀌지 않음.
 */
function tileOrder(rows: number): number[] {
  const out: number[] = [];
  let prev = -1;
  for (let r = 0; r < rows; r++) {
    let t = (r * 5 + 3 + (r >> 1)) % TILES.length;
    if (t === prev) t = (t + 1) % TILES.length;
    out.push(t);
    prev = t;
  }
  return out;
}

type Props = {
  /** 칸에 들어갈 기록 개수 (칸은 2열로 채워지고, 마지막 줄이 남으면 빈 판자로 둠) */
  count: number;
  /** 틀 전체 가로(px) */
  width: number;
  /** 칸 안에 올릴 내용 — size는 칸 한 변(px) */
  renderCell: (index: number, size: number) => ReactNode;
};

/**
 * 기억함 나무 틀 (위에서 본 격자).
 * 위 캡 → 타일(한 줄=칸 2개)을 줄 수만큼 → 아래 캡. 세로로 얼마든지 늘어남.
 * 이미지는 레트로 CG 뷰어에서 뽑은 PNG(WebP)이고, 칸 위 내용(꽃·새싹·칩·날짜)은 실제 UI로 올림.
 */
export function MemoryFrame({ count, width, renderCell }: Props) {
  const rows = Math.max(1, Math.ceil(count / MEMORY_FRAME_COLUMNS));
  const order = useMemo(() => tileOrder(rows), [rows]);

  const s = width / SRC.w;
  const tileH = Math.round(SRC.tileH * s);
  const capH = Math.round(SRC.capH * s);
  const cell = Math.round(SRC.cell * s);
  const cellY = Math.round(SRC.cellY * s);
  const cellX = SRC.cellX.map((x) => Math.round(x * s));

  return (
    <View style={{ width }}>
      <Image source={CAP_TOP} style={{ width, height: capH }} contentFit="fill" />
      {order.map((t, r) => (
        <View key={r} style={{ width, height: tileH }}>
          <Image source={TILES[t]} style={StyleSheet.absoluteFill} contentFit="fill" />
          {cellX.map((x, c) => {
            const i = r * MEMORY_FRAME_COLUMNS + c;
            if (i >= count) return null;
            return (
              <View key={c} style={{ position: 'absolute', left: x, top: cellY, width: cell, height: cell }}>
                {renderCell(i, cell)}
              </View>
            );
          })}
        </View>
      ))}
      <Image source={CAP_BOTTOM} style={{ width, height: capH }} contentFit="fill" />
    </View>
  );
}
