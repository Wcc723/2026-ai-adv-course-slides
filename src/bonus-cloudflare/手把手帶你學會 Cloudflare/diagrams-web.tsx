import type { ReactElement } from 'react';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 第一站、第二站前半的圖解
 *
 *   ArchMap           第 4、5、10 頁共用的「運作概念圖」
 *   RoleIcon          角色與商品的小圖示（瀏覽器、伺服器、資料庫、行李箱…）
 *   DeployDiagram     第 11 頁：每個部分放到 Cloudflare 的哪裡
 *   ScaleArchDiagram  第 12 頁：三種規模的網站各要準備哪幾樣
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源
 * ──────────────────────────────────────────────────────────────
 * 六角內部教育訓練〈Cloudflare 入門〉的 diagrams-web.tsx（貼紙風）。
 * 樣式的底是本 repo〈從 0 到 1 的網站開發〉的 diagrams-web.tsx（已經是亮色版），
 * 那份的 ArchMap 拿掉了 frames／showSite／deployMode 三種模式，這裡從來源補回來。
 * 跨簡報一律複製、不 import（CLAUDE.md）。查證日 2026-12-13。
 *
 * 相對來源改了什麼：
 *   - 貼紙方塊（不透明 pop 填色 ＋ 3px 墨紫框 ＋ 往右下偏 5 的實心陰影）
 *     → 亮色版 FlowBox：點名後填自己的角色色 0.18 ＋ 不透明的角色色描邊。
 *     陰影矩形整個刪掉；DeployDiagram 服務標籤的 rotate(-2) 歪貼與陰影也拿掉
 *   - `cloudflare` 模式原本把後端、資料庫的第二行字改成「（Cloudflare Worker）」
 *     「（Cloudflare D1）」，跟拆開的三個框的標籤重複，改成只換框的標籤
 *     （Cloudflare Pages / Worker / D1），節點自己的說明不動
 *   - ScaleArchDiagram 的三種規模從「我自己／部門／全公司的內部工具」改成
 *     給個人學員的「我自己的小工具／朋友一起用／後半段要做的那種」：
 *       「同事的瀏覽器」→「瀏覽器」＋ 每種規模各自一行「誰在用」
 *       「會議室預約表」→「讀書會預約表」
 *       最大那一格原本是「請假與報帳系統（簽核流程、收據照片）」，
 *       改成這堂課第四、五站要做的作品：D1 存資料 ＋ R2 放照片 ＋ Google 登入，
 *       多畫一張「Google 登入」卡（不在 Cloudflare 上，虛線表示外部服務）。
 *       Worker 的「登入與權限」改成「確認你是誰」，呼應第 7 頁後端的第二關
 *
 * ⚠ 待講師確認：第 10、11、12 頁沿用來源的說法「前端放 Pages」，但第三站實際部署
 *   走的是「建立 Worker ＋ npx wrangler deploy」（Workers 的靜態資源，網址是
 *   workers.dev）。這份跟 slides.ts 的重點回顧一致，維持 Pages 的說法，
 *   要不要在第 15 頁補一句「今天實際用的是 Worker 放靜態網站」由講師決定。
 *
 * ──────────────────────────────────────────────────────────────
 * 色彩契約（全篇共用，元件裡不會出現任何 hex）
 * ──────────────────────────────────────────────────────────────
 *   user    role-user    使用者、瀏覽器那一端
 *   client  role-client  前端
 *   backend role-server  後端程式
 *   db      role-data    資料庫（R2 的檔案空間也走這支：都是「要留著的東西」）
 *   host    muted        伺服器、網站空間、外部服務 —— 刻意沒有強調色
 *   net     faint        網路與規模圖的連線：它是路徑不是角色
 *   danger  danger       被擋下來的操作（給 demos-web 用）
 *   html / css / js      第 6 頁專用，直接吃 lang-* 三色
 *
 * 伺服器畫成沒有顏色的框、程式卡片放在框裡面，是在講同一句話 ——
 * 「程式碼本身不會自己動，要有伺服器把它跑起來」。
 *
 * SVG 慣例：不畫背景矩形（讓面板的底色透出來）、顏色一律 var(--color-*)、
 * viewBox 座標的字最小 16。點名的訊號是**不透明**的角色色描邊與焦點外環，
 * 0.18 的淡色填色只是陪襯，不單獨承擔語意。
 * ══════════════════════════════════════════════════════════════ */

/* ── 共用型別與常數 ─────────────────────────────────────── */

/** 全篇的色調名。demos-web 的 class 對照表也照這份 */
export type Tone =
  | 'user'
  | 'client'
  | 'backend'
  | 'db'
  | 'host'
  | 'net'
  | 'danger'
  | 'html'
  | 'css'
  | 'js';

/** tone → theme.css 的色票變數 */
const TONE_VAR: Record<Tone, string> = {
  user: 'var(--color-role-user)',
  client: 'var(--color-role-client)',
  backend: 'var(--color-role-server)',
  db: 'var(--color-role-data)',
  host: 'var(--color-muted)',
  net: 'var(--color-faint)',
  danger: 'var(--color-danger)',
  html: 'var(--color-lang-html)',
  css: 'var(--color-lang-css)',
  js: 'var(--color-lang-javascript)',
};

const C = {
  paper: 'var(--color-paper)',
  muted: 'var(--color-muted)',
  faint: 'var(--color-faint)',
  line: 'var(--color-line)',
  panel: 'var(--color-panel)',
} as const;

/**
 * SVG 元素的過渡。`d` 不在裡面 —— 它不能 transition，會直接硬切。
 * fill-opacity 與 stroke-dashoffset 都要單獨列，只寫 fill / stroke 帶不到。
 */
const SVG_TR =
  'transition-[fill,stroke,opacity,fill-opacity,stroke-dashoffset,stroke-width] duration-500 ease-out';

/** 圖示的過渡短一點，點下去要跟手 */
const ICON_TR = 'transition-[fill,stroke,opacity] duration-300 ease-out';

/** 焦點外環比方塊外擴的量。箭頭的起訖點都要避開它 */
const RING_PAD = 6;

/* ── 箭頭 ───────────────────────────────────────────────── */

/**
 * 每張圖自己一組 marker，id 用不同的前綴，免得同一頁兩張 SVG 互相覆蓋。
 * markerUnits 用預設的 strokeWidth：線寬 3 → 箭頭實長 27、半高 9。
 */
function ArrowDefs({ prefix, tones }: { prefix: string; tones: Tone[] }): ReactElement {
  return (
    <defs>
      {tones.map((tone) => (
        <marker
          key={tone}
          id={`${prefix}-${tone}`}
          markerWidth={10}
          markerHeight={10}
          refX={9}
          refY={3}
          orient="auto"
        >
          <path d="M0,0 L0,6 L9,3 z" fill={TONE_VAR[tone]} />
        </marker>
      ))}
    </defs>
  );
}

/**
 * 一段箭頭。`d` 由呼叫端寫死，只切 tone 與 opacity。
 * pathLength=1 ＋ dasharray "1 1" ＋ dashoffset 讓線「長出來」；
 * 整個 <g> 一起吃 opacity，不然 markerEnd 會在線長到之前就先亮在終點。
 */
function FlowArrow({
  d,
  tone,
  shown,
  prefix,
}: {
  d: string;
  tone: Tone;
  shown: boolean;
  prefix: string;
}): ReactElement {
  return (
    <g opacity={shown ? 1 : 0} className={SVG_TR}>
      <path
        d={d}
        fill="none"
        stroke={TONE_VAR[tone]}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={shown ? 0 : 1}
        markerEnd={`url(#${prefix}-${tone})`}
        className={SVG_TR}
      />
    </g>
  );
}

/* ── FlowBox：一個角色方塊 ──────────────────────────────── */

interface FlowBoxProps {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: Tone;
  on: boolean;
  title: string;
  note?: string;
  /** 目前這一步的焦點：外面多一圈 */
  ring?: boolean;
  titleSize?: number;
  noteSize?: number;
}

/**
 * `on` 是「這一格現在有沒有被點名」：沒點名框線走 line、文字走 muted，
 * 點名之後框線換成不透明的角色色、加粗，再填 0.18 的淡色。
 * 方塊全程留在 DOM 裡，狀態只靠 fill / stroke / opacity 切換。
 */
function FlowBox({
  x,
  y,
  w,
  h,
  tone,
  on,
  title,
  note,
  ring = false,
  titleSize = 26,
  noteSize = 19,
}: FlowBoxProps): ReactElement {
  const color = TONE_VAR[tone];
  const cx = x + w / 2;

  return (
    <g>
      <rect
        x={x - RING_PAD}
        y={y - RING_PAD}
        width={w + RING_PAD * 2}
        height={h + RING_PAD * 2}
        rx={22}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray="8 6"
        opacity={ring ? 1 : 0}
        className={SVG_TR}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={16}
        fill={color}
        fillOpacity={on ? 0.18 : 0}
        stroke={on ? color : C.line}
        strokeWidth={on ? 3 : 2}
        className={SVG_TR}
      />
      <text
        x={cx}
        y={note === undefined ? y + h / 2 + titleSize / 3 : y + h / 2 - 8}
        textAnchor="middle"
        fill={on ? C.paper : C.muted}
        fontSize={titleSize}
        fontWeight={600}
        className={SVG_TR}
      >
        {title}
      </text>
      {note !== undefined && (
        <text
          x={cx}
          y={y + h / 2 + 26}
          textAnchor="middle"
          fill={on ? color : C.faint}
          fontSize={noteSize}
          className={SVG_TR}
        >
          {note}
        </text>
      )}
    </g>
  );
}

/* ══════════════════════════════════════════════════════════════
 * RoleIcon — 角色與商品圖示（手繪 SVG，吃 tone）
 *
 * 顏色吃 tone，形狀完全不動 —— 同一顆圖示在亮起前後看起來是同一個東西。
 * 貼紙圖（../shared/stickers）是插畫，筆觸跟流程圖對不上，所以這裡全部手繪。
 * ══════════════════════════════════════════════════════════════ */

export type RoleIconId =
  | 'browser'
  | 'server'
  | 'database'
  | 'sheet'
  | 'code'
  | 'suitcase'
  | 'backpack'
  | 'pouch'
  | 'image'
  | 'cloud';

const ROLE_ICON_LABEL: Record<RoleIconId, string> = {
  browser: '瀏覽器',
  server: '伺服器',
  database: '資料庫',
  sheet: '試算表',
  code: '程式碼',
  suitcase: '行李箱',
  backpack: '後背包',
  pouch: '收納袋',
  image: '圖片檔',
  cloud: '雲端',
};

function roleGlyph(id: RoleIconId, color: string, wash: number): ReactElement {
  const outline = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: ICON_TR,
  };
  const band = {
    fill: color,
    fillOpacity: wash,
    stroke: 'none',
    className: ICON_TR,
  };
  const dot = { fill: color, stroke: 'none', className: ICON_TR };

  switch (id) {
    case 'browser':
      return (
        <g>
          <rect x={5} y={9} width={34} height={27} rx={4} {...band} />
          <rect x={5} y={9} width={34} height={27} rx={4} {...outline} />
          <path d="M5 17 H39" {...outline} />
          <circle cx={10} cy={13} r={1.6} {...dot} />
          <circle cx={15} cy={13} r={1.6} {...dot} />
          <circle cx={20} cy={13} r={1.6} {...dot} />
          <path d="M11 24 H33" {...outline} />
          <path d="M11 30 H26" {...outline} />
        </g>
      );
    case 'server':
      return (
        <g>
          <rect x={6} y={8} width={32} height={13} rx={3} {...band} />
          <rect x={6} y={8} width={32} height={13} rx={3} {...outline} />
          <rect x={6} y={25} width={32} height={13} rx={3} {...band} />
          <rect x={6} y={25} width={32} height={13} rx={3} {...outline} />
          <circle cx={12} cy={14.5} r={1.8} {...dot} />
          <circle cx={12} cy={31.5} r={1.8} {...dot} />
          <path d="M19 14.5 H32" {...outline} />
          <path d="M19 31.5 H32" {...outline} />
        </g>
      );
    case 'database':
      return (
        <g>
          <path d="M8 12 V32 C8 35 14 37 22 37 C30 37 36 35 36 32 V12 Z" {...band} />
          <ellipse cx={22} cy={12} rx={14} ry={5} {...band} />
          <ellipse cx={22} cy={12} rx={14} ry={5} {...outline} />
          <path d="M8 12 V32 C8 35 14 37 22 37 C30 37 36 35 36 32 V12" {...outline} />
          <path d="M8 22 C8 25 14 27 22 27 C30 27 36 25 36 22" {...outline} />
        </g>
      );
    case 'sheet':
      return (
        <g>
          <rect x={7} y={6} width={30} height={32} rx={3} {...band} />
          <rect x={7} y={6} width={30} height={32} rx={3} {...outline} />
          <path d="M7 16 H37" {...outline} />
          <path d="M7 27 H37" {...outline} />
          <path d="M18 16 V38" {...outline} />
          <path d="M28 16 V38" {...outline} />
        </g>
      );
    case 'code':
      return (
        <g>
          <rect x={5} y={8} width={34} height={28} rx={4} {...band} />
          <rect x={5} y={8} width={34} height={28} rx={4} {...outline} />
          <path d="M16 17 L11 22 L16 27" {...outline} />
          <path d="M28 17 L33 22 L28 27" {...outline} />
          <path d="M24 15 L20 29" {...outline} />
        </g>
      );
    case 'suitcase':
      return (
        <g>
          <path d="M18 10 V8 C18 6.6 19 6 20.2 6 H23.8 C25 6 26 6.6 26 8 V10" {...outline} />
          <rect x={8} y={10} width={28} height={25} rx={3} {...band} />
          <rect x={8} y={10} width={28} height={25} rx={3} {...outline} />
          <path d="M8 20 H36" {...outline} />
          <path d="M22 10 V35" {...outline} />
          <path d="M13 35 V38" {...outline} />
          <path d="M31 35 V38" {...outline} />
        </g>
      );
    case 'backpack':
      return (
        <g>
          <path d="M12 18 C12 13 16 10 22 10 C28 10 32 13 32 18 V34 C32 35.5 31 36 30 36 H14 C13 36 12 35.5 12 34 Z" {...band} />
          <path d="M12 18 C12 13 16 10 22 10 C28 10 32 13 32 18 V34 C32 35.5 31 36 30 36 H14 C13 36 12 35.5 12 34 Z" {...outline} />
          <path d="M12 23 H32" {...outline} />
          <rect x={17} y={26} width={10} height={7} rx={2} {...outline} />
          <path d="M18 11 V8 C18 6.6 19.6 6 22 6 C24.4 6 26 6.6 26 8 V11" {...outline} />
        </g>
      );
    case 'pouch':
      return (
        <g>
          <rect x={9} y={11} width={21} height={10} rx={3} {...band} />
          <rect x={9} y={11} width={21} height={10} rx={3} {...outline} />
          <rect x={14} y={22} width={21} height={10} rx={3} {...band} />
          <rect x={14} y={22} width={21} height={10} rx={3} {...outline} />
          <rect x={10} y={33} width={17} height={7} rx={3} {...outline} />
          <path d="M9 16 H30" {...outline} />
          <path d="M14 27 H35" {...outline} />
        </g>
      );
    case 'image':
      return (
        <g>
          <rect x={6} y={9} width={32} height={26} rx={3} {...band} />
          <rect x={6} y={9} width={32} height={26} rx={3} {...outline} />
          <circle cx={15} cy={17} r={3} {...outline} />
          <path d="M6 31 L16 22 L23 28 L28 24 L38 32" {...outline} />
        </g>
      );
    case 'cloud':
      return (
        <g>
          <path
            d="M13 33 C8 33 5 29.5 5 25.5 C5 21.5 8 18.5 12 18.3 C13 13 17.2 9.5 22.4 9.5 C27.6 9.5 31.6 13 32.6 17.8 C36.5 18.2 39.5 21.4 39.5 25.4 C39.5 29.6 36.2 33 32 33 Z"
            {...band}
          />
          <path
            d="M13 33 C8 33 5 29.5 5 25.5 C5 21.5 8 18.5 12 18.3 C13 13 17.2 9.5 22.4 9.5 C27.6 9.5 31.6 13 32.6 17.8 C36.5 18.2 39.5 21.4 39.5 25.4 C39.5 29.6 36.2 33 32 33 Z"
            {...outline}
          />
        </g>
      );
  }
}

/**
 * 角色圖示，透明底、線條 ＋ 少量填色，size 預設 44。
 * 填色在紙底要比深底高一階才看得見：一般 0.22、`muted` 0.16。
 */
export function RoleIcon({
  id,
  size = 44,
  tone = 'client',
  muted = false,
}: {
  id: RoleIconId;
  size?: number;
  tone?: Tone;
  muted?: boolean;
}): ReactElement {
  const color = muted ? C.faint : TONE_VAR[tone];
  const wash = muted ? 0.16 : 0.22;

  return (
    <svg width={size} height={size} viewBox="0 0 44 44" role="img">
      <title>{ROLE_ICON_LABEL[id]}</title>
      {roleGlyph(id, color, wash)}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
 * ArchMap — 運作概念圖（第 4、5、10 頁，viewBox 820 × 600）
 *
 * 座標表（三頁完全一致，改動請一起改）：
 *
 *   使用者      ( 40,  50) 270 × 56
 *   前端        ( 40, 160) 270 × 160     cx 175
 *   後端        (500, 130) 270 × 150     cx 635
 *   資料庫      (500, 360) 270 × 150     cx 635
 *   伺服器框    (480,  74) 310 × 482     ← frames='server'
 *   網路去程    y 195   x 318 → 492
 *   網路回程    y 255   x 492 → 318
 *   網站空間框  ( 18, 372) 314 × 196     ← showSite
 *   前端程式碼  ( 40, 418) 270 × 124     往上一支箭頭「傳到瀏覽器執行」
 *
 * 兩條網路 lane 都落在「後端」（130–280）與「前端」（160–320）的 y 範圍之內，
 * 箭頭兩端都真的接在方塊上，不會懸空。
 *
 * showSite：前端的程式碼也要有地方放 —— 平常放在「網站空間」這台機器上，
 * 有人打開網址才整包傳到瀏覽器裡執行。前端那一格是「在瀏覽器裡跑起來的畫面」，
 * 下面那一格是「放著等人來拿的程式碼」，兩格同一支藍色，是同一份東西的兩個位置。
 *
 * deployMode：講「放在哪」而不是「請求怎麼跑」。使用者與網路整組收掉，
 * 前端改標「前端程式」。同一張圖從流程圖切成部署圖，節點不搬家。
 *
 * frames（灰框怎麼包）：
 *   none    不包 —— 「它們自己不會動」
 *   server  一個框包住後端與資料庫（第 4、5 頁）
 *   one     一個框包住三個 —— 「最單純：放同一台」
 *   three   三個框各包一個 —— 「Cloudflare 幫你拆好了」
 * ══════════════════════════════════════════════════════════════ */

/** 可以被點名的節點。`host` 是伺服器外框本身，`site` 是放前端程式碼的網站空間 */
export type ArchNode = 'user' | 'client' | 'backend' | 'db' | 'host' | 'site';

/** 可以出現的箭頭。名稱就是方向 */
export type ArchArrow =
  | 'userToClient'
  | 'clientToBackend'
  | 'backendToDb'
  | 'dbToBackend'
  | 'backendToClient'
  | 'siteToClient';

export type ArchFrames = 'none' | 'server' | 'one' | 'three';

interface ArchMapProps {
  /** 哪些節點亮起 */
  lit: ArchNode[];
  /** 目前的焦點，外面多一圈 */
  ring?: ArchNode;
  /** 畫哪幾支箭頭 */
  arrows?: ArchArrow[];
  /** 灰框怎麼包，見上面 */
  frames?: ArchFrames;
  /** 使用者與網路收掉、前端改標「前端程式」 */
  deployMode?: boolean;
  /** 拆開的三個框標上 Cloudflare 的服務名稱 */
  cloudflare?: boolean;
  /** 前端底下多畫一個「網站空間」，放前端的程式碼 */
  showSite?: boolean;
}

const ARCH_ARROW_ID = 'cfw-arch-arrow';

const NODE = {
  user: { x: 40, y: 50, w: 270, h: 56 },
  client: { x: 40, y: 160, w: 270, h: 160 },
  backend: { x: 500, y: 130, w: 270, h: 150 },
  db: { x: 500, y: 360, w: 270, h: 150 },
  site: { x: 40, y: 418, w: 270, h: 124 },
} as const;

const SERVER_FRAME = { x: 480, y: 74, w: 310, h: 482 } as const;
const ONE_FRAME = { x: 18, y: 100, w: 774, h: 460 } as const;
const SITE_FRAME = { x: 18, y: 372, w: 314, h: 196 } as const;

/** 三個獨立的框。上緣比卡片高 40 以上，標籤才不會壓到卡片的焦點外環 */
const SPLIT_FRAMES = [
  { x: 18, y: 112, w: 314, h: 240, label: '前端伺服器', cf: 'Cloudflare Pages' },
  { x: 478, y: 82, w: 314, h: 220, label: '後端伺服器', cf: 'Cloudflare Worker' },
  { x: 478, y: 312, w: 314, h: 234, label: '資料庫伺服器', cf: 'Cloudflare D1' },
] as const;

/** 網路那兩條 lane 的 y。去程在上、回程在下，不重疊 */
const LANE_OUT = 195;
const LANE_BACK = 255;

const ARROW_D: Record<ArchArrow, string> = {
  userToClient: 'M 175 112 L 175 152',
  clientToBackend: `M 318 ${LANE_OUT} L 492 ${LANE_OUT}`,
  backendToDb: 'M 655 288 L 655 352',
  dbToBackend: 'M 615 352 L 615 288',
  backendToClient: `M 492 ${LANE_BACK} L 318 ${LANE_BACK}`,
  siteToClient: 'M 175 406 L 175 336',
};

const ARROW_TONE: Record<ArchArrow, Tone> = {
  userToClient: 'user',
  clientToBackend: 'client',
  backendToDb: 'backend',
  dbToBackend: 'db',
  backendToClient: 'backend',
  siteToClient: 'client',
};

/**
 * 伺服器外框。沒有強調色是刻意的，見檔頭。
 * 因為不能靠顏色表示「被點名了」，改用**線型**：還沒點名是虛線
 * （「這裡有一個範圍」），點名之後變實線、變粗、標籤轉深；焦點再加粗一階。
 */
function HostFrame({
  x,
  y,
  w,
  h,
  label,
  shown = true,
  on,
  ring = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  shown?: boolean;
  on: boolean;
  ring?: boolean;
}): ReactElement {
  return (
    <g opacity={shown ? 1 : 0} className={SVG_TR}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={24}
        fill={C.panel}
        fillOpacity={on ? 1 : 0.6}
        stroke={on ? C.muted : C.faint}
        strokeWidth={ring ? 4 : on ? 3 : 2}
        strokeDasharray={on ? undefined : '12 8'}
        className={SVG_TR}
      />
      <text
        x={x + 22}
        y={y + 31}
        fill={on ? C.paper : C.muted}
        fontSize={20}
        fontWeight={600}
        className={SVG_TR}
      >
        {label}
      </text>
    </g>
  );
}

/** 運作概念圖。第 4、5、10 頁共用，座標永遠不動 */
export function ArchMap({
  lit,
  ring,
  arrows = [],
  frames = 'server',
  deployMode = false,
  cloudflare = false,
  showSite = false,
}: ArchMapProps): ReactElement {
  const on = (node: ArchNode) => lit.includes(node);
  const hasArrow = (arrow: ArchArrow) => arrows.includes(arrow);
  const site = showSite && !deployMode;

  return (
    <svg
      viewBox="0 0 820 600"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="網站運作概念圖：使用者、前端，以及伺服器上的後端與資料庫"
    >
      <ArrowDefs prefix={ARCH_ARROW_ID} tones={['user', 'client', 'backend', 'db']} />

      {/* 伺服器框畫在最底層，卡片疊在它上面 —— 「程式放進伺服器裡」的層次 */}
      <HostFrame {...SERVER_FRAME} label="伺服器" shown={frames === 'server'} on={on('host')} ring={ring === 'host'} />
      <HostFrame {...ONE_FRAME} label="一台伺服器" shown={frames === 'one'} on={on('host')} ring={ring === 'host'} />
      {SPLIT_FRAMES.map((frame) => (
        <HostFrame
          key={frame.label}
          x={frame.x}
          y={frame.y}
          w={frame.w}
          h={frame.h}
          label={cloudflare ? frame.cf : frame.label}
          shown={frames === 'three'}
          on={on('host')}
          ring={ring === 'host'}
        />
      ))}

      {/*
        網路 —— 只是路徑，所以走 line / faint、沒有方塊。兩條虛線軌道永遠都在，
        台下才看得出「前端跟伺服器之間本來就有一條路」；彩色箭頭長在軌道上面。
      */}
      <g opacity={deployMode ? 0 : 1} className={SVG_TR}>
        <path
          d={`M 316 ${LANE_OUT} L 494 ${LANE_OUT}`}
          fill="none"
          stroke={C.line}
          strokeWidth={3}
          strokeDasharray="9 9"
          strokeLinecap="round"
        />
        <path
          d={`M 316 ${LANE_BACK} L 494 ${LANE_BACK}`}
          fill="none"
          stroke={C.line}
          strokeWidth={3}
          strokeDasharray="9 9"
          strokeLinecap="round"
        />
        <text x={405} y={233} textAnchor="middle" fill={C.faint} fontSize={20}>
          網路
        </text>
      </g>

      <g opacity={deployMode ? 0 : 1} className={SVG_TR}>
        <FlowBox {...NODE.user} tone="user" on={on('user')} ring={ring === 'user'} title="使用者" titleSize={22} />
      </g>

      {/* 網站空間：放前端程式碼的機器。框跟伺服器框同一套（沒有強調色），卡片是前端的藍 */}
      {site && (
        <g>
          <HostFrame {...SITE_FRAME} label="網站空間" on={on('site')} />
          <FlowBox
            {...NODE.site}
            tone="client"
            on={on('site')}
            ring={ring === 'site'}
            title="前端程式碼"
            note="HTML / CSS / JavaScript"
            titleSize={25}
            noteSize={18}
          />
          <text
            x={190}
            y={360}
            fill={C.muted}
            fontSize={17}
            fontWeight={600}
            opacity={hasArrow('siteToClient') ? 1 : 0}
            className={SVG_TR}
          >
            傳到瀏覽器執行
          </text>
        </g>
      )}

      <FlowBox
        {...NODE.client}
        tone="client"
        on={on('client')}
        ring={ring === 'client'}
        title={deployMode ? '前端程式' : '前端'}
        note={deployMode ? 'HTML / CSS / JavaScript' : site ? '在瀏覽器裡跑的畫面' : '你看到的畫面'}
      />
      <FlowBox
        {...NODE.backend}
        tone="backend"
        on={on('backend')}
        ring={ring === 'backend'}
        title="後端"
        note="處理邏輯的程式"
      />
      <FlowBox {...NODE.db} tone="db" on={on('db')} ring={ring === 'db'} title="資料庫" note="長期保存資料" />

      {/* 箭頭畫在最上層 */}
      {(Object.keys(ARROW_D) as ArchArrow[]).map((arrow) => (
        <FlowArrow
          key={arrow}
          d={ARROW_D[arrow]}
          tone={ARROW_TONE[arrow]}
          shown={hasArrow(arrow) && !deployMode && (arrow !== 'siteToClient' || site)}
          prefix={ARCH_ARROW_ID}
        />
      ))}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
 * DeployDiagram — 每個部分放到 Cloudflare 的哪裡（第 11 頁）
 *
 * 靜態圖，沒有互動。三組並排的「東西 → 放的地方」，目的地卡下面掛一個
 * Cloudflare 的服務名稱膠囊，最後一句白話。
 *
 * viewBox 1560 × 600（整頁寬，比 split 欄的 820 寬）。三欄 x 起點 40 / 560 / 1080，
 * 寬 440，間距 80。DiagramBody 會等比放大到面板寬 1744 → 約 1.12 倍、高 671。
 *
 * 「東西」那張是白卡 ＋ 灰框；「放的地方」那張填自己的角色色 0.14 ＋ 不透明描邊。
 * 服務膠囊原本是歪貼 -2° 的檸檬黃貼紙，改成白底 ＋ 角色色描邊與字、前面一朵小雲。
 * ══════════════════════════════════════════════════════════════ */

interface DeployGroup {
  x: number;
  tone: Tone;
  kicker: string;
  from: { title: string; note: string; icon: RoleIconId };
  to: { title: string; note: string; icon: RoleIconId };
  service: string;
  plain: string;
}

const DEPLOY_ARROW_ID = 'cfw-deploy-arrow';
const DEPLOY_COL_W = 440;
const DEPLOY_CARD_H = 140;
const DEPLOY_PILL_W = 320;

const DEPLOY_GROUPS: DeployGroup[] = [
  {
    x: 40,
    tone: 'client',
    kicker: '看得到的那一層',
    from: { title: '前端程式', note: 'HTML / CSS / JavaScript', icon: 'code' },
    to: { title: '網站空間', note: '把檔案送給瀏覽器', icon: 'browser' },
    service: 'Cloudflare Pages',
    plain: '網頁檔案放這裡，大家就打得開',
  },
  {
    x: 560,
    tone: 'backend',
    kicker: '幫你做事的那一層',
    from: { title: '後端程式', note: '處理邏輯的程式', icon: 'code' },
    to: { title: '伺服器', note: '把程式跑起來', icon: 'server' },
    service: 'Cloudflare Worker',
    plain: '不用自己顧主機，有人來它才開工',
  },
  {
    x: 1080,
    tone: 'db',
    kicker: '要長期留著的那一層',
    from: { title: '資料', note: '預約、名單、紀錄', icon: 'sheet' },
    to: { title: '資料庫服務', note: '長期保存、只有後端能動', icon: 'database' },
    service: 'Cloudflare D1',
    plain: '像一張只有後端能改的試算表',
  },
];

function DeployCard({
  x,
  y,
  tone,
  title,
  note,
  icon,
  filled,
}: {
  x: number;
  y: number;
  tone: Tone;
  title: string;
  note: string;
  icon: RoleIconId;
  filled: boolean;
}): ReactElement {
  const color = TONE_VAR[tone];

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={DEPLOY_COL_W}
        height={DEPLOY_CARD_H}
        rx={22}
        fill={filled ? color : C.panel}
        fillOpacity={filled ? 0.14 : 1}
        stroke={filled ? color : C.line}
        strokeWidth={filled ? 3 : 2}
      />
      <g transform={`translate(${x + 30}, ${y + 34}) scale(1.6)`}>{roleGlyph(icon, color, filled ? 0.24 : 0.18)}</g>
      <text x={x + 122} y={y + 64} fill={C.paper} fontSize={32} fontWeight={700}>
        {title}
      </text>
      <text x={x + 122} y={y + 102} fill={C.muted} fontSize={21}>
        {note}
      </text>
    </g>
  );
}

export function DeployDiagram(): ReactElement {
  return (
    <svg
      viewBox="0 0 1560 600"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="部署對照：前端程式放到 Cloudflare Pages、後端程式放到 Cloudflare Worker、資料放到 Cloudflare D1"
    >
      <title>部署時，每個部分要放在哪裡</title>
      <ArrowDefs prefix={DEPLOY_ARROW_ID} tones={['client', 'backend', 'db']} />

      {DEPLOY_GROUPS.map((group) => {
        const color = TONE_VAR[group.tone];
        const cx = group.x + DEPLOY_COL_W / 2;

        return (
          <g key={group.kicker}>
            <text x={group.x + 4} y={52} fill={color} fontSize={22} fontWeight={700}>
              {group.kicker}
            </text>

            <DeployCard
              x={group.x}
              y={76}
              tone={group.tone}
              title={group.from.title}
              note={group.from.note}
              icon={group.from.icon}
              filled={false}
            />

            <FlowArrow d={`M ${cx} 234 L ${cx} 292`} tone={group.tone} shown prefix={DEPLOY_ARROW_ID} />
            <text x={cx + 22} y={270} fill={C.faint} fontSize={20}>
              放到
            </text>

            <DeployCard
              x={group.x}
              y={308}
              tone={group.tone}
              title={group.to.title}
              note={group.to.note}
              icon={group.to.icon}
              filled
            />

            {/* Cloudflare 服務名稱：白底膠囊 ＋ 角色色描邊，前面一朵小雲 */}
            <rect
              x={group.x}
              y={474}
              width={DEPLOY_PILL_W}
              height={50}
              rx={25}
              fill={C.panel}
              stroke={color}
              strokeWidth={2.5}
            />
            <g transform={`translate(${group.x + 18}, ${474 + 7}) scale(0.82)`}>{roleGlyph('cloud', color, 0.22)}</g>
            <text
              x={group.x + 60 + (DEPLOY_PILL_W - 60) / 2 - 8}
              y={507}
              textAnchor="middle"
              fill={color}
              fontSize={23}
              fontWeight={700}
            >
              {group.service}
            </text>
            <text x={group.x + 4} y={570} fill={C.muted} fontSize={21}>
              {group.plain}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
 * ScaleArchDiagram — 三種規模的網站各要準備哪幾樣（第 12 頁）
 *
 * viewBox 1240 × 440。三種規模的瀏覽器卡座標完全一樣（第二行字換成「誰在用」），
 * 切換時只有右邊在長出來 / 收回去。框的標籤直接寫 Cloudflare 的服務名稱。
 *
 * 最大的那一種（full）就是這堂課後半段要做的：D1 存資料、R2 放照片、
 * 先用 Google 登入。Google 那張卡在瀏覽器正下方、虛線框 —— 它不在 Cloudflare 上。
 *
 * 卡片永遠是亮的（這張圖沒有「點名」的概念）：角色色 0.16 填色 ＋ 不透明描邊。
 * 連線走 net（faint）：顏色在這份簡報代表角色，連線不是角色。
 * ══════════════════════════════════════════════════════════════ */

export type ScaleId = 'solo' | 'group' | 'full';

interface ArchCard {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: Tone;
  title: string;
  note?: string;
  /** 外部服務：中性色、虛線框 */
  external?: boolean;
}

interface ArchFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  cards: ArchCard[];
}

interface ScaleArch {
  /** 瀏覽器卡的第二行：誰在用 */
  who: string;
  frames: ArchFrame[];
  arrows: string[];
  /** 不在 Cloudflare 上、但要一起準備的東西 */
  outside?: ArchCard;
  /** 這個規模「不需要」的東西，畫成虛線框 */
  absent?: { x: number; y: number; w: number; h: number; lines: string[] };
}

const SCALE_ARROW_ID = 'cfw-scale-arrow';

/** 三種規模共用的瀏覽器卡，座標不動 */
const ARCH_BROWSER = { x: 30, y: 165, w: 220, h: 110, tone: 'user', title: '瀏覽器' } as const;

const SCALE_ARCH: Record<ScaleId, ScaleArch> = {
  solo: {
    who: '只有你自己',
    frames: [
      {
        x: 370,
        y: 90,
        w: 400,
        h: 260,
        label: 'Cloudflare Pages',
        cards: [{ x: 400, y: 175, w: 340, h: 130, tone: 'client', title: '前端', note: '畫面就是全部' }],
      },
    ],
    arrows: ['M 260 220 L 360 220'],
    absent: {
      x: 820,
      y: 90,
      w: 380,
      h: 260,
      lines: ['不需要 Worker', '不需要 D1', '資料存在你的瀏覽器裡'],
    },
  },
  group: {
    who: '幾個朋友',
    frames: [
      {
        x: 370,
        y: 30,
        w: 400,
        h: 150,
        label: 'Cloudflare Pages',
        cards: [{ x: 400, y: 80, w: 340, h: 76, tone: 'client', title: '前端' }],
      },
      {
        x: 370,
        y: 210,
        w: 400,
        h: 200,
        label: 'Cloudflare Worker',
        cards: [{ x: 400, y: 262, w: 340, h: 120, tone: 'backend', title: '後端', note: '判斷誰可以預約、誰可以取消' }],
      },
      {
        x: 820,
        y: 210,
        w: 380,
        h: 200,
        label: 'Cloudflare D1',
        cards: [{ x: 850, y: 262, w: 320, h: 120, tone: 'db', title: '資料庫', note: '每一筆預約都留著' }],
      },
    ],
    arrows: ['M 260 200 L 360 120', 'M 260 240 L 360 300', 'M 748 322 L 810 322'],
  },
  full: {
    who: '先用 Google 登入',
    frames: [
      {
        x: 370,
        y: 20,
        w: 400,
        h: 130,
        label: 'Cloudflare Pages',
        cards: [{ x: 400, y: 70, w: 340, h: 62, tone: 'client', title: '前端' }],
      },
      {
        x: 370,
        y: 180,
        w: 400,
        h: 240,
        label: 'Cloudflare Worker',
        cards: [
          { x: 400, y: 230, w: 340, h: 80, tone: 'backend', title: '確認你是誰' },
          { x: 400, y: 322, w: 340, h: 80, tone: 'backend', title: '讀寫資料與照片' },
        ],
      },
      {
        x: 820,
        y: 20,
        w: 380,
        h: 190,
        label: 'Cloudflare D1',
        cards: [{ x: 850, y: 72, w: 320, h: 116, tone: 'db', title: '資料庫', note: '每一筆資料、誰建立的' }],
      },
      {
        x: 820,
        y: 230,
        w: 380,
        h: 190,
        label: 'Cloudflare R2',
        cards: [{ x: 850, y: 282, w: 320, h: 116, tone: 'db', title: '檔案空間', note: '上傳的照片・選做' }],
      },
    ],
    /* 瀏覽器 → Pages、Worker；「讀寫資料與照片」→ D1、R2；瀏覽器 → Google（先拿通行證） */
    arrows: [
      'M 260 200 L 360 100',
      'M 260 240 L 360 290',
      'M 748 350 L 810 175',
      'M 748 370 L 810 370',
      'M 140 283 L 140 322',
    ],
    outside: { x: 30, y: 330, w: 220, h: 90, tone: 'host', title: 'Google 登入', note: '證明你是誰', external: true },
  },
};

/** 架構卡：永遠是亮的。external 是不在 Cloudflare 上的服務 */
function ArchCardView({ card }: { card: ArchCard }): ReactElement {
  const color = TONE_VAR[card.tone];
  const cx = card.x + card.w / 2;
  const titleY = card.note === undefined ? card.y + card.h / 2 + 9 : card.y + card.h / 2 - 6;

  return (
    <g>
      <rect
        x={card.x}
        y={card.y}
        width={card.w}
        height={card.h}
        rx={16}
        fill={card.external ? C.panel : color}
        fillOpacity={card.external ? 1 : 0.16}
        stroke={card.external ? C.muted : color}
        strokeWidth={card.external ? 2 : 2.5}
        strokeDasharray={card.external ? '8 6' : undefined}
      />
      <text x={cx} y={titleY} textAnchor="middle" fill={C.paper} fontSize={card.external ? 23 : 26} fontWeight={700}>
        {card.title}
      </text>
      {card.note !== undefined && (
        <text x={cx} y={card.y + card.h / 2 + 24} textAnchor="middle" fill={C.muted} fontSize={19}>
          {card.note}
        </text>
      )}
    </g>
  );
}

export function ScaleArchDiagram({ scaleId }: { scaleId: ScaleId }): ReactElement {
  const arch = SCALE_ARCH[scaleId];
  const absent = arch.absent;

  return (
    <svg
      viewBox="0 0 1240 440"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="這個規模需要的架構：用到 Cloudflare 的哪幾項服務"
    >
      <ArrowDefs prefix={SCALE_ARROW_ID} tones={['net']} />

      {arch.frames.map((frame) => (
        <g key={frame.label}>
          <rect
            x={frame.x}
            y={frame.y}
            width={frame.w}
            height={frame.h}
            rx={22}
            fill={C.panel}
            stroke={C.muted}
            strokeWidth={2}
          />
          <text x={frame.x + 22} y={frame.y + 32} fill={C.paper} fontSize={20} fontWeight={700}>
            {frame.label}
          </text>
        </g>
      ))}

      {absent && (
        <g>
          <rect
            x={absent.x}
            y={absent.y}
            width={absent.w}
            height={absent.h}
            rx={22}
            fill="none"
            stroke={C.faint}
            strokeWidth={2}
            strokeDasharray="10 8"
          />
          {absent.lines.map((line, index) => (
            <text
              key={line}
              x={absent.x + absent.w / 2}
              y={absent.y + absent.h / 2 - 34 + index * 40}
              textAnchor="middle"
              fill={C.muted}
              fontSize={21}
            >
              {line}
            </text>
          ))}
        </g>
      )}

      <ArchCardView card={{ ...ARCH_BROWSER, note: arch.who }} />
      {arch.outside && <ArchCardView card={arch.outside} />}
      {arch.frames.flatMap((frame) =>
        frame.cards.map((card) => <ArchCardView key={`${frame.label}-${card.title}`} card={card} />),
      )}

      {arch.arrows.map((d) => (
        <FlowArrow key={d} d={d} tone="net" shown prefix={SCALE_ARROW_ID} />
      ))}
    </svg>
  );
}
