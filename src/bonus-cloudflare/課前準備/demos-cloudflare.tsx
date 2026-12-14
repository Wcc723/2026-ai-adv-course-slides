import { useState, type ReactNode } from 'react';
import { BTN_GHOST, BTN_OFF, LABEL, TONE_CARD, TONE_SOLID } from '../shared/kit';
import { CheckMark, CopyRow, Kbd, OsSwitch, PointHere, Sticker, TermCmd, TermOut, TermWindow } from '../shared/kit-ui';
import { ShotCarousel, type Img, type Shot } from '../shared/shot-carousel';
import { useOs, type Os } from '../shared/os-store';
import accountDetails from './images/cf-account-details.webp';
import profileVerified from './images/cf-profile-verified.webp';
import sidebarCompute from './images/cf-sidebar-compute.webp';
import signupBottom from './images/cf-signup-bottom.webp';
import signupTop from './images/cf-signup-top.webp';
import workersHeader from './images/cf-workers-header.webp';

/* ══════════════════════════════════════════════════════════════
 * 課前準備 第 11–13 頁：申請 Cloudflare 帳號、確認帳號準備好、最後檢查清單
 *
 *   CfSignupDemo        第 11 頁 截圖輪播：打開註冊頁 → 選註冊方式 → 真人驗證 → 驗證信 → 進後台
 *   CfReadyDemo         第 12 頁 截圖輪播：Email 已驗證 → Workers 和 Pages → 子網域 →（建議）2FA →（選做）wrangler
 *   FinalChecklistDemo  第 13 頁 可以打勾的清單（存在 localStorage），全部勾完出現 🎉
 *
 * 2026-12-14 講師回饋「字太多，反而不知道要看什麼」：每一步只留「做什麼」與「會看到什麼」，
 * 原因、背景、版本說明都拿掉；錯誤處理只寫「看到 X → 做 Y」。清單每項收成一行。
 *
 * 新寫的三頁（沒有來源簡報）。內容來源：研究筆記 cloudflare.md（註冊方式與雷點 §1、
 * workers.dev 子網域 §2、R2 綁卡 §4、2FA §5、繁中介面名稱 §6、驗證清單 §7），查證日 2026-12-13。
 * 截圖是 2026-12-13 的繁中後台（images/，個資已換成 you@example.com、your-name、假的 Account ID）。
 * 標記框座標量自原圖像素（Read 打開圖片量的），單位是 %。
 *
 * ── 截圖裡沒有、所以畫成示意的 ─────────────────────────────
 *   - 驗證信：寄件者 no-reply@cloudflare.com（官方文件）、主旨與「Verify email address」連結
 *     出自第三方的信件存檔，不是官方；信件內文不照抄
 *   - 註冊後的三個畫面（歡迎問卷可 Skip、2FA 提示可略過、帳戶首頁英文大標題）：
 *     出自第三方教學與官方 changelog，順序沒有實測
 *   - 2FA 設定的選項名稱（安全金鑰認證、行動應用程式認證、電子郵件認證、備用碼）是講師後台實機看到的
 *   - wrangler：npx 第一次會問 Ok to proceed?（npm 的行為）；Successfully logged in.、
 *     You are logged in with an OAuth Token… 出自 workers-sdk 原始碼。中間省略的行用「…」表示
 *
 * ── 待講師實測 ─────────────────────────────────────────────
 *   - 註冊後的歡迎問卷、2FA 提示出現的順序
 *   - wrangler login 授權頁的按鈕字樣（研究筆記一份寫 Allow、一份寫 Authorize），畫面上寫「按允許」
 *   - 繁中後台「重寄驗證信」按鈕的字樣（官方英文文件是 Send verification email），畫面上寫泛稱
 *   - 第一次打開 Workers 和 Pages 時是否一定會自動建立子網域（依 2025 年 Wrangler 的錯誤訊息推論）
 *
 * 用色：acid（ShotCarousel 的標記、要點的地方）為主，第 11 頁輪播內建的 ✗ 是 danger；
 *       第 13 頁只用 teal（打勾、完成）。Mac／Windows 切換的 blue 不算。
 * 浮水印在根容器右上角：三頁的第一列都留 pr-[220px]，OsSwitch 放左上。
 * ══════════════════════════════════════════════════════════════ */

const IMG = {
  signupTop: { src: signupTop, w: 980, h: 1222 },
  signupBottom: { src: signupBottom, w: 1066, h: 1120 },
  profile: { src: profileVerified, w: 1568, h: 635 },
  sidebar: { src: sidebarCompute, w: 576, h: 715 },
  workers: { src: workersHeader, w: 1568, h: 459 },
  account: { src: accountDetails, w: 836, h: 363 },
} satisfies Record<string, Img>;

const PAGE = (n: number) => `#/bonus-cloudflare/setup?s=${n}`;

/** 深底上的中性註記（不是終端機真的印出來的字） */
function TermNote({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-ink/20 px-2 font-sans text-[16px] leading-[24px] font-semibold text-ink">
      {children}
    </span>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 11 頁 · CfSignupDemo
 *
 * 高度預算（根 800）：上列 48 ＋ 16 ＋ 輪播 736。
 *   左欄寬 1820 − 560 − 32 = 1228；大圖區 = 736 − 縮圖列 ~88 − 16 ≈ 632，扣 py-5 剩 ~592。
 *   cf-signup-top（980×1222）顯示約 475×592；cf-signup-bottom 約 563×592。
 *   兩張示意畫面寬 780／~1010，都在 1180 內。
 *   右欄 560：每步只剩一兩行說明（第 1 步多一條網址），步驟卡約 300–360。
 * ════════════════════════════════════════════════════════════ */

const BROWSER_HINT: Record<Os, string> = {
  mac: 'Safari 或 Chrome',
  win: 'Edge 或 Chrome',
};

function MailMock() {
  return (
    <div className="flex w-[780px] flex-col overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex h-12 items-center gap-3 border-b border-line bg-ink-soft px-6 text-[18px] font-semibold text-muted">
        <span aria-hidden="true">📥</span> 收件匣
      </div>
      <div className="flex flex-col gap-6 px-8 py-7">
        <div className="flex items-center gap-4">
          <span
            className="grid size-12 place-items-center rounded-full border border-line bg-ink-soft text-[24px]"
            aria-hidden="true"
          >
            ☁️
          </span>
          <div className="flex flex-col">
            <span className="text-[21px] font-semibold text-paper">Cloudflare</span>
            <span className="font-mono text-[18px] text-muted">no-reply@cloudflare.com</span>
          </div>
        </div>
        <p className="text-[26px] leading-snug font-semibold text-paper">[Action required] Verify your email address</p>
        <div className="flex items-center gap-3 rounded-xl border border-line-soft bg-ink-soft px-6 py-5">
          <span className={`inline-flex h-12 items-center rounded-xl border px-6 text-[21px] font-semibold ${TONE_SOLID.acid}`}>
            Verify email address
          </span>
          <PointHere label="點這個" />
        </div>
      </div>
    </div>
  );
}

const FIRST_SCREENS: readonly { icon: string; title: string; see?: string; action: string }[] = [
  { icon: '📝', title: '歡迎問卷', action: '按 Skip' },
  { icon: '🔐', title: '兩步驟驗證提示', action: '先略過' },
  { icon: '🏠', title: '帳戶首頁', see: "What's on the agenda?", action: '到這裡就完成' },
];

function FirstLoginMock() {
  return (
    <div className="flex items-stretch gap-3">
      {FIRST_SCREENS.map((screen, index) => (
        <div key={screen.title} className="flex items-center gap-3">
          {index > 0 && (
            <span className="font-display text-[30px] text-faint" aria-hidden="true">
              →
            </span>
          )}
          <div className="flex h-full w-[300px] flex-col gap-3 rounded-2xl border border-line bg-panel p-6">
            <span className="text-[44px] leading-none" aria-hidden="true">
              {screen.icon}
            </span>
            <span className="text-[26px] leading-tight font-semibold text-paper">{screen.title}</span>
            {screen.see && <span className="font-mono text-[18px] text-muted">{screen.see}</span>}
            <span className="mt-auto rounded-lg border border-line bg-ink-soft px-3 py-1.5 text-[21px] font-semibold text-paper">
              {screen.action}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function signupShots(os: Os): Shot[] {
  return [
    {
      title: '打開註冊頁',
      img: IMG.signupTop,
      thumb: '打開網址',
      text: <>用預設瀏覽器（{BROWSER_HINT[os]}）打開這個網址，會看到註冊頁。</>,
      extra: <CopyRow text="dash.cloudflare.com/sign-up" />,
    },
    {
      title: '選一種方式註冊',
      img: IMG.signupTop,
      thumb: '選方式',
      marks: [
        { box: [8.4, 19.7, 86.3, 6.3], label: '建議用 Google', at: 'above' },
        { box: [8.4, 28.4, 86.3, 6.2], wrong: true },
        { box: [8.4, 53.3, 86.3, 5.7], label: '或用 Email＋密碼', at: 'above' },
      ],
      text: '按「使用 Google 繼續」，或填 Email 和密碼。Apple 不要選。',
    },
    {
      title: '勾真人驗證，按「註冊」',
      img: IMG.signupBottom,
      thumb: '真人驗證',
      marks: [
        { box: [4.9, 51.9, 91.4, 12.4], label: '自己勾這一格', at: 'above' },
        { box: [4.7, 81.4, 91.7, 7.3], label: '再按註冊', at: 'below' },
      ],
      text: '勾「驗證您是人類」，出現綠色勾勾後按「註冊」。',
      tip: '一直轉不過去 → 換瀏覽器，或關掉擋廣告的外掛',
    },
    {
      title: '收驗證信，一定要點',
      mock: <MailMock />,
      icon: '📧',
      thumb: '驗證信',
      text: '打開 Cloudflare 寄來的信，按「Verify email address」。',
      tip: '沒收到 → 看垃圾郵件，搜尋 cloudflare.com',
    },
    {
      title: '進到後台',
      mock: <FirstLoginMock />,
      icon: '🏠',
      thumb: '進後台',
      text: '一路跳過，看到帳戶首頁就完成。「升級」不要按。',
      tip: '下次登入用同一種方式（Google 或 Email）',
    },
  ];
}

export function CfSignupDemo() {
  const [os] = useOs();
  const [index, setIndex] = useState(0);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      <div className="flex h-12 shrink-0 items-center gap-6 pr-[220px]">
        <OsSwitch />
        <p className="text-[21px] text-muted">全程在瀏覽器完成</p>
      </div>
      <ShotCarousel id="cf-signup" shots={signupShots(os)} index={index} onIndex={setIndex} panelW={560} />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 12 頁 · CfReadyDemo
 *
 * 高度預算（根 800）：上列 48 ＋ 16 ＋ 輪播 736。
 *   縮圖列有分組小標（必做／建議／選做），約 26 ＋ 6 ＋ 84 ＋ 4 = 120；大圖區內高約 560。
 *   maxZoom 1.3：只有 cf-account-details（836×363）會被放大到 ~1087 寬，其餘都被框限制。
 *   右欄 540：最長的是第 6 步（說明三行 ＋ 兩條指令 ＋ 提示）約 470。
 *   兩條指令的 CopyRow 不會折行，右欄再窄 npx wrangler@latest whoami 會被截斷，所以維持 540。
 * ════════════════════════════════════════════════════════════ */

function TwoFaMock({ os }: { os: Os }) {
  const rows: readonly { name: string; text: string; pick?: boolean }[] = [
    { name: '安全金鑰認證', text: os === 'mac' ? 'Touch ID' : 'Windows Hello' },
    { name: '行動應用程式認證', text: 'Google Authenticator 等 App' },
    { name: '電子郵件認證', text: '收信拿驗證碼', pick: true },
    { name: '備用碼', text: '手機不見時用' },
  ];
  return (
    <div className="flex w-[880px] flex-col overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex h-12 items-center gap-2 border-b border-line bg-ink-soft px-6 text-[18px] text-muted">
        使用者設定 › 認證 › <span className="font-semibold text-paper">雙因素認證</span>
      </div>
      <div className="flex flex-col gap-2 p-5">
        {rows.map((row) => (
          <div
            key={row.name}
            className={`flex items-center gap-4 rounded-xl px-5 py-3 ${row.pick ? TONE_CARD.acid : 'border border-line-soft bg-panel'}`}
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-[22px] font-semibold text-paper">{row.name}</span>
              <span className="text-[18px] text-muted">{row.text}</span>
            </div>
            {row.pick && <PointHere label="選這個" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function WranglerMock({ os }: { os: Os }) {
  return (
    <TermWindow os={os} className="w-[920px]">
      <TermCmd os={os}>npx wrangler@latest login</TermCmd>
      <TermOut>Need to install the following packages:</TermOut>
      <TermOut>wrangler@4.173.1</TermOut>
      <TermOut>
        Ok to proceed? (y) <TermNote>按 Enter</TermNote>
      </TermOut>
      <TermOut dim>…</TermOut>
      <div>
        <TermNote>瀏覽器跳出授權頁 → 按允許</TermNote>
      </div>
      <TermOut>Successfully logged in.</TermOut>
      <TermCmd os={os}>npx wrangler@latest whoami</TermCmd>
      <TermOut dim>…</TermOut>
      <TermOut>👋 You are logged in with an OAuth Token, associated with the email you@example.com.</TermOut>
      <div>
        <TermNote>下面會列出 Account Name 和 Account ID</TermNote>
      </div>
    </TermWindow>
  );
}

function readyShots(os: Os): Shot[] {
  return [
    {
      title: '確認 Email 已驗證',
      img: IMG.profile,
      thumb: 'Email',
      marks: [{ box: [27.1, 50.1, 11.9, 6.6], label: '要看到這個', at: 'right' }],
      text: '右上角人像 →「使用者設定」→「一般」，電子郵件旁要有綠點「已驗證」。',
      tip: '沒有綠點 → 去信箱點驗證信，或在這一頁重寄',
    },
    {
      title: '打開「Workers 和 Pages」',
      img: IMG.sidebar,
      thumb: '左側選單',
      marks: [{ box: [8.7, 62.9, 83.3, 7.0] }, { box: [16.0, 72.0, 77.4, 10.2], label: '點這個', at: 'below' }],
      text: '左側選單：「運算」→「Workers 和 Pages」。',
      tip: `找不到 → 按 ${os === 'mac' ? '⌘K' : 'Ctrl+K'}，輸入 Workers`,
    },
    {
      title: '到了「Workers 和 Pages」',
      img: IMG.workers,
      thumb: '這一頁',
      marks: [{ box: [32.2, 33.8, 18.5, 9.8], label: '看到這個標題就對了', at: 'above' }],
      text: '看到這個標題就對了。「建立應用程式」先不要按。',
      tip: '一直轉圈圈 → 重新整理；還是不行就到群組問',
    },
    {
      title: '找到你的子網域',
      img: IMG.account,
      thumb: '子網域',
      marks: [{ box: [6.6, 77.1, 84.3, 13.8], label: '這就是你的子網域', at: 'below' }],
      text: '右側「帳戶詳細資料」→「子網域」，這就是你的網址。',
      tip: '想換名字 → 現在按旁邊的鉛筆改，之後不要再改',
    },
    {
      title: '（建議）開兩步驟驗證',
      mock: <TwoFaMock os={os} />,
      icon: '🔐',
      thumb: '2FA',
      text: '右上角人像 →「使用者設定」→「認證」→「雙因素認證」，選「電子郵件認證」。',
      tip: '選驗證器 App → 先把備用碼存好',
    },
    {
      title: '（選做）在終端機確認',
      mock: <WranglerMock os={os} />,
      icon: '🤠',
      thumb: 'wrangler',
      text: '裝好 Node.js 後：貼第一行，瀏覽器按允許；再貼第二行，看到 You are logged in 就成功。',
      extra: (
        <div className="flex flex-col gap-2">
          <CopyRow text="npx wrangler@latest login" />
          <CopyRow text="npx wrangler@latest whoami" />
        </div>
      ),
      tip:
        os === 'mac'
          ? '瀏覽器沒打開 → 把終端機裡的網址複製到瀏覽器'
          : '出現「npx.ps1 無法載入」→ 照第 10 頁的修法做；瀏覽器沒打開 → 把網址複製過去',
    },
  ];
}

export function CfReadyDemo() {
  const [os] = useOs();
  const [index, setIndex] = useState(0);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      <div className="flex h-12 shrink-0 items-center gap-6 pr-[220px]">
        <OsSwitch />
        <p className="flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-5 text-[21px] font-semibold text-paper">
          不用綁信用卡
        </p>
      </div>
      <ShotCarousel
        id="cf-ready"
        shots={readyShots(os)}
        index={index}
        onIndex={setIndex}
        phases={[
          { label: '必做', count: 4 },
          { label: '建議', count: 1 },
          { label: '選做', count: 1 },
        ]}
        panelW={540}
        maxZoom={1.3}
      />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 13 頁 · FinalChecklistDemo
 *
 * 勾選存在 localStorage（'cf-bonus-setup-checklist'，字串陣列），重新整理、隔天再打開都還在。
 * 每一項旁邊連回對應的頁（?s=N 是 1 起算的頁碼）。
 *
 * 高度預算（根 800）：上列 48 ＋ 20 ＋ 主區 732。
 *   左：八列平分（flex-1），七個間距 12 → 每列 (732 − 84) / 8 = 81，一列一行：勾選框 ＋ 標題 ＋ 會看到什麼 ＋ 頁碼。
 *   標題欄固定 380 寬，「會看到什麼」才會對齊成一欄；最長的標題（找到 workers.dev 子網域）約 320。
 *   右（560）：狀態卡 flex-1 ＋ 卡住了怎麼辦 ~190 ＋ 重來鈕 44。
 * ════════════════════════════════════════════════════════════ */

const STORE_KEY = 'cf-bonus-setup-checklist';

const ITEMS: readonly { id: string; page: number; title: string; hint: string }[] = [
  { id: 'node', page: 5, title: 'Node.js 裝好了', hint: 'node -v 顯示 v22.19 以上' },
  { id: 'git', page: 6, title: 'Git 裝好了', hint: 'git --version 有版本號' },
  { id: 'gh', page: 7, title: 'gh 裝好了', hint: 'gh --version 有版本號' },
  { id: 'gh-login', page: 8, title: 'gh 登入 GitHub 了', hint: 'gh auth status 顯示 Logged in' },
  { id: 'git-identity', page: 9, title: 'Git 設好名字和 Email', hint: 'user.name、user.email 都有值' },
  { id: 'verify', page: 10, title: '驗證檢查器全部通過', hint: '五項都通過' },
  { id: 'cf-signup', page: 11, title: 'Cloudflare 帳號註冊好了', hint: 'Email 顯示「已驗證」' },
  { id: 'cf-ready', page: 12, title: '找到 workers.dev 子網域', hint: '帳戶詳細資料裡看得到' },
];

function loadChecked(): string[] {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    const value: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function saveChecked(ids: readonly string[]) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(ids));
  } catch {
    /* 無痕模式存不了也沒關係，這次瀏覽照樣能勾 */
  }
}

const SHOT_KEYS: Record<Os, { keys: string[]; text: string }> = {
  mac: { keys: ['⌘', '⇧', '4'], text: '框選，存到桌面' },
  win: { keys: ['Win', 'Shift', 'S'], text: '框選，直接貼上' },
};

export function FinalChecklistDemo() {
  const [os] = useOs();
  const [checked, setChecked] = useState<string[]>(loadChecked);

  const done = ITEMS.filter((item) => checked.includes(item.id)).length;
  const left = ITEMS.length - done;
  const allDone = left === 0;

  const update = (next: string[]) => {
    setChecked(next);
    saveChecked(next);
  };
  const toggle = (id: string) => update(checked.includes(id) ? checked.filter((item) => item !== id) : [...checked, id]);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <div className="flex h-12 shrink-0 items-center gap-6 pr-[220px]">
        <OsSwitch />
        <p className="text-[21px] text-muted">做完一項，勾一項</p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_560px] gap-6">
        {/* ── 左：清單，一項一行 ── */}
        <ul className="flex min-h-0 flex-col gap-3">
          {ITEMS.map((item) => {
            const on = checked.includes(item.id);
            return (
              <li
                key={item.id}
                className={`flex min-h-0 flex-1 items-center gap-4 rounded-xl pr-4 pl-5 transition-colors duration-200 ${
                  on ? TONE_CARD.teal : 'border border-line bg-panel'
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(item.id)}
                  className="flex h-full min-w-0 flex-1 items-center gap-5 text-left"
                >
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-lg border transition-colors duration-200 ${
                      on ? TONE_SOLID.teal : 'border-line bg-panel'
                    }`}
                  >
                    {on && <CheckMark size={24} />}
                  </span>
                  <span className="w-[380px] shrink-0 text-[26px] leading-tight font-semibold whitespace-nowrap text-paper">
                    {item.title}
                  </span>
                  <span className="min-w-0 truncate text-[20px] text-muted">{item.hint}</span>
                </button>
                <a
                  href={PAGE(item.page)}
                  className="inline-flex h-11 shrink-0 items-center rounded-full border border-line bg-panel px-4 text-[19px] font-semibold text-paper transition-colors duration-200 hover:border-faint hover:bg-panel-lift"
                >
                  第 {item.page} 頁
                </a>
              </li>
            );
          })}
        </ul>

        {/* ── 右：狀態與求救 ── */}
        <div className="flex min-h-0 flex-col gap-4">
          {allDone ? (
            <div
              key="done"
              className={`slide-enter flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-2xl px-8 ${TONE_CARD.teal}`}
            >
              <span className="text-[64px] leading-none" aria-hidden="true">
                🎉
              </span>
              <p className="font-display text-[44px] leading-tight font-semibold text-paper">全部完成，上課見！</p>
              <Sticker name="rocket-launch" size={150} alt="" />
              <p className="text-[22px] text-paper">帶這台電腦來上課</p>
            </div>
          ) : (
            <div
              key="todo"
              className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-2xl border border-line bg-panel px-8"
            >
              <Sticker name="website-inspection" size={150} alt="" />
              <p className="font-display text-[48px] leading-tight font-semibold text-paper">還差 {left} 項</p>
              <div className="mt-1 flex gap-1.5" aria-label={`已完成 ${done} / ${ITEMS.length}`}>
                {ITEMS.map((item) => (
                  <span
                    key={item.id}
                    className={`h-3 w-10 rounded-full transition-colors duration-200 ${checked.includes(item.id) ? 'bg-teal' : 'bg-line'}`}
                  />
                ))}
              </div>
            </div>
          )}

          <section className="flex shrink-0 flex-col gap-3 rounded-2xl border border-line bg-panel px-6 py-5">
            <span className={LABEL}>卡住了？</span>
            <p className="text-[22px] leading-snug text-paper">截圖貼到課程群組，寫上 Mac／Windows 和卡在第幾頁。</p>
            <p className="flex flex-wrap items-center gap-2 text-[20px] text-muted">
              <span className="mr-1">截圖：</span>
              {SHOT_KEYS[os].keys.map((key) => (
                <Kbd key={key} size="sm">
                  {key}
                </Kbd>
              ))}
              <span className="ml-1">{SHOT_KEYS[os].text}</span>
            </p>
          </section>

          <button
            type="button"
            onClick={() => update([])}
            disabled={done === 0}
            className={`${done === 0 ? BTN_OFF : BTN_GHOST} shrink-0 self-start`}
          >
            清空重來
          </button>
        </div>
      </div>
    </div>
  );
}
