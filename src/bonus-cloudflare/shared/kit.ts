import { useEffect, useRef, useState } from 'react';

/* ══════════════════════════════════════════════════════════════
 * 加碼課〈手把手帶你學會 Cloudflare〉— 兩份簡報共用的常數與 hook
 *
 * 兩份簡報（課前準備、正式課程）都從這裡拿樣式與 hook，看起來才像同一系列。
 * 元件在 kit-ui.tsx 與 shot-carousel.tsx（Fast Refresh 規定 .tsx 只能匯出元件，
 * 所以常數、hook、函式放這個 .ts）。
 *
 * 來源是六角內部教育訓練的「Playground 貼紙風」簡報。那套的 pop 色、硬邊陰影、
 * pressable、bg-dots、六角徽章在本 repo 都不存在（class 不會報錯，只會靜默失效），
 * 這裡是翻成 technical-editorial 之後的對應寫法：
 *   - 「被點名」＝ /14 的淡底 ＋ /55 的邊框 ＋ 不透明的 6px 左粗條
 *   - 主要按鈕 ＝ 實心強調色 ＋ text-on-accent；停用 ＝ faint 字，不用 opacity 壓
 *   - 粗墨框（border-3 border-line）一律收成 1px border-line
 * 輕鬆感留在文案、emoji、貼紙圖（stickers/）、手指指示貼、六角號碼。
 *
 * bare demo 的根容器慣例：`h-[800px] w-full max-w-[1820px]`，不能捲動，
 * 放不下就收緊或拆頁。非 bare（放在 Panel 裡）的是 `h-[648px] w-full max-w-[1760px]`。
 * ══════════════════════════════════════════════════════════════ */

/* ── 強調色對照表 ─────────────────────────────────────────
 * Tailwind 要完整字串才掃得到，不能用 `bg-${tone}` 拼 class。
 * 一頁最多兩支強調色（CLAUDE.md）。 */

export type Tone = 'acid' | 'coral' | 'teal' | 'blue' | 'lime' | 'sky' | 'violet' | 'amber' | 'danger';

/** 實心：號碼徽章、主要按鈕、選中的膠囊。挖空字對九支強調色都 ≥6.4:1 */
export const TONE_SOLID: Record<Tone, string> = {
  acid: 'border-acid bg-acid text-on-accent',
  coral: 'border-coral bg-coral text-on-accent',
  teal: 'border-teal bg-teal text-on-accent',
  blue: 'border-blue bg-blue text-on-accent',
  lime: 'border-lime bg-lime text-on-accent',
  sky: 'border-sky bg-sky text-on-accent',
  violet: 'border-violet bg-violet text-on-accent',
  amber: 'border-amber bg-amber text-on-accent',
  danger: 'border-danger bg-danger text-on-accent',
};

/**
 * 被點名的卡片：淡底 ＋ 邊框 ＋ 6px 左粗條。
 * 淡底只有 1.2:1 上下，投影時會被吃掉，所以左粗條不能拿掉（低透明度填色不得單獨承擔語意）。
 */
export const TONE_CARD: Record<Tone, string> = {
  acid: 'border border-acid/55 border-l-[6px] border-l-acid bg-acid/14',
  coral: 'border border-coral/55 border-l-[6px] border-l-coral bg-coral/14',
  teal: 'border border-teal/55 border-l-[6px] border-l-teal bg-teal/14',
  blue: 'border border-blue/55 border-l-[6px] border-l-blue bg-blue/14',
  lime: 'border border-lime/55 border-l-[6px] border-l-lime bg-lime/14',
  sky: 'border border-sky/55 border-l-[6px] border-l-sky bg-sky/14',
  violet: 'border border-violet/55 border-l-[6px] border-l-violet bg-violet/14',
  amber: 'border border-amber/55 border-l-[6px] border-l-amber bg-amber/14',
  danger: 'border border-danger/55 border-l-[6px] border-l-danger bg-danger/14',
};

/** 只有淡底與邊框（裝飾用，不承擔語意時才用） */
export const TONE_SOFT: Record<Tone, string> = {
  acid: 'border border-acid/55 bg-acid/14',
  coral: 'border border-coral/55 bg-coral/14',
  teal: 'border border-teal/55 bg-teal/14',
  blue: 'border border-blue/55 bg-blue/14',
  lime: 'border border-lime/55 bg-lime/14',
  sky: 'border border-sky/55 bg-sky/14',
  violet: 'border border-violet/55 bg-violet/14',
  amber: 'border border-amber/55 bg-amber/14',
  danger: 'border border-danger/55 bg-danger/14',
};

/** 文字色。九支對四個亮色表面都 ≥5.22:1；⚠ 不要用在 bg-paper 的深色底板上 */
export const TONE_TEXT: Record<Tone, string> = {
  acid: 'text-acid',
  coral: 'text-coral',
  teal: 'text-teal',
  blue: 'text-blue',
  lime: 'text-lime',
  sky: 'text-sky',
  violet: 'text-violet',
  amber: 'text-amber',
  danger: 'text-danger',
};

/** 實心圓點、進度條 */
export const TONE_DOT: Record<Tone, string> = {
  acid: 'bg-acid',
  coral: 'bg-coral',
  teal: 'bg-teal',
  blue: 'bg-blue',
  lime: 'bg-lime',
  sky: 'bg-sky',
  violet: 'bg-violet',
  amber: 'bg-amber',
  danger: 'bg-danger',
};

/** SVG 用的 CSS 變數 */
export const TONE_VAR: Record<Tone, string> = {
  acid: 'var(--color-acid)',
  coral: 'var(--color-coral)',
  teal: 'var(--color-teal)',
  blue: 'var(--color-blue)',
  lime: 'var(--color-lime)',
  sky: 'var(--color-sky)',
  violet: 'var(--color-violet)',
  amber: 'var(--color-amber)',
  danger: 'var(--color-danger)',
};

/* ── 字與按鈕 ─────────────────────────────────────────── */

/** 面板小標籤 */
export const LABEL = 'font-display text-[18px] font-semibold tracking-[0.08em] text-faint';

/** 控制列按鈕：膠囊。顏色由下面三種皮膚決定 */
export const BTN =
  'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border px-5 text-[19px] font-semibold transition-colors duration-200';
/** 主要按鈕。hover 換成墨色，不靠 opacity（半透明會讓挖空字掉對比） */
export const BTN_MAIN = `${BTN} border-acid bg-acid text-on-accent hover:border-paper hover:bg-paper`;
export const BTN_GHOST = `${BTN} border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift`;
/** 停用：用本來就比較淡的 faint，不要用 opacity 壓（稽核量的是實際對比） */
export const BTN_OFF = `${BTN} cursor-default border-line-soft bg-panel text-faint`;

/** 輪播左右的圓形按鈕（不能跟 BTN 混用：BTN 的 h-11 會跟 size-14 打架） */
export const ROUND =
  'grid size-14 shrink-0 place-items-center rounded-full border text-[24px] font-semibold transition-colors duration-200';

/** 可以點的小膠囊（範例點子、選項）。選中時換成 TONE_SOLID */
export const CHIP =
  'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[18px] font-semibold transition-colors duration-200';
export const CHIP_OFF = `${CHIP} border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift`;

/** 01 / 02 / 03 … */
export function pad2(value: number) {
  return String(value).padStart(2, '0');
}

/* ── 終端機 ───────────────────────────────────────────── */

/** 兩種作業系統的提示字元。Windows 一律用 PowerShell（Win 10／11 都內建） */
export const PROMPT = {
  mac: '~ %',
  win: 'PS C:\\Users\\you>',
} as const;

/** 終端機標題列上的按鈕（深底用，見 kit-ui.tsx 的 TermWindow） */
export const TERM_BTN =
  'inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/45 px-3.5 text-[16px] font-semibold text-ink transition-colors duration-200 hover:bg-ink/15';

/* ── 播放 ─────────────────────────────────────────────── */

/** 依序播放幾拍，每拍間隔 gap 毫秒。phase = -1 代表還沒開始 */
export function usePlayer(gap = 700) {
  const [phase, setPhase] = useState(-1);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.splice(0).forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const stop = () => {
    timers.current.splice(0).forEach((id) => window.clearTimeout(id));
  };

  const play = (count: number) => {
    stop();
    setPhase(0);
    for (let index = 1; index < count; index += 1) {
      timers.current.push(window.setTimeout(() => setPhase(index), gap * index));
    }
  };

  const reset = () => {
    stop();
    setPhase(-1);
  };

  return { phase, play, reset };
}

/**
 * 逐字打出一行字。`start(text)` 開始打，打完呼叫 onDone。
 * 卸載時兩種計時器都會清掉（來源版只清了 interval，打字中翻頁會對卸載的元件 setState）。
 */
export function useTyper(speed = 40) {
  const [typed, setTyped] = useState('');
  const [typing, setTyping] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.splice(0).forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clear = () => {
    timers.current.splice(0).forEach((id) => window.clearTimeout(id));
  };

  const start = (text: string, onDone?: () => void) => {
    clear();
    setTyping(true);
    setTyped('');
    /* 長指令不要一個字一個字打到天荒地老：最多切成 24 段 */
    const step = Math.max(1, Math.ceil(text.length / 24));
    let shown = 0;
    const tick = () => {
      shown = Math.min(text.length, shown + step);
      setTyped(text.slice(0, shown));
      if (shown < text.length) {
        timers.current.push(window.setTimeout(tick, speed));
      } else {
        timers.current.push(
          window.setTimeout(() => {
            setTyping(false);
            onDone?.();
          }, 260),
        );
      }
    };
    timers.current.push(window.setTimeout(tick, speed));
  };

  const reset = () => {
    clear();
    setTyping(false);
    setTyped('');
  };

  return { typed, typing, start, reset };
}

/* ── 複製 ─────────────────────────────────────────────── */

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 往下走退路 */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export type CopyStatus = 'idle' | 'copied' | 'failed';

/** 複製狀態：copied / failed 會在 ms 毫秒後自己回到 idle */
export function useCopy(ms = 2400) {
  const [status, setStatus] = useState<CopyStatus>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const id = window.setTimeout(() => setStatus('idle'), ms);
    return () => window.clearTimeout(id);
  }, [status, ms]);

  const copy = (text: string) => {
    void copyText(text).then((ok) => setStatus(ok ? 'copied' : 'failed'));
  };

  return { status, copy };
}
