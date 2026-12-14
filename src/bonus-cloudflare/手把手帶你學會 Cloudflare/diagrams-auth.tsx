import type { ReactElement } from 'react';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 登入驗證的運作概念圖（第 25、31 頁）
 *
 *   AuthMap  ./demos-auth 的 AuthFlowDemo／AuthFlowNextDemo 共用：
 *            輸入網址之後，中間多了一道 Google 登入
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源
 * ──────────────────────────────────────────────────────────────
 * 六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 diagrams-auth.tsx（第 5、12 頁），
 * 複製一份改寫，不 import。原始碼：
 *   /Users/casper/Project/Hexschool/培訓班/六角內部教育訓練/2026-六角內部-課程用互動簡報
 *
 * 跟上一段（第 4、5 頁的 ArchMap）是同一套語言：同樣的角色色、會「長出來」的箭頭、
 * 虛線焦點外環。台下看到的是「那張圖，多了兩樣東西」：
 *   Google 登入   左下，放在伺服器外面 —— 帳號密碼是 Google 在檢查，我們的網站碰不到
 *   檢查通行證    Worker 裡面的一道閘門，四項檢查逐項亮 ✓ 或 ✗
 *
 * ──────────────────────────────────────────────────────────────
 * 相對來源改了什麼（2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 內容：來源是 hexschool.com 的 Google Workspace，目標對象選「內部」，第四項檢查是
 *   「hexschool.com 帳號？」（驗 ID token 的 hd）。學員用的是個人 Google 帳號，
 *   只能選「外部」—— Google 端不會替你擋陌生帳號，Worker 的檢查是唯一一道鎖。
 *   所以第四項改成「在允許名單上？」，GateState 的 'fail-hd' 改成 'fail-list'。
 *   個人 Gmail 的 ID token 根本沒有 hd 這一欄，不能再拿它當條件。
 *   D1 的說明「存團隊的資料」→「存網站的資料」；Google 的第二行說明從
 *   「不在我們的伺服器上」改成「只確認「你是誰」」（位置本身已經在伺服器框外面）。
 * 樣式（來源是 Playground 貼紙風）：
 *   - 拿掉貼紙的硬邊陰影矩形（SHADOW、填 line 的位移 rect）
 *   - 節點不再填不透明的 pop 色：點名＝角色色 0.16 淡填 ＋ 不透明的角色色描邊，
 *     沒點名＝不填 ＋ line 描邊（淡填不單獨承擔「被點名」）
 *   - Worker 被擋下時改用 danger 的淡填與描邊；真正的訊號是門口實心的「擋下」章
 *   - 前端手上的通行證小票：amber-pop → panel 底 ＋ muted 描邊（不多佔一支強調色）
 *   - 柵欄橫桿的紅白條 → muted 條：四項全過時畫面上不該出現 danger
 *   - 「擋下」章拿掉 -rotate-6 與 shadow-pop-sm；「接下來加」從 bg-acid 改成
 *     bg-paper 的墨色小牌（acid 是 Worker 的角色色，掛在閘門上會被看成 Worker 的一部分）
 *
 * ──────────────────────────────────────────────────────────────
 * 色彩契約（元件裡不會出現任何 hex）
 * ──────────────────────────────────────────────────────────────
 *   user     role-user    使用者
 *   client   role-client  前端
 *   google   violet       Google 登入（不是我們的角色，借一支延伸色）
 *   backend  role-server  Worker
 *   db       role-data    D1
 *   danger   danger       被擋下來的請求
 * 這是一張角色流程圖，照 visual-rules「需要更多可辨識色時（例如四個角色的流程圖）」
 * 的例外動用角色色；圖外面的介面只用 role-client 與 danger 兩支（見 demos-auth）。
 *
 * 容器是 bg-panel（白紙），伺服器框填 ink-soft（沙色），Worker、D1 坐在沙色上。
 * 節點裡的字只用 paper／muted／faint，不放角色色的字：角色色 0.16 淡填疊在
 * ink-soft 上之後，品紅字只剩約 4.2:1；muted 在最暗的那一格也還有 5.3:1。
 *
 * ──────────────────────────────────────────────────────────────
 * 「擋下」為什麼不是 SVG 的 <text>
 * ──────────────────────────────────────────────────────────────
 * 被擋下要有一個實心訊號：實心 danger 底 ＋ 白字。SVG 的 <text> 寫白字，
 * 稽核腳本會拿圖解外面的 bg-panel 去比（它不知道字底下有一塊實心矩形），
 * 所以章與「接下來加」小牌子都用 <foreignObject> 包一個 HTML 的 span ——
 * 祖先有真的 background-color，量得到正確的對比，又會跟著 viewBox 一起縮放。
 * ══════════════════════════════════════════════════════════════ */

/* ── 共用型別 ───────────────────────────────────────────── */

export type AuthTone = 'user' | 'client' | 'google' | 'backend' | 'db' | 'danger';

/** `host` 是 Cloudflare 那個外框 */
export type AuthNode = 'user' | 'client' | 'google' | 'host' | 'worker' | 'db';

export type AuthArrow =
  | 'userToClient'
  | 'clientToGoogle'
  | 'googleToClient'
  | 'clientToWorker'
  | 'workerToDb'
  | 'dbToWorker'
  | 'workerToClient'
  | 'workerBlock';

/**
 * 閘門的狀態：
 *   idle       還沒輪到，四格都空著
 *   pass       四項全過
 *   fail-list  前三項過，第四項（允許名單）不過 —— 不在名單上的 Google 帳號
 *   no-pass    根本沒有通行證，四項都不用看
 */
export type GateState = 'idle' | 'pass' | 'fail-list' | 'no-pass';

/* ── 常數 ───────────────────────────────────────────────── */

const TONE_VAR: Record<AuthTone, string> = {
  user: 'var(--color-role-user)',
  client: 'var(--color-role-client)',
  google: 'var(--color-violet)',
  backend: 'var(--color-role-server)',
  db: 'var(--color-role-data)',
  danger: 'var(--color-danger)',
};

const C = {
  paper: 'var(--color-paper)',
  muted: 'var(--color-muted)',
  faint: 'var(--color-faint)',
  line: 'var(--color-line)',
  lineSoft: 'var(--color-line-soft)',
  panel: 'var(--color-panel)',
  inkSoft: 'var(--color-ink-soft)',
  onAccent: 'var(--color-on-accent)',
  ok: 'var(--color-ok)',
  danger: 'var(--color-danger)',
} as const;

const ALL_TONES = Object.keys(TONE_VAR) as AuthTone[];

/** marker id 的前綴，跟 ArchMap 的 marker 分開 */
const ARROW_ID = 'cf-auth-arrow';

/** SVG 的過渡。`d` 不能 transition，fill-opacity 與 dashoffset 要單獨列 */
const SVG_TR =
  'transition-[fill,stroke,opacity,fill-opacity,stroke-dashoffset,stroke-width] duration-500 ease-out';

/** 焦點外環比方塊外擴的量。箭頭的起訖點要避開它 */
const RING_PAD = 7;

/** 被點名的節點淡填。紙底會吃掉更低的透明度；語意由不透明的描邊承擔 */
const WASH = 0.16;

/* ── 箭頭 ───────────────────────────────────────────────── */

function ArrowDefs(): ReactElement {
  return (
    <defs>
      {ALL_TONES.map((tone) => (
        <marker
          key={tone}
          id={`${ARROW_ID}-${tone}`}
          markerWidth={8}
          markerHeight={8}
          refX={6.5}
          refY={3}
          orient="auto"
        >
          <path d="M0.5,0.5 L7,3 L0.5,5.5 z" fill={TONE_VAR[tone]} />
        </marker>
      ))}
    </defs>
  );
}

/** pathLength=1 ＋ dashoffset 讓線「長出來」；整組一起吃 opacity，箭頭才不會先亮在終點 */
function FlowArrow({ d, tone, shown }: { d: string; tone: AuthTone; shown: boolean }): ReactElement {
  return (
    <g opacity={shown ? 1 : 0} className={SVG_TR}>
      <path
        d={d}
        fill="none"
        stroke={TONE_VAR[tone]}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={shown ? 0 : 1}
        markerEnd={`url(#${ARROW_ID}-${tone})`}
        className={SVG_TR}
      />
    </g>
  );
}

/** 箭頭旁的小字，跟箭頭一起出現。都落在 bg-panel 上，角色色的字 ≥5.2:1 */
function ArrowLabel({
  x,
  y,
  tone,
  shown,
  anchor = 'middle',
  children,
}: {
  x: number;
  y: number;
  tone: AuthTone;
  shown: boolean;
  anchor?: 'start' | 'middle' | 'end';
  children: string;
}): ReactElement {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={TONE_VAR[tone]}
      fontSize={17}
      fontWeight={700}
      opacity={shown ? 1 : 0}
      className={SVG_TR}
    >
      {children}
    </text>
  );
}

/* ── 節點底板 ───────────────────────────────────────────── */

/**
 * 一個節點的底：虛線焦點外環 ＋ 本體。文字由各節點自己排。
 * 點名＝角色色淡填 ＋ 角色色描邊；沒點名＝透明 ＋ line 描邊。
 */
function Plate({
  x,
  y,
  w,
  h,
  tone,
  on,
  ring,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: AuthTone;
  on: boolean;
  ring: boolean;
}): ReactElement {
  const color = TONE_VAR[tone];
  return (
    <g>
      <rect
        x={x - RING_PAD}
        y={y - RING_PAD}
        width={w + RING_PAD * 2}
        height={h + RING_PAD * 2}
        rx={24}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray="8 7"
        opacity={ring ? 1 : 0}
        className={SVG_TR}
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={18}
        fill={color}
        fillOpacity={on ? WASH : 0}
        stroke={on ? color : C.line}
        strokeWidth={on ? 2.5 : 2}
        className={SVG_TR}
      />
    </g>
  );
}

/** 節點裡的一行字。on 的時候標題 paper、說明 muted；沒點名時各退一階 */
function NodeText({
  x,
  y,
  on,
  size,
  strong = false,
  anchor = 'middle',
  children,
}: {
  x: number;
  y: number;
  on: boolean;
  size: number;
  strong?: boolean;
  anchor?: 'start' | 'middle' | 'end';
  children: string;
}): ReactElement {
  const fill = strong ? (on ? C.paper : C.muted) : on ? C.muted : C.faint;
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={fill}
      fontSize={size}
      fontWeight={strong ? 700 : 400}
      fontFamily={strong ? 'var(--font-display)' : undefined}
      className={SVG_TR}
    >
      {children}
    </text>
  );
}

/** 用 foreignObject 包的 HTML 小牌子（理由見檔頭） */
function Tag({
  x,
  y,
  w,
  h,
  shown,
  className,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  shown: boolean;
  className: string;
  children: string;
}): ReactElement {
  return (
    <foreignObject x={x} y={y} width={w} height={h} opacity={shown ? 1 : 0} className={SVG_TR}>
      <div className="grid h-full w-full place-items-center">
        <span className={className}>{children}</span>
      </div>
    </foreignObject>
  );
}

/* ══════════════════════════════════════════════════════════════
 * AuthMap — 登入驗證的運作概念圖（viewBox 820 × 600）
 *
 *   使用者        ( 40,  26) 260 × 54     cx 170
 *   前端          ( 40, 144) 260 × 180    通行證小票 (108, 256) 124 × 36
 *   Google 登入   ( 40, 410) 260 × 150    兩支直的箭頭 x 96（去）/ x 170（回）
 *   Cloudflare 框 (456,  28) 348 × 548
 *   Worker        (478,  78) 304 × 302    閘門 (494, 134) 272 × 230，四列 cy 202 / 242 / 282 / 322
 *   D1            (478, 452) 304 × 104    兩支直的箭頭 x 606（去）/ x 654（回）
 *   網路去程      y 204   x 312 → 466
 *   網路回程      y 268   x 466 → 312     被擋下時同一條線換成 danger
 *   「擋下」章    (330, 210) 120 × 52     兩條網路之間，正好在 Worker 門口
 *
 * 放進 936 × 668 的欄位（p-4 之後約 904 × 636），縮放約 1.06 倍：
 * 最小的 16、17 號字實際是 17、18px。
 * ══════════════════════════════════════════════════════════════ */

const NODE = {
  user: { x: 40, y: 26, w: 260, h: 54 },
  client: { x: 40, y: 144, w: 260, h: 180 },
  google: { x: 40, y: 410, w: 260, h: 150 },
  worker: { x: 478, y: 78, w: 304, h: 302 },
  db: { x: 478, y: 452, w: 304, h: 104 },
} as const;

const HOST = { x: 456, y: 28, w: 348, h: 548 } as const;

const GATE = { x: 494, y: 134, w: 272, h: 230 } as const;

const LANE_OUT = 204;
const LANE_BACK = 268;

const ARROW_D: Record<AuthArrow, string> = {
  userToClient: 'M 170 96 L 170 132',
  clientToGoogle: 'M 96 340 L 96 398',
  googleToClient: 'M 170 398 L 170 340',
  clientToWorker: `M 312 ${LANE_OUT} L 466 ${LANE_OUT}`,
  workerToDb: 'M 606 394 L 606 442',
  dbToWorker: 'M 654 442 L 654 394',
  workerToClient: `M 466 ${LANE_BACK} L 312 ${LANE_BACK}`,
  workerBlock: `M 466 ${LANE_BACK} L 312 ${LANE_BACK}`,
};

const ARROW_TONE: Record<AuthArrow, AuthTone> = {
  userToClient: 'user',
  clientToGoogle: 'client',
  googleToClient: 'google',
  clientToWorker: 'client',
  workerToDb: 'backend',
  dbToWorker: 'db',
  workerToClient: 'backend',
  workerBlock: 'danger',
};

/**
 * 四項檢查，對應 Google 文件要後端驗的東西（白話版）：
 *   簽名是 Google 的 ＋ iss 是 accounts.google.com      → 「Google 發的？」
 *   aud 等於我們的 Client ID                            → 「發給這個網站？」
 *   exp 還沒過                                          → 「還沒過期？」
 *   email_verified 而且 email 在允許名單（ALLOWED_EMAILS）→ 「在允許名單上？」
 * developers.google.com/identity/gsi/web/guides/verify-google-id-token
 */
const CHECKS = ['Google 發的？', '發給這個網站？', '還沒過期？', '在允許名單上？'];

/** 逐列亮起的間隔（CSS transition-delay，往回翻時也一樣是逐列） */
const ROW_DELAY = 220;

type CheckResult = 'idle' | 'ok' | 'fail' | 'skip';

function checkResult(state: GateState, index: number): CheckResult {
  if (state === 'pass') return 'ok';
  if (state === 'fail-list') return index < CHECKS.length - 1 ? 'ok' : 'fail';
  if (state === 'no-pass') return 'skip';
  return 'idle';
}

/** 一列檢查：左邊一顆圓（空 / 實心綠勾 / 實心紅叉 / 一槓），右邊一句話 */
function CheckRow({ index, result }: { index: number; result: CheckResult }): ReactElement {
  const cx = GATE.x + 26;
  const cy = 202 + index * 40;
  const solid = result === 'ok' || result === 'fail';
  const delay = { transitionDelay: `${index * ROW_DELAY}ms` };

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={13}
        fill={result === 'ok' ? C.ok : result === 'fail' ? C.danger : C.panel}
        stroke={result === 'ok' ? C.ok : result === 'fail' ? C.danger : C.line}
        strokeWidth={2}
        className={SVG_TR}
        style={delay}
      />
      {/* 勾與叉是線（path），不是字：on-accent 的白線壓在實心圓上 */}
      <path
        d={`M ${cx - 6} ${cy + 0.5} L ${cx - 1.5} ${cy + 5} L ${cx + 6.5} ${cy - 4.5}`}
        fill="none"
        stroke={C.onAccent}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={result === 'ok' ? 1 : 0}
        className={SVG_TR}
        style={delay}
      />
      <path
        d={`M ${cx - 5} ${cy - 5} L ${cx + 5} ${cy + 5} M ${cx + 5} ${cy - 5} L ${cx - 5} ${cy + 5}`}
        fill="none"
        stroke={C.onAccent}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={result === 'fail' ? 1 : 0}
        className={SVG_TR}
        style={delay}
      />
      <path
        d={`M ${cx - 6} ${cy} L ${cx + 6} ${cy}`}
        stroke={C.faint}
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={result === 'skip' ? 1 : 0}
        className={SVG_TR}
      />
      <text
        x={cx + 24}
        y={cy + 6}
        fill={solid ? C.paper : C.muted}
        fontSize={18}
        fontWeight={result === 'fail' ? 700 : 400}
        className={SVG_TR}
        style={delay}
      >
        {CHECKS[index]}
      </text>
    </g>
  );
}

/**
 * 閘門。白底卡片放在 Worker 的淡填上，四列檢查寫在白底上（字才站得住）。
 * 右上角一支停車場那種柵欄：沒輪到或被擋下是放平的（關著），
 * 四項全過才抬起來（打開）。真正的訊號是四顆實心的 ✓ ✗，柵欄只是讓「門」看得出來。
 */
function Gate({ state, on }: { state: GateState; on: boolean }): ReactElement {
  const open = state === 'pass';
  /* 柵欄的轉軸在立柱上，橫桿往左伸出去 */
  const pivot = { x: 748, y: 160 };
  const arm = { w: 50, h: 11 };
  const edge = on ? C.muted : C.line;

  return (
    <g>
      <rect
        x={GATE.x}
        y={GATE.y}
        width={GATE.w}
        height={GATE.h}
        rx={14}
        fill={C.panel}
        stroke={edge}
        strokeWidth={on ? 2 : 1.5}
        className={SVG_TR}
      />
      <text
        x={GATE.x + 18}
        y={GATE.y + 33}
        fill={on ? C.paper : C.muted}
        fontSize={20}
        fontWeight={700}
        fontFamily="var(--font-display)"
        className={SVG_TR}
      >
        檢查通行證
      </text>

      {/* 柵欄：立柱 ＋ 一支黑白相間、會抬起來的橫桿 */}
      <rect
        x={pivot.x - 4}
        y={pivot.y - 10}
        width={9}
        height={36}
        rx={3}
        fill={edge}
        className={SVG_TR}
      />
      <g
        className="transition-transform duration-500 ease-out"
        style={{
          transformBox: 'view-box',
          transformOrigin: `${pivot.x}px ${pivot.y}px`,
          transform: open ? 'rotate(70deg)' : 'rotate(0deg)',
          transitionDelay: open ? `${CHECKS.length * ROW_DELAY}ms` : '0ms',
        }}
      >
        <rect
          x={pivot.x - arm.w}
          y={pivot.y - arm.h / 2}
          width={arm.w}
          height={arm.h}
          rx={arm.h / 2}
          fill={C.panel}
          stroke={edge}
          strokeWidth={2}
          className={SVG_TR}
        />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={pivot.x - arm.w + 10 + i * 13}
            y={pivot.y - arm.h / 2 + 1}
            width={6}
            height={arm.h - 2}
            fill={on ? C.muted : C.lineSoft}
            className={SVG_TR}
          />
        ))}
      </g>

      {CHECKS.map((text, index) => (
        <CheckRow key={text} index={index} result={checkResult(state, index)} />
      ))}
    </g>
  );
}

interface AuthMapProps {
  lit: AuthNode[];
  ring?: AuthNode;
  arrows: AuthArrow[];
  gate: GateState;
  /** 前端手上有沒有通行證（前端那格多一張小票） */
  hasPass: boolean;
  /** Worker 擋下了這次請求：Worker 換成 danger 的淡填與描邊、門口蓋一個「擋下」章 */
  blocked: boolean;
  /** 網路去程那支箭頭旁的字 */
  outLabel: string;
  /** 網路回程那支箭頭旁的字（被擋下時是拒絕的理由） */
  backLabel: string;
  /**
   * 第 31 頁：Google 與「檢查通行證」各掛一塊「接下來加」。
   * 不寫「下一步」：同一個畫面的控制列和頁尾已經各有一顆「下一步」按鈕
   */
  nextUp?: boolean;
}

export function AuthMap({
  lit,
  ring,
  arrows,
  gate,
  hasPass,
  blocked,
  outLabel,
  backLabel,
  nextUp = false,
}: AuthMapProps): ReactElement {
  const on = (node: AuthNode) => lit.includes(node);
  const hasArrow = (arrow: AuthArrow) => arrows.includes(arrow);
  const hostOn = on('host');
  const backShown = hasArrow('workerToClient') || hasArrow('workerBlock');

  return (
    <svg
      viewBox="0 0 820 600"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="登入驗證的運作概念圖：使用者、前端、Google 登入，以及 Cloudflare 上的 Worker（檢查通行證）與 D1"
    >
      <title>登入驗證的運作概念圖：Google 只確認你是誰，Worker 檢查通行證之後才去 D1 拿資料</title>
      <ArrowDefs />

      {/* Cloudflare 外框：沒有強調色。還沒點名是虛線、半透明，點名之後變實線 */}
      <g>
        <rect
          x={HOST.x}
          y={HOST.y}
          width={HOST.w}
          height={HOST.h}
          rx={26}
          fill={C.inkSoft}
          fillOpacity={hostOn ? 1 : 0.5}
          stroke={hostOn ? C.muted : C.line}
          strokeWidth={hostOn ? 2.5 : 2}
          strokeDasharray={hostOn ? undefined : '12 8'}
          className={SVG_TR}
        />
        <text
          x={HOST.x + 22}
          y={HOST.y + 31}
          fill={hostOn ? C.paper : C.muted}
          fontSize={20}
          fontWeight={700}
          className={SVG_TR}
        >
          伺服器 · Cloudflare
        </text>
      </g>

      {/* 網路：兩條點線軌道永遠都在，彩色箭頭長在軌道上面 */}
      {[LANE_OUT, LANE_BACK].map((y) => (
        <path
          key={y}
          d={`M 308 ${y} L 470 ${y}`}
          fill="none"
          stroke={C.line}
          strokeWidth={3}
          strokeDasharray="2 10"
          strokeLinecap="round"
        />
      ))}

      {/* 使用者 */}
      <Plate {...NODE.user} tone="user" on={on('user')} ring={ring === 'user'} />
      <NodeText x={170} y={61} on={on('user')} size={23} strong>
        使用者
      </NodeText>

      {/* 前端 ＋ 手上的通行證 */}
      <Plate {...NODE.client} tone="client" on={on('client')} ring={ring === 'client'} />
      <NodeText x={170} y={204} on={on('client')} size={27} strong>
        前端
      </NodeText>
      <NodeText x={170} y={236} on={on('client')} size={19}>
        瀏覽器裡的畫面
      </NodeText>
      <g opacity={hasPass ? 1 : 0} className={SVG_TR}>
        <rect x={108} y={256} width={124} height={36} rx={18} fill={C.panel} stroke={C.muted} strokeWidth={2} />
        <text x={170} y={281} textAnchor="middle" fill={C.paper} fontSize={18} fontWeight={700}>
          🎫 通行證
        </text>
      </g>

      {/* Google 登入：在伺服器外面 */}
      <Plate {...NODE.google} tone="google" on={on('google')} ring={ring === 'google'} />
      <NodeText x={170} y={460} on={on('google')} size={25} strong>
        Google 登入
      </NodeText>
      <NodeText x={170} y={496} on={on('google')} size={18}>
        Google 檢查帳號密碼
      </NodeText>
      <NodeText x={170} y={526} on={on('google')} size={17}>
        只確認「你是誰」
      </NodeText>

      {/* Worker ＋ 閘門 */}
      <Plate
        {...NODE.worker}
        tone={blocked ? 'danger' : 'backend'}
        on={on('worker')}
        ring={ring === 'worker'}
      />
      <NodeText x={498} y={117} on={on('worker')} size={24} strong anchor="start">
        Worker（後端）
      </NodeText>
      <Gate state={gate} on={on('worker')} />

      {/* D1 */}
      <Plate {...NODE.db} tone="db" on={on('db')} ring={ring === 'db'} />
      <NodeText x={630} y={496} on={on('db')} size={25} strong>
        D1（資料庫）
      </NodeText>
      <NodeText x={630} y={528} on={on('db')} size={18}>
        存網站的資料
      </NodeText>

      {/* 箭頭畫在節點上面 */}
      {(Object.keys(ARROW_D) as AuthArrow[]).map((arrow) => (
        <FlowArrow key={arrow} d={ARROW_D[arrow]} tone={ARROW_TONE[arrow]} shown={hasArrow(arrow)} />
      ))}
      <ArrowLabel x={84} y={376} anchor="end" tone="client" shown={hasArrow('clientToGoogle')}>
        登入
      </ArrowLabel>
      <ArrowLabel x={182} y={376} anchor="start" tone="google" shown={hasArrow('googleToClient')}>
        發通行證
      </ArrowLabel>
      <ArrowLabel x={389} y={190} tone="client" shown={hasArrow('clientToWorker')}>
        {outLabel}
      </ArrowLabel>
      <ArrowLabel x={389} y={296} tone={blocked ? 'danger' : 'backend'} shown={backShown}>
        {backLabel}
      </ArrowLabel>

      {/* 「擋下」章：兩條網路之間、Worker 門口。不旋轉，實心 danger 就是訊號 */}
      <Tag
        x={330}
        y={210}
        w={120}
        h={52}
        shown={blocked}
        className="rounded-lg border border-danger bg-danger px-3 py-0.5 font-display text-[22px] font-bold text-on-accent"
      >
        擋下
      </Tag>

      {/* 第 31 頁：接下來要加的兩樣東西（墨色小牌，不借任何角色色） */}
      <Tag
        x={194}
        y={392}
        w={116}
        h={40}
        shown={nextUp}
        className="rounded-full border border-paper bg-paper px-3 text-[17px] font-bold text-on-accent"
      >
        接下來加
      </Tag>
      <Tag
        x={652}
        y={344}
        w={116}
        h={40}
        shown={nextUp}
        className="rounded-full border border-paper bg-paper px-3 text-[17px] font-bold text-on-accent"
      >
        接下來加
      </Tag>
    </svg>
  );
}
