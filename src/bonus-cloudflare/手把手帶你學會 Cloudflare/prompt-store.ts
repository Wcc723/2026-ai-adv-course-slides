import { useSyncExternalStore } from 'react';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 兩頁提示詞產生器共用的答案
 *
 * 第 30 頁（DbPromptDemo）問三題：想做什麼、要不要放照片、加上登入後資料怎麼分。
 * 第 34 頁（AuthPromptDemo）接著用這三個答案寫「加入登入」的提示詞，再多一格 Client ID。
 *
 * 存在 sessionStorage：翻頁、重新整理都還在；關掉分頁就清空，不會跟到下一次上課。
 * 不是元件，所以放 .ts（Fast Refresh 規定 .tsx 只能匯出元件）。
 *
 * 來源：六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 prompt-store.ts，邏輯照搬。
 * 唯一的改動是 sessionStorage 的 key（原本是 'cf-102-prompt-answers'）：
 * sessionStorage 以「網域 ＋ 分頁」為單位，兩套簡報如果放在同一個網域底下
 * （例如同一個帳號的 username.github.io），在同一個分頁裡切換就會讀到對方的答案。
 * 內部版的答案是照「公司同事」寫的，不該被帶進這份。查證日 2026-12-13。
 * ══════════════════════════════════════════════════════════════ */

/** 加上登入之後：大家看同一份（shared），還是各自分開（own） */
export type DataMode = 'shared' | 'own';

export interface PromptAnswers {
  /** 想做什麼，學員自己打的字或點子貼紙的文字（含 emoji，組提示詞時才去掉） */
  idea: string;
  /** 要不要放照片（＝要不要 R2）。null ＝ 還沒選，提示詞會請 AI 先問 */
  photo: boolean | null;
  /** 資料怎麼分。null ＝ 還沒選，提示詞會請 AI 先問 */
  mode: DataMode | null;
  /** 第 34 頁貼上的 Client ID（原樣保存，驗證在組提示詞時做） */
  clientId: string;
}

const KEY = 'cf-bonus-prompt-answers';
const EMPTY: PromptAnswers = { idea: '', photo: null, mode: null, clientId: '' };

function load(): PromptAnswers {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const data = JSON.parse(raw) as Partial<PromptAnswers>;
    return {
      idea: typeof data.idea === 'string' ? data.idea : '',
      photo: typeof data.photo === 'boolean' ? data.photo : null,
      mode: data.mode === 'shared' || data.mode === 'own' ? data.mode : null,
      clientId: typeof data.clientId === 'string' ? data.clientId : '',
    };
  } catch {
    return EMPTY;
  }
}

let state: PromptAnswers = typeof window === 'undefined' ? EMPTY : load();
const listeners = new Set<() => void>();

export function setAnswers(patch: Partial<PromptAnswers>) {
  state = { ...state, ...patch };
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 無痕模式或儲存空間滿了：這一頁照樣能用，只是重新整理後不會記得 */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function snapshot() {
  return state;
}

/** 讀目前的答案。任何一頁改了，兩頁都會跟著更新 */
export function useAnswers() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
