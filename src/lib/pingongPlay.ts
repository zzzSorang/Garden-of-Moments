/**
 * 핑옹이에게 '지금 이거 해줘'라고 부르는 통로.
 * 인사·통통 튀기는 혼자 있을 땐 안 나오고, 필요할 때(예: 핑옹이와 대화할 때) 이 함수로 불러요.
 *
 *   import { playPingong } from '@/lib/pingongPlay';
 *   playPingong('greet');              // 인사
 *   playPingong('hop');                // 통통 튀기 (2번 튐)
 *   playPingong('hop', { count: 2 });  // 통통 튀기를 2묶음(4번)
 *
 * 걷거나 쉬는 중이면 바로 돌아서서 하고, 물주기·나비·벤치 방문 중이면 그게 끝나는 대로 이어서 해요
 * (앉아 있을 땐 일어난 뒤). 핑옹이가 화면에 없으면 아무 일도 일어나지 않아요.
 */
export type PingongAction = 'greet' | 'hop';
export type PingongPlayOptions = { count?: number };

type Listener = (action: PingongAction, opts?: PingongPlayOptions) => void;
const listeners = new Set<Listener>();

export function playPingong(action: PingongAction, opts?: PingongPlayOptions) {
  listeners.forEach((l) => l(action, opts));
}

/** 핑옹이 컴포넌트가 부름 요청을 받으려고 쓰는 함수 */
export function onPlayPingong(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// 개발 중 웹 콘솔에서 바로 눌러 보기: pingong.play('greet')
if (__DEV__) {
  (globalThis as { pingong?: unknown }).pingong = { play: playPingong };
}
