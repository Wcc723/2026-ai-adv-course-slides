import { useState, type ReactNode } from 'react';
import { LABEL, TONE_CARD, TONE_SOLID, type Tone } from '../shared/kit';
import { CheckMark, HexNum, MockTag, PointHere, StepControls, StepDots, Sticker, StickerDisc } from '../shared/kit-ui';
import { AuthMap } from './diagrams-auth';
import type { AuthArrow, AuthNode, GateState } from './diagrams-auth';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 關於登入驗證（第 25、31 頁）
 *
 *   AuthFlowDemo      第 25 頁：輸入網址之後，中間多了一道 Google 登入
 *   AuthFlowNextDemo  第 31 頁：同一頁再回來一次 —— 前端、Worker、D1 做好了，
 *                     接下來就是把登入加上去（直接從「按下登入」那一拍開始）
 *
 * 左邊瀏覽器、右邊概念圖（./diagrams-auth 的 AuthMap）、底下一拍一句話。
 * 兩頁是同一個元件，講師說「回到這頁」的時候，台下看到的真的是同一頁。
 *
 * 上方三顆身分可以切換。前兩拍三個人都一樣，所以切了就跳到開始不一樣的
 * 第 3 拍（按下登入／直接要資料），之後由講師按「下一步」：
 *   名單上的帳號     七拍走完，畫面出現「嗨，小美」和這週的團
 *   名單外的 Gmail   Google 照樣發通行證，Worker 檢查到第四項（允許名單）不過，
 *                    擋下來，D1 沒被碰到
 *   沒登入           沒有通行證，Worker 直接回「請先登入」，D1 沒被碰到
 * 不自動播放：講師要邊講邊走，一拍一句話自己決定什麼時候往下。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源
 * ──────────────────────────────────────────────────────────────
 * 六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 demos-auth.tsx（第 5、12 頁），
 * 複製一份改寫，不 import。原始碼：
 *   /Users/casper/Project/Hexschool/培訓班/六角內部教育訓練/2026-六角內部-課程用互動簡報
 * 來源自己又是改自〈Cloudflare 入門〉的 LoadDemo；本 repo 亮色版的同類元件在
 * src/website-0-to-1/從 0 到 1 的網站開發/demos-web.tsx（BrowserFrame、BeatBar 的樣式照那份）。
 *
 * 查證（2026-12-13）：
 * - 「通行證」就是 Google 發的 ID token：一段 Google 簽過名的 JWT。
 *   畫面上叫「通行證」，「ID token」只在通行證卡片上出現一次。
 *   developers.google.com/identity/gsi/web/reference/js-reference
 * - 後端要驗：簽名是 Google 的、aud 等於我們的 Client ID、iss 是 accounts.google.com、
 *   exp 還沒過，而且一定要在後端驗。
 *   developers.google.com/identity/gsi/web/guides/verify-google-id-token
 * - 個人 Google 帳號的 GCP 專案沒有「內部」可選，只能選「外部」。發布狀態是「測試中」時
 *   本來只有測試使用者能授權，但只要 openid／email／profile 或用的是 Sign in with Google，
 *   就不受測試名單限制 —— 任何 Google 帳號都登得進來。所以 Google 不會替我們擋人，
 *   Worker 的允許名單（email_verified ＋ email 在 ALLOWED_EMAILS）是唯一一道鎖。
 *   support.google.com/cloud/answer/15549945
 * - 這個流程只用 Client ID，沒有 client secret（GIS 的 initialize 設定裡沒有 secret 這一欄）。
 * - 被擋下時不寫狀態碼：第 33 頁的提示詞會請 AI 回狀態碼，但在這兩頁，
 *   對不寫程式的學員那只是多一個要解釋的數字。
 * - 團購訂餐、林小美、order.example、四筆團購都是虛構的；題材跟現場示範的
 *   group-order（團購訂餐）一致。瀏覽器裡的畫面是**示意**，Google 的登入視窗是照著
 *   意思畫的，不是截圖，也不畫 Google 的標誌（「G」是單色字母，不是官方按鈕）。
 *
 * 待講師實測：
 * - 「外部 ＋ 測試中 ＋ 只要登入資訊」時，一個**不在測試使用者名單上**的 Gmail
 *   能不能直接登入、會不會跳警告（官方說明說可以、不會；上課前實際登一次）
 * - Google 選擇帳戶視窗的實際字樣（「選擇帳戶」「以繼續使用 …」是照意思畫的；
 *   沒做品牌驗證時應該顯示網域，跟這個示意一致）
 * - 提示詞做出來的 app，被擋下時實際顯示的訊息字樣（這兩頁寫「不在允許名單上」）
 *
 * ──────────────────────────────────────────────────────────────
 * 相對來源改了什麼（2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 內容（來源是給六角同事的內部訓練，學員這裡是一般個人）：
 * - 三種身分：公司帳號 xiaomei@hexschool.com／私人 Gmail／沒登入
 *   → 名單上的帳號 xiaomei.lin@gmail.com／名單外的 Gmail stranger@gmail.com／沒登入
 * - 第四項檢查「hexschool.com 帳號？」→「在允許名單上？」；gate 'fail-hd' → 'fail-list'；
 *   被擋時回「只限公司帳號」→「不在允許名單上」
 * - 拿掉「Google 設成內部，第一道鎖」那兩段提示：個人帳號沒有內部可選，
 *   改講「Google 只確認你是誰，不管你能不能用 —— 允許名單是唯一一道鎖」
 * - 通行證卡的「公司網域」列 → 「email 驗證過」列（個人 Gmail 的 ID token 沒有 hd）
 * - 範例網站：📅 會議室預約（room.example、行銷部週會…）→ 🍱 團購訂餐（order.example）
 * - LockedScreen：「只限 @hexschool.com 的公司帳號」→「只限允許名單上的 Google 帳號」
 * - 「這堂的登入用 Google 的 OAuth：讓 Google 幫我們確認…」→「登入用 Google 的 OAuth：讓 Google 確認…」
 *   （對外課程不用「這堂」；字短一點，最上面那一列才讓得出浮水印的位置）
 * 樣式（來源是 Playground 貼紙風，換成 technical-editorial）：
 * - pop 色填色、shadow-pop、pressable、bg-dots、border-3、歪貼的 -rotate-6 全部拿掉
 * - HexBadge → kit-ui 的 HexNum；Asset → Sticker／StickerDisc；StepDots／StepControls 用 kit-ui 的
 * - 瀏覽器標題列的三顆點維持中性的 bg-line（不做成 macOS 的紅黃綠，Windows 學員也看得懂）
 * - 「被擋下」的大卡片：danger-pop → TONE_CARD.danger（淡底 ＋ 6px 左粗條）＋ 實心的「擋下」章
 * - 強調色收斂：圖外面的介面只用 role-client（＝blue：身分、前往、下一步）與 danger（被擋下）；
 *   來源的 violet、coral、amber、acid 的填色改成中性的 panel／ink-soft。
 *   例外是「在名單上」與「D1 拿來的」兩個小章用 teal（ok／role-data），只在最後一拍出現。
 *   概念圖是角色流程圖，照 visual-rules 的例外使用角色色（見 diagrams-auth 檔頭）。
 * - 公開版的浮水印在根容器右上角：最上面那一列加 pr-[200px]，右上 200 × 56 留空。
 *
 * ──────────────────────────────────────────────────────────────
 * 版面（bare 的 demo，根容器 `h-[800px] w-full max-w-[1820px]`）
 * ──────────────────────────────────────────────────────────────
 *   上    h-14（56）  身分（約 950）＋ 右邊第 25 頁是 OAuth 說明（約 550）、第 31 頁是進度條（約 590），
 *                      加上 gap 24 最寬約 1570，在 1820 − 200 = 1620 之內
 *   中    flex-1（668）左 860 瀏覽器 ＋ 右 936 概念圖
 *         瀏覽器內容區 = 668 − 框線 2 − 標題列 52 − 網址列 60 − p-6 48 = 506
 *         各畫面估高：Locked 458、Google（名單外）約 460、Pass 332、Home 389、Denied 445
 *   下    h-11（44）  這一拍的說明 ＋ 圓點 ＋ 上一步／下一步／重來
 *   56 + 16 + 668 + 16 + 44 = 800。沒有任何容器可以捲動。
 * ══════════════════════════════════════════════════════════════ */

/* ── 常數 ───────────────────────────────────────────────── */

/** 介面的主色：role-client。kit 的 Tone 沒有角色名，role-client 就是 blue */
const UI_TONE: Tone = 'blue';

/** 預設網址：虛構的 .example 網域 */
const DEFAULT_HOST = 'order.example';

/** 「擋下」章：實心 danger 底 ＋ 白字。卡片的 danger 淡底不單獨承擔語意，靠這個章 */
const STAMP = 'shrink-0 rounded-lg border border-danger bg-danger px-4 py-1 font-display text-[26px] font-bold text-on-accent';

/** 瀏覽器內容區（ink-soft）上的白卡 */
const CARD = 'rounded-2xl border border-line bg-panel';

/* ── 控制列（樣式照 website-0-to-1 的 BeatBar，零件用 kit-ui）──── */

function BeatBar({
  beat,
  total,
  tone,
  label,
  onPick,
  onReset,
}: {
  beat: number;
  total: number;
  tone: Tone;
  label: string;
  onPick: (index: number) => void;
  onReset: () => void;
}) {
  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-6">
      <div className="flex min-w-0 items-center gap-4">
        <HexNum n={beat + 1} size={40} tone={tone} />
        <span key={label} className="slide-enter truncate text-[22px] font-semibold text-paper">
          {label}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-6">
        <StepDots total={total} current={beat} tone={tone} onPick={onPick} />
        <StepControls current={beat} total={total} tone={tone} onPick={onPick} onReset={onReset} />
      </div>
    </div>
  );
}

/* ── BrowserFrame ───────────────────────────────────────── */

/**
 * 假的瀏覽器視窗。標題列 52 ＋ 網址列 60 ＋ 內容 p-6。
 * 三顆點是中性的 bg-line：不是 macOS 的紅黃綠，Mac、Windows 的學員都當它是「一個視窗」。
 * 沒有 overflow-hidden：塞不下就是塞不下，請縮文案，不要靠裁切。
 */
function BrowserFrame({
  url,
  onUrlChange,
  onGo,
  children,
}: {
  url: string;
  onUrlChange: (value: string) => void;
  onGo: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-line bg-ink-soft">
      <div className="flex h-[52px] shrink-0 items-center gap-3 rounded-t-2xl border-b border-line bg-panel-lift px-5">
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="ml-2 text-[19px] font-semibold text-role-client">瀏覽器</span>
        <MockTag className="ml-auto" />
      </div>

      <div className="flex h-[60px] shrink-0 items-center gap-3 border-b border-line-soft px-5">
        <span className={`${LABEL} shrink-0`}>網址</span>
        <input
          value={url}
          onChange={(event) => onUrlChange(event.target.value)}
          spellCheck={false}
          aria-label="網址列"
          className="min-w-0 flex-1 rounded-full border border-line bg-panel px-4 py-1.5 font-mono text-[19px] text-paper outline-none focus:border-role-client"
        />
        <button
          type="button"
          onClick={onGo}
          className={`h-10 shrink-0 rounded-full border px-5 text-[18px] font-semibold transition-colors duration-200 hover:border-paper hover:bg-paper ${TONE_SOLID[UI_TONE]}`}
        >
          前往
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">{children}</div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 三種身分
 * ══════════════════════════════════════════════════════════════ */

type Who = 'listed' | 'stranger' | 'guest';

/** 三顆身分是按鈕，上面不放 emoji（講師 2026-12-14） */
interface Person {
  id: Who;
  chip: string;
  /** 晶片上的第二段（名單上的那顆才有，寫出完整 email） */
  detail?: string;
  name?: string;
  /** 頭像上的一個字 */
  initial?: string;
  email?: string;
}

const PEOPLE: Person[] = [
  {
    id: 'listed',
    chip: '名單上的帳號',
    detail: 'xiaomei.lin@gmail.com',
    name: '林小美',
    initial: '美',
    email: 'xiaomei.lin@gmail.com',
  },
  { id: 'stranger', chip: '名單外的 Gmail', name: '陌生人', initial: '陌', email: 'stranger@gmail.com' },
  { id: 'guest', chip: '沒登入，直接要資料' },
];

const PERSON: Record<Who, Person> = {
  listed: PEOPLE[0],
  stranger: PEOPLE[1],
  guest: PEOPLE[2],
};

/** 三個人開始不一樣的那一拍：第 3 拍（按下登入／直接要資料）。換身分、第 31 頁開場都從這裡 */
const FORK_AT = 2;

/* ══════════════════════════════════════════════════════════════
 * 每一拍
 * ══════════════════════════════════════════════════════════════ */

type Screen = 'idle' | 'locked' | 'google' | 'pass' | 'sending' | 'checking' | 'home' | 'denied' | 'login-first';

interface AuthBeat {
  label: string;
  screen: Screen;
  lit: AuthNode[];
  ring?: AuthNode;
  arrows: AuthArrow[];
  gate?: GateState;
  /** 前端手上有通行證了 */
  pass?: boolean;
  /** Worker 擋下了這次請求 */
  blocked?: boolean;
  /** 被擋下那幾拍的號碼與按鈕換成 danger */
  tone?: Tone;
}

/* 箭頭一拍一拍累積：講過的路線留在圖上 */
const A_LOGIN: AuthArrow[] = ['userToClient', 'clientToGoogle'];
const A_PASS: AuthArrow[] = [...A_LOGIN, 'googleToClient'];
const A_ASK: AuthArrow[] = [...A_PASS, 'clientToWorker'];
const LIT_FRONT: AuthNode[] = ['user', 'client'];
const LIT_GOOGLE: AuthNode[] = [...LIT_FRONT, 'google'];
const LIT_WORKER: AuthNode[] = [...LIT_GOOGLE, 'host', 'worker'];

/** 前兩拍三個人都一樣 */
const OPENING: AuthBeat[] = [
  { label: '在網址列輸入網址，按「前往」。', screen: 'idle', lit: [], arrows: [] },
  {
    label: '網站打開了，但只看得到「用 Google 登入」—— 資料要登入才拿得到。',
    screen: 'locked',
    lit: LIT_FRONT,
    ring: 'client',
    arrows: ['userToClient'],
  },
];

const BEATS: Record<Who, AuthBeat[]> = {
  listed: [
    ...OPENING,
    {
      label: '按下登入，跳出 Google 的登入視窗：帳號密碼由 Google 檢查，你的網站碰不到。',
      screen: 'google',
      lit: LIT_GOOGLE,
      ring: 'google',
      arrows: A_LOGIN,
    },
    {
      label: 'Google 發一張「通行證」給前端：上面寫著你是誰、email 驗證過了沒。',
      screen: 'pass',
      lit: LIT_GOOGLE,
      ring: 'client',
      arrows: A_PASS,
      pass: true,
    },
    {
      label: '前端帶著通行證，跟 Worker 要資料。',
      screen: 'sending',
      lit: LIT_WORKER,
      ring: 'worker',
      arrows: A_ASK,
      pass: true,
    },
    {
      label: 'Worker 先檢查通行證：Google 發的？發給這個網站？還沒過期？在允許名單上？',
      screen: 'checking',
      lit: LIT_WORKER,
      ring: 'worker',
      arrows: A_ASK,
      gate: 'pass',
      pass: true,
    },
    {
      label: '四項都通過，Worker 才去 D1 拿資料，送回前端 ——「嗨，小美」。',
      screen: 'home',
      lit: [...LIT_WORKER, 'db'],
      ring: 'client',
      arrows: [...A_ASK, 'workerToDb', 'dbToWorker', 'workerToClient'],
      gate: 'pass',
      pass: true,
    },
  ],
  stranger: [
    ...OPENING,
    {
      label: '換一個不在名單上的 Gmail：帳號密碼一樣交給 Google 檢查。',
      screen: 'google',
      lit: LIT_GOOGLE,
      ring: 'google',
      arrows: A_LOGIN,
    },
    {
      label: 'Google 一樣發通行證 —— Google 只確認「你是誰」，不管你能不能用這個網站。',
      screen: 'pass',
      lit: LIT_GOOGLE,
      ring: 'client',
      arrows: A_PASS,
      pass: true,
    },
    {
      label: '前端帶著通行證，跟 Worker 要資料。',
      screen: 'sending',
      lit: LIT_WORKER,
      ring: 'worker',
      arrows: A_ASK,
      pass: true,
    },
    {
      label: 'Worker 檢查到第四項就卡住：這個 email 不在允許名單上。',
      screen: 'checking',
      lit: LIT_WORKER,
      ring: 'worker',
      arrows: A_ASK,
      gate: 'fail-list',
      pass: true,
      blocked: true,
      tone: 'danger',
    },
    {
      label: 'Worker 擋下來，回「不在允許名單上」—— D1 完全沒被碰到。',
      screen: 'denied',
      lit: LIT_WORKER,
      ring: 'client',
      arrows: [...A_ASK, 'workerBlock'],
      gate: 'fail-list',
      pass: true,
      blocked: true,
      tone: 'danger',
    },
  ],
  guest: [
    ...OPENING,
    {
      label: '有人不登入，直接跟 Worker 要資料 —— 手上沒有通行證。',
      screen: 'sending',
      lit: [...LIT_FRONT, 'host', 'worker'],
      ring: 'worker',
      arrows: ['userToClient', 'clientToWorker'],
    },
    {
      label: 'Worker 一看沒有通行證，就回「請先登入」—— D1 完全沒被碰到。',
      screen: 'login-first',
      lit: [...LIT_FRONT, 'host', 'worker'],
      ring: 'client',
      arrows: ['userToClient', 'clientToWorker', 'workerBlock'],
      gate: 'no-pass',
      blocked: true,
      tone: 'danger',
    },
  ],
};

/* ══════════════════════════════════════════════════════════════
 * 瀏覽器裡的各個畫面（全部是示意）
 * ══════════════════════════════════════════════════════════════ */

interface GroupOrder {
  when: string;
  shop: string;
  who: string;
}

/** 這週的團（虛構）。時間是收單截止 */
const ORDERS: GroupOrder[] = [
  { when: '週一 12:00', shop: '巷口便當', who: '小美開團・3 人跟' },
  { when: '週三 12:00', shop: '轉角咖哩', who: '大明開團・5 人跟' },
  { when: '週四 15:00', shop: '手搖飲料', who: '阿傑開團・8 人跟' },
  { when: '週五 18:30', shop: '夜市鹹酥雞', who: '小美開團・4 人跟' },
];

/** 網站自己的頁首：左邊站名，右邊放「誰登入了」 */
function SiteHeader({ right }: { right: ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between">
      <span className="font-display text-[26px] font-semibold text-paper">🍱 團購訂餐</span>
      {right}
    </div>
  );
}

function NotSignedIn() {
  return <span className="rounded-full border border-line bg-panel px-4 py-1 text-[18px] font-semibold text-muted">未登入</span>;
}

/**
 * 「用 Google 登入」按鈕（照著意思畫的，不是 Google 的官方按鈕）。
 * 左邊的 G 是一個單色字母，讓台下認得出「這是 Google 登入」，不是 Google 的彩色標誌
 */
function GoogleButton({ onClick }: { onClick?: () => void }) {
  const inner = (
    <>
      <span className="grid size-9 place-items-center rounded-full border border-line bg-panel font-display text-[20px] font-bold text-paper">
        G
      </span>
      <span className="text-[21px] font-semibold text-paper">用 Google 登入</span>
    </>
  );
  const shape = 'inline-flex h-14 shrink-0 items-center gap-3 rounded-full border border-line bg-panel pr-6 pl-2.5';
  if (!onClick) {
    return <span className={shape}>{inner}</span>;
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${shape} transition-colors duration-200 hover:border-faint hover:bg-panel-lift`}
    >
      {inner}
    </button>
  );
}

/**
 * 💡 兩行提示：兩句各占一行、自己斷行（不讓瀏覽器把一兩個字拆到下一行），
 * 燈泡獨立一欄，第二行對齊第一行的字
 */
function TwoLineTip({ first, second, className }: { first: string; second: string; className: string }) {
  return (
    <p className={`flex gap-2 leading-snug ${className}`}>
      <span aria-hidden="true">💡</span>
      <span className="flex min-w-0 flex-col">
        <span>{first}</span>
        <span>{second}</span>
      </span>
    </p>
  );
}

/** 鎖起來的資料列：看得到「有東西」，看不到內容 */
function LockedRows({ count = 3 }: { count?: number }) {
  return (
    <div className="flex min-h-0 flex-col gap-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex h-[52px] items-center gap-4 rounded-xl border border-dashed border-line bg-panel px-5">
          <span className="text-[19px]" aria-hidden="true">
            🔒
          </span>
          <span className="h-3 w-40 rounded-full bg-line-soft" />
          <span className="h-3 flex-1 rounded-full bg-line-soft" />
        </div>
      ))}
    </div>
  );
}

function IdleScreen() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-line">
      <Sticker name="frontend-web" size={120} alt="" />
      <span className="text-[22px] text-muted">還沒有內容 —— 按「前往」開始</span>
    </div>
  );
}

function LockedScreen({ onLogin }: { onLogin?: () => void }) {
  return (
    <>
      <SiteHeader right={<NotSignedIn />} />
      <div className={`flex shrink-0 items-center gap-6 px-7 py-6 ${CARD}`}>
        <Sticker name="login-pass" size={136} alt="" />
        <div className="flex min-w-0 flex-col gap-3">
          <span className="text-[26px] font-semibold text-paper">登入之後才看得到這週的團</span>
          <span className="text-[19px] text-muted">只限允許名單上的 Google 帳號</span>
          <div className="flex items-center gap-3">
            <GoogleButton onClick={onLogin} />
            {onLogin && <PointHere />}
          </div>
        </div>
      </div>
      <LockedRows />
    </>
  );
}

/**
 * Google 跳出來的「選擇帳戶」視窗，照著意思畫的：不畫 Google 的標誌，
 * 右上角掛「示意畫面」，免得被當成真的截圖
 */
function GoogleScreen({ person, host, onPick }: { person: Person; host: string; onPick: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center">
      <div className={`flex w-[640px] flex-col gap-3.5 px-7 py-6 ${CARD}`}>
        <div className="flex items-center gap-3">
          <span className="font-display text-[24px] font-semibold text-paper">Google 的登入視窗</span>
          <MockTag className="ml-auto">✏️ 示意畫面，不是真的截圖</MockTag>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[26px] font-semibold text-paper">選擇帳戶</span>
          <span className="text-[19px] text-muted">
            以繼續使用 <span className="font-mono break-all text-paper">{host}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onPick}
          className="flex items-center gap-4 rounded-xl border border-line bg-panel px-4 py-3 text-left transition-colors duration-200 hover:border-faint hover:bg-panel-lift"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-line bg-ink-soft text-[22px] font-semibold text-paper">
            {person.initial}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[22px] font-semibold text-paper">{person.name}</span>
            <span className="font-mono text-[18px] text-muted">{person.email}</span>
          </span>
          <span className={`rounded-full border px-3 py-0.5 text-[17px] font-semibold ${TONE_SOLID[UI_TONE]}`}>選這個</span>
        </button>

        <div className="flex h-12 items-center rounded-xl border border-dashed border-line px-4 text-[19px] text-muted">
          ＋ 使用其他帳戶
        </div>

        <p
          className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-[19px] font-semibold text-paper ${TONE_CARD[UI_TONE]}`}
        >
          <span aria-hidden="true">🔑</span>
          密碼是在 Google 的視窗輸入的，你的網站碰不到
        </p>
        {person.id === 'stranger' && (
          <TwoLineTip
            className="text-[18px] text-muted"
            first="目標對象是「外部」：任何 Google 帳號都登得進來。"
            second="Google 不會替你擋人，要不要讓他用，交給 Worker 決定。"
          />
        )}
      </div>
    </div>
  );
}

/** 通行證的一列 */
function PassRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="text-[18px] font-semibold text-muted">{label}</span>
      <span className="min-w-0 text-[20px] text-paper">{children}</span>
    </>
  );
}

/**
 * Google 發的通行證（ID token），翻成白話。
 * 名單上、名單外的人拿到的通行證長得一模一樣 —— 這就是重點：上面沒有「能不能用」這一欄
 */
function PassScreen({ person }: { person: Person }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
      <div className={`w-[700px] ${CARD}`}>
        <div className="flex items-center gap-4 rounded-t-2xl border-b border-line bg-ink-soft px-6 py-3">
          <Sticker name="login-pass" size={64} alt="" />
          <span className="font-display text-[28px] font-semibold text-paper">通行證</span>
          <span className="font-mono text-[18px] text-muted">ID token</span>
          <span className="ml-auto rounded-full border border-line bg-panel px-3 py-0.5 text-[17px] font-semibold text-paper">
            ✍️ Google 簽了名
          </span>
        </div>
        <div className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 px-6 py-5">
          <PassRow label="是誰">
            {person.name}・<span className="font-mono text-[18px]">{person.email}</span>
          </PassRow>
          <PassRow label="email 驗證過">
            是 <span className="font-mono text-[18px] text-muted">email_verified</span>
          </PassRow>
          <PassRow label="發給哪個網站">這個網站的編號（Client ID）</PassRow>
          <PassRow label="有效期限">上面有寫，過期就不能用</PassRow>
        </div>
      </div>
      <span className="text-[19px] text-muted">
        {person.id === 'stranger'
          ? '通行證上沒有「能不能用」這一欄 —— 那要 Worker 自己決定。'
          : '內容被改過，簽名就對不上 —— Worker 一驗就知道。'}
      </span>
    </div>
  );
}

/** 送出請求、等 Worker 回應。checking 那一拍只換一句話，重點在右邊的圖 */
function SendingScreen({ person, checking }: { person: Person; checking: boolean }) {
  const hasPass = person.id !== 'guest';
  const status = !hasPass
    ? '⏳ 沒登入，直接跟 Worker 要資料…'
    : checking
      ? '⏳ Worker 正在檢查通行證…（看右邊）'
      : '⏳ 帶著通行證，跟 Worker 要資料…';

  return (
    <>
      {/* 手上有通行證、網站還沒確認：頁首右邊先空著，不寫「未登入」跟中間打架 */}
      <SiteHeader right={hasPass ? null : <NotSignedIn />} />
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6">
        <div className="flex items-center gap-4">
          <span className="rounded-2xl border border-line bg-panel px-5 py-3 text-[22px] font-semibold text-paper">
            給我這週的團
          </span>
          <span className="text-[22px] text-faint">＋</span>
          {hasPass ? (
            <span className="rounded-full border border-muted bg-panel px-4 py-2 text-[20px] font-semibold text-paper">
              🎫 通行證・{person.name}
            </span>
          ) : (
            <span className="rounded-full border border-dashed border-line px-4 py-2 text-[20px] font-semibold text-muted">
              沒有通行證
            </span>
          )}
        </div>
        <span
          key={status}
          className="slide-enter rounded-full border border-line bg-panel px-5 py-2 text-[20px] font-semibold text-muted"
        >
          {status}
        </span>
      </div>
    </>
  );
}

/** 名單上的帳號登入成功：頭像、「嗨，小美」、Worker 從 D1 拿回來的資料 */
function HomeScreen({ person }: { person: Person }) {
  return (
    <>
      <SiteHeader
        right={
          <span className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full border border-line bg-panel text-[20px] font-semibold text-paper">
              {person.initial}
            </span>
            <span className="text-[22px] font-semibold text-paper">嗨，小美</span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[16px] font-semibold ${TONE_SOLID.teal}`}
            >
              <CheckMark size={14} />
              在名單上
            </span>
          </span>
        }
      />
      <div className="flex shrink-0 items-center justify-between">
        <span className="text-[22px] font-semibold text-paper">這週的團</span>
        <span className="rounded-full border border-teal/55 bg-panel px-3 py-0.5 text-[17px] font-semibold text-teal">
          Worker 從 D1 拿來的
        </span>
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        {ORDERS.map((item, index) => (
          <div
            key={item.when}
            className="slide-enter grid h-[60px] grid-cols-[150px_160px_minmax(0,1fr)] items-center gap-4 rounded-xl border border-line bg-panel px-5"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <span className="font-mono text-[19px] text-paper">{item.when}</span>
            <span className="text-[20px] font-semibold text-paper">{item.shop}</span>
            <span className="truncate text-[20px] text-muted">{item.who}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** 被擋下來的大卡片：danger 淡底 ＋ 6px 左粗條 ＋ 實心的章 */
function BlockedCard({ title, note }: { title: string; note: ReactNode }) {
  return (
    <div className={`flex shrink-0 items-center gap-6 rounded-2xl px-7 py-6 ${TONE_CARD.danger}`}>
      <span className={STAMP}>擋下</span>
      <div className="flex min-w-0 flex-col gap-2">
        <span className="text-[28px] font-semibold text-paper">{title}</span>
        <span className="text-[20px] leading-snug text-muted">{note}</span>
      </div>
    </div>
  );
}

/** 名單外的 Gmail：Worker 檢查允許名單不過 */
function DeniedScreen({ person }: { person: Person }) {
  return (
    <>
      <SiteHeader
        right={
          <span className="rounded-full border border-line bg-panel px-4 py-1 font-mono text-[17px] text-paper">
            {person.email}
          </span>
        }
      />
      <BlockedCard
        title="這個帳號不在允許名單上"
        note={
          <>
            Worker 看了通行證：<span className="font-mono">{person.email}</span> 不在名單上，資料一筆都不給。
          </>
        }
      />
      <TwoLineTip
        className="shrink-0 rounded-xl border border-line bg-panel px-5 py-3 text-[19px] font-semibold text-paper"
        first="Google 只負責「你是誰」，不管「你能不能用」。"
        second="所以 Worker 的允許名單是唯一一道鎖 —— 一定要有。"
      />
      <LockedRows count={2} />
    </>
  );
}

/** 沒登入就直接要資料：Worker 回「請先登入」 */
function LoginFirstScreen() {
  return (
    <>
      <SiteHeader right={<NotSignedIn />} />
      <BlockedCard title="請先登入" note="沒有通行證，Worker 連 D1 都沒去問，直接請你先登入。" />
      <div className="flex shrink-0 items-center gap-4">
        <span className="text-[20px] text-muted">要看資料？先</span>
        <GoogleButton />
      </div>
      <LockedRows count={2} />
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 上方：換個身分 ＋ 右邊的說明（第 25 頁）或進度條（第 31 頁）
 * ══════════════════════════════════════════════════════════════ */

function WhoPicker({ who, onPick }: { who: Who; onPick: (id: Who) => void }) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <span className={`${LABEL} shrink-0`}>換個身分</span>
      {PEOPLE.map((person) => {
        const on = person.id === who;
        return (
          <button
            key={person.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(person.id)}
            className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-full border px-4 text-[19px] font-semibold whitespace-nowrap transition-colors duration-200 ${
              on ? TONE_SOLID[UI_TONE] : 'border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift'
            }`}
          >
            <span>{person.chip}</span>
            {person.detail && <span className="font-mono text-[17px] font-medium">{person.detail}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** 第 25 頁：登入用 Google 的 OAuth */
function OAuthNote() {
  return (
    <div className="flex h-14 shrink-0 items-center gap-3 rounded-full border border-line bg-panel pr-6 pl-1.5 whitespace-nowrap">
      <StickerDisc name="login-pass" size={44} />
      <span className="text-[19px] text-paper">
        登入用 <b className="font-bold">Google 的 OAuth</b>：讓 Google 確認「你是誰」
      </span>
    </div>
  );
}

/** 第 31 頁：做好的打勾，接下來要做的是墨色實心（不寫「下一步」，免得跟控制列的按鈕撞名） */
function NextStrip() {
  const done = ['前端', 'Worker', 'D1'];
  return (
    <div className="flex h-14 shrink-0 items-center gap-2 whitespace-nowrap">
      {done.map((item) => (
        <span
          key={item}
          className="flex h-11 items-center gap-1.5 rounded-full border border-line bg-panel pr-3.5 pl-1.5 text-[19px] font-semibold text-paper"
        >
          <span className={`grid size-7 place-items-center rounded-full border ${TONE_SOLID.teal}`}>
            <CheckMark size={14} />
          </span>
          {item}
        </span>
      ))}
      <span className="px-1 text-[22px] font-semibold text-faint">→</span>
      <span className="flex h-11 items-center rounded-full border border-paper bg-paper px-5 text-[19px] font-semibold text-on-accent">
        接下來：加上登入驗證
      </span>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * AuthFlow — 兩頁共用的本體
 * ══════════════════════════════════════════════════════════════ */

function AuthFlow({ next = false }: { next?: boolean }) {
  const start = next ? FORK_AT : 0;
  const [url, setUrl] = useState(DEFAULT_HOST);
  const [who, setWho] = useState<Who>('listed');
  const [beat, setBeat] = useState(start);

  const beats = BEATS[who];
  const current = beats[beat];
  const person = PERSON[who];
  const host = url.trim() === '' ? DEFAULT_HOST : url.trim();

  const pick = (index: number) => setBeat(Math.max(0, Math.min(beats.length - 1, index)));

  /* 換身分：跳到三個人開始不一樣的那一拍，接下來由講師自己按「下一步」 */
  const switchTo = (id: Who) => {
    setWho(id);
    setBeat(FORK_AT);
  };

  const outLabel = current.pass ? '帶通行證要資料' : '沒帶通行證';
  const backLabel = current.blocked ? (who === 'guest' ? '請先登入' : '不在允許名單上') : '資料';

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      {/* pr-[200px]：公開版的浮水印在右上角，這一列的右邊 200px 留空 */}
      <div className="flex h-14 shrink-0 items-center gap-6 pr-[200px]">
        <WhoPicker who={who} onPick={switchTo} />
        {next ? <NextStrip /> : <OAuthNote />}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[860px_minmax(0,1fr)] gap-6">
        <BrowserFrame url={url} onUrlChange={setUrl} onGo={() => pick(1)}>
          {current.screen === 'idle' && <IdleScreen />}
          {current.screen === 'locked' && <LockedScreen onLogin={who === 'guest' ? undefined : () => pick(FORK_AT)} />}
          {current.screen === 'google' && <GoogleScreen person={person} host={host} onPick={() => pick(FORK_AT + 1)} />}
          {current.screen === 'pass' && <PassScreen person={person} />}
          {current.screen === 'sending' && <SendingScreen person={person} checking={false} />}
          {current.screen === 'checking' && <SendingScreen person={person} checking />}
          {current.screen === 'home' && <HomeScreen person={person} />}
          {current.screen === 'denied' && <DeniedScreen person={person} />}
          {current.screen === 'login-first' && <LoginFirstScreen />}
        </BrowserFrame>

        <div className="flex h-full min-h-0 flex-col rounded-2xl border border-line bg-panel p-4">
          <AuthMap
            lit={current.lit}
            ring={current.ring}
            arrows={current.arrows}
            gate={current.gate ?? 'idle'}
            hasPass={current.pass ?? false}
            blocked={current.blocked ?? false}
            outLabel={outLabel}
            backLabel={backLabel}
            nextUp={next}
          />
        </div>
      </div>

      <BeatBar
        beat={beat}
        total={beats.length}
        tone={current.tone ?? UI_TONE}
        label={current.label}
        onPick={pick}
        onReset={() => pick(start)}
      />
    </div>
  );
}

/** 第 25 頁：關於登入驗證 */
export function AuthFlowDemo() {
  return <AuthFlow />;
}

/** 第 31 頁：回到這頁，接下來加上登入 */
export function AuthFlowNextDemo() {
  return <AuthFlow next />;
}
