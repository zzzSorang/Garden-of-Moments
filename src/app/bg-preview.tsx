import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { GardenScene } from '@/components';
import { makeSeedEntries } from '@/lib/seed';

/**
 * 정원 배경 시간대 미리보기 (개발용) — 주소: /bg-preview?t=day|dusk|night&n=개수
 * 로그인 없이 낮·노을·밤 배경과 구름 흐름을 확인함. 실제 앱은 폰 시각으로 자동 전환.
 */
const HOUR = { day: 12, dusk: 18, night: 22 } as const;

export default function BgPreview() {
  const { t = 'day', n = '10' } = useLocalSearchParams<{ t?: string; n?: string }>();
  const hour = HOUR[t as keyof typeof HOUR] ?? 12;
  const base = new Date();
  base.setHours(hour, 0, 0, 0);
  const now = base.getTime();
  const entries = makeSeedEntries(now).slice(0, Number(n) || 0);
  return (
    <View style={{ flex: 1 }}>
      <GardenScene entries={entries} now={now} />
    </View>
  );
}
