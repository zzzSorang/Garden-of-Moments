/** 정원 하늘의 시간대 — 폰의 현재 시각(개발자 시계 포함)으로 정함 */
export type TimeOfDay = 'day' | 'dusk' | 'night';

/** 시작 시각(시, 소수 가능). 이 시각부터 다음 시각 전까지 그 시간대. */
export const timeOfDayStart = { day: 7, dusk: 17.5, night: 19.5 } as const;
/** 새벽(이 시각부터 day 시작 전까지)은 노을빛으로 보여 줌 */
const dawnStart = 5.5;

export function timeOfDayAt(ms: number): TimeOfDay {
  const d = new Date(ms);
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= timeOfDayStart.night || h < dawnStart) return 'night';
  if (h >= timeOfDayStart.dusk) return 'dusk';
  if (h >= timeOfDayStart.day) return 'day';
  return 'dusk';
}
