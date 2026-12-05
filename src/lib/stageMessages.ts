import type { EmotionKey, GrowthStage } from '@/theme/theme';

import { STAGE_MESSAGE, visualStage, type PlantKind } from './growth';

/** 씨앗 단계 공통 멘트 (모든 꽃 같음) */
export const SEED_MESSAGE = '씨앗이 땅 속에서 잠들어 있어요';

/**
 * 꽃 감정별 멘트 — 기획 문서 12장 (2026.11.26 확정) 4줄을 5단계에 한 칸씩 밀어서 씀 (2026.12.05)
 * 새싹 ← 씨앗 줄, 봉오리1 ← 새싹 줄, 봉오리2 ← 봉오리 줄, 꽃 ← 꽃 줄
 */
const FLOWER_MESSAGE: Record<EmotionKey, Record<Exclude<GrowthStage, 'seed'>, string>> = {
  anger: {
    sprout: '뜨거웠던 마음을 조용히 땅에 묻었어요',
    bud: '열기가 한 김 식고, 초록이 올라왔어요',
    bud2: '거칠던 숨이 고르게 잦아들고 있어요',
    bloom: '그 뜨거움이 이제 꽃의 빛깔이 되었어요',
  },
  sadness: {
    sprout: '흘렸던 눈물을 땅이 받아 주었어요',
    bud: '슬픔이 천천히 숨을 고르고 있어요',
    bud2: '슬픔이 작고 단단한 꽃망울이 되어 가요',
    bloom: '그때의 기억이 파랗게 물들었어요',
  },
  depression: {
    sprout: '무거웠던 마음을 잠시 내려놓았어요',
    bud: '조용히 고개를 들기 시작했어요',
    bud2: '안개가 조금씩 걷히고 있어요',
    bloom: '안개 걷힌 자리에, 은은한 향이 번져요',
  },
  anxiety: {
    sprout: '불안했던 마음을 땅에 맡겼어요',
    bud: '흔들리면서도 자라고 있어요',
    bud2: '졸이던 마음이, 조금씩 차분해지고 있어요',
    bloom: '걱정하던 내일이, 꽃으로 피어났어요',
  },
  hurt: {
    sprout: '쓰라렸던 기억 위로, 포근히 흙을 덮었어요',
    bud: '아문 자리에서 새살처럼 돋아났어요',
    bud2: '상처가 아물며 빛을 품고 있어요',
    bloom: '아팠던 만큼, 따뜻하게 빛나고 있어요',
  },
  shame: {
    sprout: '얼굴 붉어졌던 순간을, 흙 속에 쏙 숨겨 두었어요',
    bud: '넓은 잎 두 장이, 마음을 살며시 감싸 주어요',
    bud2: '작은 방울들이 조롱조롱 달리기 시작했어요',
    bloom: '고개 숙였던 자리에, 작은 행복이 다시 울려요',
  },
};

/** 상세 화면 상단 멘트. 꽃은 감정별, 나무는 아직 공통 문구 */
export function stageMessage(kind: PlantKind, emotion: EmotionKey, stage: GrowthStage): string {
  if (stage === 'seed') return SEED_MESSAGE;
  if (kind === 'flower') return FLOWER_MESSAGE[emotion][stage];
  return STAGE_MESSAGE[visualStage(kind, stage)];
}
