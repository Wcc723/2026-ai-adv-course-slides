import type { ReactNode } from 'react';
import { BTN, PROMPT, TONE_CARD, TONE_SOFT, TONE_SOLID, TONE_DOT, LABEL, useCopy, pad2, type Tone } from './kit';
import { OS_LABEL, useOs, type Os } from './os-store';
import { STICKERS, type StickerName } from './stickers';

/* ══════════════════════════════════════════════════════════════
 * 加碼課〈手把手帶你學會 Cloudflare〉— 兩份簡報共用的小元件
 *
 * 常數與 hook 在 kit.ts；截圖輪播在 shot-carousel.tsx。
 * 這裡放：貼紙、六角號碼、鍵帽、手指指示貼、複製按鈕、Mac／Windows 切換、
 * 終端機視窗、示意畫面標籤、提示條、步驟圓點與控制列。
 * ══════════════════════════════════════════════════════════════ */

/* ── 貼紙 ─────────────────────────────────────────────── */

/** 一張貼紙圖。自帶白邊，直接放在亮色表面上，不要墊 bg-paper 底板 */
export function Sticker({
  name,
  size,
  className = '',
  alt,
}: {
  name: StickerName;
  size: number;
  className?: string;
  /** 純裝飾時給空字串 */
  alt?: string;
}) {
  const sticker = STICKERS[name];
  const ratio = name === 'hex-mascot' ? 744 / 1024 : 1;
  return (
    <img
      src={sticker.src}
      alt={alt ?? sticker.alt}
      width={size}
      height={Math.round(size * ratio)}
      draggable={false}
      className={`shrink-0 select-none object-contain ${className}`}
    />
  );
}

/**
 * 有圓底的貼紙（來源的 StickerDisc）。圓底是淡色裝飾（TONE_SOFT），不承擔語意；
 * 沒給 tone 就是中性的 ink-soft 圓底。
 */
export function StickerDisc({
  name,
  size,
  tone,
  className = '',
}: {
  name: StickerName;
  size: number;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full ${tone ? TONE_SOFT[tone] : 'border border-line bg-ink-soft'} ${className}`}
      style={{ width: size, height: size }}
    >
      <Sticker name={name} size={Math.round(size * 0.82)} alt="" />
    </div>
  );
}

/* ── 六角號碼 ─────────────────────────────────────────── */

/**
 * 六角形的號碼徽章 —— 呼應六角學院的 logo，是這一系列的輕鬆元素。
 * 來源用 clip-hex ＋ hex-shadow 兩個本 repo 沒有的 utility，這裡直接寫 clip-path。
 * off 的時候是淡色描邊感（ink-soft 底 ＋ faint 字），on 的時候實心強調色。
 */
export function HexNum({
  n,
  size = 44,
  tone = 'acid',
  on = true,
  children,
}: {
  n?: number | string;
  size?: number;
  tone?: Tone;
  on?: boolean;
  children?: ReactNode;
}) {
  const content = children ?? (typeof n === 'number' ? pad2(n) : n);
  return (
    <span
      className={`grid shrink-0 place-items-center font-display font-semibold ${
        on ? `${TONE_DOT[tone]} text-on-accent` : 'bg-line text-paper'
      }`}
      style={{
        width: size,
        height: Math.round(size * 0.9),
        /* 小尺寸時不要掉到 15px 下限以下 */
        fontSize: Math.max(16, Math.round(size * 0.42)),
        clipPath: 'polygon(25% 2%, 75% 2%, 99% 50%, 75% 98%, 25% 98%, 1% 50%)',
      }}
    >
      {content}
    </span>
  );
}

/* ── 鍵帽 ─────────────────────────────────────────────── */

export function Kbd({ children, size = 'md' }: { children: ReactNode; size?: 'sm' | 'md' }) {
  return (
    <kbd
      className={`inline-flex items-center justify-center rounded-lg border border-b-[3px] border-line bg-panel font-sans font-semibold text-paper ${
        size === 'sm' ? 'h-8 min-w-8 px-2 text-[17px]' : 'h-10 min-w-10 px-3 text-[20px]'
      }`}
    >
      {children}
    </kbd>
  );
}

/* ── 手指指示貼 ───────────────────────────────────────── */

/**
 * 「點這裡」的手指貼。純裝飾，多半疊在截圖上，所以用實心 acid 才搶得到眼睛。
 * 字級固定 17px：shot-carousel 的 labelWidth 是照這個字級估寬度的，改了要一起改。
 */
export function PointHere({ label = '點這個' }: { label?: string }) {
  return (
    <span className="pointer-events-none inline-flex items-center gap-1 rounded-full border border-acid bg-acid px-3 py-1 text-[17px] font-semibold whitespace-nowrap text-on-accent">
      {label}
    </span>
  );
}

/* ── 複製 ─────────────────────────────────────────────── */

/** 小顆的「複製」按鈕，用在一行指令或一個網址旁邊（按鈕上不放 emoji，講師 2026-12-14） */
export function CopyButton({ text, className = '', label = '複製' }: { text: string; className?: string; label?: string }) {
  const { status, copy } = useCopy(1800);

  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={`${BTN} ${
        status === 'copied'
          ? /* 墨色而不是 teal：複製成功不該在已經用了兩支強調色的頁面多開第三支 */
            'border-paper bg-paper text-on-accent'
          : 'border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift'
      } ${className}`}
    >
      {status === 'copied' ? '已複製' : status === 'failed' ? '請手動複製' : label}
    </button>
  );
}

/** 一行可以複製的指令或網址：灰底等寬字 ＋ 複製鈕。長指令給 wrap 讓它折行，不要被截斷 */
export function CopyRow({ text, className = '', wrap = false }: { text: string; className?: string; wrap?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center gap-3 rounded-xl border border-line bg-ink-soft py-1.5 pr-1.5 pl-4 ${className}`}>
      <code
        className={`min-w-0 flex-1 font-mono text-[19px] text-paper [font-variant-ligatures:none] ${
          wrap ? 'break-all whitespace-pre-wrap' : 'truncate'
        }`}
      >
        {text}
      </code>
      <CopyButton text={text} className="h-10" />
    </div>
  );
}

/* ── Mac／Windows ─────────────────────────────────────── */

const OS_ICON: Record<Os, string> = { mac: '🍎', win: '🪟' };

/**
 * Mac／Windows 切換。所有頁面、兩份簡報共用同一個值（os-store.ts），
 * 切一次整份都跟著換。放在每個「兩邊做法不一樣」的頁面右上角或標題列。
 */
export function OsSwitch({ className = '' }: { className?: string }) {
  const [os, setOs] = useOs();
  return (
    <div
      role="radiogroup"
      aria-label="作業系統"
      className={`inline-flex h-12 shrink-0 items-center gap-1 rounded-full border border-line bg-panel p-1 ${className}`}
    >
      {(['mac', 'win'] as const).map((value) => {
        const on = os === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setOs(value)}
            className={`inline-flex h-10 items-center rounded-full border px-5 text-[19px] font-semibold transition-colors duration-200 ${
              on ? TONE_SOLID.blue : 'border-transparent text-muted hover:text-paper'
            }`}
          >
            {OS_LABEL[value]}
          </button>
        );
      })}
    </div>
  );
}

/** 小標籤：現在顯示的是哪一個作業系統的版本 */
export function OsTag({ os, className = '' }: { os: Os; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-blue/55 bg-blue/14 px-3 py-0.5 text-[16px] font-semibold text-blue ${className}`}
    >
      <span aria-hidden="true">{OS_ICON[os]}</span>
      {OS_LABEL[os]} 版
    </span>
  );
}

/* ── 終端機 ───────────────────────────────────────────── */

/**
 * 終端機視窗。全系列唯一的深色底板（bg-paper，近黑），照 class3 demos-fix.tsx 的前例：
 * 裡面的字一律用亮色系（ink／ink-soft／line），**不要放強調色的字**——
 * 九支強調色是為亮色表面調的，壓在近黑上全部掉到 3:1 以下。
 * 狀態要標就用實心色塊 ＋ text-on-accent（例如 TermBadge）。
 *
 * Mac 是「終端機 — zsh」＋左上三顆點；Windows 是「Windows PowerShell」＋右上 — ☐ ✕。
 * `right` 放標題列右側的按鈕（例如「▶ 執行」），按鈕請用 kit.ts 的 TERM_BTN。
 */
export function TermWindow({
  os,
  title,
  right,
  children,
  className = '',
  bodyClassName = '',
}: {
  os: Os;
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const label = title ?? (os === 'mac' ? '終端機 — zsh' : 'Windows PowerShell');
  return (
    <div className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-paper bg-paper ${className}`}>
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-ink/20 px-5">
        {os === 'mac' ? (
          <>
            <span className="size-3 rounded-full bg-ink/55" />
            <span className="size-3 rounded-full bg-ink/40" />
            <span className="size-3 rounded-full bg-ink/28" />
            <span className="ml-3 truncate font-mono text-[17px] text-ink-soft">{label}</span>
          </>
        ) : (
          <>
            <span className="grid h-6 w-8 place-items-center rounded-[4px] bg-ink font-mono text-[15px] leading-none font-bold text-paper">
              &gt;_
            </span>
            <span className="ml-1 truncate text-[17px] text-ink-soft">{label}</span>
          </>
        )}
        <span className="ml-auto flex items-center gap-3">
          {right}
          {os === 'win' && (
            <span aria-hidden="true" className="flex items-center gap-4 pl-2 font-mono text-[17px] text-line">
              <span>—</span>
              <span>☐</span>
              <span>✕</span>
            </span>
          )}
        </span>
      </div>
      <div
        className={`min-h-0 flex-1 px-6 py-4 font-mono text-[19px] leading-[28px] text-ink [font-variant-ligatures:none] ${bodyClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * 一行指令：提示字元 ＋ 指令。
 * 提示字元用 text-line：在 bg-paper 上是 8.4:1。（「不要拿 line 當文字色」那條規則
 * 講的是亮色表面上只有 1.9:1，在這塊深色底板上不成立。）
 */
export function TermCmd({
  os,
  children,
  cursor = false,
  prompt,
}: {
  os: Os;
  children?: ReactNode;
  cursor?: boolean;
  /** 換掉預設的家目錄提示字元，例如專案資料夾 `~/my-app %` */
  prompt?: string;
}) {
  return (
    <div className="break-all whitespace-pre-wrap">
      <span className="text-line">{prompt ?? PROMPT[os]} </span>
      <span className="font-semibold text-ink">{children}</span>
      {cursor && <span className="ml-0.5 inline-block h-[19px] w-[10px] animate-pulse bg-ink align-middle" />}
    </div>
  );
}

/** 指令的輸出 */
export function TermOut({ children, dim = false }: { children: ReactNode; dim?: boolean }) {
  return <div className={`break-all whitespace-pre-wrap ${dim ? 'text-line' : 'text-ink-soft'}`}>{children}</div>;
}

/** 深底上的狀態小章（實心色塊 ＋ 挖空字） */
export function TermBadge({ tone = 'teal', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 font-sans text-[16px] leading-[24px] font-semibold ${TONE_SOLID[tone]}`}
    >
      {children}
    </span>
  );
}

/* ── 標籤與提示條 ─────────────────────────────────────── */

/** 「✏️ 示意畫面」：手繪的假畫面一定要貼，免得學員以為是真的截圖 */
export function MockTag({ className = '', children = '✏️ 示意畫面' }: { className?: string; children?: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-line bg-panel px-3 py-0.5 text-[16px] font-semibold whitespace-nowrap text-muted ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * 一條提示：💡 小撇步（amber）、⚠ 注意（coral）、✓ 好消息（teal）、🪟 Windows 補充（blue）。
 * 都是淡底 ＋ 6px 左粗條（TONE_CARD），不能只靠淡底。
 */
export function Callout({
  tone = 'amber',
  icon = '💡',
  children,
  className = '',
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl px-5 py-3 text-[19px] leading-snug text-paper ${TONE_CARD[tone]} ${className}`}
    >
      <span aria-hidden="true" className="shrink-0">
        {icon}
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** 小標籤（面板標題） */
export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`${LABEL} ${className}`}>{children}</span>;
}

/* ── 勾與叉 ───────────────────────────────────────────── */

/** 自己畫的勾，顏色吃 currentColor */
export function CheckMark({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8.4 6.4 11.8 13 4.6" />
    </svg>
  );
}

/** 打叉。規格跟 CheckMark 對稱 */
export function CrossMark({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.4 4.4 11.6 11.6" />
      <path d="M11.6 4.4 4.4 11.6" />
    </svg>
  );
}

/* ── 步驟圓點與控制列 ─────────────────────────────────── */

/** 步驟圓點列。目前這一顆拉長成膠囊，可以點 */
export function StepDots({
  total,
  current,
  tone = 'acid',
  onPick,
}: {
  total: number;
  current: number;
  tone?: Tone;
  onPick: (index: number) => void;
}) {
  return (
    <div className="flex h-6 items-center gap-2.5">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(i)}
          aria-label={`第 ${i + 1} 步`}
          aria-current={i === current}
          className={`h-2.5 rounded-full transition-all duration-300 ease-out ${
            i === current ? `w-9 ${TONE_DOT[tone]}` : 'w-2.5 bg-line hover:bg-faint'
          }`}
        />
      ))}
    </div>
  );
}

/** 「上一步 / 下一步 / 01 / 05 / 重來」 */
export function StepControls({
  current,
  total,
  tone = 'acid',
  onPick,
  onReset,
}: {
  current: number;
  total: number;
  tone?: Tone;
  onPick: (index: number) => void;
  onReset?: () => void;
}) {
  const atStart = current <= 0;
  const atEnd = current >= total - 1;
  const ghost = 'border-line bg-panel text-muted hover:border-faint hover:text-paper';
  const off = 'cursor-default border-line-soft bg-panel text-faint';
  const row = 'h-11 rounded-xl border px-5 text-[19px] font-semibold transition-colors duration-200';

  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => onPick(current - 1)} disabled={atStart} className={`${row} ${atStart ? off : ghost}`}>
        上一步
      </button>
      <button
        type="button"
        onClick={() => onPick(current + 1)}
        disabled={atEnd}
        className={`${row} ${atEnd ? off : TONE_SOLID[tone]}`}
      >
        下一步
      </button>
      <span className={`px-1 ${LABEL}`}>
        {pad2(current + 1)} / {pad2(total)}
      </span>
      {onReset && (
        <button type="button" onClick={onReset} className={`${row} ${ghost}`}>
          重來
        </button>
      )}
    </div>
  );
}
