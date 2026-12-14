import { useSyncExternalStore } from 'react';

/* ══════════════════════════════════════════════════════════════
 * Mac／Windows 的選擇 —— 兩份簡報、所有頁面共用同一個值
 *
 * 在任何一頁的 OsSwitch 切到 Windows，其他頁（包括另一份簡報）也會跟著是 Windows：
 * 學員在家照著做時不用每頁重選；講師上課時切一次就能整份講 Windows 版。
 *
 * 存在 localStorage：重新整理、隔天再打開都還記得。
 * 第一次打開時用 userAgent 猜一個預設值（猜錯就自己切），講師的 Mac 會預設 Mac。
 * 不是元件，所以放 .ts（Fast Refresh 規定 .tsx 只能匯出元件）。
 * ══════════════════════════════════════════════════════════════ */

export type Os = 'mac' | 'win';

export const OS_LABEL: Record<Os, string> = { mac: 'Mac', win: 'Windows' };

const KEY = 'cf-bonus-os';

function guess(): Os {
  if (typeof navigator === 'undefined') return 'mac';
  return /Windows|Win32|Win64/i.test(navigator.userAgent) ? 'win' : 'mac';
}

function load(): Os {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === 'mac' || saved === 'win') return saved;
  } catch {
    /* 無痕模式：退回猜的 */
  }
  return guess();
}

let state: Os = typeof window === 'undefined' ? 'mac' : load();
const listeners = new Set<() => void>();

export function setOs(next: Os) {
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
  /* 另一個分頁（例如另一份簡報）切換時也跟著變 */
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    const value = event.newValue;
    if ((value === 'mac' || value === 'win') && value !== state) {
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

/** 目前選的作業系統。回傳 [os, setOs] */
export function useOs(): [Os, (next: Os) => void] {
  const os = useSyncExternalStore(subscribe, () => state, () => 'mac' as Os);
  return [os, setOs];
}
