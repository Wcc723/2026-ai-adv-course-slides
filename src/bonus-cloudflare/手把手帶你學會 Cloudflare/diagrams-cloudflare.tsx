import type { ReactElement } from 'react';
import { TONE_VAR, type Tone } from '../shared/kit';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— Cloudflare 服務的圖解
 *
 *   CloudflareMap  第 15–18 頁：Pages、Worker、D1、R2 四個頁籤共用的一張圖
 *   DomainFlow     第 14 頁：輸入網址之後，網域怎麼找到你的網站
 *
 * 只給 ./demos-cloudflare 用。
 *
 * 來源：六角內部教育訓練〈Cloudflare 入門〉的 diagrams-cloudflare.tsx（貼紙風）。
 * 骨架照本 repo〈從 0 到 1 的網站開發〉diagrams-bonus.tsx 的 StorageMap 翻回
 * technical-editorial：
 *   - 拿掉 pop 填色、位移陰影矩形（SHADOW）、-3° 歪貼的網址標籤
 *   - 粗墨框（來源的 --color-line 是深墨紫）改成 1–3 px 的中性描邊
 *   - 「主角」＝ 強調色淡填色 ＋ 不透明的 3px 強調色描邊（淡填色不單獨承擔語意）
 *   - 使用者節點「同事」改成「使用者」（對外課程，學員是一般個人）
 *
 * ──────────────────────────────────────────────────────────────
 * 用色：一頁只有一支強調色
 * ──────────────────────────────────────────────────────────────
 * 來源每一格各有一支色（使用者 coral、前端 blue、Pages blue、Worker acid…），
 * 同一頁會同時出現四、五支。這裡改成由外面傳 `accent`（那個頁籤的色）：
 *   - 狀態 on 的服務格（主角）、跟主角相連的箭頭、焦點外環 → accent
 *   - 其他一律中性：soft ＝ muted 描邊、off ＝ line 描邊 ＋ faint 字
 * DomainFlow 整張只用 acid（亮起來的格子、外環），沒亮的是中性。
 *
 * ──────────────────────────────────────────────────────────────
 * CloudflareMap 座標（viewBox 660 × 520，放進 660 寬的欄位是 1:1）
 * ──────────────────────────────────────────────────────────────
 *   使用者      ( 12,  12) 200 × 44
 *   前端        ( 12,  96) 200 × 250
 *   Cloudflare  (286,  12) 362 × 500
 *   Pages       (308,  58) 318 × 100     網路 y 106 去、y 140 回
 *   Worker      (308, 188) 318 × 104     網路 y 218 去、y 260 回
 *   D1          (308, 338) 152 × 160
 *   R2          (474, 338) 152 × 160
 * 最小字 16（D1、R2 的第三行），其他 17–32。
 *
 * DomainFlow：viewBox 1180 × 420，五格寬 180、間距 50（來源註解寫 1100，是舊的）。
 *
 * 查證日 2026-12-13。圖裡沒有任何後台畫面上的字樣，全部是概念示意。
 * ══════════════════════════════════════════════════════════════ */

export type ServiceId = 'pages' | 'worker' | 'd1' | 'r2';
export type MapNode = 'user' | 'client' | ServiceId;

/** off：這一頁沒用到；soft：有參與但不是主角；on：主角 */
export type NodeState = 'off' | 'soft' | 'on';

export type CfArrow =
  | 'userToClient'
  | 'clientToPages'
  | 'pagesToClient'
  | 'clientToWorker'
  | 'workerToClient'
  | 'workerToD1'
  | 'd1ToWorker'
  | 'workerToR2'
  | 'r2ToWorker';

export interface CloudflareMapProps {
  /** 這一頁的強調色：主角格、跟主角相連的箭頭、焦點外環 */
  accent: Tone;
  states: Partial<Record<MapNode, NodeState>>;
  arrows?: CfArrow[];
  /** 目前的焦點，外面多一圈虛線 */
  ring?: MapNode;
  /** 換掉（Pages、Worker）或加上（前端、D1、R2）節點裡的一行說明 */
  notes?: Partial<Record<MapNode, string>>;
}

/* ── 常數 ─────────────────────────────────────────────────── */

const C = {
  paper: 'var(--color-paper)',
  muted: 'var(--color-muted)',
  faint: 'var(--color-faint)',
  line: 'var(--color-line)',
  lineSoft: 'var(--color-line-soft)',
  panel: 'var(--color-panel)',
  inkSoft: 'var(--color-ink-soft)',
  acid: 'var(--color-acid)',
} as const;

const SERVICE_IDS: readonly MapNode[] = ['pages', 'worker', 'd1', 'r2'];

const BOX: Record<MapNode, { x: number; y: number; w: number; h: number }> = {
  user: { x: 12, y: 12, w: 200, h: 44 },
  client: { x: 12, y: 96, w: 200, h: 250 },
  pages: { x: 308, y: 58, w: 318, h: 100 },
  worker: { x: 308, y: 188, w: 318, h: 104 },
  d1: { x: 308, y: 338, w: 152, h: 160 },
  r2: { x: 474, y: 338, w: 152, h: 160 },
};

const FRAME = { x: 286, y: 12, w: 362, h: 500 } as const;

const ARROW_D: Record<CfArrow, string> = {
  userToClient: 'M 112 62 L 112 88',
  clientToPages: 'M 220 106 L 298 106',
  pagesToClient: 'M 298 140 L 220 140',
  clientToWorker: 'M 220 218 L 298 218',
  workerToClient: 'M 298 260 L 220 260',
  workerToD1: 'M 370 300 L 370 330',
  d1ToWorker: 'M 398 330 L 398 300',
  workerToR2: 'M 536 300 L 536 330',
  r2ToWorker: 'M 564 330 L 564 300',
};

/** 每支箭頭接的兩格：任一端是「主角」，箭頭就吃 accent，否則中性 */
const ARROW_ENDS: Record<CfArrow, readonly [MapNode, MapNode]> = {
  userToClient: ['user', 'client'],
  clientToPages: ['client', 'pages'],
  pagesToClient: ['pages', 'client'],
  clientToWorker: ['client', 'worker'],
  workerToClient: ['worker', 'client'],
  workerToD1: ['worker', 'd1'],
  d1ToWorker: ['d1', 'worker'],
  workerToR2: ['worker', 'r2'],
  r2ToWorker: ['r2', 'worker'],
};

/** marker id 的前綴（同一頁只會有一張 CloudflareMap 或一張 DomainFlow） */
const MAP_ARROW = 'cf-map-arrow';
const DOMAIN_ARROW = 'cf-domain-arrow';

const SVG_TR =
  'transition-[fill,stroke,opacity,fill-opacity,stroke-dashoffset,stroke-width] duration-500 ease-out';

const RING_PAD = 7;

/* ── 小圖示（形狀照來源，顏色改成參數） ──────────────────── */

type GlyphId = 'person' | 'browser' | 'files' | 'gear' | 'database' | 'image' | 'cloud';

function Glyph({
  id,
  x,
  y,
  size,
  color,
  wash = 0.2,
}: {
  id: GlyphId;
  x: number;
  y: number;
  size: number;
  color: string;
  wash?: number;
}): ReactElement {
  const s = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: SVG_TR,
  };
  const band = { fill: color, fillOpacity: wash, stroke: 'none', className: SVG_TR };

  let shape: ReactElement;
  switch (id) {
    case 'person':
      shape = (
        <g>
          <circle cx={22} cy={15} r={7} {...band} />
          <circle cx={22} cy={15} r={7} {...s} />
          <path d="M9 37 C9 29.5 14.8 25 22 25 C29.2 25 35 29.5 35 37" {...s} />
        </g>
      );
      break;
    case 'browser':
      shape = (
        <g>
          <rect x={5} y={9} width={34} height={27} rx={4} {...band} />
          <rect x={5} y={9} width={34} height={27} rx={4} {...s} />
          <path d="M5 17 H39" {...s} />
          <path d="M11 24 H33" {...s} />
          <path d="M11 30 H26" {...s} />
        </g>
      );
      break;
    case 'files':
      shape = (
        <g>
          <path d="M12 6 H26 L33 13 V34 H12 Z" {...band} />
          <path d="M16 10 H30 L37 17 V38 H16" {...s} />
          <path d="M12 6 H26 L33 13 V34 H12 Z" {...s} />
          <path d="M17 19 H28 M17 25 H28" {...s} />
        </g>
      );
      break;
    case 'gear':
      shape = (
        <g>
          <circle cx={22} cy={22} r={11} {...band} />
          <path
            d="M22 6 V11 M22 33 V38 M6 22 H11 M33 22 H38 M10.7 10.7 L14.2 14.2 M29.8 29.8 L33.3 33.3 M10.7 33.3 L14.2 29.8 M29.8 14.2 L33.3 10.7"
            {...s}
          />
          <circle cx={22} cy={22} r={9} {...s} />
          <circle cx={22} cy={22} r={3.5} {...s} />
        </g>
      );
      break;
    case 'database':
      shape = (
        <g>
          <path d="M8 12 V32 C8 35 14 37 22 37 C30 37 36 35 36 32 V12 Z" {...band} />
          <ellipse cx={22} cy={12} rx={14} ry={5} {...s} />
          <path d="M8 12 V32 C8 35 14 37 22 37 C30 37 36 35 36 32 V12" {...s} />
          <path d="M8 22 C8 25 14 27 22 27 C30 27 36 25 36 22" {...s} />
        </g>
      );
      break;
    case 'image':
      shape = (
        <g>
          <rect x={6} y={9} width={32} height={26} rx={3} {...band} />
          <rect x={6} y={9} width={32} height={26} rx={3} {...s} />
          <circle cx={15} cy={17} r={3} {...s} />
          <path d="M6 31 L16 22 L23 28 L28 24 L38 32" {...s} />
        </g>
      );
      break;
    case 'cloud':
      shape = (
        <g>
          <path
            d="M13 33 C8 33 5 29.5 5 25.5 C5 21.5 8 18.5 12 18.3 C13 13 17.2 9.5 22.4 9.5 C27.6 9.5 31.6 13 32.6 17.8 C36.5 18.2 39.5 21.4 39.5 25.4 C39.5 29.6 36.2 33 32 33 Z"
            {...band}
          />
          <path
            d="M13 33 C8 33 5 29.5 5 25.5 C5 21.5 8 18.5 12 18.3 C13 13 17.2 9.5 22.4 9.5 C27.6 9.5 31.6 13 32.6 17.8 C36.5 18.2 39.5 21.4 39.5 25.4 C39.5 29.6 36.2 33 32 33 Z"
            {...s}
          />
        </g>
      );
      break;
  }

  return (
    <g transform={`translate(${x} ${y}) scale(${size / 44})`} aria-hidden="true">
      {shape}
    </g>
  );
}

/* ── 箭頭 ─────────────────────────────────────────────────── */

function Marker({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} markerWidth={8} markerHeight={8} refX={6.5} refY={3} orient="auto">
      <path d="M0.5,0.5 L7,3 L0.5,5.5 z" fill={color} />
    </marker>
  );
}

/** 會「長出來」的箭頭：pathLength=1 ＋ dashoffset，整組一起吃 opacity */
function Arrow({ d, color, marker, shown }: { d: string; color: string; marker: string; shown: boolean }) {
  return (
    <g opacity={shown ? 1 : 0} className={SVG_TR}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={3.5}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={shown ? 0 : 1}
        markerEnd={`url(#${marker})`}
        className={SVG_TR}
      />
    </g>
  );
}

/* ── 節點 ─────────────────────────────────────────────────── */

interface Look {
  fill: string;
  fillOpacity: number;
  stroke: string;
  strokeWidth: number;
  icon: string;
  title: string;
  note: string;
}

/**
 * 三種狀態的長相。只有「主角服務格」吃強調色；使用者與前端永遠是中性。
 * 主角的淡填色只是陪襯，真正的訊號是不透明的 3px 強調色描邊。
 */
function lookOf(state: NodeState, service: boolean, accent: string): Look {
  if (state === 'on' && service) {
    return { fill: accent, fillOpacity: 0.14, stroke: accent, strokeWidth: 3, icon: accent, title: C.paper, note: C.muted };
  }
  if (state === 'off') {
    return { fill: C.panel, fillOpacity: 1, stroke: C.line, strokeWidth: 2, icon: C.faint, title: C.muted, note: C.faint };
  }
  return {
    fill: C.panel,
    fillOpacity: 1,
    stroke: C.muted,
    strokeWidth: state === 'on' ? 3 : 2,
    icon: C.muted,
    title: C.paper,
    note: C.muted,
  };
}

function NodeBox({
  id,
  look,
  ring,
  ringColor,
  children,
}: {
  id: MapNode;
  look: Look;
  ring: boolean;
  ringColor: string;
  children: ReactElement;
}) {
  const { x, y, w, h } = BOX[id];
  return (
    <g>
      <rect
        x={x - RING_PAD}
        y={y - RING_PAD}
        width={w + RING_PAD * 2}
        height={h + RING_PAD * 2}
        rx={22}
        fill="none"
        stroke={ringColor}
        strokeWidth={3}
        strokeDasharray="8 7"
        opacity={ring ? 1 : 0}
        className={SVG_TR}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={16}
        fill={look.fill}
        fillOpacity={look.fillOpacity}
        stroke={look.stroke}
        strokeWidth={look.strokeWidth}
        className={SVG_TR}
      />
      {children}
    </g>
  );
}

/* ══════════════════════════════════════════════════════════════
 * CloudflareMap
 * ══════════════════════════════════════════════════════════════ */

export function CloudflareMap({ accent, states, arrows = [], ring, notes = {} }: CloudflareMapProps): ReactElement {
  const color = TONE_VAR[accent];
  const st = (id: MapNode): NodeState => states[id] ?? 'off';
  const look = (id: MapNode) => lookOf(st(id), SERVICE_IDS.includes(id), color);

  const user = look('user');
  const client = look('client');
  const pages = look('pages');
  const worker = look('worker');
  const d1 = look('d1');
  const r2 = look('r2');

  /** 換掉的說明行用粗體，台下才看得出「這一行剛剛變了」 */
  const noteWeight = (id: MapNode) => (notes[id] ? 700 : 400);
  const noteFill = (id: MapNode, base: Look) => (notes[id] ? base.title : base.note);

  const isLead = (id: MapNode) => SERVICE_IDS.includes(id) && st(id) === 'on';
  const arrowAccent = (arrow: CfArrow) => ARROW_ENDS[arrow].some(isLead);

  return (
    <svg
      viewBox="0 0 660 520"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Cloudflare 服務圖：使用者、前端，以及 Cloudflare 上的 Pages、Worker、D1、R2"
    >
      <title>Cloudflare 服務圖：左邊是使用者與前端，右邊的 Cloudflare 裡有 Pages、Worker、D1、R2</title>
      <defs>
        <Marker id={`${MAP_ARROW}-accent`} color={color} />
        <Marker id={`${MAP_ARROW}-muted`} color={C.muted} />
      </defs>

      {/* Cloudflare 大框：中性虛線，不吃強調色 */}
      <rect
        x={FRAME.x}
        y={FRAME.y}
        width={FRAME.w}
        height={FRAME.h}
        rx={26}
        fill={C.panel}
        stroke={C.muted}
        strokeWidth={2}
        strokeDasharray="12 8"
      />
      <Glyph id="cloud" x={FRAME.x + 16} y={FRAME.y + 6} size={34} color={C.muted} wash={0.14} />
      <text x={FRAME.x + 56} y={FRAME.y + 32} fill={C.paper} fontSize={21} fontWeight={700}>
        Cloudflare
      </text>

      {/* 網路：兩組點狀軌道永遠都在 */}
      {[106, 140, 218, 260].map((y) => (
        <path
          key={y}
          d={`M 216 ${y} L 302 ${y}`}
          fill="none"
          stroke={C.line}
          strokeWidth={3}
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
      ))}
      <text x={259} y={186} textAnchor="middle" fill={C.faint} fontSize={17}>
        網路
      </text>

      {/* 使用者 */}
      <NodeBox id="user" look={user} ring={ring === 'user'} ringColor={color}>
        <g>
          <Glyph id="person" x={50} y={16} size={34} color={user.icon} />
          <text x={92} y={42} fill={user.title} fontSize={22} fontWeight={700} className={SVG_TR}>
            使用者
          </text>
        </g>
      </NodeBox>

      {/* 前端（瀏覽器） */}
      <NodeBox id="client" look={client} ring={ring === 'client'} ringColor={color}>
        <g>
          <Glyph id="browser" x={88} y={130} size={48} color={client.icon} />
          <text
            x={112}
            y={222}
            textAnchor="middle"
            fill={client.title}
            fontSize={27}
            fontWeight={700}
            fontFamily="var(--font-display)"
            className={SVG_TR}
          >
            前端
          </text>
          <text x={112} y={254} textAnchor="middle" fill={client.note} fontSize={18} className={SVG_TR}>
            瀏覽器裡的畫面
          </text>
          {notes.client && (
            <text x={112} y={300} textAnchor="middle" fill={C.paper} fontSize={18} fontWeight={700} className={SVG_TR}>
              {notes.client}
            </text>
          )}
        </g>
      </NodeBox>

      {/* Pages */}
      <NodeBox id="pages" look={pages} ring={ring === 'pages'} ringColor={color}>
        <g>
          <Glyph id="files" x={326} y={78} size={56} color={pages.icon} />
          <text
            x={398}
            y={102}
            fill={pages.title}
            fontSize={30}
            fontWeight={700}
            fontFamily="var(--font-display)"
            className={SVG_TR}
          >
            Pages
          </text>
          <text x={398} y={134} fill={noteFill('pages', pages)} fontSize={18} fontWeight={noteWeight('pages')} className={SVG_TR}>
            {notes.pages ?? '放網站檔案'}
          </text>
        </g>
      </NodeBox>

      {/* Worker */}
      <NodeBox id="worker" look={worker} ring={ring === 'worker'} ringColor={color}>
        <g>
          <Glyph id="gear" x={326} y={210} size={58} color={worker.icon} />
          <text
            x={398}
            y={234}
            fill={worker.title}
            fontSize={30}
            fontWeight={700}
            fontFamily="var(--font-display)"
            className={SVG_TR}
          >
            Worker
          </text>
          <text x={398} y={266} fill={noteFill('worker', worker)} fontSize={18} fontWeight={noteWeight('worker')} className={SVG_TR}>
            {notes.worker ?? '幫你做事的程式'}
          </text>
        </g>
      </NodeBox>

      {/* D1 */}
      <NodeBox id="d1" look={d1} ring={ring === 'd1'} ringColor={color}>
        <g>
          <Glyph id="database" x={362} y={354} size={44} color={d1.icon} />
          <text
            x={384}
            y={432}
            textAnchor="middle"
            fill={d1.title}
            fontSize={32}
            fontWeight={700}
            fontFamily="var(--font-display)"
            className={SVG_TR}
          >
            D1
          </text>
          <text x={384} y={460} textAnchor="middle" fill={d1.note} fontSize={18} className={SVG_TR}>
            資料庫
          </text>
          {notes.d1 && (
            <text x={384} y={486} textAnchor="middle" fill={d1.title} fontSize={16} fontWeight={700} className={SVG_TR}>
              {notes.d1}
            </text>
          )}
        </g>
      </NodeBox>

      {/* R2 */}
      <NodeBox id="r2" look={r2} ring={ring === 'r2'} ringColor={color}>
        <g>
          <Glyph id="image" x={528} y={354} size={44} color={r2.icon} />
          <text
            x={550}
            y={432}
            textAnchor="middle"
            fill={r2.title}
            fontSize={32}
            fontWeight={700}
            fontFamily="var(--font-display)"
            className={SVG_TR}
          >
            R2
          </text>
          <text x={550} y={460} textAnchor="middle" fill={r2.note} fontSize={18} className={SVG_TR}>
            圖片與檔案
          </text>
          {notes.r2 && (
            <text x={550} y={486} textAnchor="middle" fill={r2.title} fontSize={16} fontWeight={700} className={SVG_TR}>
              {notes.r2}
            </text>
          )}
        </g>
      </NodeBox>

      {/* 箭頭畫在最上層 */}
      {(Object.keys(ARROW_D) as CfArrow[]).map((arrow) => {
        const lead = arrowAccent(arrow);
        return (
          <Arrow
            key={arrow}
            d={ARROW_D[arrow]}
            color={lead ? color : C.muted}
            marker={`${MAP_ARROW}-${lead ? 'accent' : 'muted'}`}
            shown={arrows.includes(arrow)}
          />
        );
      })}
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
 * DomainFlow — 網域怎麼找到你的網站（第 14 頁）
 *
 * 結構照來源（Notion〈Cloudflare 實戰運用〉那張 Name Server 圖重畫的）：
 *   你輸入網址 → 查這個網址 → Cloudflare（登記處指定由它回答）
 *   → 回傳網站在哪裡 → 連上網站
 * `step` 0–4 決定亮到哪一格；一律從左往右亮。`step` = -1 是還沒開始。
 * 沒亮的格子是白底 line 描邊（不用 opacity 壓：字的對比會一起掉）。
 * ══════════════════════════════════════════════════════════════ */

const DOMAIN_NODES: { glyph: GlyphId; title: string; note: string }[] = [
  { glyph: 'person', title: '你', note: '輸入網址' },
  { glyph: 'browser', title: '查網址', note: '這是誰家的？' },
  { glyph: 'cloud', title: 'Cloudflare', note: '幫你回答' },
  { glyph: 'files', title: '網站在這裡', note: '回傳位置' },
  { glyph: 'browser', title: '連上網站', note: '畫面出現了' },
];

const DOMAIN_X = (index: number) => 20 + index * 230;
const DOMAIN_Y = 170;
const DOMAIN_W = 180;
const DOMAIN_H = 190;

/** 登記處那一格：寬 360，置中在第三格（Cloudflare）上方 */
const REG = { x: DOMAIN_X(2) + DOMAIN_W / 2 - 180, y: 20, w: 360, h: 78 } as const;

/** 網址標籤最多幾個字，超過就截斷（18px 等寬字 × 22 ≈ 238，標籤寬 250） */
const DOMAIN_MAX = 22;

export function DomainFlow({ step, domain }: { step: number; domain: string }): ReactElement {
  const accent = C.acid;
  const regOn = step >= 2;
  const regCx = REG.x + REG.w / 2;
  const label = domain.length > DOMAIN_MAX ? `${domain.slice(0, DOMAIN_MAX - 1)}…` : domain;

  return (
    <svg
      viewBox="0 0 1180 420"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="網域查詢流程：輸入網址、查詢網域、Cloudflare 回答、回傳網站位置、連上網站"
    >
      <title>網域查詢流程：你輸入網址，瀏覽器去查這是誰家的，登記處說由 Cloudflare 回答，Cloudflare 回傳網站位置，瀏覽器連上網站</title>
      <defs>
        <Marker id={DOMAIN_ARROW} color={C.paper} />
      </defs>

      {/* 網址的登記處：指定由誰回答 */}
      <g>
        <rect
          x={REG.x}
          y={REG.y}
          width={REG.w}
          height={REG.h}
          rx={20}
          fill={regOn ? accent : C.panel}
          fillOpacity={regOn ? 0.14 : 1}
          stroke={regOn ? accent : C.line}
          strokeWidth={regOn ? 3 : 2}
          className={SVG_TR}
        />
        <text x={regCx} y={REG.y + 34} textAnchor="middle" fill={regOn ? C.paper : C.muted} fontSize={22} fontWeight={700} className={SVG_TR}>
          網址的登記處（Registrar）
        </text>
        <text x={regCx} y={REG.y + 62} textAnchor="middle" fill={regOn ? C.muted : C.faint} fontSize={18} className={SVG_TR}>
          指定：這個網址由 Cloudflare 回答
        </text>
        <path
          d={`M ${regCx} ${REG.y + REG.h + 8} L ${regCx} ${DOMAIN_Y - 18}`}
          stroke={regOn ? C.paper : C.lineSoft}
          strokeWidth={3.5}
          strokeLinecap="round"
          markerEnd={regOn ? `url(#${DOMAIN_ARROW})` : undefined}
          className={SVG_TR}
        />
      </g>

      {DOMAIN_NODES.map((node, index) => {
        const x = DOMAIN_X(index);
        const on = step >= index;
        const current = step === index;
        return (
          <g key={node.title}>
            {index > 0 && (
              <path
                d={`M ${x - 46} ${DOMAIN_Y + DOMAIN_H / 2} L ${x - 10} ${DOMAIN_Y + DOMAIN_H / 2}`}
                stroke={on ? C.paper : C.lineSoft}
                strokeWidth={3.5}
                strokeLinecap="round"
                markerEnd={on ? `url(#${DOMAIN_ARROW})` : undefined}
                className={SVG_TR}
              />
            )}
            {/* 目前這一格：外面一圈虛線 */}
            <rect
              x={x - 8}
              y={DOMAIN_Y - 8}
              width={DOMAIN_W + 16}
              height={DOMAIN_H + 16}
              rx={26}
              fill="none"
              stroke={accent}
              strokeWidth={3}
              strokeDasharray="8 7"
              opacity={current ? 1 : 0}
              className={SVG_TR}
            />
            <rect
              x={x}
              y={DOMAIN_Y}
              width={DOMAIN_W}
              height={DOMAIN_H}
              rx={20}
              fill={on ? accent : C.panel}
              fillOpacity={on ? 0.14 : 1}
              stroke={on ? accent : C.line}
              strokeWidth={on ? 3 : 2}
              className={SVG_TR}
            />
            <Glyph id={node.glyph} x={x + DOMAIN_W / 2 - 30} y={DOMAIN_Y + 18} size={60} color={on ? accent : C.faint} />
            <text
              x={x + DOMAIN_W / 2}
              y={DOMAIN_Y + 122}
              textAnchor="middle"
              fill={on ? C.paper : C.muted}
              fontSize={node.title.length > 6 ? 23 : 26}
              fontWeight={700}
              fontFamily="var(--font-display)"
              className={SVG_TR}
            >
              {node.title}
            </text>
            <text
              x={x + DOMAIN_W / 2}
              y={DOMAIN_Y + 156}
              textAnchor="middle"
              fill={on ? C.muted : C.faint}
              fontSize={19}
              className={SVG_TR}
            >
              {node.note}
            </text>
          </g>
        );
      })}

      {/* 第一格上方：正在查的網址（中性膠囊，不歪貼） */}
      <g>
        <rect x={DOMAIN_X(0) - 4} y={104} width={250} height={44} rx={22} fill={C.inkSoft} stroke={C.line} strokeWidth={2} />
        <text
          x={DOMAIN_X(0) + 121}
          y={133}
          textAnchor="middle"
          fill={C.paper}
          fontSize={18}
          fontWeight={700}
          fontFamily="var(--font-mono)"
          style={{ fontVariantLigatures: 'none' }}
        >
          {label}
        </text>
      </g>
    </svg>
  );
}
