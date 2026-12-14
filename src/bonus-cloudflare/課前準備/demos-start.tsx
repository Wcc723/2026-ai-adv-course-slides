import type { ReactNode } from 'react';
import { TONE_CARD, TONE_SOLID } from '../shared/kit';
import {
  Callout,
  CheckMark,
  CrossMark,
  HexNum,
  Kbd,
  MockTag,
  OsSwitch,
  PointHere,
  Sticker,
  TermCmd,
  TermOut,
  TermWindow,
} from '../shared/kit-ui';
import { useOs, type Os } from '../shared/os-store';
import type { StickerName } from '../shared/stickers';
import { useMode, type Mode } from './mode-store';

/* ══════════════════════════════════════════════════════════════
 * 〈課前準備〉第 2–4 頁：開始之前
 *
 *   SetupOverviewDemo  第 2 頁 · 課前要完成的四件事（純大綱：四列 ＋ 開始前要有的東西）
 *   OpenTerminalDemo   第 3 頁 · 打開終端機（左：怎麼打開；右：打開後長這樣）
 *   TwoWaysDemo        第 4 頁 · 兩種裝法：一張概念圖（切換鈕 → 1 貼指令／2 請 AI 幫忙裝 → 裝好了）
 *
 * 講師回饋（2026-12-14）：字太多。每一頁只留「做什麼」與「會看到什麼」，不寫「為什麼」。
 * 同一天第二輪：按鈕上不放 emoji（第 4 頁的切換鈕、舊版的「🤖 Codex」「📋 複製」都拿掉了）。
 * 三頁都分 Mac／Windows：useOs() 讀整份共用的選擇，OsSwitch 放在左上（右上角留給公開版浮水印）。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源（查證日 2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * - 系統需求：Node.js 26 與 Wrangler 都要 macOS 13.5 以上；Wrangler 官方只列 Windows 11。
 * - 開終端機：Apple 繁中說明（Spotlight 打「終端機」）。Windows 照 Microsoft PowerShell 101：
 *   搜尋 powershell 會出現 Windows PowerShell、ISE 與兩者的 (x86) 版，要點第一個。
 *   「開頭有 PS 才是 PowerShell」的判斷法來自 Claude Code 的 terminal guide。
 * - 兩種裝法：只有 Codex（ChatGPT 桌面版切到 Codex、Work in 選 This computer，或終端機版 codex）
 *   與 Claude Code（Claude 桌面版 Code 分頁選 Local，或終端機版 claude）能在電腦上執行指令，
 *   所以第 4 頁標「必須用 Codex 或 Claude Code」；在哪裡開、App 下載連結在第 10 頁。
 *   sudo 密碼、Windows「使用者帳戶控制」的「是」、gh auth login 的瀏覽器授權都要學員自己做。
 * - 時間是經驗值，畫面上一律寫「約」。
 *
 * ──────────────────────────────────────────────────────────────
 * 待講師實測
 * ──────────────────────────────────────────────────────────────
 * - Spotlight、開始功能表、終端機開頭那一行是手繪示意（貼了 MockTag）。
 * - 第 4 頁「它問你，就按允許」：Codex／Claude Code 的允許鈕實際字樣依 App 版本而定。
 *
 * ──────────────────────────────────────────────────────────────
 * 用色（每頁兩支以內；OsSwitch 的 blue 不算在內容裡）
 * ──────────────────────────────────────────────────────────────
 *   第 2 頁  acid 號碼
 *   第 3 頁  acid 號碼、PointHere、選中的搜尋結果、終端機裡的狀態章；amber 提示條
 *   第 4 頁  acid 號碼、選中的那條路（卡片與連線）、終點的勾；coral「必須用 Codex 或 Claude Code」
 * 淡填色一律配 6px 左粗條（TONE_CARD）；終端機（bg-paper 深底）裡只放 ink 系的字，狀態用實心章。
 *
 * ──────────────────────────────────────────────────────────────
 * 高度預算：根容器 h-[800px] max-w-[1820px]（bare）＝ TopBar 48 ＋ gap 20 ＋ 內容 732
 * ──────────────────────────────────────────────────────────────
 * 各頁的細項寫在元件上方。沒有任何容器會捲動。
 * ══════════════════════════════════════════════════════════════ */

type ByOs<T> = Record<Os, T>;

/** 每頁最上面一列：左邊 Mac／Windows 切換 ＋ 一句導言。右邊 220px 留白給公開版浮水印 */
function TopBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-5 pr-[220px]">
      <OsSwitch />
      <p className="min-w-0 truncate text-[22px] text-muted">{children}</p>
    </div>
  );
}

/** 小膠囊：時間、頁碼 */
function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-line bg-ink-soft px-4 py-1 text-[19px] font-semibold whitespace-nowrap text-muted">
      {children}
    </span>
  );
}

/** 亮色表面上的行內指令 */
function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md border border-line-soft bg-ink-soft px-2 py-0.5 font-mono text-[21px] font-semibold text-paper">
      {children}
    </code>
  );
}

/** 面板標題：六角號碼 ＋ 一句 */
function PanelHead({ n, children }: { n: ReactNode; children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-4">
      <HexNum size={52}>{n}</HexNum>
      <h3 className="font-display text-[32px] leading-tight font-semibold text-paper">{children}</h3>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 2 頁 · SetupOverviewDemo — 課前要完成的四件事
 *
 * 純大綱：四列（號碼、標題、做完會看到什麼、時間與頁碼、貼紙），最下面一列「開始前要有」。
 *
 * 高度：內容 732 ＝ 四列 flex-1（(732 − 84 − 20 − 3 × 16) ÷ 4 ≈ 145）＋ gap 20 ＋ 準備列 84。
 * ══════════════════════════════════════════════════════════════ */

interface Task {
  n: number;
  title: string;
  /** 做完會看到什麼 */
  done: ReactNode;
  sticker: StickerName;
  time: string;
  pages: string;
}

const TASKS: Task[] = [
  {
    n: 1,
    title: '安裝 Node.js',
    done: (
      <>
        <Code>node -v</Code> 印出 v26.15.0
      </>
    ),
    sticker: 'node-install',
    time: '約 15 分鐘',
    pages: '第 5 頁',
  },
  {
    n: 2,
    title: '安裝 Git 與 GitHub CLI，並登入',
    done: (
      <>
        <Code>gh auth status</Code> 顯示 Logged in
      </>
    ),
    sticker: 'login-pass',
    time: '約 20 分鐘',
    pages: '第 6–9 頁',
  },
  {
    n: 3,
    title: '驗證有沒有裝好',
    done: '第 10 頁顯示「全部通過」',
    sticker: 'website-inspection',
    time: '約 5 分鐘',
    pages: '第 10 頁',
  },
  {
    n: 4,
    title: '申請 Cloudflare 帳號',
    done: 'Email 顯示「已驗證」',
    sticker: 'cf-cloud',
    time: '約 10 分鐘',
    pages: '第 11–12 頁',
  },
];

const NEEDS: ByOs<string[]> = {
  mac: ['💻 macOS 13.5 以上', '🔑 電腦開機密碼', '🐙 GitHub 帳號', '✉️ 收得到信的 Email'],
  win: ['💻 Windows 11', '🛡️ 電腦管理員權限', '🐙 GitHub 帳號', '✉️ 收得到信的 Email'],
};

export function SetupOverviewDemo() {
  const [os] = useOs();

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <TopBar>照順序做完，共約 50 分鐘。</TopBar>

      <ol className="flex min-h-0 flex-1 flex-col gap-4">
        {TASKS.map((task) => (
          <li key={task.n} className="flex min-h-0 flex-1 items-center gap-7 rounded-2xl border border-line bg-panel px-8">
            <HexNum n={task.n} size={72} />
            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <h3 className="font-display text-[34px] leading-tight font-semibold text-paper">{task.title}</h3>
              <p className="flex items-center gap-2 text-[22px] leading-snug text-paper">
                <span className="font-semibold text-muted">做完：</span>
                {task.done}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <Pill>⏱ {task.time}</Pill>
              <Pill>📄 {task.pages}</Pill>
            </div>
            <Sticker name={task.sticker} size={100} alt="" />
          </li>
        ))}
      </ol>

      <div className="flex h-[84px] shrink-0 items-center gap-4 rounded-2xl border border-line bg-panel px-8">
        <span className="mr-2 text-[22px] font-semibold text-paper">開始前要有</span>
        {NEEDS[os].map((item) => (
          <span
            key={item}
            className="inline-flex h-12 items-center rounded-full border border-line bg-ink-soft px-5 text-[21px] font-semibold whitespace-nowrap text-paper"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 3 頁 · OpenTerminalDemo — 打開終端機
 *
 * 左：怎麼打開（按哪幾個鍵 ＋ 搜尋畫面示意）。右：打開後長這樣（終端機示意 ＋ 一條提示）。
 * 兩邊的內容在標題下方垂直置中。
 *
 * 高度：內容 732。兩欄 py-8：標題 52 ＋ gap 24 ＋ 內容區 ≈ 590
 *   左（Windows 最高）：按鍵 40 ＋ 28 ＋ 標籤 28 ＋ 8 ＋ 搜尋框 72 ＋ 4 × 64 ≈ 432
 *   右：標籤 28 ＋ 8 ＋ 終端機 280 ＋ 24 ＋ 提示條 ≈ 60 ≈ 400
 * ══════════════════════════════════════════════════════════════ */

export function OpenTerminalDemo() {
  const [os] = useOs();

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <TopBar>照左邊打開，看到右邊這行就對了。</TopBar>

      <div key={os} className="slide-enter grid min-h-0 flex-1 grid-cols-2 gap-6">
        <section className="flex min-h-0 flex-col gap-6 rounded-2xl border border-line bg-panel px-9 py-8">
          <PanelHead n={1}>怎麼打開</PanelHead>
          <div className="flex min-h-0 flex-1 flex-col justify-center gap-7">{os === 'mac' ? <OpenMac /> : <OpenWin />}</div>
        </section>

        <section className="flex min-h-0 flex-col gap-6 rounded-2xl border border-line bg-panel px-9 py-8">
          <PanelHead n={2}>打開後長這樣</PanelHead>
          <div className="flex min-h-0 flex-1 flex-col justify-center gap-6">
            <PromptView os={os} />
          </div>
        </section>
      </div>
    </div>
  );
}

/** 按哪幾個鍵 */
function KeysLine({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 text-[24px] text-paper">{children}</div>;
}

/** 終端機的小圖示。深底上只放 ink 系的字 */
function TermIcon({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span
      className={`grid shrink-0 place-items-center bg-paper font-mono font-bold text-ink ${
        size === 'md' ? 'size-14 rounded-xl text-[20px]' : 'size-10 rounded-lg text-[15px]'
      }`}
    >
      &gt;_
    </span>
  );
}

function SearchIcon({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-muted)"
      strokeWidth={2.4}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function OpenMac() {
  return (
    <>
      <KeysLine>
        <span>同時按</span>
        <Kbd>⌘ command</Kbd>
        <span>＋</span>
        <Kbd>空白鍵</Kbd>
        <span>→ 打「終端機」→ 按</span>
        <Kbd>return</Kbd>
      </KeysLine>

      <div className="flex flex-col gap-2">
        <MockTag className="self-end">✏️ 示意畫面（Spotlight）</MockTag>
        <div className="overflow-hidden rounded-[22px] border border-line bg-ink">
          <div className="flex h-[96px] items-center gap-4 border-b border-line-soft px-7">
            <SearchIcon size={34} />
            <span className="text-[36px] text-paper">終端機</span>
            <span className="h-10 w-0.5 animate-pulse bg-paper" />
          </div>
          <div className={`flex items-center gap-4 px-6 py-5 ${TONE_CARD.acid}`}>
            <TermIcon />
            <span className="text-[26px] font-semibold text-paper">終端機</span>
            <span className="ml-auto">
              <PointHere label="按 return 打開" />
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

const WIN_RESULTS = ['Windows PowerShell', 'Windows PowerShell ISE', 'Windows PowerShell (x86)', 'Windows PowerShell ISE (x86)'];

function OpenWin() {
  return (
    <>
      <KeysLine>
        <span>按</span>
        <Kbd>⊞ Win</Kbd>
        <span>→ 打 powershell → 點「Windows PowerShell」</span>
      </KeysLine>

      <div className="flex flex-col gap-2">
        <MockTag className="self-end">✏️ 示意畫面（開始功能表的搜尋）</MockTag>
        <div className="overflow-hidden rounded-xl border border-line bg-ink">
          <div className="flex h-[72px] items-center gap-4 border-b border-line-soft px-6">
            <SearchIcon />
            <span className="font-mono text-[26px] text-paper">powershell</span>
            <span className="h-8 w-0.5 animate-pulse bg-paper" />
          </div>
          {WIN_RESULTS.map((name, i) => {
            const on = i === 0;
            return (
              <div
                key={name}
                className={`flex h-16 items-center gap-4 px-6 ${on ? TONE_CARD.acid : 'border-t border-line-soft'}`}
              >
                <TermIcon size="sm" />
                <span className={`text-[22px] ${on ? 'font-semibold text-paper' : 'text-faint'}`}>{name}</span>
                <span className="ml-auto flex items-center gap-2">
                  {on ? (
                    <PointHere label="點這個" />
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[18px] font-semibold text-faint">
                      <CrossMark size={16} />
                      不是這個
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** 打開後的終端機：開頭一行 ＋ 提示字元 ＋ 游標 */
function PromptView({ os }: { os: Os }) {
  const mac = os === 'mac';
  return (
    <>
      <div className="flex flex-col gap-2">
        <MockTag className="self-end" />
        <TermWindow os={os} className="h-[280px]" bodyClassName="py-5">
          <div className="text-[20px] text-line">{mac ? 'Last login: Mon Dec 14 09:41:22 on ttys000' : 'Windows PowerShell'}</div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="flex items-center text-[36px] leading-[48px] font-semibold text-ink">
              {mac ? 'you@MacBook-Air ~ %' : 'PS C:\\Users\\you>'}
              <span className="ml-2 inline-block h-[36px] w-[18px] animate-pulse bg-ink" />
            </span>
            <span
              className={`inline-flex items-center rounded-lg border px-3 py-1 font-sans text-[20px] font-semibold ${TONE_SOLID.acid}`}
            >
              ← 看到這行就開好了
            </span>
          </div>
        </TermWindow>
      </div>

      {mac ? (
        <Callout>
          <span className="text-[22px]">you@MacBook-Air 會是你的名字；後面的頁面簡寫成 ~ %</span>
        </Callout>
      ) : (
        <Callout icon="⚠️">
          <span className="text-[22px]">開頭沒有 PS → 開錯了，關掉照左邊重開</span>
        </Callout>
      )}
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 4 頁 · TwoWaysDemo — 兩種裝法：自己貼，或交給 AI
 *
 * 講師回饋（2026-12-14）：這頁字太多，改成一張概念圖。由上往下讀：
 *
 *                  [ 自己一步一步裝 | 交給 AI 裝 ]        第 5–10 頁上方那顆切換
 *                    ┌─────┘          └─────┐
 *     1 貼指令                          2 請 AI 幫忙裝（必須用 Codex 或 Claude Code）
 *       複製指令                          複製提示詞
 *       貼到終端機／PowerShell ⌘V         貼到 Codex 或 Claude Code ⌘V
 *       按 return／Enter                  它問你，就按允許
 *                                         要自己來：輸入密碼、系統視窗按「是／安裝」、gh auth login
 *                    └─────┐          ┌─────┘
 *                    [ ✓ 裝好了   ~ % node -v ／ v26.15.0 ]
 *
 * 切換膠囊是真的：跟第 5–10 頁的 ModeSwitch 共用 mode-store，在這裡選了，那幾頁就停在這條路。
 * 外觀照 ModeSwitch（中性底，選中的那格是深色實心），放大成概念圖的起點；按鈕上不放 emoji。
 * 選中的那條路：卡片換成 acid 的淡底 ＋ 6px 左粗條，連線換成 acid 粗線。沒選中的維持中性，字的對比不變。
 * 舊版的步驟清單、在哪裡開 Codex／Claude Code、示意終端機、「這三件要自己來」卡片都拿掉
 * （App 下載連結在第 10 頁）。
 *
 * 版面寫死像素，因為連線的 SVG 要跟方塊對齊（bare 根容器 max-w-[1820px]，舞台上剛好 1820）：
 *   切換膠囊：兩格各 260、中間 6 → 兩格中心 x = 777、1043
 *   兩張卡片：各 860、中間 100 → 中心 x = 430、1390
 *   終點：寬 760 置中 → 中心 x = 910
 * 高度：內容 732 ＝ 膠囊 66 ＋ 分岔 48 ＋ 卡片 486 ＋ 匯合 48 ＋ 終點 84
 *   卡片（py-6，內 ≈ 436）：標題 72 ＋ 20 ＋ 節點（3 × 76 ＋ 2 × 24 ＝ 276）＋ 16 ＋ 小字一行 ≈ 30 ≈ 414
 * ══════════════════════════════════════════════════════════════ */

const FLOW_W = 1820;
const SEG_W = 260;
const SEG_GAP = 6;
const CARD_W = 860;
const END_W = 760;
const WIRE_H = 48;

const MODES: Mode[] = ['self', 'ai'];
const SWITCH_LABEL: Record<Mode, string> = { self: '自己一步一步裝', ai: '交給 AI 裝' };

/** 膠囊兩格的中心、兩張卡片的中心、終點的中心（x，舞台像素） */
const SEG_X: Record<Mode, number> = {
  self: FLOW_W / 2 - SEG_GAP / 2 - SEG_W / 2,
  ai: FLOW_W / 2 + SEG_GAP / 2 + SEG_W / 2,
};
const CARD_X: Record<Mode, number> = { self: CARD_W / 2, ai: FLOW_W - CARD_W / 2 };
const END_X = FLOW_W / 2;

export function TwoWaysDemo() {
  const [os] = useOs();
  const [mode, setMode] = useMode();
  const mac = os === 'mac';

  const paste = (
    <>
      <Kbd>{mac ? '⌘' : 'Ctrl'}</Kbd>
      <Kbd>V</Kbd>
    </>
  );

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <TopBar>第 5–10 頁上方都有這顆切換。選一條就好，拿不定主意就選 1。</TopBar>

      <div className="flex min-h-0 flex-1 flex-col" style={{ width: FLOW_W }}>
        <div className="flex shrink-0 justify-center">
          <PathSwitch mode={mode} onPick={setMode} />
        </div>

        <WireStrip
          wires={MODES.map((m) => ({ d: elbow(SEG_X[m], CARD_X[m]), on: m === mode }))}
          heads={MODES.map((m) => ({ x: CARD_X[m], on: m === mode }))}
        />

        <div className="flex min-h-0 flex-1 justify-between">
          <PathCard
            on={mode === 'self'}
            n={1}
            title="貼指令"
            sticker="terminal-tools"
            steps={[
              '複製指令',
              <>
                {mac ? '貼到終端機' : '貼到 PowerShell'}
                {paste}
              </>,
              <>
                按<Kbd>{mac ? 'return' : 'Enter'}</Kbd>
              </>,
            ]}
          />
          <PathCard
            on={mode === 'ai'}
            n={2}
            title="請 AI 幫忙裝"
            sticker="codex-mode"
            tag={
              <span
                className={`ml-auto inline-flex h-11 items-center rounded-lg px-4 text-[20px] font-semibold whitespace-nowrap text-paper ${TONE_CARD.coral}`}
              >
                必須用 Codex 或 Claude Code
              </span>
            }
            steps={[
              '複製提示詞',
              <>
                貼到 Codex 或 Claude Code
                {paste}
              </>,
              '它問你，就按允許',
            ]}
            foot={
              <p className="text-[20px] leading-snug text-muted">
                <span className="font-semibold text-paper">要自己來：</span>
                輸入密碼、系統視窗按「是／安裝」、
                <code className="font-mono font-semibold text-paper [font-variant-ligatures:none]">gh auth login</code> 授權
              </p>
            }
          />
        </div>

        <WireStrip wires={MODES.map((m) => ({ d: elbow(CARD_X[m], END_X), on: m === mode }))} heads={[{ x: END_X, on: true }]} />

        <Finish os={os} />
      </div>
    </div>
  );
}

/** 概念圖的起點：外觀照 ai-mode.tsx 的 ModeSwitch，放大；跟它共用 mode-store */
function PathSwitch({ mode, onPick }: { mode: Mode; onPick: (next: Mode) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="裝法"
      className="inline-flex shrink-0 items-center rounded-full border border-line bg-panel p-1.5"
      style={{ gap: SEG_GAP }}
    >
      {MODES.map((m) => {
        const on = m === mode;
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onPick(m)}
            style={{ width: SEG_W }}
            className={`inline-flex h-[52px] items-center justify-center rounded-full border text-[24px] font-semibold whitespace-nowrap transition-colors duration-200 ${
              on ? 'border-paper bg-paper text-ink' : 'border-transparent text-muted hover:text-paper'
            }`}
          >
            {SWITCH_LABEL[m]}
          </button>
        );
      })}
    </div>
  );
}

/** 直角轉彎的線：(x1, 0) 往下到 y = 22，橫移到 x2，再往下接箭頭。轉角是半徑 12 的圓角 */
function elbow(x1: number, x2: number) {
  const mid = 22;
  const r = 12;
  const end = WIRE_H - 12;
  const dir = x2 > x1 ? 1 : -1;
  return `M${x1} 0 V${mid - r} Q${x1} ${mid} ${x1 + dir * r} ${mid} H${x2 - dir * r} Q${x2} ${mid} ${x2} ${mid + r} V${end}`;
}

/** 一條連線帶：選中的那條用 acid 粗線、畫在最上面；箭頭尖端在帶子的最下緣 */
function WireStrip({ wires, heads }: { wires: { d: string; on: boolean }[]; heads: { x: number; on: boolean }[] }) {
  const ordered = [...wires].sort((a, b) => Number(a.on) - Number(b.on));
  const color = (on: boolean) => (on ? 'var(--color-acid)' : 'var(--color-faint)');
  return (
    <svg width={FLOW_W} height={WIRE_H} viewBox={`0 0 ${FLOW_W} ${WIRE_H}`} className="shrink-0" aria-hidden="true">
      {ordered.map(({ d, on }) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={color(on)}
          strokeWidth={on ? 4 : 2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {heads.map(({ x, on }) => (
        <path key={x} d={`M${x - 10} ${WIRE_H - 13} L${x + 10} ${WIRE_H - 13} L${x} ${WIRE_H} Z`} fill={color(on)} />
      ))}
    </svg>
  );
}

/** 節點之間往下的小箭頭 */
function DownArrow() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" className="mx-auto shrink-0" aria-hidden="true">
      <path d="M12 2 V19" stroke="var(--color-faint)" strokeWidth={2.5} strokeLinecap="round" />
      <path
        d="M6 13 L12 20 L18 13"
        fill="none"
        stroke="var(--color-faint)"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 一條路：號碼 ＋ 名稱（＋ 標籤）、三個節點 ＋ 貼紙、（最下面一行小字） */
function PathCard({
  on,
  n,
  title,
  sticker,
  tag,
  steps,
  foot,
}: {
  on: boolean;
  n: number;
  title: string;
  sticker: StickerName;
  tag?: ReactNode;
  steps: ReactNode[];
  foot?: ReactNode;
}) {
  return (
    <section
      style={{ width: CARD_W }}
      className={`flex min-h-0 flex-col rounded-2xl px-8 py-6 transition-colors duration-200 ${
        on ? TONE_CARD.acid : 'border border-l-[6px] border-line border-l-line bg-panel'
      }`}
    >
      <div className="flex h-[72px] shrink-0 items-center gap-4">
        <HexNum size={56}>{n}</HexNum>
        <h3 className="font-display text-[36px] leading-tight font-semibold text-paper">{title}</h3>
        {tag}
      </div>

      <div className="mt-5 flex shrink-0 items-center gap-8">
        <ol className="flex min-w-0 flex-1 flex-col">
          {steps.map((step, i) => (
            <li key={i} className="flex flex-col">
              {i > 0 && <DownArrow />}
              <div className="flex h-[76px] items-center justify-center gap-3 rounded-xl border border-line bg-panel px-6 text-[26px] font-semibold whitespace-nowrap text-paper">
                {step}
              </div>
            </li>
          ))}
        </ol>
        <Sticker name={sticker} size={150} alt="" />
      </div>

      {foot && <div className="mt-auto pt-4">{foot}</div>}
    </section>
  );
}

/** 兩條路匯到同一個終點：node -v 印出版本號 */
function Finish({ os }: { os: Os }) {
  return (
    <div className="flex h-[84px] shrink-0 justify-center">
      <div style={{ width: END_W }} className="flex items-center gap-5 rounded-2xl border border-line bg-panel pr-3 pl-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-acid text-on-accent">
          <CheckMark size={26} />
        </span>
        <span className="font-display text-[32px] font-semibold text-paper">裝好了</span>
        <div className="ml-auto w-[400px] rounded-xl bg-paper px-5 py-1.5 font-mono text-[19px] leading-[26px] text-ink [font-variant-ligatures:none]">
          <TermCmd os={os}>node -v</TermCmd>
          <TermOut>v26.15.0</TermOut>
        </div>
      </div>
    </div>
  );
}
