import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Chip, EMOTION_ORDER, Emoji, EmotionBadge, PlantIllustration, Screen, ScreenHeader, SegmentedTabs } from '@/components';
import { MemoryFrame } from '@/components/MemoryFrame';
import { useGarden } from '@/lib/garden';
import { formatDate, growthStage, STAGE_LABEL, visualStage } from '@/lib/growth';
import { useNow } from '@/lib/useNow';
import { emotion, EmotionKey, makeEmotion, neutral, opacity, space } from '@/theme/theme';

type Sort = 'date' | 'emotion';

/** 기억함 (Make SeedBoxScreen) */
export default function MemoriesScreen() {
  const { entries } = useGarden();
  const now = useNow();
  const [sort, setSort] = useState<Sort>('date');
  const [filter, setFilter] = useState<EmotionKey | null>(null);
  const [frameW, setFrameW] = useState(0);

  const list = useMemo(() => {
    const filtered = filter ? entries.filter((e) => e.emotion === filter) : entries;
    const byDate = [...filtered].sort((a, b) => b.createdAt - a.createdAt);
    return sort === 'date' ? byDate : byDate.sort((a, b) => EMOTION_ORDER.indexOf(a.emotion) - EMOTION_ORDER.indexOf(b.emotion));
  }, [entries, filter, sort]);

  if (entries.length === 0) {
    return (
      <Screen style={styles.emptyAll}>
        <Emoji size="hero">🌱</Emoji>
        <AppText variant="body" tone="tertiary" style={styles.emptyTitle}>
          아직 묻은 기억이 없어요
        </AppText>
        <AppText variant="bodySmall" tone="tertiary">
          감정을 묻어보아요
        </AppText>
      </Screen>
    );
  }

  // 나무 틀 한 칸: 식물 + 왼쪽 위 감정 칩 + 아래 날짜. 누르면 상세로
  const renderCell = (i: number, cell: number) => {
    const item = list[i];
    const growth = growthStage(item.kind, item.createdAt, now);
    const stage = visualStage(item.kind, growth);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${emotion[item.emotion].label} ${STAGE_LABEL[item.kind][growth]}, ${formatDate(item.createdAt)}${item.memo ? `, ${item.memo}` : ', 메모 없음'}`}
        onPress={() => router.push({ pathname: '/memory/[id]', params: { id: item.id } })}
        style={({ pressed }) => [styles.cell, pressed && styles.pressed]}>
        {/* 위: 식물 / 아래: 감정 칩 · 날짜 */}
        <View style={styles.cellPlant}>
          <PlantIllustration emotion={item.emotion} kind={item.kind} stage={stage} size={Math.round(cell * 0.58)} still />
        </View>
        <View style={styles.cellFooter}>
          <EmotionBadge emotionKey={item.emotion} size="xs" />
          {/* 날짜는 바탕 없이 나무 위에 밝은 글씨로 */}
          <AppText variant="micro" color={neutral.surface} style={styles.cellDate}>
            {formatDate(item.createdAt).slice(0, 10)}
          </AppText>
        </View>
      </Pressable>
    );
  };

  return (
    <Screen>
      <ScreenHeader title="기억함" subtitle={filter ? `${emotion[filter].label} ${list.length}개` : `묻은 감정 ${entries.length}개`} />
      <View style={styles.segment}>
        <SegmentedTabs
          value={sort}
          onChange={setSort}
          options={[
            { value: 'date', label: '날짜순' },
            { value: 'emotion', label: '감정별' },
          ]}
        />
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          <Chip label="전체" selected={filter === null} onPress={() => setFilter(null)} />
          {EMOTION_ORDER.map((k) => (
            <Chip
              key={k}
              label={emotion[k].label}
              emotionKey={k}
              count={entries.filter((e) => e.emotion === k).length}
              selected={filter === k}
              onPress={() => setFilter(filter === k ? null : k)}
            />
          ))}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.list} onLayout={(e) => setFrameW(e.nativeEvent.layout.width - space[6] * 2)}>
        {list.length > 0 && frameW > 0 ? (
          <MemoryFrame count={list.length} width={frameW} renderCell={renderCell} />
        ) : filter ? (
          <View style={styles.emptyFilter}>
            <Emoji size="xxl">{makeEmotion[filter].emoji}</Emoji>
            <AppText variant="bodySmall" tone="tertiary">
              {emotion[filter].label} 감정의 기억이 없어요
            </AppText>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyAll: { alignItems: 'center', justifyContent: 'center', paddingBottom: space[16] + space[4] },
  emptyTitle: { marginTop: space[4] },
  segment: { paddingHorizontal: space[6], marginBottom: space[3] },
  filters: { gap: space[2], paddingHorizontal: space[6], paddingBottom: space[1], marginBottom: space[4] },
  list: { paddingHorizontal: space[6], paddingBottom: space[6] },
  cell: { flex: 1, padding: space[1.5], gap: space[1] },
  cellPlant: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  cellFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[1] },
  pressed: { opacity: 0.75 },
  cellDate: { opacity: opacity.subtle },
  emptyFilter: { alignItems: 'center', paddingVertical: space[16], gap: space[3] },
});
