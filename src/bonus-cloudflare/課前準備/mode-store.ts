import { useSyncExternalStore } from 'react';

/* ══════════════════════════════════════════════════════════════
 * 「自己一步一步裝」還是「交給 AI 裝」—— 〈課前準備〉第 5–10 頁共用同一個值
 *
 * 跟 os-store 一樣：在任何一頁切到「交給 AI」，其他安裝頁也會停在提示詞，
 * 學員選定一條路之後不用每頁重選。存在 localStorage，預設是「自己一步一步裝」。
 * 不是元件，所以放 .ts（Fast Refresh 規定 .tsx 只能匯出元件）。
 * ══════════════════════════════════════════════════════════════ */

export type Mode = 'self' | 'ai';

const KEY = 'cf-bonus-install-mode';

function load(): Mode {
  try {
    return window.localStorage.getItem(KEY) === 'ai' ? 'ai' : 'self';
  } catch {
    return 'self';
  }
}

let state: Mode = typeof window === 'undefined' ? 'self' : load();
const listeners = new Set<() => void>();

export function setMode(next: Mode) {
  if (next === state) return;
  state = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* 存不了也沒關係，這次瀏覽照樣切換 */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    const value = event.newValue === 'ai' ? 'ai' : 'self';
    if (value !== state) {
      state = value;
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** 目前選的裝法。回傳 [mode, setMode] */
export function useMode(): [Mode, (next: Mode) => void] {
  const mode = useSyncExternalStore(
    subscribe,
    () => state,
    () => 'self' as Mode,
  );
  return [mode, setMode];
}
