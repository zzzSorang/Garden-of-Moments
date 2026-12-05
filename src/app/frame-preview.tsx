import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText, EmotionBadge, PlantIllustration, Screen, ScreenHeader } from '@/components';
import { MemoryFrame } from '@/components/MemoryFrame';
import { useGarden } from '@/lib/garden';
import { growthStage, visualStage } from '@/lib/growth';
import { space } from '@/theme/theme';
import { useNow } from '@/lib/useNow';

/** 기억함 나무 틀 미리보기 (개발용) — 주소: /frame-preview. 실제 기억함 화면에 붙이기 전에 모양만 확인 */
export default function FramePreview() {
  const { width } = useWindowDimensions();
  const { entries } = useGarden();
  const now = useNow();
  const list = entries.slice(0, 9);
  const frameW = width - space[6] * 2;

  return (
    <Screen>
      <ScreenHeader title="기억함 틀 미리보기" subtitle={`${list.length}개`} />
      <ScrollView contentContainerStyle={styles.body}>
        <MemoryFrame
          count={list.length}
          width={frameW}
          renderCell={(i, size) => {
            const e = list[i];
            const stage = visualStage(e.kind, growthStage(e.kind, e.createdAt, now));
            return (
              <View style={styles.cell}>
                <PlantIllustration emotion={e.emotion} kind={e.kind} stage={stage} size={Math.round(size * 0.7)} />
                <View style={styles.chip}>
                  <EmotionBadge emotionKey={e.emotion} size="xs" />
                </View>
              </View>
            );
          }}
        />
        {list.length === 0 && <AppText variant="bodySmall" tone="tertiary">기록이 없어요</AppText>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[6], paddingBottom: space[8] },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  chip: { position: 'absolute', left: space[2], top: space[2] },
});
