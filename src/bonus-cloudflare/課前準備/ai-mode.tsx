import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { BTN, BTN_GHOST, BTN_OFF, LABEL, TONE_CARD, useCopy } from '../shared/kit';
import { Sticker } from '../shared/kit-ui';
import { OS_LABEL, type Os } from '../shared/os-store';
import { useMode, type Mode } from './mode-store';
import { toPlainText, type Block } from './prompts';

/* ══════════════════════════════════════════════════════════════
 * 〈課前準備〉第 5–10 頁的「交給 AI」：切換鈕、提示詞面板、輪播右下角的入口
 *
 *   ModeSwitch   上列的切換：自己一步一步裝 ／ 交給 AI 裝（mode-store，跨頁保留）
 *   AiSideHint   「自己裝」時放在 ShotCarousel 的 side（右欄最下面），一鍵切到提示詞
 *   AiPanel      「交給 AI」時取代整個步驟區：左邊是提示詞（看到的字＝複製的字），
 *                右邊是「必須用 Codex／Claude Code」、它會停下來請你做的事、做完之後
 *   PromptSection、AgentOnly  AiPanel 的兩塊，第 9 頁把輸入框留在左邊時單獨用
 *   AiCopy       複製鈕（第 10 頁的「交給 AI 檢查」也用這顆，那邊傳 tone="acid"）
 *   按鈕上一律不放 emoji（講師 2026-12-14）
 *   PromptBlock  提示詞的一段：文字／可以單獨辨認的指令（等寬字、淡底）／段落間距
 *   PromptBody   一串 PromptBlock：放不下就自動退一階字級（看到的字＝複製的字，不截斷、不捲動）
 *
 * 用色：只有 coral（必須用 Codex／Claude Code 的警告）。切換鈕的選中狀態與複製鈕用中性的
 * 深色膠囊（bg-paper ＋ text-ink），因為第 8–10 頁本來就各有兩支強調色，再加 acid 會變三支。
 * 第 10 頁「交給 AI 檢查」的複製鈕維持 acid（tone="acid"），那邊的兩支是 acid ＋ coral。
 * 浮水印：各頁的上列都留 pr-[220px]，這裡的元件都不碰根容器的右上角。
 * ══════════════════════════════════════════════════════════════ */

const PAGE = (n: number) => `#/bonus-cloudflare/setup?s=${n}`;

/** 中性的實心膠囊：近黑底、淺字（hover 換成 muted，不靠 opacity） */
const INK_SOLID = 'border-paper bg-paper text-ink';
const INK_BUTTON = `${INK_SOLID} hover:border-muted hover:bg-muted`;

const WHERE = 'ChatGPT App › Codex（Work in 選 This computer），或 Claude App › Code（環境選 Local）';

export function ModeSwitch({ labels = ['自己一步一步裝', '交給 AI 裝'] }: { labels?: [string, string] }) {
  const [mode, setMode] = useMode();
  const values: Mode[] = ['self', 'ai'];
  return (
    <div
      role="radiogroup"
      aria-label="裝法"
      className="inline-flex h-12 shrink-0 items-center gap-1 rounded-full border border-line bg-panel p-1"
    >
      {values.map((value, index) => {
        const on = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setMode(value)}
            className={`inline-flex h-10 items-center rounded-full border px-5 text-[19px] font-semibold whitespace-nowrap transition-colors duration-200 ${
              on ? INK_SOLID : 'border-transparent text-muted hover:text-paper'
            }`}
          >
            {labels[index]}
          </button>
        );
      })}
    </div>
  );
}

/** 「自己裝」時，輪播右欄最下面的入口：不想一步一步來，就整頁交給 AI */
export function AiSideHint({ what = '這一頁' }: { what?: string }) {
  const [, setMode] = useMode();
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel py-3 pr-3 pl-4">
      <Sticker name="codex-mode" size={56} alt="" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[19px] leading-snug font-semibold text-paper">不想一步一步來？</span>
        <span className="text-[17px] leading-snug text-muted">把{what}交給 Codex 或 Claude Code</span>
      </div>
      <button type="button" onClick={() => setMode('ai')} className={BTN_GHOST}>
        看提示詞
      </button>
    </div>
  );
}

/** 複製鈕：big 是標題列上那顆實心的；小的平常是中性，複製後才變實心 */
export function AiCopy({
  text,
  label = '複製',
  big = false,
  tone = 'ink',
}: {
  text: string;
  label?: string;
  big?: boolean;
  tone?: 'ink' | 'acid';
}) {
  const { status, copy } = useCopy(2000);
  const size = big ? 'h-12 px-6 text-[21px]' : 'h-10';
  if (text === '') {
    return (
      <button type="button" disabled className={`${BTN_OFF} ${size}`}>
        {label}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={`${BTN} ${size} ${
        status === 'copied' || big
          ? tone === 'acid'
            ? 'border-acid bg-acid text-on-accent hover:border-paper hover:bg-paper'
            : INK_BUTTON
          : 'border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift'
      }`}
    >
      {status === 'copied' ? '已複製' : status === 'failed' ? '請手動複製' : label}
    </button>
  );
}

/**
 * 句子裡用反引號標起來的指令（`node -v`）顯示成等寬字的小框，反引號本身不顯示。
 * Avenir Next 的兩個連字號會黏成一條（--version 看起來像 –version），學員照著打會打錯；
 * 複製出去的字保留反引號，那是 AI 最熟的「這是指令」寫法。
 */
function InlineCode({ text }: { text: string }) {
  return text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="mx-0.5 rounded bg-panel px-1 font-mono text-[0.92em] [font-variant-ligatures:none]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/**
 * 字級階梯：[字級, 行高]。第 5–10 頁都用 md，從 28px 起；sm 從 21px 起。
 * PromptBody 量到放不下就退一階，退到最後一階還放不下才算溢出（稽核會抓）。
 */
const FIT: Record<'md' | 'sm', readonly (readonly [number, number])[]> = {
  md: [
    [28, 42],
    [26, 39],
    [24, 36],
    [22, 33],
    [21, 31],
    [19, 28],
  ],
  sm: [
    [21, 31],
    [20, 29],
    [19, 28],
    [18, 26],
  ],
};

/** 字級與行高讀 PromptBody 設的 CSS 變數（--pf、--pl） */
const BLOCK_TEXT = 'text-[length:var(--pf)] leading-[var(--pl)]';

/** 提示詞的一段，要放在 PromptBody 裡（字級由它決定） */
export function PromptBlock({ block }: { block: Block }) {
  const text = BLOCK_TEXT;
  if (block.kind === 'gap') return <div className="h-[calc(var(--pl)*0.45)] shrink-0" aria-hidden="true" />;
  if (block.kind === 'cmd') {
    return (
      <p className={`my-0.5 rounded-md bg-panel px-2 font-mono ${text} break-all text-paper [font-variant-ligatures:none]`}>
        {block.text}
      </p>
    );
  }
  return (
    <p className={`${text} text-paper`}>
      <InlineCode text={block.text} />
    </p>
  );
}

/** 一串提示詞。className 要給它固定的高度（flex-1 ＋ min-h-0），它才量得出放不放得下 */
export function PromptBody({ blocks, size = 'md', className = '' }: { blocks: Block[]; size?: 'md' | 'sm'; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const plain = toPlainText(blocks);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      for (const [font, line] of FIT[size]) {
        el.style.setProperty('--pf', `${font}px`);
        el.style.setProperty('--pl', `${line}px`);
        if (el.scrollHeight <= el.clientHeight + 1) break;
      }
    };
    fit();
    /* 字型晚一步載入時，行寬會變，重量一次 */
    let alive = true;
    void document.fonts?.ready.then(() => alive && fit());
    return () => {
      alive = false;
    };
  }, [plain, size]);

  return (
    <div ref={ref} className={className}>
      {blocks.map((block, index) => (
        <PromptBlock key={index} block={block} />
      ))}
    </div>
  );
}

function PageLink({ page, children }: { page: number; children: ReactNode }) {
  return (
    <a
      href={PAGE(page)}
      className="font-semibold text-paper underline decoration-line decoration-2 underline-offset-4 hover:decoration-paper"
    >
      {children}
    </a>
  );
}

export interface Ask {
  icon: string;
  text: ReactNode;
}

/** 提示詞本體：標題列（標籤＋說明＋複製鈕）＋ 一段一段的提示詞。看到的字＝複製的字 */
export function PromptSection({
  os,
  title,
  blocks,
  className = '',
}: {
  os: Os;
  title: string;
  blocks: Block[];
  className?: string;
}) {
  const plain = toPlainText(blocks);
  return (
    <section className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line ${className}`}>
      <div className="flex h-16 shrink-0 items-center gap-4 border-b border-line bg-panel pr-3 pl-6">
        <span className={LABEL}>交給 AI 的提示詞</span>
        <span className="min-w-0 truncate text-[19px] text-muted">
          {title}（{OS_LABEL[os]}）
        </span>
        <span className="ml-auto">
          <AiCopy text={plain} label="複製提示詞" big />
        </span>
      </div>
      <PromptBody blocks={blocks} className="flex min-h-0 flex-1 flex-col bg-ink-soft px-7 py-5" />
    </section>
  );
}

/** coral 的警告卡：這些提示詞一定要貼給 Codex 或 Claude Code。compact 收緊上下留白（第 9 頁用） */
export function AgentOnly({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`flex shrink-0 flex-col gap-2 rounded-2xl px-6 ${compact ? 'py-3' : 'py-4'} ${TONE_CARD.coral}`}>
      <p className="text-[22px] leading-snug font-semibold text-paper">⚠ 必須貼到 Codex 或 Claude Code</p>
      <p className="text-[19px] leading-snug text-paper">
        {WHERE}。還沒裝？<PageLink page={10}>第 10 頁有下載連結</PageLink>
      </p>
    </section>
  );
}

/**
 * 「交給 AI」時的整塊內容。
 * 高度：放在各頁根容器（800）扣掉上列 48 ＋ gap 之後的 flex-1 裡，約 730。
 *   左：標題列 64 ＋ 提示詞（28px 起，框的高度跟著字，放不下自動縮）
 *   右（560）：警告 ＋ 停下來 ＋ 做完之後
 */
export function AiPanel({
  os,
  title,
  blocks,
  asks,
  after,
}: {
  os: Os;
  /** 標題列上的一句話，例如「用 nvm 裝 Node.js」 */
  title: string;
  blocks: Block[];
  /** 它會停下來請你做的事 */
  asks: Ask[];
  /** 做完之後 */
  after: ReactNode;
}) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_560px] gap-6">
      {/* 提示詞很短：框跟著字的高度，不撐滿整欄；太長時 max-h-full 卡住，PromptBody 自動縮字 */}
      <PromptSection os={os} title={title} blocks={blocks} className="max-h-full self-start" />

      <div className="flex min-h-0 flex-col gap-4">
        <AgentOnly />

        <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-panel px-6 py-4">
          <span className={LABEL}>它會停下來請你做</span>
          <ul className="flex flex-col gap-2">
            {asks.map((ask, index) => (
              <li key={index} className="flex gap-3 text-[19px] leading-snug text-paper">
                <span aria-hidden="true" className="shrink-0">
                  {ask.icon}
                </span>
                <span>{ask.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-2 rounded-2xl border border-line bg-panel px-6 py-4">
          <span className={LABEL}>做完之後</span>
          <div className="text-[19px] leading-snug text-paper">{after}</div>
        </section>
      </div>
    </div>
  );
}
