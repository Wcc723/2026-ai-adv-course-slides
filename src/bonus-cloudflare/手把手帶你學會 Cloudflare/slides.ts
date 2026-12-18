import type { Step } from '../../types/slide';
import { STICKERS } from '../shared/stickers';
import coverImage from './images/cover.webp';
import { DeployDiagram } from './diagrams-web';
import {
  DatabaseDemo,
  FrontendDemo,
  LoadDemo,
  RolesDemo,
  ScaleArchDemo,
  ServerDemo,
  WhyBackendDemo,
} from './demos-web';
import {
  AgendaDemo,
  D1Tab,
  DomainDemo,
  OverviewDemo,
  PagesTab,
  R2Tab,
  TodayDemo,
  WorkerTab,
} from './demos-cloudflare';
import { DeployCarouselDemo, EnvCheckDemo, PromptGeneratorDemo } from './demos-handson';
import { QaDemo } from './demos-qa';
import { AuthFlowDemo, AuthFlowNextDemo } from './demos-auth';
import { ToolsDemo, WranglerInstallDemo } from './demos-tools';
import { DeployEnvDemo, EnableServicesDemo, GcpSetupDemo } from './demos-console';
import { OriginsDemo } from './demos-origin';
import { AuthPromptDemo, DbPromptDemo } from './demos-prompt';

/* ══════════════════════════════════════════════════════════════
 * 加碼課〈手把手帶你學會 Cloudflare〉（37 頁）
 *
 * 來源：六角內部教育訓練的兩份簡報，合併成一份（2026-12-13）
 *   - 〈Cloudflare 入門〉（24 頁）→ 第 1–23 頁：前後端觀念、Cloudflare 服務、第一個網站上線
 *   - 〈Cloudflare D1、R2 與登入驗證〉（18 頁）→ 第 25–36 頁：D1、R2、Google 登入、部署
 *   - 第 24 頁「線上 Q&A」是 2026-12-18 新加的（demos-qa.tsx），後面的頁碼都往後挪一頁
 *   原始碼：/Users/casper/Project/Hexschool/培訓班/六角內部教育訓練/2026-六角內部-課程用互動簡報
 *
 * 合併時的調整：
 *   - 刪掉第二份的「Pages 回顧」（跟第 15 頁重複）與「下週預告」（內部用）
 *   - 安裝 Node.js 那頁（Mac · nvm）移到另一份〈課前準備〉，這裡改成「確認工具都裝好了」
 *   - 內部用語換成學員情境：同事 → 朋友、公司 → 自己；ChatGPT 的 Codex → Codex 或 Claude Code
 *   - Google 登入改成個人帳號：目標對象選「外部」，由 Worker 的允許名單把關（原本是
 *     hexschool.com 的「內部」）。GCP 截圖用個人帳號重拍（2026-12-13）
 *   - 原本只有 macOS 的地方都補上 Windows（Mac／Windows 切換，跟〈課前準備〉共用同一個值）
 *   - 提示詞把 `@cloudflare/vite-plugin` 寫死在 v1：v2 在 2026-12-08 變成 npm latest，
 *     改讀 cloudflare.config.ts，而且 Wrangler 不能部署 v2 的組建產物
 *
 * 2026-12-18 講師調整：
 *   - 第 21 頁「確認工具都裝好了」改成一段提示詞，複製給 Codex／Claude Code 幫忙確認
 *   - 第 23 頁後面加第 24 頁「線上 Q&A」：到 Discord 發問頻道 @ 機器人，重點用紅框框起來
 *
 * 樣式：來源是「Playground 貼紙風」，翻成本 repo 的 technical-editorial，
 * 共用元件在 ../shared/（kit.ts、kit-ui.tsx、shot-carousel.tsx），貼紙圖保留當輕鬆元素。
 * ══════════════════════════════════════════════════════════════ */

export const slideTitle = '手把手帶你學會 Cloudflare';
export const slideSubtitle = 'AI 開發進化營・加碼課';

export const steps: Step[] = [
  /* ── 開場 ─────────────────────────────────────────────── */

  {
    id: 'cover',
    title: '封面',
    body: {
      kind: 'title',
      kicker: 'AI 開發進化營 · 加碼課',
      heading: '手把手帶你學會 Cloudflare',
      lead: [
        '不用自己寫程式碼：先搞懂一個網站是怎麼跑起來的，再請 AI 動手，親手把網站放上 Cloudflare。',
        '後半段讓它記得住資料、放得了照片，還要先用 Google 登入才看得到 🚀',
      ],
      image: {
        src: coverImage,
        alt: '六角形吉祥物和一朵雲朵小幫手擊掌，中間飄著一個網頁視窗',
      },
    },
  },
  {
    id: 'agenda',
    title: '今天的五站',
    body: { kind: 'demo', render: AgendaDemo, bare: true },
  },

  /* ── 第一站：網站是怎麼運作的 ─────────────────────────── */

  {
    id: 'ch-web',
    title: '第一站',
    body: {
      kind: 'title',
      kicker: '第一站',
      heading: '網站是怎麼運作的',
      lead: '先別急著碰 Cloudflare。把「一個網站由哪幾個部分組成」搞清楚，後面才知道每樣東西要放哪裡。',
      image: STICKERS['frontend-web'],
    },
  },
  {
    id: 'load',
    title: '輸入網址之後，發生了什麼事',
    body: { kind: 'demo', render: LoadDemo },
  },
  {
    id: 'roles',
    title: '前端、後端、伺服器、資料庫',
    body: { kind: 'demo', render: RolesDemo },
  },
  {
    id: 'frontend',
    title: '前端是用什麼寫的',
    body: { kind: 'demo', render: FrontendDemo },
  },
  {
    id: 'why-backend',
    title: '為什麼需要後端',
    body: { kind: 'demo', render: WhyBackendDemo },
  },
  {
    id: 'database',
    title: '什麼是資料庫',
    body: { kind: 'demo', render: DatabaseDemo },
  },

  /* ── 第二站：Cloudflare 是什麼 ────────────────────────── */

  {
    id: 'ch-cloudflare',
    title: '第二站',
    body: {
      kind: 'title',
      kicker: '第二站',
      heading: 'Cloudflare 是什麼',
      lead: '網站要有地方放才跑得起來。Cloudflare 就是幫你準備這些「地方」的服務 —— 而且大部分都有免費額度。',
      image: STICKERS['cf-cloud'],
    },
  },
  {
    id: 'server',
    title: '伺服器是什麼',
    body: { kind: 'demo', render: ServerDemo },
  },
  {
    id: 'deploy-map',
    title: '部署時，每個部分要放在哪裡',
    body: { kind: 'diagram', render: DeployDiagram },
  },
  {
    id: 'ai-architecture',
    title: '這些觀念如何幫助 AI Coding · 架構',
    body: { kind: 'demo', render: ScaleArchDemo },
  },
  {
    id: 'services',
    title: 'Cloudflare 的服務介紹',
    body: { kind: 'demo', render: OverviewDemo, bare: true },
  },
  {
    id: 'domain',
    title: '網域：買網址的地方',
    body: { kind: 'demo', render: DomainDemo, bare: true },
  },
  {
    id: 'pages',
    title: 'Pages：把靜態網站丟上去',
    body: { kind: 'demo', render: PagesTab, bare: true },
  },
  {
    id: 'worker',
    title: 'Worker：幫你做事',
    body: { kind: 'demo', render: WorkerTab, bare: true },
  },
  {
    id: 'd1',
    title: 'D1：當作資料庫',
    body: { kind: 'demo', render: D1Tab, bare: true },
  },
  {
    id: 'r2',
    title: 'R2：讓你丟圖',
    body: { kind: 'demo', render: R2Tab, bare: true },
  },

  /* ── 第三站：第一個網站上線 ───────────────────────────── */

  {
    id: 'ch-hands-on',
    title: '第三站',
    body: {
      kind: 'title',
      kicker: '第三站',
      heading: '動手做！第一個網站上線',
      lead: [
        '接下來輪到你：確認工具、請 AI 做網站、放上 Cloudflare。',
        '工具還沒裝好的，先翻〈課前準備〉那一份；卡住了就舉手 🙋',
      ],
      image: STICKERS['rocket-launch'],
    },
  },
  {
    id: 'today',
    title: '這一站要做的事',
    body: { kind: 'demo', render: TodayDemo, bare: true },
  },
  {
    id: 'env-check',
    title: '確認工具都裝好了',
    body: { kind: 'demo', render: EnvCheckDemo, bare: true },
  },
  {
    id: 'prompt',
    title: '請 AI 建構一個網站',
    body: { kind: 'demo', render: PromptGeneratorDemo, bare: true },
  },
  {
    id: 'deploy',
    title: '丟上 Cloudflare',
    body: { kind: 'demo', render: DeployCarouselDemo, bare: true },
  },
  {
    id: 'qa',
    title: '線上 Q&A：卡住了到 Discord 問',
    body: { kind: 'demo', render: QaDemo, bare: true },
  },

  /* ── 第四站：讓網站記得住資料 ─────────────────────────── */

  {
    id: 'ch-data',
    title: '第四站',
    body: {
      kind: 'title',
      kicker: '第四站',
      heading: '讓網站記得住資料',
      lead: [
        '剛剛的網站每個人看到的都一樣。接下來讓它記得住資料、放得了照片，最後再加一道登入的門。',
        '先看完整的樣子，再把 Wrangler、D1、R2 準備好，請 AI 做一個有資料庫的網站。',
      ],
      image: STICKERS.database,
    },
  },
  {
    id: 'auth',
    title: '關於登入驗證',
    body: { kind: 'demo', render: AuthFlowDemo, bare: true },
  },
  {
    id: 'tools',
    title: '接下來會用到的工具',
    body: { kind: 'demo', render: ToolsDemo, bare: true },
  },
  {
    id: 'wrangler',
    title: '安裝 Wrangler CLI',
    body: { kind: 'demo', render: WranglerInstallDemo, bare: true },
  },
  {
    id: 'enable',
    title: '啟用 D1、R2 服務',
    body: { kind: 'demo', render: EnableServicesDemo, bare: true },
  },
  {
    id: 'prompt-db',
    title: '建立第一個有資料庫的應用程式',
    body: { kind: 'demo', render: DbPromptDemo, bare: true },
  },

  /* ── 第五站：加上登入並部署 ───────────────────────────── */

  {
    id: 'ch-login',
    title: '第五站',
    body: {
      kind: 'title',
      kicker: '第五站',
      heading: '加上登入並部署',
      lead: [
        '用自己的 Google 帳號申請一組 Client ID，請 AI 加上「用 Google 登入」，最後放上 Cloudflare。',
        'Google 的設定步驟比較多，跟著截圖一步一步來 🙋',
      ],
      image: STICKERS['login-pass'],
    },
  },
  {
    id: 'auth-next',
    title: '關於登入驗證',
    body: { kind: 'demo', render: AuthFlowNextDemo, bare: true },
  },
  {
    id: 'gcp',
    title: '申請 Google 登入用的 Client ID',
    body: { kind: 'demo', render: GcpSetupDemo, bare: true },
  },
  {
    id: 'prompt-auth',
    title: '請 AI 加入登入功能',
    body: { kind: 'demo', render: AuthPromptDemo, bare: true },
  },
  {
    id: 'origins',
    title: '提醒：授權網域',
    body: { kind: 'demo', render: OriginsDemo, bare: true },
  },
  {
    id: 'deploy-env',
    title: '實際部署，加入環境變數',
    body: { kind: 'demo', render: DeployEnvDemo, bare: true },
  },

  /* ── 收尾 ─────────────────────────────────────────────── */

  {
    id: 'recap',
    title: '重點回顧',
    body: {
      kind: 'points',
      heading: '今天帶回家的六件事',
      items: [
        {
          text: '一個網站有四個角色：前端、後端、伺服器、資料庫',
          note: '程式碼放著不會自己動，Cloudflare 就是幫你把它們跑起來的地方',
          accent: 'blue',
        },
        {
          text: 'Pages 放網站、Worker 做事、D1 存資料、R2 放檔案',
          note: '大部分都有免費額度；R2 開通要綁卡，是選做',
          accent: 'teal',
        },
        {
          text: '跟 AI 講清楚「做多大、放哪裡」，它才知道要用哪幾樣',
          note: '提示詞產生器已經把 Vite、Vue、Wrangler 和版本都寫進去了',
          accent: 'violet',
        },
        {
          text: '登入是先證明「你是誰」，Worker 檢查過才去 D1 拿資料',
          note: '個人帳號選「外部」，誰能用由 Worker 的允許名單決定',
          accent: 'acid',
        },
        {
          text: '授權來源要填本機網址，也要填部署後的 workers.dev 網址',
          note: 'http://localhost 和 http://localhost:5173 都加；結尾不要有 /',
          accent: 'amber',
        },
        {
          text: '部署後加上 GOOGLE_CLIENT_ID 變數，再重新部署一次',
          note: '存檔不會自己重新部署：重試組建，或推一個新的 commit',
          accent: 'coral',
        },
      ],
    },
  },
];
