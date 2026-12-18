import { useState, type ReactNode } from 'react';
import { BTN, BTN_GHOST, BTN_MAIN, BTN_OFF, LABEL, TERM_BTN, TONE_CARD, TONE_SOLID, usePlayer, useTyper } from '../shared/kit';
import {
  Callout,
  CheckMark,
  CopyButton,
  CopyRow,
  HexNum,
  MockTag,
  OsSwitch,
  PointHere,
  StepControls,
  Sticker,
  StickerDisc,
  TermWindow,
} from '../shared/kit-ui';
import { useOs, type Os } from '../shared/os-store';
import type { StickerName } from '../shared/stickers';

/* ══════════════════════════════════════════════════════════════
 * 第四站：接下來會用到的工具（第 27、28 頁）
 *
 *   ToolsDemo            接下來會用到的工具：Wrangler／D1／R2／Google GCP 四個頁籤（第 27 頁）
 *   WranglerInstallDemo  安裝 Wrangler CLI：五個步驟，學員只要貼一段話、按一次 Authorize（第 28 頁）
 *
 * 來源：六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 demos-tools.tsx（第 6、7 頁，
 * 2026-10-13 查證），移植規格見 research/source-deck2.md 第 6、7 頁、§3.5、§4、§5、§10。
 *
 * ──────────────────────────────────────────────────────────────
 * 相對來源改了什麼
 * ──────────────────────────────────────────────────────────────
 * - 情境換成一般個人：D1 的建表例子從「會議室預約」改成團購訂餐（orders：品項、數量、
 *   訂購人）；「同事打開網址」→「朋友打開網址」；R2 照片換成朋友聚餐／生日派對／週末出遊
 *   （friends-dinner.jpg、birthday-party.jpg、weekend-trip.jpg），bucket 改 my-photos。
 * - Google：目標對象「內部（只有 @hexschool.com）」→「外部」：用自己的 Google 帳號就能建，
 *   誰能登入由 Worker 的允許名單決定。Google 的「已授權的 JavaScript 來源」在畫面上叫
 *   「網址白名單」，Worker 的 email 名單叫「允許名單」，兩個名字刻意分開。
 * - 「貼給 Codex」→「貼給 Codex 或 Claude Code」：要能在電腦上執行指令的 AI，聊天視窗版的
 *   ChatGPT／Claude 碰不到你的電腦。「Codex 停下來問你」改成泛稱「AI 停下來問你」。
 * - 只有 macOS 的終端機補上 Windows：OsSwitch（跟整份簡報共用同一個值）＋ TermWindow 的 os；
 *   專案資料夾的提示字元 Mac `~/my-app %`、Windows `PS C:\Users\you\my-app>`。
 *   授權頁的假瀏覽器也跟著換（Mac 左上三顆點、Windows 右上 — ☐ ✕）。
 *   第 2 步（AI 安裝）在 Windows 多一條 PowerShell 執行原則的補充。
 * - Node 版本：「Node.js 22 以上，上次裝的 24 可以」→「22.19 以上，課前裝的 Node.js 26 可以」；
 *   Wrangler 版本畫面上寫 4.173.x。whoami 與授權頁的 email 改 you@example.com。
 * - 樣式翻成本 repo 的 technical-editorial：pop 色、硬邊陰影、bg-dots、HexBadge、歪貼都拿掉；
 *   終端機用 kit-ui 的 TermWindow（bg-paper 近黑底板，裡面只放 ink／ink-soft／line 的字）；
 *   被點名＝TONE_CARD（淡底 ＋ 6px 左粗條）或 TONE_SOLID。
 *   強調色每頁收在兩支：第 27 頁 acid（選中、按鈕、剛加的那一筆）＋ teal（成功、在名單上）；
 *   第 28 頁 acid ＋ blue（blue 本來就是 Mac／Windows 切換與「Windows 補充」的顏色，
 *   Cloudflare 授權頁的 Authorize 按鈕也是藍色）。失敗狀態用實心墨色章 ＋ ✗，不再加第三支。
 * - 公開版浮水印在舞台右上角：兩頁根容器的右上 200×48 都留空（OsSwitch 放在左上）。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容出處（2026-12-13 查證）
 * ──────────────────────────────────────────────────────────────
 * - Wrangler 4.173.1（npm latest），engines 要求 Node.js ≥ 22.19.0；Node.js 26 LTS 是 v26.15.0。
 *   install-and-update（npm i -D wrangler@latest、裝在專案裡、npx wrangler --version）、
 *   commands/general/#login（會自己開瀏覽器，網址也可以手動貼過去）。
 * - 終端機的英文字樣沿用來源（照 wrangler 4.149 原始碼）：Attempting to login via OAuth...、
 *   Opening a link in your default browser: …、Successfully logged in.、whoami 的 Getting User
 *   settings... ／ You are logged in with an OAuth Token…、d1 create 與 r2 bucket create 的 ✅ 那行。
 *   region、帳號 ID 是示意；npm i 與 deploy 的輸出沒有查證，只用 # 註解帶過。
 *   whoami 的 Account Name 寫「you@example.com's Account」：Cloudflare 個人帳號預設叫
 *   「<email>'s Account」。Credentials 的路徑 Mac／Windows 不一樣，所以只寫「…」。
 * - 授權頁字樣沿用來源（fundamentals/oauth/authorizing-an-application/ 與 2026-08-22 changelog）；
 *   照任務指定，帳號那一格寫「你的 Cloudflare 帳號」。整塊標示意。
 * - D1 免費額度（d1/platform/limits、d1/platform/pricing）：每個帳號 10 個資料庫、每個 500 MB、
 *   每天寫 10 萬列、讀 500 萬列，00:00 UTC（台灣 08:00）重算 —— 2026-12-13 重查過，數字沒變。
 * - R2（r2/pricing、r2/buckets/create-buckets）：每月 10 GB-month、出流量免費；名稱只能
 *   小寫英文、數字、連字號，3–63 字。文件沒有改名的方法，所以寫「沒有改名功能」，不寫「不能改名」。
 * - Google：「已授權的 JavaScript 來源」照課程截圖上的中文；網址不在名單上是 origin_mismatch；
 *   Sign in with Google 只需要 client_id。外部＋測試中＋只用登入資訊時，任何 Google 帳號都登得進來
 *   （support.google.com/cloud/answer/15549945），所以把關的是 Worker 的允許名單。
 * - workers.dev 網址用「my-app.你的帳號.workers.dev」，授權來源三個跟第 35 頁同一組。
 *
 * ──────────────────────────────────────────────────────────────
 * 待講師實測
 * ──────────────────────────────────────────────────────────────
 * - Codex／Claude Code 會不會先停下來問「可以執行嗎」要看權限模式，畫面沒有實測，
 *   所以只用自己的話說「可能會問」，不畫成它們的對話框。
 * - Windows：AI 跑 npm／npx 時會不會撞到 PowerShell 執行原則（npm.ps1「已停用指令碼執行」）、
 *   Set-ExecutionPolicy 會不會跳出確認（寫成「問你就輸入 Y」）都沒在 Windows 上實測。
 * - 按 Cancel 之後會不會真的走到 Wrangler Authorization Denied 那一頁是推論；
 *   授權成功頁下方「Build with your favorite AI agent」沿用來源的描述，沒有重新截圖。
 * - wrangler 4.173 的 login／whoami 輸出字樣是否跟 4.149 一樣（沒有逐字重跑）。
 *
 * 兩頁都是 bare 的 demo，根容器 `h-[800px] w-full max-w-[1820px]`，不能捲動。
 * ══════════════════════════════════════════════════════════════ */

/* ── 共用零件 ───────────────────────────────────────────── */

/** 等寬字：關掉連字，不然 :// 會被字型黏成一個符號 */
const MONO = 'font-mono [font-variant-ligatures:none]';

/** 專案資料夾裡的提示字元（kit 的 PROMPT 是家目錄，這兩頁是在 my-app 裡跑） */
const APP_PROMPT: Record<Os, string> = {
  mac: '~/my-app %',
  win: 'PS C:\\Users\\you\\my-app>',
};

/** 中性的實心墨色章：失敗、「一定會有」、「你」。不佔強調色的名額 */
const INK_SOLID = 'border-paper bg-paper text-on-accent';

interface Fact {
  big: string;
  small: string;
}

/** 底部三張數字卡 */
function Facts({ items }: { items: readonly Fact[] }) {
  return (
    <div className="grid shrink-0 grid-cols-3 gap-3">
      {items.map((fact) => (
        <div key={fact.big} className="flex flex-col gap-0.5 rounded-xl border border-line bg-panel-lift px-4 py-2">
          <span className="font-display text-[24px] leading-[32px] font-semibold text-paper">{fact.big}</span>
          <span className="text-[17px] leading-[23px] text-muted">{fact.small}</span>
        </div>
      ))}
    </div>
  );
}

/** 二選一的切換鈕。選中的是實心 acid，不靠淡色分辨 */
function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly { id: T; text: string }[];
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex h-11 shrink-0 items-center gap-1 rounded-full border border-line bg-panel p-1"
    >
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.id)}
            className={`h-9 rounded-full border px-4 text-[18px] font-semibold whitespace-nowrap transition-colors duration-200 ${
              on ? TONE_SOLID.acid : 'border-transparent text-muted hover:text-paper'
            }`}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}

/** 一個小小的 ✓ 實心圓（teal） */
function OkDot() {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal text-on-accent">
      <CheckMark size={14} />
    </span>
  );
}

/* ── 終端機 ─────────────────────────────────────────────── */

type TermLine = { k: 'out' | 'ok' | 'link' | 'note'; t: string } | { k: 'table'; rows: readonly (readonly [string, string])[] };

/**
 * TermWindow 是近黑的 bg-paper，裡面只能放 ink 系的字（強調色字在近黑上掉到 3:1 以下）。
 * note 是我們加的 # 註解（不是終端機印的字），用 sans ＋ line 色跟真的輸出分開（line 在這塊底上 8.4:1）。
 */
const LINE_CLASS = {
  out: 'text-ink-soft',
  ok: 'font-semibold text-ink',
  link: 'text-ink underline decoration-ink/45 underline-offset-4',
  note: 'font-sans text-line',
} as const;

/** 一行指令：專案資料夾的提示字元 ＋ 指令 */
function AppCmd({ os, cmd, cursor = false }: { os: Os; cmd: string; cursor?: boolean }) {
  return (
    <div className="whitespace-pre-wrap [overflow-wrap:anywhere]">
      <span className="text-line">{APP_PROMPT[os]}</span> <span className="font-semibold text-ink">{cmd}</span>
      {cursor && <span className="ml-0.5 inline-block h-[19px] w-[10px] animate-pulse bg-ink align-middle" />}
    </div>
  );
}

function TermLineView({ line }: { line: TermLine }) {
  if (line.k === 'table') {
    return (
      <div className="my-1 grid w-fit grid-cols-[auto_auto] border border-ink/40">
        {line.rows.map((row, index) =>
          row.map((cell, col) => (
            <span
              key={`${index}-${col}`}
              className={`px-3 ${col === 0 ? 'border-r border-ink/40' : ''} ${
                index === 0 ? 'border-b border-ink/40 text-ink-soft' : 'text-ink'
              }`}
            >
              {cell}
            </span>
          )),
        )}
      </div>
    );
  }
  return <div className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${LINE_CLASS[line.k]}`}>{line.t}</div>;
}

/** 終端機標題列上的主要按鈕（深底用）：實心 acid ＋ 挖空字 */
const RUN_BTN =
  'inline-flex h-8 items-center gap-1.5 rounded-full border border-acid bg-acid px-3.5 text-[16px] font-semibold text-on-accent transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper';

/** 句子裡的指令、網址不要從中間折行（npm i -D ／ wrangler@latest 斷在兩行很難讀） */
const CMD_PATTERN =
  /(npm i -D wrangler@latest|npx wrangler \w+|node -v|npm、npx wrangler|Claude Code|you@example\.com|https:\/\/dash\.cloudflare\.com\/oauth2\/auth|Successfully logged in\.)/;

function KeepCommands({ text }: { text: string }) {
  return text.split(CMD_PATTERN).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/* ══════════════════════════════════════════════════════════════
 * ToolsDemo — 接下來會用到的工具（第 27 頁）
 * ══════════════════════════════════════════════════════════════ */

type ToolId = 'wrangler' | 'd1' | 'r2' | 'gcp';

interface Tool {
  id: ToolId;
  sticker: StickerName;
  title: string;
  sub: string;
  chip: string;
  headline: string;
  lead: string;
  source: string;
}

const TOOLS: readonly Tool[] = [
  {
    id: 'wrangler',
    sticker: 'wrangler-cli',
    title: 'Wrangler CLI',
    sub: 'Cloudflare 的遙控器',
    chip: '請 AI 幫你裝',
    headline: 'Wrangler CLI：Cloudflare 的遙控器',
    lead: 'CLI 就是「打字下指令」的工具：在終端機打一行字，就能建資料庫、建 R2、部署網站，不用到後台一頁一頁點。',
    source: '指令與輸出照 Cloudflare 官方文件與 Wrangler 4.173（2026-12）；終端機畫面是示意',
  },
  {
    id: 'd1',
    sticker: 'database',
    title: 'D1',
    sub: '當作資料庫的地方',
    chip: '必做',
    headline: 'D1：當作資料庫的地方',
    lead: '前面講過：一列一筆，像試算表。這次多一件事：AI 會先寫一份「建表說明書」（migration），再用 Wrangler 照著把表建出來。',
    source: '免費額度出處：Cloudflare D1 官方文件（限制與定價頁，Workers 免費方案），以官網當下公告為準 · 2026-12',
  },
  {
    id: 'r2',
    sticker: 'r2-bucket',
    title: 'R2',
    sub: '放照片、檔案的地方',
    chip: '選做・要付款方式',
    headline: 'R2：放照片、檔案的地方',
    lead: '照片、PDF 這種一整個檔案放 R2；D1 那一列只記下檔名，像相簿的目錄。',
    source: '出處：Cloudflare R2 官方文件（定價、建立 bucket）與後台的開通頁，以官網當下公告為準 · 2026-12',
  },
  {
    id: 'gcp',
    sticker: 'login-pass',
    title: 'Google GCP',
    sub: '負責登入驗證',
    chip: '步驟最多',
    headline: 'Google GCP：跟 Google 申請一組 Client ID',
    lead: 'GCP 是 Google 的雲端後台。申請一組 Client ID，Google 才知道「是哪個網站在請人登入」。步驟比較多，第五站用截圖一步步做。',
    source: '出處：Google Identity 與 Google Cloud 說明文件、課程的 GCP 截圖 · 2026-12；流程是示意',
  },
];

export function ToolsDemo() {
  const [activeId, setActiveId] = useState<ToolId>('wrangler');
  const active = TOOLS.find((tool) => tool.id === activeId) ?? TOOLS[0];

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-3">
      {/* 上：Mac／Windows 切換放左上 —— 右上角留給公開版的浮水印 */}
      <div className="flex h-12 shrink-0 items-center gap-4">
        <OsSwitch />
        <span className="text-[19px] text-muted">終端機畫面跟著你選的電腦換，指令兩邊一模一樣</span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 左：直式頁籤。選中的往右多伸 1px、右框換成面板色，跟右邊的面板接成一張 */}
        <nav aria-label="接下來會用到的四個工具" className="relative z-10 flex w-[380px] shrink-0 flex-col gap-3 py-5">
          {TOOLS.map((tool) => {
            const on = tool.id === activeId;
            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveId(tool.id)}
                className={`flex min-h-0 flex-1 items-center gap-4 rounded-l-2xl border border-l-[6px] px-4 text-left transition-colors duration-200 ${
                  on
                    ? '-mr-px border-line border-r-panel border-l-acid bg-panel'
                    : 'mr-3 border-line-soft bg-ink-soft hover:border-line'
                }`}
              >
                <StickerDisc name={tool.sticker} size={80} tone={on ? 'acid' : undefined} />
                <span className="flex min-w-0 flex-col items-start gap-1.5">
                  <span className="font-display text-[28px] leading-none font-semibold text-paper">{tool.title}</span>
                  <span className={`text-[19px] leading-[26px] ${on ? 'text-paper' : 'text-muted'}`}>{tool.sub}</span>
                  <span className="rounded-full border border-line bg-panel px-3 text-[16px] leading-[26px] font-semibold whitespace-nowrap text-paper">
                    {tool.chip}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* 右：標題 ＋ 導言 ＋ 互動 ＋ 數字卡 ＋ 出處 */}
        <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-line bg-panel px-8 py-6">
          <header className="flex shrink-0 flex-col gap-1.5">
            <h3 className="font-display text-[30px] leading-[38px] font-semibold text-paper">{active.headline}</h3>
            <p className="text-[20px] leading-[28px] text-muted">{active.lead}</p>
          </header>

          {/* key 讓切換頁籤時，互動狀態從頭開始 */}
          <div key={active.id} className="slide-enter mt-4 flex min-h-0 flex-1 flex-col gap-3">
            {active.id === 'wrangler' && <WranglerFigure />}
            {active.id === 'd1' && <D1Figure />}
            {active.id === 'r2' && <R2Figure />}
            {active.id === 'gcp' && <GcpFigure />}
          </div>

          <p className="mt-3 shrink-0 text-[16px] leading-[24px] text-faint">{active.source}</p>
        </section>
      </div>
    </div>
  );
}

/* ── Wrangler：點一行指令，看它做了什麼 ───────────────── */

interface WranglerCmd {
  label: string;
  short: string;
  cmd: string;
  out: readonly TermLine[];
  /** 終端機底部那張白卡：這一行指令白話是什麼、換成手動要去哪裡點 */
  same: string;
}

const WRANGLER_CMDS: readonly WranglerCmd[] = [
  {
    label: '登入 Cloudflare',
    short: 'npx wrangler login',
    cmd: 'npx wrangler login',
    out: [
      { k: 'out', t: 'Attempting to login via OAuth...' },
      { k: 'link', t: 'Opening a link in your default browser: https://dash.cloudflare.com/oauth2/auth?…' },
      { k: 'note', t: '# 你在瀏覽器按下 Authorize 之後…' },
      { k: 'ok', t: 'Successfully logged in.' },
    ],
    same: '讓這台電腦的 Wrangler 用你的帳號做事：你在瀏覽器按下 Authorize 同意，它才拿得到授權。',
  },
  {
    label: '建一個 D1 資料庫',
    short: 'npx wrangler d1 create …',
    cmd: 'npx wrangler d1 create my-app-db',
    out: [
      { k: 'ok', t: "✅ Successfully created DB 'my-app-db' in region APAC" },
      { k: 'out', t: 'Created your new D1 database.' },
    ],
    same: '等於在 Cloudflare 後台的 D1 頁面，按「建立資料庫」。',
  },
  {
    label: '建一個 R2 貯體',
    short: 'npx wrangler r2 bucket create …',
    cmd: 'npx wrangler r2 bucket create my-photos',
    out: [
      { k: 'out', t: "Creating bucket 'my-photos'..." },
      { k: 'ok', t: "✅ Created bucket 'my-photos' with default storage class of Standard." },
    ],
    same: '等於在 Cloudflare 後台的 R2 頁面，建一個放檔案的貯體（bucket）。',
  },
  {
    label: '部署網站',
    short: 'npx wrangler deploy',
    cmd: 'npx wrangler deploy',
    out: [
      { k: 'note', t: '# 把網站和 Worker 傳上 Cloudflare（中間的輸出省略）' },
      { k: 'link', t: 'https://my-app.你的帳號.workers.dev' },
    ],
    same: '等於在後台按「部署」。這堂課讓後台連 GitHub 自動部署，「部署命令」那一格就是這一行。',
  },
];

function WranglerFigure() {
  const [os] = useOs();
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const { typed, typing, start } = useTyper();
  const current = active === null ? null : WRANGLER_CMDS[active];

  const run = (index: number) => {
    setActive(index);
    setShown(false);
    start(WRANGLER_CMDS[index].cmd, () => setShown(true));
  };

  return (
    <>
      <div className="grid min-h-0 flex-1 grid-cols-[330px_minmax(0,1fr)] gap-6">
        {/* 左：四行指令 */}
        <div className="flex min-h-0 flex-col gap-2.5">
          <span className={LABEL}>點一行，看 Wrangler 做了什麼</span>
          {WRANGLER_CMDS.map((item, index) => {
            const on = index === active;
            return (
              <button
                key={item.cmd}
                type="button"
                aria-pressed={on}
                onClick={() => run(index)}
                className={`flex min-h-0 flex-1 flex-col justify-center gap-0.5 rounded-xl px-4 text-left transition-colors duration-200 ${
                  on ? TONE_CARD.acid : 'border border-l-[6px] border-line-soft bg-panel hover:border-line'
                }`}
              >
                <span className="text-[20px] font-semibold text-paper">{item.label}</span>
                <span className={`${MONO} text-[16px] ${on ? 'text-paper' : 'text-muted'}`}>{item.short}</span>
              </button>
            );
          })}
        </div>

        {/* 右：終端機。「＝ 等於…」不是終端機印的字，放在底部一張白卡上，免得被當成輸出 */}
        <div className="flex min-h-0 flex-col gap-3">
          <TermWindow os={os} className="min-h-0 flex-1" bodyClassName="flex flex-col gap-0.5" right={<MockTag />}>
            {current === null ? (
              <>
                <div className={LINE_CLASS.note}># 點左邊的一行指令，看它會印出什麼</div>
                <AppCmd os={os} cmd="" cursor />
              </>
            ) : (
              <>
                <AppCmd os={os} cmd={typing ? typed : current.cmd} cursor={!shown} />
                {shown && (
                  <div key={active} className="slide-enter flex flex-col gap-0.5">
                    {current.out.map((line, index) => (
                      <TermLineView key={index} line={line} />
                    ))}
                  </div>
                )}
                {shown && (
                  <p
                    key={`same-${active}`}
                    className="slide-enter mt-auto rounded-xl border border-line bg-panel px-4 py-2 font-sans text-[19px] leading-snug text-paper"
                  >
                    <b className="mr-1.5 font-semibold">＝</b>
                    {current.same}
                  </p>
                )}
              </>
            )}
          </TermWindow>
          <div className="flex h-[64px] shrink-0 items-center gap-3 rounded-xl border border-dashed border-line bg-ink-soft px-3">
            <Sticker name="codex-mode" size={48} alt="" />
            <p className="text-[19px] leading-[26px] text-paper">
              這些指令<b className="font-semibold">等一下都請 Codex 或 Claude Code 幫你打</b>
              ，你只要在它請你登入時，到瀏覽器按一下 Authorize。
            </p>
          </div>
        </div>
      </div>

      <Facts
        items={[
          { big: '裝在專案裡', small: 'npm i -D wrangler@latest' },
          { big: 'Node.js 22.19 以上', small: '課前裝的 Node.js 26 可以' },
          { big: '登入一次就好', small: '這台電腦會記住，登入資料不在專案裡' },
        ]}
      />
    </>
  );
}

/* ── D1：建表說明書要套用到哪裡 ─────────────────────────── */

type Where = 'local' | 'remote';

const WHERE_OPTIONS: readonly { id: Where; text: string }[] = [
  { id: 'local', text: '在自己電腦預覽' },
  { id: 'remote', text: '部署後的網址' },
];

const DB_CARDS: readonly { id: Where; title: string; sub: string; cmd: string; flag?: string; button: string }[] = [
  {
    id: 'local',
    title: '💻 本機練習庫',
    sub: '在你的電腦裡（.wrangler 資料夾）',
    cmd: 'npx wrangler d1 migrations apply DB',
    button: '套用到本機',
  },
  {
    id: 'remote',
    title: '☁️ 雲端正式庫',
    sub: '在 Cloudflare，部署後的網站讀這個',
    cmd: 'npx wrangler d1 migrations apply DB',
    flag: '--remote',
    button: '套用到雲端',
  },
];

const ORDER_FIELDS = ['品項', '數量', '訂購人'] as const;

function D1Figure() {
  const [applied, setApplied] = useState<Record<Where, boolean>>({ local: false, remote: false });
  const [where, setWhere] = useState<Where>('local');
  const ok = applied[where];

  const hint = ok
    ? where === 'local'
      ? '本機練習庫有表了，在自己電腦上可以試'
      : '雲端也有表了，朋友打開網址就能用'
    : where === 'local'
      ? '先把建表說明書套用到本機'
      : '雲端還沒套用：要加 --remote，部署不會幫你建表';

  return (
    <>
      <div className="flex h-11 shrink-0 items-center gap-3">
        <span className={LABEL}>建表說明書要套用到哪裡？不加 --remote，只會動到你電腦上的那一份</span>
        <span className="ml-auto" />
        {(applied.local || applied.remote) && (
          <button
            type="button"
            onClick={() => {
              setApplied({ local: false, remote: false });
              setWhere('local');
            }}
            className={BTN_GHOST}
          >
            重來
          </button>
        )}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[250px_minmax(0,1fr)_minmax(0,1fr)] gap-4">
        {/* 建表說明書 */}
        <div className="flex min-h-0 flex-col gap-2 rounded-xl border border-line bg-ink-soft px-4 py-3">
          <p className="font-display text-[22px] font-semibold text-paper">📄 建表說明書</p>
          <p className={`flex flex-col ${MONO} text-[16px] leading-snug text-muted`}>
            <span>migrations/</span>
            <span>0001_create_orders.sql</span>
          </p>
          <p className="mt-1 text-[19px] text-paper">建一張「團購訂單」表：</p>
          <div className="flex flex-wrap gap-1.5">
            {ORDER_FIELDS.map((field) => (
              <span key={field} className="rounded-full border border-line bg-panel px-2.5 text-[17px] leading-[26px] text-paper">
                {field}
              </span>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-2.5">
            <Sticker name="codex-mode" size={52} alt="" />
            <p className="text-[17px] leading-snug text-muted">AI 寫好，你不用寫</p>
          </div>
        </div>

        {DB_CARDS.map((card) => {
          const done = applied[card.id];
          const reading = where === card.id;
          return (
            <div
              key={card.id}
              className={`flex min-h-0 flex-col gap-2 rounded-xl border border-l-[6px] bg-panel px-4 py-3 transition-colors duration-200 ${
                reading ? 'border-acid/55 border-l-acid' : 'border-line border-l-line-soft'
              }`}
            >
              <div className="flex items-center gap-3">
                <p className="font-display text-[22px] font-semibold whitespace-nowrap text-paper">{card.title}</p>
                {reading && (
                  <span
                    className={`rounded-full border px-2.5 text-[16px] leading-[26px] font-semibold whitespace-nowrap ${TONE_SOLID.acid}`}
                  >
                    👀 網站讀這裡
                  </span>
                )}
                <button
                  type="button"
                  disabled={done}
                  onClick={() => setApplied((prev) => ({ ...prev, [card.id]: true }))}
                  className={`ml-auto ${done ? BTN_OFF : BTN_MAIN}`}
                >
                  {done ? '已套用' : card.button}
                </button>
              </div>
              <p className="text-[17px] text-muted">{card.sub}</p>
              <code className={`rounded-lg bg-paper px-3 py-1 ${MONO} text-[16px] text-ink`}>
                {card.cmd}
                {card.flag && <span className="ml-1.5 rounded bg-ink px-1.5 font-semibold text-paper">{card.flag}</span>}
              </code>

              {done ? (
                <div className="slide-enter flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line">
                  <div className="grid h-9 shrink-0 grid-cols-[44px_1fr_1fr_1fr] items-center border-b border-line bg-ink-soft text-[17px] font-semibold text-paper">
                    <span className="grid place-items-center">
                      <OkDot />
                    </span>
                    {ORDER_FIELDS.map((field) => (
                      <span key={field}>{field}</span>
                    ))}
                  </div>
                  <div className="flex flex-1 items-center justify-center border-l-[6px] border-l-teal bg-teal/14 px-3 text-[19px] text-paper">
                    訂單表建好了，還沒有資料
                  </div>
                </div>
              ) : (
                <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg border border-dashed border-line text-[19px] text-muted">
                  還沒有表
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 網站從哪裡讀資料 */}
      <div className="flex h-[60px] shrink-0 items-center gap-4 rounded-xl border border-line bg-ink-soft px-4">
        <span className="shrink-0 text-[19px] font-semibold text-paper">網站從哪裡讀？</span>
        <Segmented label="網站從哪裡讀資料" value={where} options={WHERE_OPTIONS} onChange={setWhere} />
        <span
          className={`shrink-0 rounded-full border px-3 text-[18px] leading-[30px] font-semibold ${ok ? TONE_SOLID.teal : INK_SOLID}`}
        >
          {ok ? '✓ 讀得到訂單表' : '✗ 找不到訂單表'}
        </span>
        <span className="min-w-0 text-[18px] leading-snug text-muted">{hint}</span>
      </div>

      <Facts
        items={[
          { big: '10 個資料庫', small: '每個帳號；每個最多 500 MB' },
          { big: '每天寫 10 萬列', small: '讀取是每天 500 萬列' },
          { big: '早上 8 點歸零', small: '每日額度在台灣時間 08:00 重算' },
        ]}
      />
    </>
  );
}

/* ── R2：照片本體在 R2，D1 只記檔名 ─────────────────────── */

/** file 同時是 R2 裡的檔名、也是 D1 那一列記的字 —— 兩邊寫得一模一樣，台下才對得起來 */
const PHOTOS: readonly { id: string; emoji: string; title: string; file: string; size: string }[] = [
  { id: 'dinner', emoji: '🍲', title: '朋友聚餐', file: 'friends-dinner.jpg', size: '2.1 MB' },
  { id: 'party', emoji: '🎂', title: '生日派對', file: 'birthday-party.jpg', size: '3.4 MB' },
  { id: 'trip', emoji: '🏖️', title: '週末出遊', file: 'weekend-trip.jpg', size: '4.8 MB' },
];

function R2Figure() {
  const [added, setAdded] = useState<string[]>([]);
  const rows = added.flatMap((id) => PHOTOS.filter((photo) => photo.id === id));
  const fresh = added.at(-1);

  return (
    <>
      <div className="flex h-11 shrink-0 items-center gap-3">
        <span className={LABEL}>相簿：點一張照片附上去</span>
        <span className="ml-auto" />
        {PHOTOS.map((photo) => {
          const done = added.includes(photo.id);
          return (
            <button
              key={photo.id}
              type="button"
              disabled={done}
              onClick={() => setAdded((prev) => [...prev, photo.id])}
              className={done ? BTN_OFF : BTN_GHOST}
            >
              {photo.title}
            </button>
          );
        })}
        {added.length > 0 && (
          <button type="button" onClick={() => setAdded([])} className={BTN_GHOST}>
            重來
          </button>
        )}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-4">
        {/* R2：照片本體 */}
        <div className="flex min-h-0 flex-col gap-2.5 rounded-xl border border-line bg-panel px-4 py-3">
          <div className="flex items-center gap-3">
            <Sticker name="r2-bucket" size={44} alt="" />
            <span className="font-display text-[26px] font-semibold text-paper">R2</span>
            <span className={`rounded-full border border-line bg-ink-soft px-3 ${MONO} text-[16px] leading-[26px] text-paper`}>
              my-photos
            </span>
            <span className="ml-auto text-[18px] text-muted">放照片本體</span>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-3 gap-3">
            {PHOTOS.map((_, slot) => {
              const photo = rows[slot];
              return photo ? (
                <div
                  key={photo.id}
                  className={`flex min-h-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-l-[6px] px-2 ${
                    photo.id === fresh
                      ? 'slide-enter border-acid/55 border-l-acid bg-acid/14'
                      : 'border-line border-l-line bg-ink-soft'
                  }`}
                >
                  <span className="text-[48px] leading-none">{photo.emoji}</span>
                  <span className={`w-full truncate text-center ${MONO} text-[16px] text-paper`}>{photo.file}</span>
                  <span className="rounded-full border border-line bg-panel px-2 text-[16px] leading-[22px] font-semibold text-paper">
                    {photo.size}
                  </span>
                </div>
              ) : (
                <div
                  key={slot}
                  className="grid place-items-center rounded-xl border border-dashed border-line text-[18px] text-muted"
                >
                  空
                </div>
              );
            })}
          </div>
        </div>

        {/* D1：只記檔名 */}
        <div className="flex min-h-0 flex-col gap-2.5 rounded-xl border border-line bg-panel px-4 py-3">
          <div className="flex items-center gap-3">
            <Sticker name="database" size={44} alt="" />
            <span className="font-display text-[26px] font-semibold text-paper">D1</span>
            <span className="text-[19px] font-semibold text-paper">相簿表</span>
            <span className="ml-auto text-[18px] text-muted">只記檔名</span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line">
            <div className="grid h-9 shrink-0 grid-cols-[44px_120px_minmax(0,1fr)] items-center border-b border-line bg-ink-soft text-[17px] font-semibold text-paper">
              <span className="pl-3">#</span>
              <span>標題</span>
              <span>照片檔名</span>
            </div>
            {rows.length === 0 ? (
              <div className="flex flex-1 items-center justify-center text-[19px] text-muted">還沒有資料</div>
            ) : (
              rows.map((photo, index) => (
                <div
                  key={photo.id}
                  className={`grid h-10 shrink-0 grid-cols-[44px_120px_minmax(0,1fr)] items-center border-b border-l-[6px] border-b-line-soft text-[18px] ${
                    photo.id === fresh ? 'slide-enter border-l-acid bg-acid/14' : 'border-l-transparent'
                  }`}
                >
                  <span className={`pl-1.5 ${MONO} text-muted`}>{index + 1}</span>
                  <span className="text-paper">{photo.title}</span>
                  <span className={`truncate ${MONO} text-[17px] font-semibold text-paper`}>{photo.file}</span>
                </div>
              ))
            )}
          </div>
          <p className="shrink-0 text-[17px] leading-snug text-muted">要秀照片時：先到 D1 查檔名，再拿檔名去 R2 拿照片</p>
        </div>
      </div>

      <p className="shrink-0 rounded-xl border border-line border-l-[6px] border-l-paper bg-ink-soft px-4 py-2 text-[19px] leading-snug text-paper">
        💳 <b className="font-semibold">選做</b>：R2 第一次用要先在後台「訂閱」，會請你設定付款方式；用量在每月免費額度內，帳單是
        $0。課程不強制。
      </p>

      <Facts
        items={[
          { big: '每月 10 GB', small: '免費的儲存量，下載流量不收費' },
          { big: '名稱有規定', small: '小寫英文、數字、連字號，3–63 字' },
          { big: '取名先想清楚', small: '建好之後沒有改名功能' },
        ]}
      />
    </>
  );
}

/* ── Google GCP：白名單上的網站才拿得到通行證 ──────────── */

type Origin = 'in' | 'out';

const ORIGIN_OPTIONS: readonly { id: Origin; text: string }[] = [
  { id: 'in', text: '白名單裡的網站' },
  { id: 'out', text: '白名單外的網站' },
];

/** 跟第 35 頁同一組：本機兩個（Google 要求 localhost 有沒有 port 都登記）＋ 部署後的 workers.dev */
const ALLOWED = ['http://localhost', 'http://localhost:5173', 'https://my-app.你的帳號.workers.dev'];
const SITE: Record<Origin, string> = { in: 'https://my-app.你的帳號.workers.dev', out: 'https://fake-app.example.com' };

const GCP_BEATS: readonly { title: string; ok: string; bad: string }[] = [
  { title: '你在 GCP 申請 Client ID', ok: '順便把網站的網址填進白名單', bad: '順便把網站的網址填進白名單' },
  { title: '網站帶著 Client ID 請 Google 登入', ok: '朋友按下「用 Google 登入」', bad: '有人在別的網址按「用 Google 登入」' },
  { title: 'Google 檢查：這個網址在白名單上嗎？', ok: '在名單上，放行', bad: '不在名單上：origin_mismatch' },
  { title: 'Google 發通行證給網站', ok: '網站拿到通行證，再交給 Worker 檢查是不是允許名單上的人', bad: '沒有通行證，登不進去' },
];

function GcpFigure() {
  const [origin, setOrigin] = useState<Origin>('in');
  const { phase, play, reset } = usePlayer(850);
  const running = phase >= 0;
  const blocked = origin === 'out';

  return (
    <>
      <div className="flex h-11 shrink-0 items-center gap-3">
        <span className={LABEL}>從哪個網站來登入？</span>
        <Segmented
          label="從哪個網站來登入"
          value={origin}
          options={ORIGIN_OPTIONS}
          onChange={(id) => {
            setOrigin(id);
            reset();
          }}
        />
        <span className="ml-auto" />
        <button
          type="button"
          onClick={() => (running ? reset() : play(GCP_BEATS.length))}
          className={running ? BTN_GHOST : BTN_MAIN}
        >
          {running ? '重來' : '用 Google 登入'}
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_460px] gap-5">
        {/* 左：四拍流程 */}
        <div className="flex min-h-0 flex-col gap-2.5">
          {GCP_BEATS.map((beat, index) => {
            const reached = phase >= index;
            const stop = blocked && reached && index === 2;
            const skipped = blocked && reached && index === 3;
            const lit = reached && !stop && !skipped;
            return (
              <div
                key={beat.title}
                className={`flex min-h-0 flex-1 items-center gap-4 rounded-xl px-4 transition-colors duration-300 ${
                  stop
                    ? 'border border-l-[6px] border-paper bg-ink-soft'
                    : lit
                      ? TONE_CARD.acid
                      : 'border border-l-[6px] border-line-soft bg-panel'
                }`}
              >
                <HexNum size={40} on={lit}>
                  {stop || skipped ? '✗' : index + 1}
                </HexNum>
                <span className="flex min-w-0 flex-col">
                  <span className={`text-[21px] font-semibold ${reached ? 'text-paper' : 'text-muted'}`}>{beat.title}</span>
                  <span className={`text-[18px] ${reached ? 'text-paper' : 'text-muted'}`}>
                    {reached ? (blocked ? beat.bad : beat.ok) : '\u00a0'}
                  </span>
                </span>
                {stop && (
                  <span
                    className={`slide-enter ml-auto shrink-0 rounded-lg border px-3 py-0.5 font-display text-[22px] font-semibold ${INK_SOLID}`}
                  >
                    ✗ 擋下
                  </span>
                )}
                {lit && !blocked && index === 3 && (
                  <span
                    className={`slide-enter ml-auto shrink-0 rounded-full border px-3 text-[18px] leading-[30px] font-semibold whitespace-nowrap ${TONE_SOLID.teal}`}
                  >
                    🎫 拿到通行證
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* 右：Google 那邊的網址白名單 */}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
          <div className="flex shrink-0 items-center gap-3 border-b border-line bg-ink-soft px-4 py-2">
            <span className="flex min-w-0 flex-col">
              <span className="text-[20px] font-semibold text-paper">已授權的 JavaScript 來源</span>
              <span className="text-[17px] text-muted">＝ Google 那邊的網址白名單</span>
            </span>
            <MockTag className="ml-auto" />
          </div>
          <ul className="flex shrink-0 flex-col gap-1.5 px-4 py-3">
            {ALLOWED.map((url) => (
              <li key={url} className={`flex items-center gap-2 ${MONO} text-[17px] text-paper`}>
                <OkDot />
                {url}
              </li>
            ))}
          </ul>
          <p className="shrink-0 px-4 text-[17px] leading-snug text-muted">三個都要填；網址後面不加路徑，也不加 /</p>
          <div className="mt-auto flex flex-col gap-2 border-t border-line-soft px-4 py-3">
            <span className="text-[17px] text-muted">現在來請人登入的網站</span>
            <span
              className={`w-fit rounded-full border border-line bg-ink-soft px-3 ${MONO} text-[17px] leading-[30px] text-paper`}
            >
              {SITE[origin]}
            </span>
            <span className="flex h-8 items-center">
              {phase >= 2 && (
                <span
                  className={`slide-enter rounded-full border px-3 text-[18px] leading-[28px] font-semibold ${
                    blocked ? INK_SOLID : TONE_SOLID.teal
                  }`}
                >
                  {blocked ? '✗ 不在名單上' : '✓ 在名單上'}
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      <Facts
        items={[
          { big: 'Client ID 可以公開', small: '像門牌，寫在網頁裡沒關係；這次不用 secret' },
          { big: '只認白名單', small: '名單外的網址拿到 Client ID 也沒用' },
          { big: '目標對象選「外部」', small: '用自己的 Google 帳號就能建；誰能登入由 Worker 的允許名單決定' },
        ]}
      />
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
 * WranglerInstallDemo — 安裝 Wrangler CLI（第 28 頁）
 *
 * 指令全部請 AI 打；學員只要貼一段話，再到瀏覽器按 Authorize（第 4 步）。
 * 左邊五個步驟，每一步標「你」或「AI」；右邊是那一步的示意畫面：
 * 第 1 步是要貼給 Codex 或 Claude Code 的一段話，加上「兩種要你按一下的時候」的對照
 * （AI 問能不能執行 ≠ 瀏覽器的 Authorize，學員最容易搞混）；
 * 第 2、3、5 步是同一個終端機（前面做過的縮成一行留著，這一步的指令按「AI 執行」才打出來）；
 * 第 4 步是 Cloudflare 授權頁的示意，真的可以按 Authorize／Cancel。
 * ══════════════════════════════════════════════════════════════ */

const INSTALL_STEPS: readonly { title: string; sub: string; mono?: boolean; you?: boolean }[] = [
  { title: '請 AI 幫你裝', sub: '把一段話貼給 Codex 或 Claude Code', you: true },
  { title: 'AI 安裝 Wrangler', sub: 'npm i -D wrangler@latest', mono: true },
  { title: 'AI 執行登入指令', sub: 'npx wrangler login', mono: true },
  { title: '輪到你：按授權', sub: '在跳出來的網頁按 Authorize', you: true },
  { title: '確認登入成功', sub: 'npx wrangler whoami', mono: true },
];

const INSTALL_TIPS = [
  '用 Codex 或 Claude Code 打開這堂課的專案資料夾，整段貼上、送出。ChatGPT、Claude 的聊天視窗碰不到你的電腦，這一步不能用。',
  '需要 Node.js 22.19 以上，課前裝的 Node.js 26 可以。Wrangler 的版本開頭是 4 就對了，後面的數字常常更新。',
  '它會自己打開瀏覽器，然後等你按 Authorize，最多等 120 秒。AI 先問你能不能執行這一行，就按允許。',
  '瀏覽器沒跳出來？把終端機印出的 https://dash.cloudflare.com/oauth2/auth 開頭的網址，貼到同一台電腦的瀏覽器（也可以請 AI 把網址給你）。',
  '確認 email 是你申請 Cloudflare 用的那個。登錯了：請 AI 執行 npx wrangler logout，瀏覽器的 Cloudflare 也換成正確的帳號，再登入一次。',
];

const INSTALL_PROMPT =
  '請在這個專案資料夾安裝 Wrangler：先用 node -v 確認 Node.js 是 22.19 以上，再執行 npm i -D wrangler@latest。裝好之後執行 npx wrangler login 讓我登入 Cloudflare；執行之前先提醒我，我要在跳出來的瀏覽器頁面按 Authorize，如果瀏覽器沒有自己打開，就把登入網址給我。登入完成後執行 npx wrangler whoami，告訴我登入的 email 和帳號名稱。';

/** PowerShell 預設的執行原則會擋 npm.ps1／npx.ps1；只改自己這個使用者，不用系統管理員 */
const WIN_POLICY = 'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned';

interface InstallCmd {
  /** 屬於第幾步（從 0 算，跟 INSTALL_STEPS 的索引一樣）：1 安裝、2 登入、4 確認 */
  step: number;
  cmd: string;
  out: readonly TermLine[];
  /** 做完之後縮起來時留下哪幾行（沒給就留最後一行） */
  keep?: readonly TermLine[];
}

const INSTALL_CMDS: readonly InstallCmd[] = [
  { step: 1, cmd: 'node -v', out: [{ k: 'out', t: 'v26.15.0' }] },
  {
    step: 1,
    cmd: 'npm i -D wrangler@latest',
    out: [{ k: 'note', t: '# 下載、安裝中…（印出來的字不用看）' }],
    keep: [],
  },
  { step: 1, cmd: 'npx wrangler --version', out: [{ k: 'ok', t: '4.173.x' }] },
  {
    step: 2,
    cmd: 'npx wrangler login',
    out: [
      { k: 'out', t: '⛅️ wrangler 4.173.x' },
      { k: 'out', t: 'Attempting to login via OAuth...' },
      { k: 'link', t: 'Opening a link in your default browser: https://dash.cloudflare.com/oauth2/auth?…' },
      { k: 'note', t: '# 瀏覽器打開了，等你按 Authorize…' },
    ],
    /* 學員在瀏覽器按了 Authorize 之後，終端機才印出這一行 */
    keep: [{ k: 'ok', t: 'Successfully logged in.' }],
  },
  {
    step: 4,
    cmd: 'npx wrangler whoami',
    out: [
      { k: 'out', t: 'Getting User settings...' },
      { k: 'out', t: '👋 You are logged in with an OAuth Token, associated with the email you@example.com.' },
      { k: 'out', t: '🔐 Credentials are stored in: …' },
      {
        k: 'table',
        rows: [
          ['Account Name', 'Account ID'],
          ["you@example.com's Account", 'a1b2c3d4e5f6…'],
        ],
      },
      { k: 'note', t: '# 下面還有一長串權限清單（Token Permissions），不用看' },
    ],
  },
];

export function WranglerInstallDemo() {
  const [step, setStep] = useState(0);
  const last = INSTALL_STEPS.length - 1;
  const pick = (index: number) => setStep(Math.min(last, Math.max(0, index)));

  return (
    <div className="grid h-[800px] w-full max-w-[1820px] grid-cols-[540px_minmax(0,1fr)] gap-8">
      {/* 左：Wrangler 是什麼 ＋ 五個步驟 */}
      <div className="flex min-h-0 flex-col gap-3">
        <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-line bg-panel px-5 py-4">
          <Sticker name="wrangler-cli" size={96} />
          <div className="flex min-w-0 flex-col gap-1.5 text-[18px] leading-snug text-paper">
            <p>
              <b className="font-display text-[22px] font-semibold">Wrangler</b>：Cloudflare
              的遙控器。裝在專案裡，打一行字就能建資料庫、部署網站。
            </p>
            <p className="text-muted">🤖 指令全部請 AI 打；你只要貼一段話，再到瀏覽器按 Authorize。</p>
          </div>
        </div>

        {INSTALL_STEPS.map((item, index) => {
          const on = index === step;
          const done = index < step;
          return (
            <button
              key={item.title}
              type="button"
              aria-pressed={on}
              onClick={() => setStep(index)}
              className={`flex min-h-0 flex-1 items-center gap-4 rounded-2xl px-5 text-left transition-colors duration-200 ${
                on
                  ? TONE_CARD.acid
                  : `border border-l-[6px] bg-panel ${done ? 'border-line' : 'border-line-soft hover:border-line'}`
              }`}
            >
              <HexNum size={44} on={on || done}>
                {index + 1}
              </HexNum>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={`font-display text-[24px] font-semibold ${on || done ? 'text-paper' : 'text-muted'}`}>
                  {item.title}
                </span>
                <span className={`${item.mono ? MONO : ''} text-[17px] ${on ? 'text-paper' : 'text-muted'}`}>{item.sub}</span>
              </span>
              <span
                className={`shrink-0 rounded-full border px-3 text-[17px] leading-[28px] font-semibold ${
                  item.you ? INK_SOLID : 'border-line bg-panel text-paper'
                }`}
              >
                {item.you ? '你' : 'AI'}
              </span>
            </button>
          );
        })}
      </div>

      {/* 右：這一步的示意畫面 */}
      <div className="flex min-h-0 flex-col gap-3">
        {/* Mac／Windows 切換放這一列的左邊 —— 右上角留給公開版的浮水印 */}
        <div className="flex h-12 shrink-0 items-center gap-4">
          <OsSwitch />
          <span className="text-[19px] text-muted">終端機與瀏覽器的樣子跟著你選的電腦換</span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-line bg-ink-soft px-8 py-6">
          <div key={step} className="slide-enter flex min-h-0 flex-1 flex-col justify-center gap-4">
            {step === 0 && <PromptStep />}
            {(step === 1 || step === 2 || step === 4) && <InstallTerminal step={step} onNext={() => setStep(3)} />}
            {step === 3 && <ConsentStep onNext={() => setStep(4)} />}
            <Tip>
              <KeepCommands text={INSTALL_TIPS[step]} />
            </Tip>
          </div>
        </div>

        <div className="flex h-11 shrink-0 items-center justify-between gap-4">
          <span className="text-[17px] text-muted">指令照 Cloudflare 官方文件（Wrangler 4.173）；終端機與授權頁是示意</span>
          <StepControls current={step} total={INSTALL_STEPS.length} onPick={pick} />
        </div>
      </div>
    </div>
  );
}

/** 中性的提示條：💡 ＋ 墨色 6px 左粗條（這頁的強調色已經用掉 acid、blue） */
function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-start gap-3 rounded-xl border border-line border-l-[6px] border-l-paper bg-panel px-5 py-2.5 text-[19px] leading-snug text-paper">
      <span aria-hidden="true" className="shrink-0">
        💡
      </span>
      <p className="min-w-0">{children}</p>
    </div>
  );
}

/* ── 第 1 步：貼給 Codex 或 Claude Code 的一段話 ─────────── */

/**
 * 「要你按一下」的兩種時候。Codex／Claude Code 那一種沒有實測過畫面（看權限模式，可能根本不會問），
 * 所以這裡用我們自己的話描述，不畫成它們的對話框、也不寫按鈕上的字。
 */
const TWO_ASKS: readonly { sticker: StickerName; where: string; when: string; sure: boolean; title: string; sub: string }[] = [
  {
    sticker: 'authorized-app',
    where: '💬 在 Codex／Claude Code 裡',
    when: '可能會有',
    sure: false,
    title: 'AI 停下來，問你能不能執行指令',
    sub: '安裝和登入都要連網。看到 npm、npx wrangler 開頭的指令，就按允許。',
  },
  {
    sticker: 'cf-cloud',
    where: '🌐 在瀏覽器裡',
    when: '一定會有',
    sure: true,
    title: 'Cloudflare 的授權頁：按 Authorize',
    sub: '這是另一件事，要在 120 秒內按。第 4 步再一起看要檢查什麼。',
  },
];

function PromptStep() {
  return (
    <>
      <div className="flex shrink-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="flex h-[60px] items-center gap-3 border-b border-line bg-ink-soft pr-3 pl-5">
          <Sticker name="codex-mode" size={44} alt="" />
          <span className="font-display text-[22px] font-semibold text-paper">貼給 Codex 或 Claude Code 的一段話</span>
          <CopyButton text={INSTALL_PROMPT} className="ml-auto" />
        </div>
        <p className="px-7 py-4 text-[22px] leading-[1.6] text-paper">
          <KeepCommands text={INSTALL_PROMPT} />
        </p>
      </div>

      <div className="flex shrink-0 flex-col gap-3">
        <span className={LABEL}>等一下有兩種「要你按一下」的時候，不要搞混</span>
        <div className="grid grid-cols-2 gap-5">
          {TWO_ASKS.map((ask) => (
            <div key={ask.where} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel">
              <div className="flex h-11 items-center justify-between gap-3 border-b border-line bg-ink-soft px-4">
                <span className="text-[19px] font-semibold text-paper">{ask.where}</span>
                <span
                  className={`shrink-0 rounded-full border px-2.5 text-[16px] leading-[24px] font-semibold ${
                    ask.sure ? INK_SOLID : 'border-line bg-panel text-paper'
                  }`}
                >
                  {ask.when}
                </span>
              </div>
              <div className="flex items-center gap-4 px-5 py-3">
                <Sticker name={ask.sticker} size={80} alt="" />
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-[21px] leading-snug font-semibold text-paper">{ask.title}</span>
                  <span className="text-[19px] leading-snug text-muted">
                    <KeepCommands text={ask.sub} />
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ── 第 2、3、5 步：AI 在終端機裡做的事 ─────────────────── */

function InstallTerminal({ step, onNext }: { step: number; onNext: () => void }) {
  const [os] = useOs();
  const current = INSTALL_CMDS.filter((item) => item.step === step);
  const history = INSTALL_CMDS.filter((item) => item.step < step);
  const [ran, setRan] = useState(0);
  const { typed, typing, start, reset } = useTyper();
  const done = ran >= current.length;

  const run = () => {
    if (done || typing) return;
    start(current[ran].cmd, () => setRan((value) => value + 1));
  };

  return (
    <>
      <TermWindow
        os={os}
        className="min-h-0 flex-1"
        bodyClassName="flex flex-col gap-0.5"
        right={
          <>
            <MockTag />
            {!done && (
              <button type="button" onClick={run} className={RUN_BTN}>
                AI 執行 {current[ran].cmd.length > 20 ? '這一行' : current[ran].cmd}
              </button>
            )}
            {ran > 0 && (
              <button
                type="button"
                onClick={() => {
                  reset();
                  setRan(0);
                }}
                className={TERM_BTN}
              >
                重來
              </button>
            )}
          </>
        }
      >
        {history.map((item) => (
          <div key={item.cmd} className="flex flex-col gap-0.5">
            <AppCmd os={os} cmd={item.cmd} />
            {(item.keep ?? item.out.slice(-1)).map((line, index) => (
              <TermLineView key={index} line={line} />
            ))}
          </div>
        ))}
        {current.slice(0, ran).map((item) => (
          <div key={item.cmd} className="slide-enter flex flex-col gap-0.5">
            <AppCmd os={os} cmd={item.cmd} />
            {item.out.map((line, index) => (
              <TermLineView key={index} line={line} />
            ))}
          </div>
        ))}
        {ran === 0 && !typing && <div className={LINE_CLASS.note}># 按右上角的「AI 執行」，看 AI 打了什麼</div>}
        {!done && <AppCmd os={os} cmd={typing ? typed : ''} cursor />}
      </TermWindow>

      {step === 1 && os === 'win' && (
        <Callout tone="blue" icon="🪟" className="shrink-0">
          <p>
            <b className="font-semibold">Windows：</b>AI 說 npm 或 npx「因為這個系統上已停用指令碼執行」而跑不起來？打開
            PowerShell 貼上這行、按 Enter（問你要不要變更就輸入 Y），再請 AI 重跑一次。只改你自己的帳號，不用系統管理員。
          </p>
          <CopyRow text={WIN_POLICY} className="mt-2" />
        </Callout>
      )}

      {step === 2 && done && (
        <div className={`slide-enter flex shrink-0 items-center gap-4 rounded-2xl px-5 py-3 ${TONE_CARD.acid}`}>
          <span aria-hidden="true" className="text-[28px]">
            🌐
          </span>
          <p className="min-w-0 flex-1 text-[20px] font-semibold text-paper">瀏覽器自己跳出了 Cloudflare 的授權頁，換你了！</p>
          <button type="button" onClick={onNext} className={BTN_MAIN}>
            去按授權
          </button>
        </div>
      )}
    </>
  );
}

/* ── 第 4 步：Cloudflare 的授權頁（示意） ───────────────── */

type Consent = 'ask' | 'granted' | 'denied';

const CONSENT_CHECKS: readonly { title: string; sub: string }[] = [
  { title: '是你的 email 嗎？', sub: '不對就按 Cancel 換帳號' },
  { title: '授權給你自己的帳號', sub: '有好幾個帳號時，可能會先多一頁讓你選' },
  { title: '權限維持預設就好', sub: '不要去 Edit Permissions 關掉' },
  { title: '按藍色的 Authorize', sub: '要在 120 秒內按' },
];

/** 授權頁上的小號碼，對應右邊的檢查清單 */
function Spot({ n }: { n: number }) {
  return (
    <HexNum size={32}>
      <span className="text-[16px]">{n}</span>
    </HexNum>
  );
}

/** 假瀏覽器的標題列：Mac 左上三顆點、Windows 右上 — ☐ ✕ */
function BrowserBar({ os, url }: { os: Os; url: string }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line bg-ink-soft px-5">
      {os === 'mac' && (
        <>
          <span className="size-3 rounded-full bg-faint/55" />
          <span className="size-3 rounded-full bg-faint/40" />
          <span className="size-3 rounded-full bg-faint/28" />
        </>
      )}
      <span
        className={`ml-1 min-w-0 flex-1 truncate rounded-full border border-line bg-panel px-3 ${MONO} text-[16px] leading-[28px] text-paper`}
      >
        {url}
      </span>
      <MockTag />
      {os === 'win' && (
        <span aria-hidden="true" className="flex items-center gap-4 pl-2 font-mono text-[17px] text-muted">
          <span>—</span>
          <span>☐</span>
          <span>✕</span>
        </span>
      )}
    </div>
  );
}

function ConsentStep({ onNext }: { onNext: () => void }) {
  const [os] = useOs();
  const [state, setState] = useState<Consent>('ask');

  return (
    <>
      <div className="flex shrink-0 items-center gap-3">
        <span className={`rounded-full border px-4 text-[19px] leading-[36px] font-semibold ${TONE_SOLID.acid}`}>
          🙋 這一步只有你能按
        </span>
        <span className="rounded-full border border-line bg-panel px-4 text-[19px] leading-[36px] font-semibold text-paper">
          ⏱ 要在 120 秒內按，超過就請 AI 再跑一次
        </span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_300px] gap-6">
        {/* 假的瀏覽器：Cloudflare 授權頁 */}
        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
          <BrowserBar os={os} url={state === 'ask' ? 'dash.cloudflare.com/oauth2/auth?…' : 'welcome.developers.workers.dev/…'} />

          {state === 'ask' && (
            <div className="flex flex-col gap-2.5 px-7 pt-4 pb-11">
              {/* 標題只放 App 名稱：Wrangler 這一頁的完整標題沒有截圖可對 */}
              <div className="flex items-center gap-4">
                <Sticker name="cf-cloud" size={48} alt="" />
                <p className="font-display text-[28px] leading-tight font-semibold text-paper">Wrangler</p>
              </div>
              <div className="flex items-center gap-3">
                <Spot n={1} />
                <span className="font-display text-[16px] font-semibold tracking-[0.08em] text-faint">SIGNED IN AS</span>
                <span className="text-[20px] text-paper">you@example.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Spot n={2} />
                <span className="flex min-w-0 flex-1 items-center rounded-xl border border-line px-4 py-1.5 text-[19px] text-paper">
                  你的 Cloudflare 帳號
                  <span className="ml-auto text-[17px] font-semibold text-blue underline">Edit</span>
                </span>
              </div>
              <div className="flex items-start gap-3">
                <Spot n={3} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-xl border border-line px-4 py-2">
                  <span className="text-[18px] font-semibold text-paper">Permissions this app will be granted</span>
                  <span className="text-[17px] text-muted">
                    <b className="mr-3 font-semibold text-faint">REQUIRED</b>User Read
                  </span>
                  <span className="flex items-center text-[17px] text-muted">
                    <b className="mr-3 font-semibold text-faint">ADDITIONAL ACCESS</b>Account &amp; Billing · Developer Platform
                    <span className="ml-auto pl-3 font-semibold whitespace-nowrap text-blue underline">Edit Permissions</span>
                  </span>
                </div>
              </div>
              <p className="pl-[44px] text-[17px] text-muted">Only authorize access if you trust this application.</p>
              <div className="flex items-center justify-end gap-3">
                <button type="button" onClick={() => setState('denied')} className={BTN_GHOST}>
                  Cancel
                </button>
                <Spot n={4} />
                <span className="relative">
                  <button
                    type="button"
                    onClick={() => setState('granted')}
                    className={`${BTN} ${TONE_SOLID.blue} hover:border-paper hover:bg-paper`}
                  >
                    Authorize
                  </button>
                  <span className="pointer-events-none absolute top-full right-0 mt-1.5 whitespace-nowrap">
                    <PointHere label="按這個" />
                  </span>
                </span>
              </div>
            </div>
          )}

          {state !== 'ask' && (
            <div className="slide-enter flex flex-1 flex-col items-center justify-center gap-3 px-8 py-8 text-center">
              <HexNum size={64} on={state === 'granted'}>
                {state === 'granted' ? '✓' : '✗'}
              </HexNum>
              <p className="font-display text-[30px] font-semibold text-paper">
                {state === 'granted' ? 'Authorization granted to Wrangler' : 'Wrangler Authorization Denied'}
              </p>
              <p className="text-[20px] text-muted">
                {state === 'granted'
                  ? 'You can close this window.'
                  : 'Wrangler was not granted access. Consent must be given to authorize Wrangler.'}
              </p>
            </div>
          )}
        </div>

        {/* 右：要看的四件事，或按下去之後的說明 */}
        {state === 'ask' ? (
          <ol className="flex min-h-0 flex-col gap-3">
            {CONSENT_CHECKS.map((item, index) => (
              <li key={item.title} className="flex flex-1 items-start gap-3 rounded-2xl border border-line bg-panel px-4 py-3">
                <Spot n={index + 1} />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[20px] font-semibold text-paper">{item.title}</span>
                  <span className="text-[17px] leading-snug text-muted">{item.sub}</span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div
            className={`slide-enter flex min-h-0 flex-col gap-3 rounded-2xl px-5 py-5 ${
              state === 'granted' ? TONE_CARD.acid : 'border border-l-[6px] border-line border-l-paper bg-panel'
            }`}
          >
            <p className="font-display text-[24px] font-semibold text-paper">
              {state === 'granted' ? '✓ 授權完成！' : '按到 Cancel 沒關係'}
            </p>
            <p className="text-[19px] leading-snug text-paper">
              {state === 'granted' ? (
                <KeepCommands text="關掉這個分頁，回到 Codex 或 Claude Code：看到 Successfully logged in. 就是登入成功。" />
              ) : (
                '這次登入不會成功，Wrangler 拿不到授權。'
              )}
            </p>
            <p className="text-[17px] leading-snug text-muted">
              {state === 'granted' ? (
                '頁面下面如果有「Build with your favorite AI agent」，不用做，登入已經成功了。'
              ) : (
                <KeepCommands text="請 AI 再跑一次 npx wrangler login，這次按 Authorize。" />
              )}
            </p>
            <div className="mt-auto flex gap-3">
              <button type="button" onClick={() => setState('ask')} className={BTN_GHOST}>
                重來
              </button>
              {state === 'granted' && (
                <button type="button" onClick={onNext} className={BTN_MAIN}>
                  確認登入
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
