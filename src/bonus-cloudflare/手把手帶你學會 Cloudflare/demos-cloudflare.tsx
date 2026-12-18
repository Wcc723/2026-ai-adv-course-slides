import { Fragment, useState, type ReactNode } from 'react';
import { BTN, BTN_GHOST, BTN_MAIN, LABEL, TONE_CARD, TONE_SOLID, TONE_TEXT, usePlayer, type Tone } from '../shared/kit';
import { Callout, CheckMark, HexNum, Sticker, StickerDisc } from '../shared/kit-ui';
import type { StickerName } from '../shared/stickers';
import { CloudflareMap, DomainFlow, type CloudflareMapProps, type ServiceId } from './diagrams-cloudflare';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 開場議程、Cloudflare 服務介紹、第三站開頭
 *
 *   AgendaDemo        今天的五站（第 2 頁）
 *   OverviewDemo      Cloudflare 的服務介紹（第 13 頁）
 *   DomainDemo        網域：買網址的地方（第 14 頁）
 *   PagesTab／WorkerTab／D1Tab／R2Tab
 *                     四個服務頁籤，同一個殼、預設停在不同頁籤（第 15–18 頁）
 *   TodayDemo         第三站要做的三件事（第 20 頁）
 * 全部是 bare demo：根容器 h-[800px] w-full max-w-[1820px]，不捲動。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源
 * ──────────────────────────────────────────────────────────────
 * 六角內部教育訓練〈Cloudflare 入門〉demos-cloudflare.tsx（2026-10-06），
 * AgendaDemo 另外合併了〈Cloudflare D1、R2 與登入驗證〉demos-intro.tsx 的三件事。
 * 四個頁籤的殼照本 repo〈從 0 到 1 的網站開發〉demos-bonus-storage.tsx。
 *
 * ──────────────────────────────────────────────────────────────
 * 相對來源改了什麼
 * ──────────────────────────────────────────────────────────────
 * 對象：從「內部同事」改成「付費課的一般個人」
 *   - lunch.hexschool.com／hexschool.com → lunch-wheel.com（午餐轉盤，跟 Pages 頁籤的範例同一個）
 *   - 「同事打開網址」→「朋友打開網址」；CloudflareMap 的「同事」→「使用者」
 *   - Worker：「公司樓下便當」→「對面的便當店」；「我可以看薪資表嗎？／你不是人資」
 *     →「我可以進管理後台嗎？／你不是管理員」（順便替第五站的登入鋪路）
 *   - D1：會議室預約表 → 團購訂餐表（跟第四站提示詞的「🍱 團購訂餐」點子同一個情境）
 *   - R2：「報帳時附上收據／部門午餐」→「記帳時附上收據／朋友聚餐」；
 *     開通要綁信用卡或 PayPal，今天是選做（頁籤、導言、數字卡都寫）
 *   - TodayDemo：「用 nvm 安裝 Node.js（約 5 分鐘）」→「確認工具都裝好（約 3 分鐘）」，
 *     安裝本身移到〈課前準備〉；「貼給 ChatGPT 桌面版的 Codex」→「Codex 或 Claude Code」；
 *     「一個同事打得開的網址」→「一個任何人都打得開的網址」
 *   - AgendaDemo：三件事 → 五站（兩份簡報合併），分成前半段（acid）與後半段（teal）
 * Pages 與 Workers 的落差：概念頁講「Pages 放網站」，但第 23 頁實際部署是「建立 Worker」
 *   ＋ `npx wrangler deploy`，拿到的是 workers.dev。Pages 頁籤因此加一條提示，
 *   範例網址也改成 `lunch-wheel.你的帳號.workers.dev`（來源是 lunch-wheel.pages.dev）。
 *
 * 樣式（貼紙風 → technical-editorial）：
 *   - pop 色、shadow-pop、pressable、bg-dots、border-3、wiggle、float、歪貼的 rotate 全部拿掉
 *   - HexBadge → kit-ui 的 HexNum；Asset → Sticker／StickerDisc；marker 螢光筆 → acid 底線
 *   - 「被點名」＝ TONE_CARD（淡底 ＋ 6px 左粗條），或頁籤的 6px 左粗條 ＋ 跟面板接在一起
 *   - 一頁最多兩支強調色：來源五張服務卡各一支、四個頁籤各一支，改成
 *     服務介紹只用 acid；四個頁籤各頁只用自己那一支（Pages blue、Worker acid、
 *     D1 teal、R2 violet，主要按鈕也用那一支）；Pages 多一條 amber 提示條，剛好兩支。
 *     網域頁是 acid（流程、按鈕）＋ teal（「今天先不用買」）；議程頁 acid（前半）＋ teal（後半）
 *   - 浮水印在舞台右上：每個根容器右上角 200×48 都是空的。DomainDemo 原本把步驟說明
 *     放在控制列最右邊（ml-auto），移到圖下面；四個頁籤上面多一行左對齊的小標
 *   - WorkerFigure 原本用 `ask.slice(0, 2)` 切 emoji（換 emoji 就會切壞），改成分開存
 *
 * ──────────────────────────────────────────────────────────────
 * 查證（2026-12-13，出處見 scratchpad research/cloudflare.md）
 * ──────────────────────────────────────────────────────────────
 *   Workers 免費每天 10 萬次請求；靜態資源的請求免費、不限次數（Workers pricing／limits）
 *   D1 免費總儲存 5 GB（D1 pricing）
 *   R2 每月 10 GB 免費、流出流量免費；要先走結帳流程開通，付款方式含信用卡與 PayPal
 *   workers.dev 網址的格式是 <Worker 名稱>.<子網域>.workers.dev
 * 沒有重新查、沿用來源的：
 *   - 「Cloudflare 照成本價賣網域，不另外加價」（Registrar 的官方說法，上課前再看一次）
 *   - DomainFlow 的流程是概念簡化（登記處 → Cloudflare 回答），不是 DNS 的完整步驟
 * 待講師實測：無（這幾頁都是概念示意，沒有後台畫面上的字樣）。
 *
 * ──────────────────────────────────────────────────────────────
 * 高度預算（舞台像素）
 * ──────────────────────────────────────────────────────────────
 *   Agenda   分段標 40 ＋ 16 ＋ 卡片 ≈ 525 ＋ 36 ＋ 結語 36 ≈ 653，垂直置中
 *   Overview 標語 48 ＋ 24 ＋ 動詞列 140 ＋ 32 ＋ 服務卡 ≈ 432 ≈ 676，垂直置中
 *   Domain   控制列 48 ＋ 20 ＋ 圖面板 flex-1（≈ 572）＋ 20 ＋ 事實卡 ≈ 136
 *   頁籤     小標 48 ＋ 16 ＋ 736（面板 py-6：標題 78 ＋ 20 ＋ 圖列 552 ＋ 出處 36）
 *            圖列：左 662（CloudflareMap 1:1）＋ 28 ＋ 右 ≈ 684 寬；右欄最高的是 Pages ≈ 524
 *   Today    卡片 ≈ 533 ＋ 40 ＋ 結語 36 ≈ 609，垂直置中
 * ══════════════════════════════════════════════════════════════ */

/* ── 共用零件 ─────────────────────────────────────────────── */

/** 主要按鈕，用那一頁的強調色。hover 換成墨色，不靠 opacity */
const BTN_TONE: Record<Tone, string> = {
  acid: `${BTN} ${TONE_SOLID.acid} hover:border-paper hover:bg-paper`,
  coral: `${BTN} ${TONE_SOLID.coral} hover:border-paper hover:bg-paper`,
  teal: `${BTN} ${TONE_SOLID.teal} hover:border-paper hover:bg-paper`,
  blue: `${BTN} ${TONE_SOLID.blue} hover:border-paper hover:bg-paper`,
  lime: `${BTN} ${TONE_SOLID.lime} hover:border-paper hover:bg-paper`,
  sky: `${BTN} ${TONE_SOLID.sky} hover:border-paper hover:bg-paper`,
  violet: `${BTN} ${TONE_SOLID.violet} hover:border-paper hover:bg-paper`,
  amber: `${BTN} ${TONE_SOLID.amber} hover:border-paper hover:bg-paper`,
  danger: `${BTN} ${TONE_SOLID.danger} hover:border-paper hover:bg-paper`,
};

/** 一句話裡要強調的字：取代來源的 marker 螢光筆 */
function Mark({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-paper underline decoration-acid decoration-3 underline-offset-8">{children}</span>;
}

/* ══════════════════════════════════════════════════════════════
 * AgendaDemo — 今天的五站（第 2 頁）
 * ══════════════════════════════════════════════════════════════ */

const AGENDA: readonly { sticker: StickerName; title: string; sub: string }[] = [
  {
    sticker: 'frontend-web',
    title: '網站是怎麼運作的',
    sub: '一個網站有四個角色：前端、後端、伺服器、資料庫',
  },
  {
    sticker: 'cf-cloud',
    title: 'Cloudflare 是什麼',
    sub: '幫你把網站放上網路的雲端服務，看看它能做哪些事',
  },
  {
    sticker: 'rocket-launch',
    title: '動手做：第一個網站上線',
    sub: '請 AI 做一個網站，親手放上 Cloudflare，拿到真的網址',
  },
  {
    sticker: 'database',
    title: '讓網站記得住資料',
    sub: '用 Wrangler 建好 D1 資料庫，想放照片再加 R2',
  },
  {
    sticker: 'login-pass',
    title: '加上登入並部署',
    sub: '用 Google 登入，只讓名單上的人進來，再放上 Cloudflare',
  },
];

/** 前三站一組、後兩站一組 */
const FIRST_HALF = 3;

export function AgendaDemo() {
  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col justify-center gap-9">
      <div className="grid grid-cols-5 gap-x-6 gap-y-4">
        <p className="col-span-3 border-t-[3px] border-acid pt-2.5 text-[19px] font-semibold text-acid">
          前半段 · 先讓一個網站上線
        </p>
        <p className="col-span-2 border-t-[3px] border-teal pt-2.5 text-[19px] font-semibold text-teal">
          後半段 · 讓它記得住資料，再加一道門
        </p>

        {AGENDA.map((item, index) => (
          <div
            key={item.title}
            className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-panel px-6 pt-8 pb-7 text-center"
          >
            <StickerDisc name={item.sticker} size={196} />
            <HexNum n={index + 1} size={48} tone={index < FIRST_HALF ? 'acid' : 'teal'} />
            {/* 標題固定兩行高，五張卡的說明才會對齊 */}
            <p className="flex min-h-[76px] items-center font-display text-[30px] leading-[38px] font-semibold text-paper">
              {item.title}
            </p>
            <p className="text-[20px] leading-[30px] text-muted">{item.sub}</p>
          </div>
        ))}
      </div>

      <p className="text-center text-[24px] leading-[36px] text-paper">
        下課時你會有：<Mark>一個任何人都打得開、要先用 Google 登入、資料存在 D1 的網站</Mark> 🎉
      </p>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * OverviewDemo — Cloudflare 的服務介紹（第 13 頁）
 *
 * 上面一句話講 Cloudflare 是什麼（四個動詞），下面五張服務卡，一張一句話。
 * 點一張會翻出「什麼時候會用到它」，一次只開一張；開著的那張是 TONE_CARD（acid）。
 * ══════════════════════════════════════════════════════════════ */

const VERBS: readonly { verb: string; text: string }[] = [
  { verb: '找得到', text: '網址指到對的地方' },
  { verb: '跑得快', text: '從離你最近的機房送出' },
  { verb: '擋得住', text: '幫你擋掉惡意流量' },
  { verb: '放得上', text: '網站、程式、資料都能放' },
];

const SERVICES: readonly { id: string; sticker: StickerName; name: string; one: string; when: string }[] = [
  { id: 'domain', sticker: 'domain-sign', name: '網域', one: '買網址的地方', when: '想要 lunch-wheel.com 這種好記的網址' },
  { id: 'pages', sticker: 'pages-upload', name: 'Pages', one: '放網站的地方', when: '做好的網頁要給大家打開' },
  { id: 'worker', sticker: 'worker-bot', name: 'Worker', one: '幫你做事的地方', when: '要算東西、檢查身分、存取資料' },
  { id: 'd1', sticker: 'database', name: 'D1', one: '當資料庫的地方', when: '訂單、名單這種要一直留著的資料' },
  { id: 'r2', sticker: 'r2-bucket', name: 'R2', one: '讓你丟圖的地方', when: '照片、PDF、附件這種整個檔案' },
];

export function OverviewDemo() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col justify-center gap-6">
      {/* 一句話：靠左，右上角留給浮水印 */}
      <p className="flex h-12 shrink-0 items-center text-[28px] leading-[40px] text-paper">
        <Mark>Cloudflare</Mark>：站在「大家」和「你的網站」中間，幫你的網站⋯⋯
      </p>

      {/* 四個動詞 */}
      <div className="flex h-[140px] shrink-0 items-center gap-6">
        <Sticker name="cf-cloud" size={140} />
        <div className="grid min-w-0 flex-1 grid-cols-4 gap-4">
          {VERBS.map((item) => (
            <div key={item.verb} className="flex flex-col gap-1 rounded-xl border border-line bg-panel px-5 py-3">
              <p className="font-display text-[28px] leading-[36px] font-semibold text-paper">{item.verb}</p>
              <p className="text-[19px] leading-[27px] text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 五個服務 */}
      <div className="mt-2 grid shrink-0 grid-cols-5 gap-5">
        {SERVICES.map((service) => {
          const on = open === service.id;
          return (
            <button
              key={service.id}
              type="button"
              aria-pressed={on}
              onClick={() => setOpen(on ? null : service.id)}
              className={`flex flex-col items-center gap-3 rounded-2xl px-5 pt-8 pb-7 text-center transition-colors duration-200 ${
                on ? TONE_CARD.acid : 'border border-line bg-panel hover:border-faint'
              }`}
            >
              <StickerDisc name={service.sticker} size={206} />
              <p className="font-display text-[40px] leading-[40px] font-semibold text-paper">{service.name}</p>
              <p className="text-[23px] leading-[32px] font-semibold text-paper">{service.one}</p>
              <p className={`min-h-[56px] text-[19px] leading-[28px] ${on ? 'text-paper' : 'text-faint'}`}>
                {on ? `什麼時候用：${service.when}` : '點我看什麼時候用'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * DomainDemo — 網域：買網址的地方（第 14 頁）
 *
 * 上面一列可以自己打網址，按「查詢」後 DomainFlow 一格一格亮起來（usePlayer，900ms 一拍），
 * 這一拍在做什麼寫在圖的下面。最下面三張卡是要記的三件事，最後一張特別點出「今天不用買」。
 * ══════════════════════════════════════════════════════════════ */

const DOMAIN_DEFAULT = 'lunch-wheel.com';

const DOMAIN_STEPS = [
  '你在瀏覽器輸入網址',
  '瀏覽器問：這個網址是誰家的？',
  '登記處說：問 Cloudflare 就對了',
  'Cloudflare 回答：網站在這裡',
  '瀏覽器連上網站，畫面出現 🎉',
] as const;

const DOMAIN_FACTS: readonly { title: string; body: ReactNode; tone?: Tone }[] = [
  {
    title: '網域＝網站的門牌',
    body: (
      <>
        像 <code className="font-mono [font-variant-ligatures:none]">lunch-wheel.com</code>{' '}
        這種好記的名字。要花錢買，而且每年續約。
      </>
    ),
  },
  {
    title: '在 Cloudflare 就能買',
    body: '照成本價賣，不另外加價；買了之後，「網站在哪」直接由 Cloudflare 幫你回答。',
  },
  {
    title: '今天先不用買',
    body: (
      <>
        Cloudflare 會送你一個免費網址 <code className="font-mono [font-variant-ligatures:none]">xxx.workers.dev</code>
        ，先用它就好。
      </>
    ),
    tone: 'teal',
  },
];

export function DomainDemo() {
  const [domain, setDomain] = useState(DOMAIN_DEFAULT);
  const { phase, play, reset } = usePlayer(900);
  const step = Math.max(phase, 0);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      {/* 控制列：全部靠左，右上角留給浮水印 */}
      <div className="flex h-12 shrink-0 items-center gap-4">
        <Sticker name="domain-sign" size={52} alt="" />
        <label htmlFor="cf-domain-input" className="text-[21px] font-semibold text-paper">
          試試看，打一個網址：
        </label>
        <input
          id="cf-domain-input"
          value={domain}
          maxLength={40}
          onChange={(event) => {
            setDomain(event.target.value);
            reset();
          }}
          spellCheck={false}
          autoComplete="off"
          className="h-11 w-[400px] rounded-full border border-line bg-panel px-5 font-mono text-[20px] text-paper outline-none [font-variant-ligatures:none] focus:border-acid"
        />
        <button type="button" onClick={() => play(DOMAIN_STEPS.length)} className={BTN_MAIN}>
          {phase < 0 ? '查詢' : '再查一次'}
        </button>
      </div>

      {/* 圖 ＋ 這一拍在做什麼 */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-2xl border border-line bg-panel px-8 pt-4 pb-4">
        <div className="min-h-0 flex-1">
          <DomainFlow step={phase < 0 ? -1 : step} domain={domain.trim() || DOMAIN_DEFAULT} />
        </div>
        <div className="flex h-14 shrink-0 items-center gap-4 border-t border-line-soft pt-3">
          {phase < 0 ? (
            <span className="text-[21px] text-muted">按「查詢」，看看瀏覽器怎麼找到這個網址的網站</span>
          ) : (
            <>
              <HexNum n={step + 1} size={40} tone="acid" />
              <span key={step} className="slide-enter text-[22px] font-semibold text-paper">
                {DOMAIN_STEPS[step]}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 三件事 */}
      <div className="grid shrink-0 grid-cols-3 gap-5">
        {DOMAIN_FACTS.map((fact, index) => (
          <div
            key={fact.title}
            className={`flex flex-col gap-2 rounded-2xl px-6 py-4 ${
              fact.tone ? TONE_CARD[fact.tone] : 'border border-line bg-panel'
            }`}
          >
            <div className="flex h-[34px] items-center gap-3">
              <HexNum n={index + 1} size={38} tone={fact.tone ?? 'acid'} />
              <p className="font-display text-[24px] font-semibold text-paper">{fact.title}</p>
            </div>
            <p className="text-[20px] leading-[30px] text-paper">{fact.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * ServicesDemo — Pages／Worker／D1／R2（第 15–18 頁）
 *
 * 四頁投影片共用同一個殼，只是預設停在不同的頁籤 —— 往下翻一頁，左邊的頁籤
 * 就往下走一格，台下看得到「現在講到第幾個」。頁籤也可以直接點。
 * 每一頁是不同的元件型別（PagesTab、WorkerTab…），翻頁時一定會重新掛載，
 * 再加上 key，停在哪個頁籤不會被上一頁的狀態帶走。
 * ══════════════════════════════════════════════════════════════ */

type TabTone = 'blue' | 'acid' | 'teal' | 'violet';

interface Tab {
  id: ServiceId;
  sticker: StickerName;
  tone: TabTone;
  title: string;
  sub: string;
  chip?: string;
  headline: string;
  lead: string;
}

const TABS: readonly Tab[] = [
  {
    id: 'pages',
    sticker: 'pages-upload',
    tone: 'blue',
    title: 'Pages',
    sub: '把網站丟上去的地方',
    headline: 'Pages：把你的靜態網站丟上去的地方',
    lead: '做好的網頁檔案整包放上來，Cloudflare 就幫你送給每一個打開網址的人。「靜態」是指每個人看到的都一樣。',
  },
  {
    id: 'worker',
    sticker: 'worker-bot',
    tone: 'acid',
    title: 'Worker',
    sub: '幫你做事的地方',
    headline: 'Worker：幫你做事的地方',
    lead: '需要「動腦」的事交給它：抽籤、算錢、檢查你是誰、去資料庫拿資料。有人來請它做事，它才開工。',
  },
  {
    id: 'd1',
    sticker: 'database',
    tone: 'teal',
    title: 'D1',
    sub: '當作資料庫的地方',
    headline: 'D1：當作資料庫的地方',
    lead: '要一直留著的資料放這裡：訂單、名單、紀錄。一列一筆，長得像試算表，但只有 Worker 能動它。',
  },
  {
    id: 'r2',
    sticker: 'r2-bucket',
    tone: 'violet',
    title: 'R2',
    sub: '讓你丟圖的地方',
    chip: '選做',
    headline: 'R2：讓你丟圖的地方',
    lead: '照片、PDF、附件這種「一整個檔案」放這裡，D1 只記下檔名。開通 R2 要先綁信用卡或 PayPal，今天是選做。',
  },
];

/** 選中的頁籤：6px 強調色左粗條 ＋ 右框換成面板色，跟右邊的面板接成一張 */
const TAB_ON: Record<TabTone, string> = {
  blue: 'border-line border-r-panel border-l-blue bg-panel',
  acid: 'border-line border-r-panel border-l-acid bg-panel',
  teal: 'border-line border-r-panel border-l-teal bg-panel',
  violet: 'border-line border-r-panel border-l-violet bg-panel',
};

const TAB_OFF = 'border-line-soft border-r-line border-l-line-soft bg-ink-soft hover:bg-panel';

function ServicesDemo({ initial }: { initial: ServiceId }) {
  const [activeId, setActiveId] = useState<ServiceId>(initial);
  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0];

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      {/* 小標：靠左，右上角留給浮水印 */}
      <div className="flex h-12 shrink-0 items-center gap-4">
        <Sticker name="cf-cloud" size={44} alt="" />
        <span className={LABEL}>CLOUDFLARE 的四個服務</span>
        <span className="text-[19px] text-muted">往下翻一頁，左邊的頁籤就往下走一格；也可以直接點</span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 左：直式頁籤 */}
        <nav aria-label="Cloudflare 的四個服務" className="relative z-10 flex w-[380px] shrink-0 flex-col gap-3 py-5">
          {TABS.map((tab) => {
            const on = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={on}
                onClick={() => setActiveId(tab.id)}
                className={`-mr-px flex flex-1 items-center gap-4 rounded-l-2xl border border-l-[6px] px-5 text-left transition-colors duration-200 ${
                  on ? TAB_ON[tab.tone] : TAB_OFF
                }`}
              >
                <StickerDisc name={tab.sticker} size={88} tone={on ? tab.tone : undefined} />
                <span className="flex min-w-0 flex-col items-start gap-1.5">
                  <span className="font-display text-[30px] leading-[34px] font-semibold text-paper">{tab.title}</span>
                  <span className={`text-[19px] leading-[26px] ${on ? 'text-paper' : 'text-muted'}`}>{tab.sub}</span>
                  {tab.chip && (
                    <span className="rounded-full border border-line bg-panel px-2.5 text-[16px] leading-[26px] font-semibold text-muted">
                      {tab.chip}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* 右：標題 ＋ 導言 ＋ 圖與互動 ＋ 出處 */}
        <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-line bg-panel px-8 py-6">
          <header className="flex shrink-0 flex-col gap-2">
            <h3 className="font-display text-[30px] leading-[40px] font-semibold text-paper">{active.headline}</h3>
            <p className="text-[20px] leading-[30px] text-muted">{active.lead}</p>
          </header>

          {/* key 讓切換頁籤時，互動狀態從頭開始 */}
          <div key={active.id} className="slide-enter mt-5 flex min-h-0 flex-1 flex-col">
            {active.id === 'pages' && <PagesFigure />}
            {active.id === 'worker' && <WorkerFigure />}
            {active.id === 'd1' && <D1Figure />}
            {active.id === 'r2' && <R2Figure />}
          </div>

          <p className="mt-3 shrink-0 text-[16px] leading-[24px] text-faint">
            免費額度出處：Cloudflare 官方文件（Workers、D1、R2 的定價與限制頁），以官網當下公告為準 · 查證 2026-12-13
          </p>
        </section>
      </div>
    </div>
  );
}

/** 左邊放圖、右邊放說明的那一列 */
function FigureRow({ map, children }: { map: CloudflareMapProps; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 gap-7">
      {/* 外框 662 ＝ 內寬 660：CloudflareMap（viewBox 660 × 520）是 1:1，圖裡最小的字才保得住 16px */}
      <div className="h-full w-[662px] shrink-0 rounded-2xl border border-line bg-panel-lift">
        <CloudflareMap {...map} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
    </div>
  );
}

/** 控制列：小標 ＋ 右邊一顆按鈕 */
function FigureBar({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-3">
      <span className={LABEL}>{label}</span>
      <span className="ml-auto" />
      {children}
    </div>
  );
}

/** 流程的一拍：到了是實心六角號碼 ＋ 粗體，還沒到是灰色 */
function Beats({ steps, phase, tone }: { steps: readonly string[]; phase: number; tone: Tone }) {
  return (
    <ol className="flex shrink-0 flex-col gap-1">
      {steps.map((label, index) => {
        const reached = phase >= index;
        return (
          <li key={label} className="flex h-9 items-center gap-3">
            <HexNum size={38} tone={tone} on={reached}>
              {index + 1}
            </HexNum>
            <span className={`text-[20px] ${reached ? 'font-semibold text-paper' : 'text-muted'}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** 底部三張數字卡 */
function Facts({ items, tone }: { items: readonly { big: string; small: string }[]; tone: Tone }) {
  return (
    <div className="mt-auto grid shrink-0 grid-cols-3 gap-3">
      {items.map((fact) => (
        <div key={fact.big} className="flex flex-col gap-0.5 rounded-xl border border-line bg-panel-lift px-4 py-2.5">
          <span className={`font-display text-[26px] leading-[34px] font-semibold ${TONE_TEXT[tone]}`}>{fact.big}</span>
          <span className="text-[17px] leading-[24px] text-muted">{fact.small}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Pages：把網站資料夾丟上去 ─────────────────────────────── */

const SITE_FILES = ['index.html', 'style.css', 'main.js', 'images/logo.png'] as const;
const PAGES_STEPS = ['把網站資料夾整包丟上去', '拿到一個網址', '朋友打開網址，看到網站'] as const;
const PAGES_URL = 'https://lunch-wheel.你的帳號.workers.dev';

function PagesFigure() {
  const { phase, play, reset } = usePlayer(900);
  const running = phase >= 0;

  const map: CloudflareMapProps = {
    accent: 'blue',
    states: {
      pages: 'on',
      client: phase >= 2 ? 'soft' : 'off',
      user: phase >= 2 ? 'soft' : 'off',
    },
    arrows: phase >= 2 ? ['userToClient', 'clientToPages', 'pagesToClient'] : !running ? ['pagesToClient'] : [],
    ring: phase === 0 || phase === 1 ? 'pages' : phase >= 2 ? 'client' : undefined,
    notes: {
      pages: phase >= 1 ? '給你一個網址 ✓' : phase === 0 ? '收到 4 個檔案' : undefined,
      client: phase >= 2 ? '看到網站了！' : undefined,
    },
  };

  return (
    <FigureRow map={map}>
      <FigureBar label="你的網站資料夾">
        <button
          type="button"
          onClick={() => (running ? reset() : play(PAGES_STEPS.length))}
          className={running ? BTN_GHOST : BTN_TONE.blue}
        >
          {running ? '重來' : '丟上去'}
        </button>
      </FigureBar>

      <div className="grid shrink-0 grid-cols-2 gap-2">
        {SITE_FILES.map((file) => (
          <div
            key={file}
            className={`flex h-11 items-center gap-3 rounded-xl border px-4 transition-colors duration-300 ${
              running ? 'border-blue/55 bg-blue/14' : 'border-line-soft bg-panel'
            }`}
          >
            {running ? (
              <span className="text-blue">
                <CheckMark size={18} />
              </span>
            ) : (
              <span className="size-3 rounded-full border border-line bg-panel" />
            )}
            <span className="font-mono text-[18px] text-paper [font-variant-ligatures:none]">{file}</span>
          </div>
        ))}
      </div>

      <div className="flex h-12 shrink-0 items-center">
        {phase >= 1 ? (
          <span className="slide-enter inline-flex items-center gap-2 rounded-full border border-blue bg-panel px-5 py-1.5 font-mono text-[19px] font-semibold text-paper [font-variant-ligatures:none]">
            🔗 {PAGES_URL}
          </span>
        ) : (
          <span className="text-[19px] text-muted">網址會出現在這裡</span>
        )}
      </div>

      <Beats steps={PAGES_STEPS} phase={phase} tone="blue" />

      <Callout tone="amber" icon="💡" className="shrink-0">
        今天實際用的是 Worker 的「放靜態網站」功能：一樣整包檔案丟上去，拿到的網址是{' '}
        <code className="font-mono [font-variant-ligatures:none]">xxx.workers.dev</code>。
      </Callout>

      <Facts
        tone="blue"
        items={[
          { big: '靜態網站', small: '每個人看到的都一樣' },
          { big: '流量免費', small: '靜態檔案不限次數' },
          { big: 'workers.dev', small: '今天拿到的網址' },
        ]}
      />
    </FigureRow>
  );
}

/* ── Worker：請它做事 ───────────────────────────────────────── */

const LUNCH = ['巷口牛肉麵', '對面的便當店', '轉角咖哩飯', '那家越南河粉', '韓式拌飯'] as const;

interface Job {
  id: string;
  /** emoji 分開存：來源用 ask.slice(0, 2) 切，換一個 emoji 就會切壞。只放在回覆區，按鈕上不放（講師 2026-12-14） */
  icon: string;
  ask: string;
  answer: () => string;
}

const JOBS: readonly Job[] = [
  {
    id: 'lunch',
    icon: '🍜',
    ask: '幫我抽一家午餐',
    answer: () => `今天吃：${LUNCH[Math.floor(Math.random() * LUNCH.length)]}`,
  },
  {
    id: 'time',
    icon: '⏰',
    ask: '現在幾點？',
    answer: () => `現在是 ${new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}`,
  },
  {
    id: 'admin',
    icon: '🔐',
    ask: '我可以進管理後台嗎？',
    answer: () => '不行喔，你不是管理員 🙅',
  },
];

/** 回覆區最多留幾筆（新的在上面） */
const LOG_MAX = 3;

function WorkerFigure() {
  const { phase, play, reset } = usePlayer(700);
  const [log, setLog] = useState<{ icon: string; answer: string; n: number }[]>([]);
  const asked = log.length > 0;

  const ask = (job: Job) => {
    const answer = job.answer();
    play(3);
    setLog((prev) => [{ icon: job.icon, answer, n: (prev[0]?.n ?? 0) + 1 }, ...prev].slice(0, LOG_MAX));
  };

  const map: CloudflareMapProps = {
    accent: 'acid',
    states: { worker: 'on', client: asked ? 'soft' : 'off', user: asked ? 'soft' : 'off' },
    arrows:
      phase < 0 ? [] : phase <= 1 ? ['userToClient', 'clientToWorker'] : ['userToClient', 'clientToWorker', 'workerToClient'],
    ring: phase === 0 ? 'client' : phase === 1 ? 'worker' : phase >= 2 ? 'client' : undefined,
    notes: {
      worker: phase === 1 ? '開工中…' : phase >= 2 ? '做完了，回覆！' : undefined,
      client: phase === 0 ? '送出一件事' : phase >= 2 ? '收到回覆' : undefined,
    },
  };

  return (
    <FigureRow map={map}>
      <FigureBar label="點一件事，請 Worker 幫你做">
        {asked && (
          <button
            type="button"
            onClick={() => {
              reset();
              setLog([]);
            }}
            className={BTN_GHOST}
          >
            重來
          </button>
        )}
      </FigureBar>

      <div className="flex shrink-0 flex-col gap-2">
        {JOBS.map((job) => (
          <button
            key={job.id}
            type="button"
            onClick={() => ask(job)}
            className="flex h-12 items-center gap-3 rounded-xl border border-line bg-panel px-4 text-left text-[20px] text-paper transition-colors duration-200 hover:border-faint hover:bg-panel-lift"
          >
            <span className="font-semibold">{job.ask}</span>
            <span className="ml-auto text-[18px] text-muted">請它做</span>
          </button>
        ))}
      </div>

      {/* Worker 的回覆：最新一筆有 acid 左粗條 */}
      <div className="flex h-[176px] shrink-0 flex-col gap-2 rounded-xl border border-line bg-ink-soft p-3">
        {!asked ? (
          <span className="m-auto text-[19px] text-muted">回覆會出現在這裡</span>
        ) : (
          log.map((entry, index) => {
            const latest = index === 0;
            const pending = latest && phase < 2;
            return (
              <div
                key={entry.n}
                className={`flex h-11 shrink-0 items-center gap-3 rounded-lg border px-3 text-[19px] ${
                  latest ? 'slide-enter border-acid/55 border-l-[6px] border-l-acid bg-panel' : 'border-line-soft bg-panel'
                }`}
              >
                <span aria-hidden="true" className="shrink-0">
                  {entry.icon}
                </span>
                <span className={pending ? 'text-faint' : 'font-semibold text-paper'}>
                  {pending ? 'Worker 處理中…' : entry.answer}
                </span>
              </div>
            );
          })
        )}
      </div>

      <Facts
        tone="acid"
        items={[
          { big: '每天 10 萬次', small: '免費方案的請求數' },
          { big: '不用顧主機', small: '有人來，它才開工' },
          { big: 'AI 幫你寫', small: '它就是一段程式' },
        ]}
      />
    </FigureRow>
  );
}

/* ── D1：新增一筆訂單 ───────────────────────────────────────── */

interface Order {
  id: number;
  item: string;
  price: string;
  who: string;
}

const ORDERS: readonly Order[] = [
  { id: 1, item: '雞腿便當', price: '$120', who: '小美' },
  { id: 2, item: '排骨便當', price: '$110', who: '阿文' },
  { id: 3, item: '素食便當', price: '$100', who: '佳穎' },
];

const NEW_ORDER: Order = { id: 4, item: '鯖魚便當', price: '$120', who: '你' };

const D1_STEPS = ['送出一筆訂單', 'Worker 把它寫進 D1', '畫面多了一列'] as const;

/** 欄寬：表頭與每一列共用，才對得齊 */
const ORDER_GRID = 'grid-cols-[64px_minmax(0,1fr)_120px_120px]';

function D1Figure() {
  const { phase, play, reset } = usePlayer(800);
  const running = phase >= 0;
  const added = phase >= 1;

  const map: CloudflareMapProps = {
    accent: 'teal',
    states: { d1: 'on', worker: 'soft', client: running ? 'soft' : 'off', user: running ? 'soft' : 'off' },
    arrows: !running
      ? ['workerToD1', 'd1ToWorker']
      : phase === 0
        ? ['userToClient', 'clientToWorker']
        : phase === 1
          ? ['userToClient', 'clientToWorker', 'workerToD1']
          : ['userToClient', 'clientToWorker', 'workerToD1', 'workerToClient'],
    ring: phase === 0 ? 'worker' : phase === 1 ? 'd1' : phase >= 2 ? 'client' : undefined,
    notes: { d1: added ? '4 筆訂單' : '3 筆訂單', client: phase >= 2 ? '多了一筆！' : undefined },
  };

  return (
    <FigureRow map={map}>
      <FigureBar label="團購訂餐表（D1 裡的一張表）">
        <button
          type="button"
          onClick={() => (running ? reset() : play(D1_STEPS.length))}
          className={running ? BTN_GHOST : BTN_TONE.teal}
        >
          {running ? '重來' : '新增一筆訂單'}
        </button>
      </FigureBar>

      <div className="flex shrink-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
        <div
          className={`grid h-11 ${ORDER_GRID} items-center border-l-[6px] border-l-transparent bg-ink-soft text-[17px] text-faint`}
        >
          <span className="pl-3">#</span>
          <span>品項</span>
          <span>金額</span>
          <span>誰訂的</span>
        </div>
        {[...ORDERS, ...(added ? [NEW_ORDER] : [])].map((row) => {
          const fresh = row.id === NEW_ORDER.id;
          return (
            <div
              key={row.id}
              className={`grid h-11 ${ORDER_GRID} items-center border-t border-l-[6px] border-t-line-soft text-[20px] ${
                fresh ? 'slide-enter border-l-teal bg-teal/14' : 'border-l-transparent'
              }`}
            >
              <span className="pl-3 font-mono text-[18px] text-muted">{row.id}</span>
              <span className="text-paper">{row.item}</span>
              <span className="font-mono text-paper">{row.price}</span>
              <span className="text-paper">{row.who}</span>
            </div>
          );
        })}
        {!added && (
          <div className="flex h-11 items-center border-t border-t-line-soft pl-5 text-[18px] text-faint">下一筆會寫在這一列</div>
        )}
      </div>

      <Beats steps={D1_STEPS} phase={phase} tone="teal" />

      <Facts
        tone="teal"
        items={[
          { big: '一列一筆', small: '像雲端上的試算表' },
          { big: '5 GB', small: '免費方案的總容量' },
          { big: '前端碰不到', small: 'Worker 才能動它' },
        ]}
      />
    </FigureRow>
  );
}

/* ── R2：附上一張收據照片 ───────────────────────────────────── */

const R2_STEPS = ['瀏覽器送出一張收據照片', '照片本體放進 R2', 'D1 那一列只記下檔名'] as const;
const PHOTO_KEY = 'receipts/dinner.jpg';

function R2Figure() {
  const { phase, play, reset } = usePlayer(850);
  const running = phase >= 0;
  const inR2 = phase >= 1;
  const keyRecorded = phase >= 2;

  const map: CloudflareMapProps = {
    accent: 'violet',
    states: {
      r2: 'on',
      worker: 'soft',
      d1: keyRecorded ? 'soft' : 'off',
      client: running ? 'soft' : 'off',
      user: running ? 'soft' : 'off',
    },
    arrows: !running
      ? ['workerToR2', 'r2ToWorker']
      : phase === 0
        ? ['userToClient', 'clientToWorker']
        : phase === 1
          ? ['userToClient', 'clientToWorker', 'workerToR2']
          : ['userToClient', 'clientToWorker', 'workerToR2', 'workerToD1'],
    ring: phase === 0 ? 'worker' : phase === 1 ? 'r2' : phase >= 2 ? 'd1' : undefined,
    notes: {
      r2: inR2 ? '1 張照片' : '還沒有檔案',
      d1: keyRecorded ? '記下檔名' : undefined,
      client: phase === 0 ? '選了一張照片' : undefined,
    },
  };

  return (
    <FigureRow map={map}>
      <FigureBar label="記帳時附上一張收據">
        <button
          type="button"
          onClick={() => (running ? reset() : play(R2_STEPS.length))}
          className={running ? BTN_GHOST : BTN_TONE.violet}
        >
          {running ? '重來' : '附上收據照片'}
        </button>
      </FigureBar>

      {/* R2：照片本體 */}
      <div
        className={`flex h-[84px] shrink-0 items-center gap-4 rounded-xl border border-l-[6px] px-4 transition-colors duration-300 ${
          inR2 ? 'border-violet/55 border-l-violet bg-violet/14' : 'border-line border-l-line bg-panel'
        }`}
      >
        <span className="w-[48px] shrink-0 font-display text-[28px] font-bold text-paper">R2</span>
        {inR2 ? (
          <div className="slide-enter flex min-w-0 flex-1 items-center gap-3">
            <Sticker name="r2-bucket" size={56} alt="" />
            <span className="min-w-0 flex-1 truncate font-mono text-[18px] text-paper [font-variant-ligatures:none]">
              {PHOTO_KEY}
            </span>
            <span className="shrink-0 rounded-full border border-line bg-panel px-3 py-0.5 text-[16px] font-semibold text-paper">
              照片本體 2.4 MB
            </span>
          </div>
        ) : (
          <span className="flex h-[52px] min-w-0 flex-1 items-center justify-center rounded-lg border-2 border-dashed border-line text-[19px] text-muted">
            還沒有檔案
          </span>
        )}
      </div>

      {/* D1：只記檔名 */}
      <div
        className={`flex h-[84px] shrink-0 items-center gap-4 rounded-xl border border-l-[6px] px-4 transition-colors duration-300 ${
          keyRecorded ? 'border-violet/55 border-l-violet bg-violet/14' : 'border-line border-l-line bg-panel'
        }`}
      >
        <span className="w-[48px] shrink-0 font-display text-[28px] font-bold text-paper">D1</span>
        <div className="grid min-w-0 flex-1 grid-cols-[100px_84px_minmax(0,1fr)] gap-x-3">
          <span className="text-[16px] text-faint">項目</span>
          <span className="text-[16px] text-faint">金額</span>
          <span className="text-[16px] text-faint">收據檔名</span>
          <span className="text-[19px] text-paper">朋友聚餐</span>
          <span className="font-mono text-[19px] text-paper">$1,280</span>
          <span
            className={`truncate font-mono text-[17px] leading-[28px] [font-variant-ligatures:none] ${
              keyRecorded ? 'font-semibold text-paper' : 'text-faint'
            }`}
          >
            {keyRecorded ? PHOTO_KEY : '—'}
          </span>
        </div>
      </div>

      <Beats steps={R2_STEPS} phase={phase} tone="violet" />

      <Facts
        tone="violet"
        items={[
          { big: '10 GB', small: '每月免費的儲存量' },
          { big: '下載不收費', small: '流出的流量免費' },
          { big: '要綁卡', small: '信用卡或 PayPal' },
        ]}
      />
    </FigureRow>
  );
}

/* ── 第 15–18 頁：同一個頁籤元件，預設停在不同的頁籤 ─────── */

export function PagesTab() {
  return <ServicesDemo key="pages" initial="pages" />;
}

export function WorkerTab() {
  return <ServicesDemo key="worker" initial="worker" />;
}

export function D1Tab() {
  return <ServicesDemo key="d1" initial="d1" />;
}

export function R2Tab() {
  return <ServicesDemo key="r2" initial="r2" />;
}

/* ══════════════════════════════════════════════════════════════
 * TodayDemo — 第三站要做的三件事（第 20 頁）
 *
 * Node.js 的安裝移到〈課前準備〉了，這裡第一件事只是「確認裝好了」；2026-12-18 起第 21 頁
 * 改成一段交給 AI 檢查的提示詞，第一張卡的說明跟著改。
 * 沒有互動；三張卡中間兩支箭頭。整頁只有 acid 一支強調色。
 * ══════════════════════════════════════════════════════════════ */

const TODAY: readonly { sticker: StickerName; title: string; sub: ReactNode; time: string }[] = [
  {
    sticker: 'node-install',
    title: '確認工具都裝好',
    sub: '課前準備做過了：複製一段提示詞，請 Codex 或 Claude Code 幫你檢查一次',
    time: '約 3 分鐘',
  },
  {
    sticker: 'codex-mode',
    title: '請 AI 建構一個網站',
    sub: '用提示詞產生器，貼給 Codex 或 Claude Code（要能在電腦上執行指令的 AI）',
    time: '約 15 分鐘',
  },
  {
    sticker: 'rocket-launch',
    title: '丟上 Cloudflare',
    sub: '在後台按幾下，拿到一個真的網址',
    time: '約 10 分鐘',
  },
];

export function TodayDemo() {
  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col justify-center gap-10">
      {/* 卡片與箭頭各佔一欄：三張卡一樣寬（(1820 − 2×44 − 4×16) / 3 ≈ 556） */}
      <div className="grid grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)_44px_minmax(0,1fr)] items-stretch gap-4">
        {TODAY.map((item, index) => (
          <Fragment key={item.title}>
            <div className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-panel px-8 pt-9 pb-8 text-center">
              <StickerDisc name={item.sticker} size={220} />
              <div className="flex items-center gap-3">
                <HexNum n={index + 1} size={48} tone="acid" />
                <p className="font-display text-[34px] leading-[44px] font-semibold text-paper">{item.title}</p>
              </div>
              <p className="text-[22px] leading-[35px] text-muted">{item.sub}</p>
              <span className="mt-auto rounded-full border border-line bg-ink-soft px-4 py-1 text-[18px] font-semibold text-paper">
                ⏱ {item.time}
              </span>
            </div>
            {index < TODAY.length - 1 && (
              <svg
                width={44}
                height={44}
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-faint)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="self-center"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            )}
          </Fragment>
        ))}
      </div>
      <p className="text-center text-[24px] leading-[36px] text-paper">
        這一站結束時你會有：<Mark>一個任何人都打得開的網址</Mark> 🎉
      </p>
    </div>
  );
}
