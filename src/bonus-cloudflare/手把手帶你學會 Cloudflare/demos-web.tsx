import { useState, type ReactNode } from 'react';
import { Highlight } from 'prism-react-renderer';
import { codeTheme } from '../../components/codeTheme';
import { LABEL, TONE_SOLID, usePlayer } from '../shared/kit';
import { CheckMark, CrossMark, StepControls, StepDots } from '../shared/kit-ui';
import { ArchMap, RoleIcon, ScaleArchDiagram } from './diagrams-web';
import type { ArchArrow, ArchFrames, ArchNode, RoleIconId, ScaleId, Tone } from './diagrams-web';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 第一站與第二站前半的互動範例
 *
 *   第 4 頁   LoadDemo        輸入網址之後，發生了什麼事
 *   第 5 頁   RolesDemo       前端、後端、伺服器、資料庫
 *   第 6 頁   FrontendDemo    前端是用什麼寫的
 *   第 7 頁   WhyBackendDemo  為什麼需要後端
 *   第 8 頁   DatabaseDemo    什麼是資料庫
 *   第 10 頁  ServerDemo      伺服器是什麼
 *   第 12 頁  ScaleArchDemo   這些觀念如何幫助 AI Coding · 架構
 *   （第 11 頁 DeployDiagram 是靜態圖，在 ./diagrams-web）
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源與改動（查證日 2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 資料與文案：六角內部教育訓練〈Cloudflare 入門〉的 demos-web.tsx（貼紙風）。
 * 樣式的底：本 repo〈從 0 到 1 的網站開發〉的 demos-web.tsx（已經是亮色版，
 * 只有前三頁）。後四頁（WhyBackend、Database、Server、ScaleArch）亮色版沒有，
 * 從來源翻譯。跨簡報一律複製、不 import。
 *
 * 相對來源改了什麼：
 *   - 貼紙語法全部換掉：pop 填色 → 淡底 ＋ /55 邊框 ＋ 不透明 6px 左粗條；
 *     硬邊陰影、pressable、bg-dots、border-2／border-3 拿掉；HexBadge → 本檔的
 *     StepHex（同 kit-ui 的 HexNum 外形，但要吃角色色與伺服器的中性色）
 *   - 第 4、5 頁沿用來源的「網站空間」（亮色版沒有）：前端程式碼放在一台機器上，
 *     打開網址才傳到瀏覽器執行
 *   - 第 6 頁的 style.css 照亮色版改成 `1px solid gray`／`navy`：右邊預覽是細框、
 *     深藍底白字，程式碼要跟畫面對得上（來源是 3px 黑框、royalblue）
 *   - 第 7 頁底部補一句「第五站就要親手做出這一關」：後端的第二關「確認你是誰」
 *     就是後半段 Google 登入的伏筆
 *   - 第 10 頁卡片 3 的「後端（Cloudflare Worker）、資料庫（Cloudflare D1）」改成
 *     「後端放 Worker、資料庫放 D1」，Cloudflare 的名字只在拆開的三個框上出現一次；
 *     而且只有第 3 拍才換成 Cloudflare 的名字（來源從第 1 拍就寫著）
 *   - 第 12 頁三種規模換成個人學員的情境：
 *       「我自己的小工具」不變（午餐吃什麼轉盤）
 *       「部門一起用的工具／會議室預約表」→「朋友一起用的工具／讀書會預約表」
 *       「全公司的內部系統／請假與報帳系統」→ 後半段要做的作品：
 *         「要登入、能放照片的網站」（D1 ＋ R2 ＋ Google 登入），標「後半段要做的」
 *         （規模卡是按鈕，按鈕上不放 emoji，講師 2026-12-14）
 *       「選一種內部工具」→「選一種網站規模」；圖下多一行，把三種規模接回第三～五站
 *
 * ⚠ 待講師確認：第 10、12 頁「前端放 Pages」沿用來源，第三站實際部署走 Worker 的靜態
 *   資源（workers.dev），見 ./diagrams-web 檔頭。
 *
 * ──────────────────────────────────────────────────────────────
 * 顏色是跨頁契約 —— 永遠代表角色（見 ./diagrams-web 的色彩契約）
 * ──────────────────────────────────────────────────────────────
 * 這幾頁在教「四個角色」，所以會同時出現 role-* 幾支色（CLAUDE.md 允許的例外：
 * 角色流程圖需要更多可辨識色）；角色以外不再加新的強調色，伺服器與規模卡一律中性。
 * 「被點名」一律 6px 不透明左粗條或實心號碼，淡色填色只是陪襯。
 *
 * ──────────────────────────────────────────────────────────────
 * 高度預算
 * ──────────────────────────────────────────────────────────────
 * 全部是非 bare 的 demo（放在 Panel 裡）：面板內可用 1744 × 768。
 * 根容器一律 `h-[648px] w-full max-w-[1760px]`：主區 flex-1 ＋ 底部控制列 h-11，
 * gap-5 → 主區 584。多出來的高度由 Panel 的 items-center 上下均分。
 * 沒有任何容器可以捲動，未輪到的一般 DOM 一律不掛，只有 SVG 例外。
 *
 * 浮水印在舞台右上角（y 104–147），落在 Panel 的上框與上 padding，碰不到這幾頁的內容。
 * ══════════════════════════════════════════════════════════════ */

/* ── 色票對照（Tailwind 只掃得到完整字串，不能拼 `bg-${tone}`）── */

/** 文字色 */
const R_TEXT: Record<Tone, string> = {
  user: 'text-role-user',
  client: 'text-role-client',
  backend: 'text-role-server',
  db: 'text-role-data',
  host: 'text-paper',
  net: 'text-faint',
  danger: 'text-danger',
  html: 'text-lang-html',
  css: 'text-lang-css',
  js: 'text-lang-javascript',
};

/** 實心：號碼、主要按鈕、已加入的檔案鈕。挖空字對九支強調色都 ≥6.4:1 */
const R_SOLID: Record<Tone, string> = {
  user: 'border-role-user bg-role-user text-on-accent',
  client: 'border-role-client bg-role-client text-on-accent',
  backend: 'border-role-server bg-role-server text-on-accent',
  db: 'border-role-data bg-role-data text-on-accent',
  host: 'border-muted bg-muted text-on-accent',
  net: 'border-faint bg-faint text-on-accent',
  danger: 'border-danger bg-danger text-on-accent',
  html: 'border-lang-html bg-lang-html text-on-accent',
  css: 'border-lang-css bg-lang-css text-on-accent',
  js: 'border-lang-javascript bg-lang-javascript text-on-accent',
};

/**
 * 被點名的卡片（同 kit.ts 的 TONE_CARD，換成角色 token）：
 * 淡底 ＋ /55 邊框 ＋ 不透明 6px 左粗條。淡底只有 1.2:1 上下，左粗條不能拿掉。
 */
const R_CARD: Record<Tone, string> = {
  user: 'border border-l-[6px] border-role-user/55 border-l-role-user bg-role-user/14',
  client: 'border border-l-[6px] border-role-client/55 border-l-role-client bg-role-client/14',
  backend: 'border border-l-[6px] border-role-server/55 border-l-role-server bg-role-server/14',
  db: 'border border-l-[6px] border-role-data/55 border-l-role-data bg-role-data/14',
  host: 'border border-l-[6px] border-muted/55 border-l-muted bg-muted/14',
  net: 'border border-l-[6px] border-line border-l-faint bg-panel-lift',
  danger: 'border border-l-[6px] border-danger/55 border-l-danger bg-danger/14',
  html: 'border border-l-[6px] border-lang-html/55 border-l-lang-html bg-lang-html/14',
  css: 'border border-l-[6px] border-lang-css/55 border-l-lang-css bg-lang-css/14',
  js: 'border border-l-[6px] border-lang-javascript/55 border-l-lang-javascript bg-lang-javascript/14',
};

/** 只有邊框色（講過了、但不是現在正在講的那一張；程式碼框） */
const R_EDGE: Record<Tone, string> = {
  user: 'border-role-user/55',
  client: 'border-role-client/55',
  backend: 'border-role-server/55',
  db: 'border-role-data/55',
  host: 'border-muted/55',
  net: 'border-line-soft',
  danger: 'border-danger/55',
  html: 'border-lang-html/55',
  css: 'border-lang-css/55',
  js: 'border-lang-javascript/55',
};

/**
 * 小徽章：白底 ＋ 彩色字。底色刻意是 bg-panel 不是淡色 ——
 * 彩色字疊在自己的淡底上、再疊在 ink-soft 上會掉到 4.5:1 以下。
 */
const R_CHIP: Record<Tone, string> = {
  user: 'border-role-user/55 bg-panel text-role-user',
  client: 'border-role-client/55 bg-panel text-role-client',
  backend: 'border-role-server/55 bg-panel text-role-server',
  db: 'border-role-data/55 bg-panel text-role-data',
  host: 'border-muted/55 bg-panel text-paper',
  net: 'border-faint/55 bg-panel text-muted',
  danger: 'border-danger/55 bg-panel text-danger',
  html: 'border-lang-html/55 bg-panel text-lang-html',
  css: 'border-lang-css/55 bg-panel text-lang-css',
  js: 'border-lang-javascript/55 bg-panel text-lang-javascript',
};

/** 小圓點 */
const R_DOT: Record<Tone, string> = {
  user: 'bg-role-user',
  client: 'bg-role-client',
  backend: 'bg-role-server',
  db: 'bg-role-data',
  host: 'bg-muted',
  net: 'bg-faint',
  danger: 'bg-danger',
  html: 'bg-lang-html',
  css: 'bg-lang-css',
  js: 'bg-lang-javascript',
};

/** 欄位標籤的字體規格（不含顏色；kit 的 LABEL 已經綁了 text-faint） */
const LABEL_TYPE = 'font-display text-[19px] font-semibold tracking-[0.08em]';

/** 次要按鈕（重來） */
const GHOST =
  'h-11 shrink-0 rounded-xl border border-line bg-panel px-5 text-[19px] font-semibold text-muted transition-colors duration-200 hover:border-faint hover:text-paper';

/** 停用：用本來就比較淡的 faint，不要用 opacity 壓（稽核量的是實際對比） */
const OFF = 'cursor-default border-line-soft bg-panel text-faint';

/** 主要按鈕的 hover：換成墨色，不靠 opacity（半透明會讓挖空字掉對比） */
const SOLID_HOVER = 'hover:border-paper hover:bg-paper';

/** 「這張圖」的容器：淺沙底，圖裡的伺服器框是更亮的 panel，看起來是浮在上面的白紙 */
const MAP_BOX = 'flex h-full min-h-0 flex-col rounded-2xl border border-line bg-panel-lift p-4';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* ── StepHex：六角號碼 ──────────────────────────────────── */

/** 跟 kit-ui 的 HexNum 同一個外形。HexNum 只吃九支強調色，這裡要吃角色色與伺服器的中性色 */
const HEX_CLIP = 'polygon(25% 2%, 75% 2%, 99% 50%, 75% 98%, 25% 98%, 1% 50%)';

function StepHex({ n, tone, on, size = 40 }: { n: number | string; tone: Tone; on: boolean; size?: number }) {
  return (
    <span
      className={`grid shrink-0 place-items-center font-display font-semibold transition-colors duration-300 ${
        on ? R_SOLID[tone] : 'bg-line text-paper'
      }`}
      style={{
        width: size,
        height: Math.round(size * 0.9),
        fontSize: Math.round(size * 0.42),
        clipPath: HEX_CLIP,
      }}
    >
      {n}
    </span>
  );
}

/** 欄位標籤：角色圖示 ＋ 角色色的字 */
function ColumnLabel({ icon, tone, children }: { icon: RoleIconId; tone: Tone; children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <RoleIcon id={icon} size={30} tone={tone} />
      <span className={`${LABEL_TYPE} ${R_TEXT[tone]}`}>{children}</span>
    </div>
  );
}

/* ── BrowserFrame ───────────────────────────────────────── */

/**
 * 假的瀏覽器視窗。第 4、6 頁共用。
 * 高度：標題列 52 ＋ 網址列 60（沒給 url 時不算）＋ 上下框線 2 ＋ 內容區 p-6 的 48。
 * 三顆紅綠燈是中性色：亮色的 coral / amber / teal 是深褐、深橄欖、深青，
 * 認不出是紅綠燈，只會多出三個強調色。
 */
function BrowserFrame({
  title,
  tone = 'client',
  url,
  onUrlChange,
  onGo,
  goLabel = '前往',
  children,
  className = '',
}: {
  title: string;
  tone?: Tone;
  url?: string;
  onUrlChange?: (value: string) => void;
  onGo?: () => void;
  goLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col rounded-2xl border bg-ink-soft ${R_EDGE[tone]} ${className}`}>
      <div className={`flex h-[52px] shrink-0 items-center gap-3 rounded-t-2xl border-b bg-panel-lift px-5 ${R_EDGE[tone]}`}>
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className={`ml-2 text-[19px] font-semibold ${R_TEXT[tone]}`}>{title}</span>
      </div>

      {url !== undefined && (
        <div className="flex h-[60px] shrink-0 items-center gap-3 border-b border-line-soft px-5">
          <span className={`${LABEL} shrink-0`}>網址</span>
          <input
            value={url}
            onChange={(event) => onUrlChange?.(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onGo?.();
            }}
            readOnly={onUrlChange === undefined}
            maxLength={40}
            spellCheck={false}
            aria-label="網址列"
            className="min-w-0 flex-1 rounded-full border border-line bg-panel px-4 py-1.5 font-mono text-[19px] text-paper outline-none focus:border-role-client"
          />
          {onGo && (
            <button
              type="button"
              onClick={onGo}
              className={`h-9 shrink-0 rounded-full border px-5 text-[18px] font-semibold transition-colors duration-200 ${R_SOLID.client} ${SOLID_HOVER}`}
            >
              {goLabel}
            </button>
          )}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">{children}</div>
    </div>
  );
}

/* ── ShopPage ───────────────────────────────────────────── */

interface Product {
  id: RoleIconId;
  name: string;
  price: string;
}

const PRODUCTS: Product[] = [
  { id: 'suitcase', name: '行李箱 28 吋', price: 'NT$3,280' },
  { id: 'backpack', name: '登機後背包', price: 'NT$1,180' },
  { id: 'pouch', name: '收納袋六件組', price: 'NT$480' },
];

/** 商品縮圖：空的灰方塊看起來像圖還沒載入完，所以直接把商品畫進去（手繪 SVG） */
function ProductThumb({ id, size = 96 }: { id: RoleIconId; size?: number }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg border border-line-soft bg-role-client/14">
      <RoleIcon id={id} size={size} tone="client" />
    </div>
  );
}

/** 假購物網站：第 4 頁載入完成之後顯示 */
function ShopPage({ host }: { host: string }) {
  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-4">
        <span className="min-w-0 truncate text-[24px] font-semibold text-paper">{host}</span>
        <span className={`shrink-0 rounded-full border px-4 py-1.5 text-[18px] font-semibold ${R_CHIP.client}`}>購物車 0</span>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-4">
        {PRODUCTS.map((product) => (
          <div key={product.id} className="flex min-h-0 flex-col gap-3 rounded-xl border border-line bg-panel p-4">
            <ProductThumb id={product.id} />
            <span className="text-[20px] text-paper">{product.name}</span>
            <span className={`text-[19px] font-semibold ${R_TEXT.client}`}>{product.price}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 4 頁 — LoadDemo：輸入網址之後，發生了什麼事
 *
 * 左邊是瀏覽器、右邊是運作概念圖，五拍走完一次完整的來回。
 * 網址列是真的可以打字的 input（Enter 等於按「前往」），
 * 打什麼，載入完成之後的網站標題就是什麼。
 *
 * 第 3 拍是「前端的程式碼也要先從網站空間拿下來」：前端不是本來就在你的電腦裡，
 * 它跟後端一樣放在一台機器上，打開網址才傳過來。
 *
 * 主區 584：左右各一欄（grid-cols-2 gap-6，各 860）。
 *   瀏覽器內容區 584 − 52 − 60 − 2 − 48 ＝ 422：ShopPage 標題 36 ＋ gap 16 ＋ 商品格 370
 * 底部一列 44：六角號碼 ＋ 這一拍的說明（最長 24 字 × 21 ≈ 504）＋ 圓點 ＋ 控制列（≈ 580）
 * ══════════════════════════════════════════════════════════════ */

interface LoadBeat {
  label: string;
  browser: 'idle' | 'loading' | 'done';
  /** 載入中那幾拍，瀏覽器裡顯示的字 */
  status?: string;
  lit: ArchNode[];
  ring?: ArchNode;
  arrows: ArchArrow[];
}

const LOAD_BEATS: LoadBeat[] = [
  { label: '在網址列輸入網址，按「前往」。', browser: 'idle', lit: [], arrows: [] },
  {
    label: '瀏覽器把這個網址送出去。',
    browser: 'loading',
    status: '正在找這個網址…',
    lit: ['user', 'client'],
    ring: 'client',
    arrows: ['userToClient'],
  },
  {
    label: '先從網站空間拿到前端程式碼，在瀏覽器裡跑起來。',
    browser: 'loading',
    status: '畫面的骨架出來了，資料還在路上…',
    lit: ['user', 'client', 'site'],
    ring: 'site',
    arrows: ['userToClient', 'siteToClient'],
  },
  {
    label: '前端再透過網路跟伺服器要資料，後端去資料庫拿。',
    browser: 'loading',
    status: '正在跟伺服器要商品資料…',
    lit: ['user', 'client', 'site', 'host', 'backend', 'db'],
    ring: 'db',
    arrows: ['userToClient', 'siteToClient', 'clientToBackend', 'backendToDb', 'dbToBackend'],
  },
  {
    label: '資料送回前端，網站就出現在你的瀏覽器裡。',
    browser: 'done',
    lit: ['user', 'client', 'site', 'host', 'backend', 'db'],
    ring: 'client',
    arrows: ['userToClient', 'siteToClient', 'clientToBackend', 'backendToDb', 'dbToBackend', 'backendToClient'],
  },
];

export function LoadDemo() {
  const [url, setUrl] = useState('shop.example');
  const [beat, setBeat] = useState(0);
  const total = LOAD_BEATS.length;
  const current = LOAD_BEATS[beat];
  const host = url.trim() === '' ? 'shop.example' : url.trim();

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
        <BrowserFrame title="瀏覽器" url={url} onUrlChange={setUrl} onGo={() => setBeat(1)} className="h-full">
          {current.browser === 'idle' && (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
              <RoleIcon id="browser" size={72} tone="net" muted />
              <span className="text-[22px] text-muted">還沒有內容 —— 按「前往」開始</span>
            </div>
          )}

          {current.browser === 'loading' && (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
              <span
                className={`max-w-full truncate rounded-full border px-5 py-2 font-mono text-[20px] font-semibold ${R_CHIP.client}`}
              >
                {host}
              </span>
              <span key={current.status} className="slide-enter text-[20px] text-muted">
                {current.status}
              </span>
            </div>
          )}

          {current.browser === 'done' && <ShopPage host={host} />}
        </BrowserFrame>

        <div className={MAP_BOX}>
          <ArchMap lit={current.lit} ring={current.ring} arrows={current.arrows} frames="server" showSite />
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <StepHex n={beat + 1} tone="client" on />
          <span key={beat} className="slide-enter truncate text-[21px] font-semibold text-paper">
            {current.label}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-6">
          <StepDots total={total} current={beat} tone="blue" onPick={setBeat} />
          <StepControls
            current={beat}
            total={total}
            tone="blue"
            onPick={(index) => setBeat(clamp(index, 0, total - 1))}
            onReset={() => setBeat(0)}
          />
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 5 頁 — RolesDemo：前端、後端、伺服器、資料庫
 *
 * 同一張 ArchMap，左邊逐張點亮說明卡。**四張卡從第一拍就全部掛著**，
 * 台下先看到「總共要講四件事」，再看它們一個一個亮起來。
 *
 * ExplainCard 三種狀態（第 10 頁也用）：
 *   還沒講到  白卡、淡框、灰色號碼、文字 muted
 *   講過了    白卡、角色色的框、實心號碼、名字轉角色色 —— 號碼與名字是不透明訊號
 *   正在講    再加淡底與不透明的 6px 左粗條
 * 講過的卡片會一直留著顏色：這一頁在教的就是「哪個角色是什麼顏色」。
 *
 * 四張卡各 (584 − 36) / 4 ＝ 137：號碼列 41 ＋ 主句 32 ＋ 說明 29 ＋ gap 12 ≈ 114
 * ══════════════════════════════════════════════════════════════ */

interface RoleCard {
  /** 這張卡點亮的節點，第一個是焦點 */
  nodes: ArchNode[];
  arrows?: ArchArrow[];
  tone: Tone;
  name: string;
  lead: string;
  detail: string;
}

const ROLE_CARDS: RoleCard[] = [
  {
    nodes: ['client', 'site'],
    arrows: ['siteToClient'],
    tone: 'client',
    name: '前端',
    lead: '你在螢幕上看到、點得到的那一層。',
    detail: '它的程式碼也要有地方放（網站空間），打開網址才傳到瀏覽器執行。',
  },
  {
    nodes: ['backend'],
    tone: 'backend',
    name: '後端',
    lead: '一整包處理邏輯的程式，決定每個請求該做什麼。',
    detail: '但程式碼放在那裡不會自己動，要有人把它跑起來。',
  },
  {
    nodes: ['host'],
    tone: 'host',
    name: '伺服器',
    lead: '一台一直開著的機器，負責把後端程式跑起來。',
    detail: '放前端的網站空間其實也是這種機器；「雲端」就是別人家的機器。',
  },
  {
    nodes: ['db'],
    tone: 'db',
    name: '資料庫',
    lead: '專門存資料的地方，也放在伺服器上。',
    detail: '程式負責做事，資料要長期留著就交給資料庫。',
  },
];

type CardState = 'idle' | 'seen' | 'active';

function ExplainCard({
  index,
  tone,
  name,
  lead,
  detail,
  state,
}: {
  index: number;
  tone: Tone;
  name: string;
  lead: string;
  detail: string;
  state: CardState;
}) {
  const on = state !== 'idle';
  const skin =
    state === 'active'
      ? R_CARD[tone]
      : state === 'seen'
        ? `border border-l-[6px] bg-panel ${R_EDGE[tone]}`
        : 'border border-l-[6px] border-line-soft bg-panel';

  return (
    <div
      className={`flex min-h-0 flex-1 flex-col justify-center gap-1.5 rounded-2xl px-7 transition-colors duration-300 ${skin}`}
    >
      <div className="flex items-center gap-3">
        <StepHex n={index} tone={tone} on={on} />
        <span className={`text-[27px] font-semibold ${on ? R_TEXT[tone] : 'text-muted'}`}>{name}</span>
      </div>
      <p className={`text-[21px] leading-[1.5] ${on ? 'text-paper' : 'text-muted'}`}>{lead}</p>
      <p className={`text-[19px] leading-[1.5] ${on ? 'text-muted' : 'text-faint'}`}>{detail}</p>
    </div>
  );
}

const cardState = (index: number, beat: number): CardState => (index === beat - 1 ? 'active' : index < beat ? 'seen' : 'idle');

export function RolesDemo() {
  const [beat, setBeat] = useState(0);
  const total = ROLE_CARDS.length + 1;
  const currentCard = beat > 0 ? ROLE_CARDS[beat - 1] : undefined;
  const seen = ROLE_CARDS.slice(0, beat);
  const lit = seen.flatMap((card) => card.nodes);
  const arrows = seen.flatMap((card) => card.arrows ?? []);

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
        <div className="flex min-h-0 flex-col gap-3">
          {ROLE_CARDS.map((card, index) => (
            <ExplainCard
              key={card.name}
              index={index + 1}
              tone={card.tone}
              name={card.name}
              lead={card.lead}
              detail={card.detail}
              state={cardState(index, beat)}
            />
          ))}
        </div>

        <div className={MAP_BOX}>
          <ArchMap lit={lit} ring={currentCard?.nodes[0]} arrows={arrows} frames="server" showSite />
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-between gap-6">
        <span className="text-[21px] text-muted">
          {currentCard
            ? `現在講的是「${currentCard.name}」，右圖對應的那一格會亮起來。`
            : '四個角色，一次講一個 —— 按「下一步」開始。'}
        </span>
        <StepControls
          current={beat}
          total={total}
          tone="acid"
          onPick={(index) => setBeat(clamp(index, 0, total - 1))}
          onReset={() => setBeat(0)}
        />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 6 頁 — FrontendDemo：前端是用什麼寫的
 *
 * 左邊三段程式碼、右邊網頁預覽。逐段加上去，右邊跟著變：
 *   只有 HTML → 沒有樣式的純結構
 *   加上 CSS  → 排版與顏色出現
 *   加上 JS   → 按鈕才真的會動
 * 三個檔案框全程都掛著（沒加的顯示虛線與「尚未加入」），切換時版面不會跳。
 *
 * 高度：檔案鈕列 40 ＋ 三個程式碼框 172 × 3 ＋ gap-2 × 3 ＝ 580 ≤ 584
 * （來源是 44 ＋ 174 × 3 ＋ 10 × 3 ＝ 596，其實超出 12，這裡照亮色版收緊）
 * ══════════════════════════════════════════════════════════════ */

interface CodeFile {
  tone: Tone;
  filename: string;
  language: 'html' | 'css' | 'javascript';
  label: string;
  code: string;
}

const CODE_FILES: CodeFile[] = [
  {
    tone: 'html',
    filename: 'index.html',
    language: 'html',
    label: '結構：畫面上有哪些東西',
    code: `<div class="card">
  <p class="name">行李箱 28 吋</p>
  <button id="add">加入購物車</button>
</div>`,
  },
  {
    tone: 'css',
    filename: 'style.css',
    language: 'css',
    label: '樣式：這些東西長什麼樣子',
    code: `.card { border: 1px solid gray; border-radius: 12px; }
.name { font-size: 20px; font-weight: 600; }
button { background: navy; color: white; }
button:hover { opacity: 0.85; }`,
  },
  {
    tone: 'js',
    filename: 'main.js',
    language: 'javascript',
    label: '行為：點下去會發生什麼事',
    code: `const btn = document.getElementById('add');
btn.addEventListener('click', () => {
  cart.count = cart.count + 1;
});`,
  },
];

/**
 * 緊湊版的程式碼框。共用的 CodeBlock padding 比較寬鬆，三段疊起來會超出，
 * 所以這一頁自己排一份小的：檔名列 36 ＋ py-3 的 24 ＋ 4 行 × 27 ＝ 168，框定 172。
 */
function MiniCode({ file, on }: { file: CodeFile; on: boolean }) {
  return (
    <div
      className={`flex h-[172px] shrink-0 flex-col overflow-hidden rounded-xl border ${
        on ? `${R_EDGE[file.tone]} bg-ink-soft` : 'border-dashed border-line bg-panel-lift'
      }`}
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line-soft px-4">
        <span className={`size-2.5 rounded-full ${on ? R_DOT[file.tone] : 'bg-line'}`} />
        <span className={`font-mono text-[17px] font-semibold ${on ? R_TEXT[file.tone] : 'text-faint'}`}>{file.filename}</span>
        <span className={`ml-auto text-[17px] ${on ? 'text-muted' : 'text-faint'}`}>{on ? file.label : '尚未加入'}</span>
      </div>

      {on ? (
        <Highlight theme={codeTheme} code={file.code} language={file.language}>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`${className} min-h-0 flex-1 px-4 py-3 text-[18px] leading-[1.5] [font-variant-ligatures:none]`}
              style={style}
            >
              {tokens.map((line, index) => (
                <div key={index} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <span className="text-[19px] text-faint">按上面那一排把它加進來</span>
        </div>
      )}
    </div>
  );
}

export function FrontendDemo() {
  /** 已經加進來幾個檔案，0–3（累加式：點第 N 顆＝前 N 個都加進來） */
  const [level, setLevel] = useState(0);
  const [count, setCount] = useState(0);
  const [poked, setPoked] = useState(0);
  const hasJs = level >= 3;

  const handleAddToCart = () => {
    if (hasJs) setCount((value) => value + 1);
    else setPoked((value) => value + 1);
  };

  const pick = (next: number) => {
    setLevel(next);
    setCount(0);
    setPoked(0);
  };

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
        {/* 左：三個檔案 */}
        <div className="flex min-h-0 flex-col gap-2">
          <div className="flex h-10 shrink-0 items-center gap-3">
            {CODE_FILES.map((file, index) => {
              const on = level >= index + 1;
              return (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => pick(index + 1)}
                  aria-pressed={on}
                  className={`inline-flex h-10 items-center rounded-xl border px-4 font-mono text-[18px] font-semibold transition-colors duration-200 ${
                    on ? R_SOLID[file.tone] : 'border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift'
                  }`}
                >
                  {file.filename}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => pick(0)}
              className="ml-auto h-10 rounded-xl border border-line bg-panel px-4 text-[18px] font-semibold text-muted transition-colors duration-200 hover:border-faint hover:text-paper"
            >
              重來
            </button>
          </div>

          {CODE_FILES.map((file, index) => (
            <MiniCode key={file.filename} file={file} on={level >= index + 1} />
          ))}
        </div>

        {/* 右：網頁預覽。bg-panel 是最亮的表面 ＋ text-paper：網頁預設就是白底，「無樣式」那一拍才有說服力 */}
        <BrowserFrame title="網頁預覽" className="h-full">
          <div className="flex min-h-0 flex-1 flex-col gap-4 rounded-xl border border-line-soft bg-panel p-8">
            {level === 0 && (
              <div className="flex min-h-0 flex-1 items-center justify-center">
                <span className="text-[22px] text-muted">還沒有任何檔案，畫面是空的</span>
              </div>
            )}

            {level >= 1 && (
              <>
                <div className="flex shrink-0 items-center justify-between">
                  <span className="text-[19px] text-muted">
                    {level === 1
                      ? '只有 HTML：有內容，但沒有排版'
                      : level === 2
                        ? '加上 CSS：排版與顏色出現了'
                        : '加上 JavaScript：按鈕開始有反應'}
                  </span>
                  <span className="rounded-full border border-line px-4 py-1 text-[19px] font-semibold text-paper">
                    購物車 {count}
                  </span>
                </div>

                <div className="flex min-h-0 flex-1 items-center justify-center">
                  {level === 1 ? (
                    <div className="w-full font-serif">
                      <p className="text-[24px] text-paper">行李箱 28 吋</p>
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        className="mt-2 border border-faint bg-ink-soft px-3 py-1 font-serif text-[20px] text-paper"
                      >
                        加入購物車
                      </button>
                    </div>
                  ) : (
                    <div className="w-full max-w-[420px] rounded-xl border border-faint p-7">
                      <p className="text-[26px] font-semibold text-paper">行李箱 28 吋</p>
                      <button
                        type="button"
                        onClick={handleAddToCart}
                        className="mt-5 rounded-lg bg-role-client px-6 py-2.5 text-[21px] font-semibold text-on-accent transition-opacity duration-200 hover:opacity-85"
                      >
                        加入購物車
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex h-9 shrink-0 items-center">
            {level >= 1 && level < 3 && poked > 0 && (
              <span
                key={poked}
                className={`slide-enter rounded-full border px-4 py-1 text-[18px] font-semibold ${R_CHIP.danger}`}
              >
                按了沒有反應 —— 還沒加上 main.js，這顆按鈕還沒有行為
              </span>
            )}
            {hasJs && (
              <span className={`rounded-full border px-4 py-1 text-[18px] font-semibold ${R_CHIP.js}`}>
                數字是 JavaScript 加的，重新整理就會歸零 —— 資料沒有存在任何地方
              </span>
            )}
          </div>
        </BrowserFrame>
      </div>

      <div className="flex h-11 shrink-0 items-center">
        <span className="text-[21px] text-muted">
          這三個檔案都在你的瀏覽器裡執行，所以前端不負責保存資料 —— 重新整理，購物車的數字就沒了。
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 7 頁 — WhyBackendDemo：為什麼需要後端
 *
 * 三欄：前端 / 後端 / 資料庫。兩顆按鈕走同一條流程，差別只在第二關：
 *   加入購物車       四關全過，資料庫真的多一筆
 *   別人想幫你加一件  第二關「確認你是誰」就被擋下來，後面兩關根本沒發生
 * 每 850ms 前進一關（kit 的 usePlayer，翻頁時計時器會清掉）。
 *
 * 欄寬 380 / 936 / 380。後端欄：標題 30 ＋ 四列 (434 − 36) / 4 ≈ 100 ＋ 結果列 48。
 * 每一列的文字寬度 ≈ 650，最長一句 20 字 × 22 ＝ 440。
 * ══════════════════════════════════════════════════════════════ */

const BACKEND_STEPS = [
  { text: '先看資料庫有沒有這個商品、還有沒有庫存', note: '查資料' },
  { text: '確認你是誰、有沒有登入', note: '安全性' },
  { text: '把這個品項寫進你的購物車', note: '寫資料' },
  { text: '回一句「加好了」給前端', note: '回應' },
];

/** 冒名的請求停在第幾關（1 起算） */
const IMPOSTOR_STOP_AT = 2;

type CartMode = 'self' | 'other';

export function WhyBackendDemo() {
  const [mode, setMode] = useState<CartMode | null>(null);
  /** phase −1 ＝還沒開始；phase k ＝前 k 關已經走過 */
  const { phase, play, reset } = usePlayer(850);

  const start = (next: CartMode) => {
    setMode(next);
    play((next === 'other' ? IMPOSTOR_STOP_AT : BACKEND_STEPS.length) + 1);
  };

  const restart = () => {
    reset();
    setMode(null);
  };

  const running = mode !== null && phase >= 0;
  const blocked = mode === 'other' && phase >= IMPOSTOR_STOP_AT;
  const done = mode === 'self' && phase >= BACKEND_STEPS.length;

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-[380px_1fr_380px] gap-6">
        {/* 前端 */}
        <div className="flex min-h-0 flex-col gap-4 rounded-2xl border border-line bg-panel-lift p-6">
          <ColumnLabel icon="browser" tone="client">
            前端
          </ColumnLabel>
          <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-line bg-panel p-4">
            <ProductThumb id="suitcase" size={128} />
            <span className="text-[22px] font-semibold text-paper">行李箱 28 吋</span>
            <span className={`text-[20px] font-semibold ${R_TEXT.client}`}>NT$3,280</span>
          </div>
          <button
            type="button"
            onClick={() => start('self')}
            className={`h-12 shrink-0 rounded-xl border text-[21px] font-semibold transition-colors duration-200 ${R_SOLID.client} ${SOLID_HOVER}`}
          >
            加入購物車
          </button>
          <button
            type="button"
            onClick={() => start('other')}
            className={`h-12 shrink-0 rounded-xl border text-[20px] font-semibold transition-colors duration-200 hover:bg-danger/14 ${R_CHIP.danger}`}
          >
            別人想幫你加一件
          </button>
        </div>

        {/* 後端：外框中性，四關走過的會亮成後端的色 */}
        <div className="flex min-h-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-6">
          <div className="flex shrink-0 items-center justify-between gap-4">
            <ColumnLabel icon="server" tone="backend">
              後端
            </ColumnLabel>
            <span className="text-[19px] text-muted">{running ? '收到前端送來的請求，開始逐項檢查' : '等待前端送來請求'}</span>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {BACKEND_STEPS.map((step, index) => {
              const reached = running && phase > index;
              const failed = reached && mode === 'other' && index === IMPOSTOR_STOP_AT - 1;
              const skin = failed ? R_CARD.danger : reached ? R_CARD.backend : 'border border-l-[6px] border-line-soft bg-panel';

              return (
                <div
                  key={step.text}
                  className={`flex min-h-0 flex-1 items-center gap-4 rounded-xl px-5 transition-colors duration-300 ${skin}`}
                >
                  <StepHex n={index + 1} tone={failed ? 'danger' : 'backend'} on={reached} />
                  <span className={`flex w-[18px] shrink-0 justify-center ${failed ? 'text-danger' : R_TEXT.backend}`}>
                    {reached && (failed ? <CrossMark size={18} /> : <CheckMark size={18} />)}
                  </span>
                  <span className={`min-w-0 flex-1 text-[22px] ${reached ? 'text-paper' : 'text-muted'}`}>
                    {failed ? '確認你是誰 —— 這不是你本人，拒絕' : step.text}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-3 py-1 text-[17px] font-semibold ${
                      failed ? R_SOLID.danger : reached ? R_CHIP.backend : 'border-line-soft bg-panel text-faint'
                    }`}
                  >
                    {failed ? '擋下來' : step.note}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex h-12 shrink-0 items-center">
            {done && (
              <span className={`slide-enter rounded-full border px-5 py-2 text-[20px] font-semibold ${R_CHIP.backend}`}>
                🎉 四關都過了，資料庫多了一筆，前端才收到「加好了」
              </span>
            )}
            {blocked && (
              <span className={`slide-enter rounded-full border px-5 py-2 text-[20px] font-semibold ${R_CHIP.danger}`}>
                🙅 第二關就被擋下來，後面兩件事根本沒有發生
              </span>
            )}
            {!done && !blocked && <span className="text-[20px] text-muted">前端只按了一下，這一整串都是後端在做。</span>}
          </div>
        </div>

        {/* 資料庫 */}
        <div className="flex min-h-0 flex-col gap-4 rounded-2xl border border-line bg-panel-lift p-6">
          <ColumnLabel icon="database" tone="db">
            資料庫
          </ColumnLabel>
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <span className="text-[20px] text-muted">你的購物車</span>
            {done ? (
              <div className={`slide-enter flex items-center justify-between rounded-xl px-5 py-4 ${R_CARD.db}`}>
                <span className="text-[21px] font-semibold text-paper">行李箱 28 吋</span>
                <span className={`font-mono text-[21px] font-semibold ${R_TEXT.db}`}>× 1</span>
              </div>
            ) : (
              <div className="flex items-center justify-center rounded-xl border border-dashed border-line bg-panel px-5 py-4">
                <span className="text-[20px] text-muted">目前是空的</span>
              </div>
            )}
            {blocked && (
              <div className={`slide-enter flex items-center gap-3 rounded-xl px-5 py-4 ${R_CARD.danger}`}>
                <span className="text-danger">
                  <CrossMark size={18} />
                </span>
                <span className="text-[20px] font-semibold text-paper">沒有被寫進來</span>
              </div>
            )}
          </div>
          <span className="shrink-0 text-[19px] leading-snug text-muted">資料庫只接受後端送來的、而且已經檢查過的寫入。</span>
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-between gap-6">
        <span className="text-[21px] text-muted">
          兩顆按鈕走同一條流程，差別只在第二關「確認你是誰」—— 第五站就要親手做出這一關 🔐
        </span>
        <button type="button" onClick={restart} className={GHOST}>
          重來
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 8 頁 — DatabaseDemo：什麼是資料庫
 *
 * 「資料庫像一張只有後端能動的試算表」：
 *   左上（後端）  按了真的多一列（最多 3 列，滿了按鈕停用）
 *   左下（前端）  按了被擋下來 —— 任何人都能改的話，交易紀錄就可以被竄改
 *
 * 左欄 560、兩張卡各 282。右欄 1160：標題 40 ＋ 表格 416 ＋ 訊息列 48。
 * 表格是算死的：欄名 52 ＋ 最多 6 列 × 56 ＋ 分隔線 ≈ 395，列數上限就是為了不溢出。
 * 會員名字都是虛構的。
 * ══════════════════════════════════════════════════════════════ */

interface SheetRow {
  id: string;
  member: string;
  item: string;
  amount: string;
  at: string;
}

const SHEET_COLUMNS = ['訂單編號', '會員', '商品', '金額', '建立時間'];

const SHEET_SEED: SheetRow[] = [
  { id: 'A-1041', member: '王小美', item: '收納袋六件組', amount: 'NT$480', at: '10:12' },
  { id: 'A-1042', member: '陳大文', item: '登機後背包', amount: 'NT$1,180', at: '10:25' },
  { id: 'A-1043', member: '林佳穎', item: '行李箱 28 吋', amount: 'NT$3,280', at: '10:41' },
];

const SHEET_MORE: SheetRow[] = [
  { id: 'A-1044', member: '你', item: '行李箱 28 吋', amount: 'NT$3,280', at: '10:58' },
  { id: 'A-1045', member: '黃郁婷', item: '收納袋六件組', amount: 'NT$480', at: '11:03' },
  { id: 'A-1046', member: '張力仁', item: '登機後背包', amount: 'NT$1,180', at: '11:17' },
];

const SHEET_GRID = 'grid-cols-[150px_130px_1fr_150px_140px]';

export function DatabaseDemo() {
  const [added, setAdded] = useState(0);
  const [rejected, setRejected] = useState(0);
  const rows = [...SHEET_SEED, ...SHEET_MORE.slice(0, added)];
  const full = added >= SHEET_MORE.length;

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-[560px_1fr] gap-6">
        <div className="flex min-h-0 flex-col gap-5">
          <div className="flex min-h-0 flex-1 flex-col justify-center gap-4 rounded-2xl border border-line bg-panel-lift px-7">
            <ColumnLabel icon="server" tone="backend">
              後端
            </ColumnLabel>
            <p className="text-[22px] leading-[1.55] text-paper">後端可以照著寫好的規則，新增或修改這張表裡的資料。</p>
            <button
              type="button"
              onClick={() => setAdded((value) => Math.min(SHEET_MORE.length, value + 1))}
              disabled={full}
              className={`h-12 w-full shrink-0 rounded-xl border text-[21px] font-semibold transition-colors duration-200 ${
                full ? OFF : `${R_SOLID.backend} ${SOLID_HOVER}`
              }`}
            >
              {full ? '已經加到這一頁放得下的上限' : '後端新增一筆訂單'}
            </button>
          </div>

          <div className={`flex min-h-0 flex-1 flex-col justify-center gap-4 rounded-2xl px-7 ${R_CARD.danger}`}>
            <ColumnLabel icon="browser" tone="danger">
              前端
            </ColumnLabel>
            <p className="text-[22px] leading-[1.55] text-paper">如果任何人都能直接改這張表，交易紀錄就可以被竄改。</p>
            <button
              type="button"
              onClick={() => setRejected((value) => value + 1)}
              className="h-12 w-full shrink-0 rounded-xl border border-danger bg-panel text-[21px] font-semibold text-danger transition-colors duration-200 hover:bg-danger/14"
            >
              從前端直接把金額改成 NT$1
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-col gap-4 rounded-2xl border border-line bg-panel p-6">
          <div className="flex h-10 shrink-0 items-center gap-3">
            <RoleIcon id="sheet" size={32} tone="db" />
            <span className="font-display text-[25px] font-semibold text-paper">訂單資料表</span>
            <span className={`ml-auto rounded-full border px-4 py-1 text-[18px] font-semibold ${R_CHIP.db}`}>
              {rows.length} 筆
            </span>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-line">
            <div
              className={`grid h-[52px] shrink-0 ${SHEET_GRID} items-center border-b border-l-[6px] border-line border-l-transparent bg-ink-soft`}
            >
              {SHEET_COLUMNS.map((column) => (
                <span key={column} className="px-5 text-[18px] font-semibold text-muted">
                  {column}
                </span>
              ))}
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              {rows.map((row, index) => {
                const newest = index === rows.length - 1 && added > 0;
                return (
                  <div
                    key={row.id}
                    className={`grid h-[56px] shrink-0 ${SHEET_GRID} items-center border-b border-l-[6px] border-line-soft transition-colors duration-300 last:border-b-0 ${
                      newest ? 'slide-enter border-l-role-data bg-role-data/14' : 'border-l-transparent'
                    }`}
                  >
                    <span className="px-5 font-mono text-[19px] text-muted">{row.id}</span>
                    <span className="px-5 text-[20px] text-paper">{row.member}</span>
                    <span className="px-5 text-[20px] text-paper">{row.item}</span>
                    <span className={`px-5 font-mono text-[19px] font-semibold ${newest ? 'text-paper' : R_TEXT.db}`}>
                      {row.amount}
                    </span>
                    <span className="px-5 font-mono text-[19px] text-muted">{row.at}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex h-12 shrink-0 items-center">
            {rejected > 0 ? (
              <span
                key={rejected}
                className={`slide-enter rounded-full border px-5 py-2 text-[20px] font-semibold ${R_CHIP.danger}`}
              >
                🙅 拒絕：資料庫不對外開放，只有後端連得上 —— 這張表一個字都沒變
              </span>
            ) : (
              <span className="text-[20px] text-muted">欄位、每一列，跟你熟悉的試算表是同一回事。</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-between gap-6">
        <span className="text-[21px] text-muted">兩顆按鈕都對著同一張表，只有後端那顆真的改得動。</span>
        <button
          type="button"
          onClick={() => {
            setAdded(0);
            setRejected(0);
          }}
          className={GHOST}
        >
          重來
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 10 頁 — ServerDemo：伺服器是什麼
 *
 * 同一張 ArchMap 開 deployMode：使用者與網路整組收掉。節點一格都沒動，
 * 只有灰框在變 —— 沒有框 → 一個框 → 三個框。第 3 拍（cloudflare）三個框
 * 標上 Cloudflare Pages / Worker / D1：這一頁在回答「Cloudflare 幫你準備了什麼」。
 *
 * 三張卡各 (584 − 32) / 3 ＝ 184。
 * ══════════════════════════════════════════════════════════════ */

interface ServerBeat {
  card: { name: string; lead: string; detail: string };
  lit: ArchNode[];
  frames: ArchFrames;
  ring?: ArchNode;
  cloudflare?: boolean;
}

const SERVER_BEATS: ServerBeat[] = [
  {
    card: {
      name: '它們自己不會動',
      lead: '前端是程式、後端是程式，資料庫是一份要存起來的資料。',
      detail: '這三個都只是檔案，沒有人把它們跑起來就什麼都不會發生。',
    },
    lit: ['client', 'backend', 'db'],
    frames: 'none',
  },
  {
    card: {
      name: '最單純：放同一台',
      lead: '一台伺服器就可以同時放前端、後端與資料庫。',
      detail: '但這台機器要有人顧：開機、更新、壞了要修。',
    },
    lit: ['client', 'backend', 'db', 'host'],
    frames: 'one',
    ring: 'host',
  },
  {
    card: {
      name: 'Cloudflare 幫你拆好了',
      lead: '前端放 Pages、後端放 Worker、資料庫放 D1。',
      detail: '機器是 Cloudflare 在顧，你只要把東西放上去。',
    },
    lit: ['client', 'backend', 'db', 'host'],
    frames: 'three',
    ring: 'host',
    cloudflare: true,
  },
];

export function ServerDemo() {
  const [beat, setBeat] = useState(0);
  const total = SERVER_BEATS.length + 1;
  const current = beat > 0 ? SERVER_BEATS[beat - 1] : undefined;

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
        <div className="flex min-h-0 flex-col gap-4">
          {SERVER_BEATS.map((item, index) => (
            <ExplainCard
              key={item.card.name}
              index={index + 1}
              tone="host"
              name={item.card.name}
              lead={item.card.lead}
              detail={item.card.detail}
              state={cardState(index, beat)}
            />
          ))}
        </div>

        <div className={MAP_BOX}>
          <ArchMap
            lit={current?.lit ?? []}
            ring={current?.ring}
            frames={current?.frames ?? 'none'}
            deployMode
            cloudflare={current?.cloudflare ?? false}
          />
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center justify-between gap-6">
        <span className="text-[21px] text-muted">右邊三個方塊的位置從頭到尾沒有動過，變的只有外面那個框。</span>
        <StepControls
          current={beat}
          total={total}
          tone="acid"
          onPick={(index) => setBeat(clamp(index, 0, total - 1))}
          onReset={() => setBeat(0)}
        />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 12 頁 — ScaleArchDemo：這些觀念如何幫助 AI Coding · 架構
 *
 * 左邊選規模、右邊看架構。規模卡走中性色：顏色在這份簡報代表角色，
 * 不代表大小，大小用 1–3 個小方塊表示。選中 ＝ 下沉底 ＋ 6px 墨色左粗條。
 *
 * 最大那一格就是後半段（第四、五站）要做的作品，當作前後兩段的橋；
 * 圖下那一行把三種規模分別接回第三站、第四站、第五站。
 *
 * 左欄 520：標籤 27 ＋ 三張卡各 ≈ 170。
 * 右欄 1200：標題列 40 ＋ 圖 ≈ 420 ＋ 橋接列 44；圖 viewBox 1240 × 440 被寬度限制在 0.93 倍 ≈ 408 高。
 * ══════════════════════════════════════════════════════════════ */

interface Scale {
  id: ScaleId;
  name: string;
  example: string;
  blurb: string;
  weight: number;
  place: string;
  bridge: string;
  /** 後半段要做的就是這一種 */
  ours?: boolean;
}

const SCALES: Scale[] = [
  {
    id: 'solo',
    name: '我自己的小工具',
    example: '午餐吃什麼轉盤',
    blurb: '只有自己用，不用登入',
    weight: 1,
    place: 'Pages 就夠了',
    bridge: '🚀 第三站做的就是這一種：只有前端，放上去就打得開',
  },
  {
    id: 'group',
    name: '朋友一起用的工具',
    example: '讀書會預約表',
    blurb: '幾個朋友一起用，資料要留著',
    weight: 2,
    place: 'Pages ＋ Worker ＋ D1',
    bridge: '🗂️ 第四站會做到這裡：多了 Worker 和 D1，資料才留得住',
  },
  {
    id: 'full',
    name: '要登入、能放照片的網站',
    example: '活動照片牆',
    blurb: '先用 Google 登入，資料和照片都要留著',
    weight: 3,
    place: 'Pages ＋ Worker ＋ D1 ＋ R2 ＋ Google 登入',
    bridge: '🔐 第四、五站要做完的就是這一種：D1 存資料、R2 放照片（選做），再加上 Google 登入',
    ours: true,
  },
];

function ScalePicker({ picked, onPick }: { picked: number; onPick: (index: number) => void }) {
  return (
    <div className="flex min-h-0 flex-col gap-4">
      <span className={`${LABEL} shrink-0`}>選一種網站規模</span>
      {SCALES.map((scale, index) => {
        const active = index === picked;
        return (
          <button
            key={scale.id}
            type="button"
            onClick={() => onPick(index)}
            aria-pressed={active}
            className={`flex min-h-0 flex-1 flex-col justify-center gap-2 rounded-2xl border border-l-[6px] px-7 text-left transition-colors duration-200 ${
              active
                ? 'border-muted/55 border-l-paper bg-ink-soft'
                : 'border-line border-l-line-soft bg-panel hover:bg-panel-lift'
            }`}
          >
            <div className="flex items-center gap-2">
              {Array.from({ length: 3 }, (_, i) => (
                <span
                  key={i}
                  className={`size-4 rounded-sm border ${i < scale.weight ? 'border-muted bg-muted' : 'border-line bg-panel'}`}
                />
              ))}
              <span className={`ml-2 text-[18px] ${active ? 'text-muted' : 'text-faint'}`}>例如：{scale.example}</span>
              {scale.ours && (
                <span className={`ml-auto rounded-full border px-3 py-0.5 text-[16px] font-semibold ${TONE_SOLID.acid}`}>
                  後半段要做的
                </span>
              )}
            </div>
            <span className={`font-display text-[28px] font-semibold ${active ? 'text-paper' : 'text-muted'}`}>{scale.name}</span>
            <span className={`text-[20px] ${active ? 'text-paper' : 'text-muted'}`}>{scale.blurb}</span>
          </button>
        );
      })}
    </div>
  );
}

export function ScaleArchDemo() {
  const [picked, setPicked] = useState(0);
  const scale = SCALES[picked];

  return (
    <div className="flex h-[648px] w-full max-w-[1760px] flex-col gap-5">
      <div className="grid min-h-0 flex-1 grid-cols-[520px_1fr] gap-6">
        <ScalePicker picked={picked} onPick={setPicked} />

        <div className="flex min-h-0 flex-col gap-4 rounded-2xl border border-line bg-panel-lift p-6">
          <div className="flex h-10 shrink-0 items-center justify-between gap-4">
            <span className={LABEL}>這種網站要準備什麼</span>
            <span className="rounded-full border border-line bg-panel px-4 py-1 text-[19px] font-semibold text-paper">
              {scale.place}
            </span>
          </div>
          <div key={scale.id} className="slide-enter min-h-0 flex-1">
            <ScaleArchDiagram scaleId={scale.id} />
          </div>
          <div className="flex h-11 shrink-0 items-center rounded-xl border border-line bg-panel px-5">
            <span key={scale.id} className="slide-enter text-[19px] text-paper">
              {scale.bridge}
            </span>
          </div>
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center">
        <span className="text-[21px] text-muted">
          同樣叫「做一個網站」，三種要準備的東西差很多 —— 先講清楚是哪一種，AI 才知道要用 Cloudflare 的哪幾樣。
        </span>
      </div>
    </div>
  );
}
