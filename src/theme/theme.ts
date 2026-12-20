/**
 * 사이의 정원 — 디자인 토큰 (v0.3, 2026-11-22 · Figma Make 기준, 글꼴은 v0.2 유지)
 * 이 파일이 색·글자·간격·라운드의 단일 기준입니다. 화면 값은 여기서만 바꿉니다.
 * - 감정 원색은 쓰지 않고 파스텔 단계만. 감정 색은 식물과 작은 포인트(칩·태그)에만.
 * - 감정 파스텔(100~400)은 글자색 금지. 글자는 `ink`만. 200 이상 위에는 textPrimary.
 * - 성장할수록 맑고 선명해짐: growth.seed → sprout → bud → bloom.
 * - 글꼴: Pretendard(본문) + 고운바탕(poem). 굵기는 fontWeight가 아니라 fontFamily로 표현합니다.
 * - neutral.decor(#7A9E82)·textDisabled(#B8CEC0)는 아이콘·장식 전용. 글자는 대비를 위해 textTertiary(#557A5D)로.
 * - 화면의 감정 색은 makeEmotion(Figma Make)을 씁니다.
 * (감정 팔레트는 v0.2 그대로 유지)
 */
export type EmotionKey = 'anger' | 'sadness' | 'depression' | 'anxiety' | 'hurt' | 'shame';
/** 성장 단계 — 꽃: 씨앗 → 새싹 → 봉오리1 → 봉오리2 → 꽃 (나무는 bud2 없이 4단계) */
export type GrowthStage = 'seed' | 'sprout' | 'bud' | 'bud2' | 'bloom';
type EmotionScale = { label: string; plant: string; 50: string; 100: string; 200: string; 300: string; 400: string; ink: string; growth: Record<GrowthStage, string>; };
export const emotion: Record<EmotionKey, EmotionScale> = {
  anger: { label: '분노', plant: '장미', 50: '#FFF4F4', 100: '#FEE8E8', 200: '#FED6D6', 300: '#FFBEBE', 400: '#FF9FA2', ink: '#A35055', growth: { seed: '#E7C8C8', sprout: '#F7C6C7', bud: '#FFBEBE', bud2: '#FFBEBE', bloom: '#FF9FA2' } },
  sadness: { label: '슬픔', plant: '수레국화', 50: '#F1F8FF', 100: '#E3F0FE', 200: '#CBE4FF', 300: '#AED5FF', 400: '#89C3FF', ink: '#326EA7', growth: { seed: '#C0D3E8', sprout: '#BAD8F8', bud: '#AED5FF', bud2: '#AED5FF', bloom: '#89C3FF' } },
  depression: { label: '우울', plant: '라벤더', 50: '#F5F7FA', 100: '#EBEFF6', 200: '#DBE2ED', 300: '#C7D2E3', 400: '#B1BED6', ink: '#5F6B7F', growth: { seed: '#CDD1D9', sprout: '#CED5E0', bud: '#C7D2E3', bud2: '#C7D2E3', bloom: '#B1BED6' } },
  anxiety: { label: '불안', plant: '헬레보루스', 50: '#F7F5FE', 100: '#F0EBFE', 200: '#E5DBFE', 300: '#D7C6FF', 400: '#C7AEFE', ink: '#755EA4', growth: { seed: '#D3CDE6', sprout: '#D8CDF4', bud: '#D7C6FF', bud2: '#D7C6FF', bloom: '#C7AEFE' } },
  hurt: { label: '상처', plant: '금잔화', 50: '#FEF5EB', 100: '#FCECD8', 200: '#F9DCBA', 300: '#F4C893', 400: '#ECB166', ink: '#92600B', growth: { seed: '#E0CEB9', sprout: '#EBCFAD', bud: '#F4C893', bud2: '#F4C893', bloom: '#ECB166' } },
  shame: { label: '창피', plant: '은방울꽃', 50: '#FEF4F8', 100: '#FDE8F1', 200: '#FBD6E6', 300: '#F7BFD8', 400: '#F09FC5', ink: '#A44D78', growth: { seed: '#E3CCD6', sprout: '#F2C7DA', bud: '#F7BFD8', bud2: '#F7BFD8', bloom: '#F09FC5' } },
};
/** Figma Make 감정 색 — 화면은 이 값을 씁니다 (위 파스텔 스케일은 참고용으로 남김) */
export const makeEmotion: Record<EmotionKey, { color: string; lightColor: string; emoji: string; petal: string; center: string }> = {
  anger: { color: '#F2A5A7', lightColor: '#FDF0F0', emoji: '🌹', petal: '#F2A5A7', center: '#E87878' },
  sadness: { color: '#A8C4E8', lightColor: '#EEF4FB', emoji: '💠', petal: '#A8C4E8', center: '#7AAAD4' },
  depression: { color: '#B2AFB5', lightColor: '#D7D7D7', emoji: '🌿', petal: '#C4B8D4', center: '#9B8CB5' },
  anxiety: { color: '#C9B3F5', lightColor: '#F2EEFF', emoji: '🌸', petal: '#C9B3F5', center: '#9E7FE0' },
  hurt: { color: '#F5D49B', lightColor: '#FDF6E8', emoji: '🌼', petal: '#F5D49B', center: '#E8B55A' },
  shame: { color: '#F4B6CF', lightColor: '#FDF0F5', emoji: '🌷', petal: '#F4B6CF', center: '#E58BB0' },
};
/** 식물 일러스트 공통 색 (Make PlantIllustration) */
export const botany = { stem: '#52A06A', leaf: '#7DBF8E', soil: '#C8A882', seed: '#9B7A52', seedLine: '#7A5C38', trunk: '#7A5230' } as const;
/** 성장 단계 점 색 (Make) */
export const stageDot = { seed: '#C8A882', sprout: '#7DBF8E', bud: '#C9B3F5', bud2: '#C9B3F5', bloom: '#F2A5A7', sapling: '#95C4A8', tree: '#2D6A4F' } as const;
export const neutral = { bg: '#FAFCF8', surface: '#FFFFFF', surfaceSunken: '#EEF5F0', border: '#F0F5F1', borderSoft: '#D4E8DA', borderStrong: '#748F7B', textPrimary: '#2C3E2D', textSecondary: '#4A6A52', textTertiary: '#557A5D', textDisabled: '#B8CEC0', decor: '#7A9E82', faint: '#C8DDD0', gardenSky: '#F8FBF8', divider: '#F0F5F1', tabBar: 'rgba(255,255,255,0.95)', tabBorder: 'rgba(45,106,79,0.1)', overlay: 'rgba(250,252,248,0.98)' } as const;
export const brand = { primary: '#2D6A4F', primaryPressed: '#245A42', primarySoft: '#EEF5F0', primaryMuted: '#95C4A8', primaryDisabled: '#C8DDD0', primaryInk: '#2D6A4F', onPrimary: '#FFFFFF' } as const;
export const font = { sans: { regular: 'Pretendard-Regular', medium: 'Pretendard-Medium', semibold: 'Pretendard-SemiBold', bold: 'Pretendard-Bold' }, serif: { regular: 'GowunBatang-Regular', bold: 'GowunBatang-Bold' } } as const;
export const type = {
  display: { fontFamily: font.sans.bold, fontSize: 28, lineHeight: 38, letterSpacing: -0.4 },
  title: { fontFamily: font.sans.semibold, fontSize: 20, lineHeight: 28, letterSpacing: -0.3 }, // Make text-xl
  heading: { fontFamily: font.sans.semibold, fontSize: 18, lineHeight: 26, letterSpacing: -0.2 },
  body: { fontFamily: font.sans.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0 }, // Make text-base
  bodyStrong: { fontFamily: font.sans.semibold, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  bodySmall: { fontFamily: font.sans.regular, fontSize: 14, lineHeight: 22, letterSpacing: 0 }, // Make text-sm
  label: { fontFamily: font.sans.medium, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  caption: { fontFamily: font.sans.regular, fontSize: 12, lineHeight: 18, letterSpacing: 0.1 }, // Make text-xs
  tab: { fontFamily: font.sans.regular, fontSize: 11, lineHeight: 14, letterSpacing: 0 },
  micro: { fontFamily: font.sans.regular, fontSize: 10, lineHeight: 14, letterSpacing: 0 },
  stat: { fontFamily: font.sans.regular, fontSize: 22, lineHeight: 24, letterSpacing: 0 },
  poem: { fontFamily: font.serif.regular, fontSize: 16, lineHeight: 26, letterSpacing: -0.1 }, // 감성 멘트·핑옹이 대사
} as const;
export const space = { 0: 0, 0.5: 2, 1: 4, 1.5: 6, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const;
export const layout = { screenGutter: space[5], minTouch: 44 } as const;
/** 이모지 크기 (Make) */
export const emojiSize = { sm: 13, md: 16, lg: 18, xl: 28, xxl: 32, big: 36, hero: 48 } as const;
/** 고정 크기 (Make) */
export const size = { iconButton: 32, tile: 56, fab: 56, avatar: 68, memoMin: 96, heroMin: 260, heroGlow: 200, plantThumb: 48, mascotAvatar: 56, mascotHero: 96, mascotGarden: 64, stageDot: 10, progressDot: 6, fabGlyph: 32 } as const;
/** 테두리 두께 */
export const border = { thin: 1, regular: 1.5, thick: 2 } as const;
/** 투명도 */
export const opacity = { glow: 0.12, muted: 0.6, subtle: 0.7, chipGlow: 0.5 } as const;
export const radius = { xs: 9, sm: 10, input: 12, icon: 14, md: 16, card: 18, lg: 20, xl: 24, full: 999 } as const;
export const elevation = {
  float: { shadowColor: '#2D6A4F', shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  card: { shadowColor: '#2D6A4F', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  hero: { shadowColor: '#2D6A4F', shadowOpacity: 0.09, shadowRadius: 16, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  soft: { shadowColor: '#000000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  segment: { shadowColor: '#000000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  /** 선택된 카드 — shadowColor는 감정 색으로 덮어씀 */
  selected: { shadowColor: '#000000', shadowOpacity: 0.27, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  cta: { shadowColor: '#2D6A4F', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
} as const;
/**
 * 정원 장면 (2026-11-28 보스 손그림 구도) — 옆에서 본 정원, 좌우 스크롤.
 * 하늘이 위 75%, 지평선에 꽃이 서고, 아래 땅에 핑옹이.
 */
export const gardenScene = {
  /** (예전 코드 그림용 색 — 지금은 이미지 배경을 씀: assets/images/backdrop, 컴포넌트 GardenBackdrop) */
  skyTop: '#CFE6F5',
  skyBottom: '#EEF6F2',
  cloud: '#FFFFFF',
  ground: '#6E9A3A',
  groundLine: '#8DBF94',
  soilStrip: 'rgba(200,168,130,0.4)',
  /** 구름이 화면 너비만큼 흘러 한 바퀴 도는 데 걸리는 시간(초) — [큰 구름 층, 작은 구름 층]. 클수록 느림 */
  cloudLoopSeconds: [150, 100],
  /** 땅 이미지 한 장(거울 반복 한 쌍)의 가로 길이 = 화면 너비의 몇 배 */
  groundTileScale: 1.4,
  /** 노을·밤에 땅 위 물건(꽃·소품·핑옹이)을 물들이는 필터 — day는 그대로 */
  timeFilter: {
    day: 'none',
    dusk: 'sepia(0.22) saturate(1.1) brightness(0.93)',
    night: 'brightness(0.55) saturate(0.75)',
  },
  /** 사진 모드 버튼 위 어두운 막 */
  photoScrim: 'rgba(0,0,0,0.3)',
  /** 화면 높이 중 하늘 비율 (나머지가 땅) — 지평선 위치 */
  skyRatio: 0.70,
  /** 땅 원근 — 지평선(뒤)은 어둡게, 앞은 그대로. 색은 검정 계열, 숫자는 불투명도 */
  groundDepth: { color: '#0F2A12', back: 0.4, front: 0 },
  /** 화면 높이 중 핑옹이 발끝 위치 (위 0 ~ 아래 1) */
  pingongiFeet: 0.9225,
  /** 발끝에서 허리까지 높이(px) — 지평선이 핑옹이 허리에 오도록 이만큼 위에 그림 */
  pingongiWaist: 42,
  /** 앞마당(꽃·울타리·벤치·우편함)이 서는 선을 지평선보다 이만큼(px) 아래로 — 앞으로 나와 보이게 */
  frontOffset: 66,
  /** 나무(뒤뜰)가 서는 선을 지평선보다 이만큼(px) 아래로 — 지평선에 딱 붙으면 뿌리가 하늘에 떠 보임. 꽃 뒷줄보다는 뒤 */
  treeOffset: 26,
  /** 3D 소품(울타리·벤치·우편함)이 서는 선을 앞마당 선보다 이만큼(px) 아래로 — 꽃 앞줄보다 앞에 서 보이게 */
  propLineOffset: 28,
  /** 벤치·우편함만 소품 선보다 이만큼(px) 더 아래로 */
  propOffset: 16,
  /** 지평선 줄 두께, 흙띠 높이 */
  groundLineWidth: 3,
  soilStripHeight: 14,
  /** 정원 고리(가운데 1 → 바깥 4) — 꽃 기준점에서 몇 칸(flowerStep)까지가 그 고리인지 */
  ringReach: [2, 5, 9, 14],
  /** 고리별 땅 색 (안쪽일수록 오래 가꾼 진한 땅). 아직 안 열린 땅은 ground 색 */
  ringGround: ['rgba(255,255,210,0.07)', 'rgba(255,255,210,0.05)', 'rgba(255,255,210,0.035)', 'rgba(255,255,210,0.02)'],
  /** 꽃 줄 (뒤 → 앞): 한 칸에 몇 송이까지, 줄마다 세로 위치(px, +면 아래·앞)와 크기 배율, 가로로 비켜 서는 정도(칸 대비) */
  flowerRows: [
    // 계단식 화단: 뒤가 크고 높게, 앞이 작고 낮게 → 뒷줄 꽃이 앞줄 너머로 보여서 풍성해 보임
    // shade = 밝기 (1 = 원래 밝기) — 뒷줄은 앞줄 꽃 그늘에 가려 어둡게, 앞으로 올수록 밝게
    { dy: -20, scale: 1.15, dx: -0.3, shade: 0.7 },
    { dy: -6, scale: 1.05, dx: 0.28, shade: 0.8 },
    { dy: 8, scale: 0.95, dx: -0.08, shade: 0.9 },
    { dy: 20, scale: 0.85, dx: 0.22, shade: 1 },
  ],
  /** 한 칸에 꽃을 몇 송이 심을지 (최소~최대) — 칸마다 달라서 빽빽한 곳·성긴 곳이 생김 */
  flowerClump: { min: 2, max: 4 },
  /** 송이마다 가로 위치를 살짝 흐트러뜨리는 폭(칸 대비) — 줄 맞춰 선 느낌이 덜 나게 */
  flowerJitter: 0.18,
  /** 나무 줄 (뒤 → 앞) — 꽃과 같은 방식, 두 줄 */
  treeRows: [
    { dy: -10, scale: 0.82, dx: -0.28 },
    { dy: 0, scale: 1, dx: 0.22 },
  ],
  /** 나무마다 키를 들쭉날쭉하게 하는 폭 (±배율) */
  treeHeightJitter: 0.18,
  /** 식물 한 칸 간격 (꽃, 나무) */
  flowerStep: 54,
  treeStep: 120,
  /** 단계별 식물 크기 (정사각 영역 한 변) */
  plantSize: { seed: 30, sprout: 40, bud: 50, bud2: 57, bloom: 64, sapling: 110, tree: 170 }, // 꽃 단계는 약 80%로 줄임 (나무는 그대로)
  /** 소품 크기 (레트로 CG 렌더 이미지 비율 그대로: assets/images/props) */
  bench: { width: 130, height: 62 }, // 1.3배 (원래 100×48)
  /** (안 씀) 손으로 그린 정면 벤치 BenchFront용 나무 색 — 지금은 렌더 이미지 사용 */
  benchWood: { highlight: '#D9A273', light: '#B9784A', mid: '#94572F', dark: '#6B3B1F', shadow: 'rgba(60,40,20,0.18)' },
  mailbox: { width: 36, height: 76 },
  /** 울타리 한 칸(말뚝 5개) 이미지 높이, 가로/세로 비율 — 이어 붙여서 길이를 맞춤 */
  fenceHeight: 38,
  fenceTileRatio: 181 / 180,
  /** 위 아이콘 버튼, 사진 셔터 */
  iconButton: 40,
  shutter: 68,
} as const;

export const theme = { gardenScene, emojiSize, size, emotion, makeEmotion, botany, stageDot, neutral, brand, font, type, space, layout, radius, elevation } as const;
export type Theme = typeof theme;
export default theme;
