import { useState, type ReactNode } from 'react';
import { LABEL, TONE_CARD, TONE_SOLID } from '../shared/kit';
import {
  CheckMark,
  CopyButton,
  CopyRow,
  CrossMark,
  PointHere,
  Sticker,
  StickerDisc,
  TermBadge,
  TermOut,
  TermWindow,
} from '../shared/kit-ui';
import { ShotCarousel, type Img, type Phase, type Shot } from '../shared/shot-carousel';
import type { StickerName } from '../shared/stickers';
import d1Dashboard from './images/d1-dashboard.webp';
import r2Subscribe from './images/r2-subscribe.webp';
import r2Buckets from './images/r2-buckets.webp';
import gcp01 from './images/gcp-01-new-project.webp';
import gcp02 from './images/gcp-02-notify-select.webp';
import gcp03 from './images/gcp-03-menu-oauth.webp';
import gcp04 from './images/gcp-04-overview-start.webp';
import gcp05 from './images/gcp-05-app-info.webp';
import gcp06 from './images/gcp-06-audience-external.webp';
import gcp07 from './images/gcp-07-contact.webp';
import gcp08 from './images/gcp-08-finish.webp';
import gcp09 from './images/gcp-09-overview-done.webp';
import gcp10 from './images/gcp-10-audience-page.webp';
import gcp13 from './images/gcp-13-app-type.webp';
import gcp14 from './images/gcp-14-origins.webp';
import gcp15 from './images/gcp-15-create-button.webp';
import gcp16 from './images/gcp-16-client-created.webp';
import gcp19 from './images/gcp-19-add-workers-origin.webp';
import workerSettings from './images/worker-settings-top.webp';
import buildVariables from './images/build-variables-table.webp';
import deploy3 from './images/deploy-3.webp';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 跟著截圖在後台點的三頁
 *
 *   EnableServicesDemo  啟用 D1、R2 服務（第 29 頁）
 *   GcpSetupDemo        申請 Google 登入用的 Client ID（第 33 頁）
 *   DeployEnvDemo       實際部署，加入環境變數（第 36 頁）
 *
 * 三頁都是 bare 的 demo，根容器 `h-[800px] w-full max-w-[1820px]`，不會捲動。
 * 截圖輪播用 ../shared/shot-carousel.tsx 的 ShotCarousel（一步可以是截圖或示意畫面，
 * 縮圖可以分段）。方向鍵留給翻投影片，輪播只用按鈕與縮圖。
 *
 * ──────────────────────────────────────────────────────────────
 * 來源與改動（2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 來源是六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 demos-console.tsx
 * （第 8、13、16 頁），這裡改的是：
 *   - 樣式：貼紙風 → technical-editorial。pop 色、硬邊陰影、border-3、HexBadge、
 *     歪貼全部拿掉；選中的頁籤用 TONE_CARD（6px 左粗條）；示意畫面裡的深底錯誤碼
 *     （來源是 bg-line，這裡會掉到 1.9:1）改成 kit-ui 的 TermWindow。
 *   - 用色：整頁收斂成 acid（輪播、選中、手指貼）＋ amber（輪播的 💡 提示）；
 *     第 36 頁另外用 danger 表示「失敗／不是這個」，那是語意色，不拿來裝飾。
 *   - 學員是一般個人：「做公司的小工具」→「做自己的小工具」；
 *     「在 Codex 的畫面上」→「在 Codex 或 Claude Code 的畫面上」；「跟上週一樣」→「跟剛剛一樣」。
 *   - 第 33 頁整組換成 2026-12-13 用個人帳號重拍的截圖（舊圖拍到 hexschool.com 機構、
 *     公司的專案清單與「內部」，對外課程不能用）。步驟依新截圖重排成
 *     A 建立專案（2）／B 設定 Google 驗證平台（6）／C 建立 Client ID（5）／補充（1）。
 *     標記座標是用新截圖量的（box 單位 %，以整張圖為 100%）。
 *     目標對象從「內部」改成「外部」；提醒列換成三顆：自己的 Google 帳號／外部／不用 secret。
 *   - 第 36 頁的變數換成這門課的兩個：GOOGLE_CLIENT_ID 與 ALLOWED_EMAILS（允許名單）。
 *     最後一步「回 Google 加正式網址」換成 gcp-19（來源的 gcp-12-origins-js 已經不在了）。
 *   - 沒有 macOS 專屬的內容（三頁都在瀏覽器裡操作），所以這三頁不放 Mac／Windows 切換。
 *
 * ──────────────────────────────────────────────────────────────
 * 查證（2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * - D1 免費方案：一個帳號 10 個資料庫、每個 500 MB（developers.cloudflare.com/d1/platform/limits/）。
 *   截圖右邊也是「資料庫總計 0 / 10」。
 * - R2：每月 10 GB 免費、下載（egress）不收費（developers.cloudflare.com/r2/pricing/）；
 *   要先「訂閱」R2（r2/get-started）。付款方式 Cloudflare 收信用卡、PayPal、Apple Pay、
 *   Google Pay 等（developers.cloudflare.com/billing/），畫面上照課綱寫「信用卡或 PayPal」。
 * - Google（support.google.com/cloud/answer/15549945，Manage App Audience）：
 *   「內部」只開放給屬於 Google Cloud 機構的專案，個人帳號只能選「外部」；
 *   外部＋「測試」狀態本來只有測試使用者能登入，但只要求名字、email、大頭貼
 *   （openid／email／profile）或用 Sign in with Google 時「不需要在測試使用者名單上」。
 *   另外有一種「個人」使用者類型：只有建立者本人能登入、選了不能改 → 叫學員不要選。
 * - 授權來源：http://localhost 與 http://localhost:5173 兩個都要加（Google GIS 文件）；
 *   設定要 5 分鐘到幾小時才生效（截圖上的原字）。
 * - 2025 年中以後建立的用戶端，密鑰只在建立時的對話框顯示一次（gcp-16 的黃色警告）。
 * - Wrangler 部署時預設不保留後台上設的一般變數（keep_vars，Wrangler 設定文件），
 *   所以兩個變數都加在「組建」的「變數和祕密」，由組建時 AI 寫好的設定交給 Worker；
 *   最上面那個執行階段的「變數與機密」這次不用。
 *
 * ──────────────────────────────────────────────────────────────
 * 待講師實測
 * ──────────────────────────────────────────────────────────────
 * - ⚠ 第 33 頁最關鍵的一點：app 留在「測試」、不加測試使用者，用一個**不在名單上**的 Gmail
 *   從 localhost:5173 和 workers.dev 各登入一次，確認不會被擋。官方說明說不會擋，
 *   但 gcp-16 的對話框寫「只有測試使用者具備 OAuth 存取權限」、gcp-06／gcp-10 也這樣寫，
 *   所以畫面上把「萬一被擋就加進測試使用者」放成最後一步補充。
 * - 個人帳號第一次進 Google Cloud 的條款對話框、「不用綁信用卡」（官方只說帳單帳戶是「建議」）。
 * - gcp-15 的「讓 AI 代理使用這個用戶端」是什麼沒查，畫面上只說不用勾（預設就是沒勾）。
 * - 第 36 頁整條「第一次組建失敗 → 補組建變數 → 重試組建」沒在真的 Workers Builds 跑過；
 *   「Retry build」的中文選單字樣沒查到（示意畫面，提示寫「以畫面為準」）。
 * - ALLOWED_EMAILS 放「組建」變數的前提：提示詞（demos-prompt）叫 AI 用 vite-plugin v1 的
 *   `cloudflare({ config: { vars } })` 把它交給 Worker、不放進前端的 define。
 *   如果提示詞改成別的接法，第 36 頁第 3、4 步要跟著改。
 * - 中文後台上 D1 在左邊選單的確切位置沒查到，一律寫「有 D1 字樣的那一項」。
 * ══════════════════════════════════════════════════════════════ */

/* ── 圖片：src ＋ 原始尺寸（px） ─────────────────────────── */

const IMG = {
  d1: { src: d1Dashboard, w: 1800, h: 766 },
  r2Subscribe: { src: r2Subscribe, w: 1800, h: 869 },
  r2Buckets: { src: r2Buckets, w: 1800, h: 504 },
  gcp01: { src: gcp01, w: 1568, h: 681 },
  gcp02: { src: gcp02, w: 804, h: 392 },
  gcp03: { src: gcp03, w: 888, h: 868 },
  gcp04: { src: gcp04, w: 1568, h: 653 },
  gcp05: { src: gcp05, w: 1232, h: 965 },
  gcp06: { src: gcp06, w: 1396, h: 868 },
  gcp07: { src: gcp07, w: 1412, h: 840 },
  gcp08: { src: gcp08, w: 1503, h: 812 },
  gcp09: { src: gcp09, w: 1568, h: 379 },
  gcp10: { src: gcp10, w: 1120, h: 1091 },
  gcp13: { src: gcp13, w: 1140, h: 762 },
  gcp14: { src: gcp14, w: 1008, h: 1197 },
  gcp15: { src: gcp15, w: 1140, h: 634 },
  gcp16: { src: gcp16, w: 1008, h: 1185 },
  gcp19: { src: gcp19, w: 1039, h: 1148 },
  workerSettings: { src: workerSettings, w: 1360, h: 374 },
  buildVariables: { src: buildVariables, w: 1800, h: 609 },
  deploy3: { src: deploy3, w: 1800, h: 1257 },
} satisfies Record<string, Img>;

/* ── 小零件 ─────────────────────────────────────────────── */

/** 不要從中間折行的一小段（按鈕上的字、網址） */
function Nw({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

/** 句子裡的一小段程式字 */
function Mono({ children }: { children: string }) {
  return (
    <code className="rounded-md bg-ink-soft px-1.5 font-mono text-[19px] break-all text-paper [font-variant-ligatures:none]">
      {children}
    </code>
  );
}

/** 右欄底部的虛線小卡：一張貼紙 ＋ 一兩句話 */
function SideNote({ sticker, children }: { sticker: StickerName; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-dashed border-line bg-ink-soft px-5 py-4">
      <Sticker name={sticker} size={84} alt="" />
      <p className="text-[19px] leading-relaxed text-paper">{children}</p>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * EnableServicesDemo — 啟用 D1、R2 服務
 *
 * 上面兩個頁籤：D1 必做、R2 選做（要綁付款方式）。下面是那個服務的截圖輪播。
 * D1 只有一張截圖，所以同一張圖走四步、每一步框不同的地方（縮圖底下的短字分辨）。
 * 標記座標沿用來源（同一批圖，md5 相同）。
 *
 * 浮水印在根容器右上角：R2 頁籤的「選做」與「要綁信用卡或 PayPal」都放在名字旁邊，頁籤右半邊留空。
 * 頁籤是按鈕，上面不放 emoji（講師 2026-12-14）。
 * 高度：頁籤 96 ＋ 20 ＋ 輪播 684（大圖區 584 ＋ 16 ＋ 縮圖 84）。
 * ══════════════════════════════════════════════════════════════ */

const D1_SHOTS: Shot[] = [
  {
    img: IMG.d1,
    thumb: '找到 D1',
    title: '打開 D1 的頁面',
    text: '登入 Cloudflare，在左邊選單點有「D1」字樣的那一項（在跟儲存、資料庫有關的那一區）。看到這一頁，D1 就能用了。',
    tip: '選單上的字可能跟別人的不太一樣，認「D1」兩個字就對了',
    marks: [{ box: [1.2, 3.7, 12.7, 7.4], label: '看到這頁就對了', at: 'right' }],
  },
  {
    img: IMG.d1,
    thumb: '不用按建立',
    title: '「建立資料庫」今天不用按',
    text: (
      <>
        資料庫叫什麼、怎麼接上網站，等一下都交給 AI 用 <b>Wrangler</b>（Cloudflare 的指令工具）處理。你只要確認 D1 打得開。
      </>
    ),
    marks: [{ box: [89.2, 3, 9.3, 8.5], label: '今天不用按' }],
  },
  {
    img: IMG.d1,
    thumb: 'AI 會跑的指令',
    title: 'AI 會跑的就是這一行',
    text: (
      <>
        <Mono>wrangler d1 create</Mono> 的意思是「幫我建一個 D1 資料庫」，後面的 my-db-name 會換成你的資料庫名字。等一下在 Codex
        或 Claude Code 的畫面上，就會看到它跑這一行。
      </>
    ),
    marks: [{ box: [22.5, 76, 24.1, 8.4], label: 'AI 會跑這行', at: 'right' }],
  },
  {
    img: IMG.d1,
    thumb: '最多 10 個',
    title: '免費方案可以建 10 個',
    text: '右邊的「資料庫總計 0 / 10」：免費方案一個帳號最多 10 個資料庫，每個可以放 500 MB，做自己的小工具很夠用。',
    tip: '建太多個的話，請 AI 刪掉沒用的',
    marks: [{ box: [69.6, 29.8, 29, 8.4], label: '最多 10 個' }],
  },
];

const R2_SHOTS: Shot[] = [
  {
    img: IMG.r2Subscribe,
    thumb: '訂閱 R2',
    title: '先「訂閱」R2',
    text: (
      <>
        R2 第一次用要先訂閱：
        <br />
        左邊選單找到 R2，按右上的藍色按鈕
        <br />
        <Nw>「新增 R2 訂閱至我的帳戶」</Nw>
        <br />
        接著會請你綁信用卡或 PayPal。
      </>
    ),
    tip: '今天不強制！沒綁也沒關係，今天的網站用 D1 就做得出來',
    marks: [{ box: [52.9, 2.2, 45.4, 7.6], label: '這裡會請你綁付款方式' }],
  },
  {
    img: IMG.r2Subscribe,
    thumb: '免費額度',
    title: '綁了也不代表要付錢',
    text: '左邊是每月的免費額度：存 10 GB 免費，上傳、讀取各有免費次數，下載流量不收費。用量沒超過，帳單就是 $0。',
    tip: '只有超過免費額度的部分才會收費',
    marks: [
      { box: [2, 19.9, 46, 43.4], label: '每月免費額度', at: 'right' },
      { box: [2, 80.6, 46, 5], label: '現在要付 $0', at: 'right' },
    ],
  },
  {
    img: IMG.r2Buckets,
    thumb: '開好了',
    title: '看到這頁，R2 就開好了',
    text: (
      <>
        放檔案用的「<b>貯體</b>」（bucket，像一個大資料夾）也請 AI 用 Wrangler 建。建好會出現在列表裡，例如 <Nw>todo-images</Nw>。
      </>
    ),
    tip: '貯體沒有改名的功能，名字先想好',
    marks: [
      { box: [90.9, 3, 8.3, 12.9], label: '今天不用按' },
      { box: [1, 58.7, 67.3, 13.1], label: 'AI 建好會出現在這裡' },
    ],
  },
];

type ServiceId = 'd1' | 'r2';

const SERVICES: {
  id: ServiceId;
  sticker: StickerName;
  name: string;
  sub: string;
  must: boolean;
  shots: Shot[];
}[] = [
  { id: 'd1', sticker: 'database', name: 'D1 資料庫', sub: '存資料的地方，今天一定要開', must: true, shots: D1_SHOTS },
  { id: 'r2', sticker: 'r2-bucket', name: 'R2 物件儲存', sub: '放照片、檔案的地方', must: false, shots: R2_SHOTS },
];

export function EnableServicesDemo() {
  const [serviceId, setServiceId] = useState<ServiceId>('d1');
  const [index, setIndex] = useState(0);
  const service = SERVICES.find((item) => item.id === serviceId) ?? SERVICES[0];

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5 pt-2">
      {/* 上：兩個服務。選中＝淡底＋6px 左粗條；沒選中的也留 6px 左邊，切換時字才不會跳 */}
      <div className="grid h-[96px] shrink-0 grid-cols-2 gap-6">
        {SERVICES.map((item) => {
          const on = item.id === serviceId;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setServiceId(item.id);
                setIndex(0);
              }}
              className={`flex items-center gap-4 rounded-2xl px-5 text-left transition-colors duration-200 ${
                on ? TONE_CARD.acid : 'border border-l-[6px] border-line bg-panel hover:bg-panel-lift'
              }`}
            >
              <StickerDisc name={item.sticker} size={68} />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="flex items-center gap-3">
                  <span className="font-display text-[30px] leading-tight font-semibold text-paper">{item.name}</span>
                  <span
                    className={`rounded-full border px-3 text-[17px] leading-[30px] font-bold ${
                      item.must ? TONE_SOLID.acid : 'border-line bg-panel text-paper'
                    }`}
                  >
                    {item.must ? '必做' : '選做'}
                  </span>
                </span>
                <span className="flex items-center gap-3 text-[19px] text-muted">
                  {item.sub}
                  {!item.must && (
                    <span className="rounded-full border border-line bg-ink-soft px-3 text-[17px] leading-[28px] font-semibold text-paper">
                      要綁信用卡或 PayPal
                    </span>
                  )}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <ShotCarousel
        id={service.id}
        shots={service.shots}
        index={index}
        onIndex={setIndex}
        panelW={460}
        thumbW={210}
        side={
          <SideNote sticker="wrangler-cli">
            這頁只要<b>打開服務</b>就好，資料庫等一下交給 AI 用 Wrangler 建。
          </SideNote>
        }
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * GcpSetupDemo — 申請 Google 登入用的 Client ID
 *
 * 十四張截圖分四段：A 建立專案、B 設定 Google 驗證平台、C 建立 Client ID、補充（萬一朋友被擋）。
 * 上面一條提醒列整段都在，走到相關的那一步會變成實心。
 *
 * 用詞照新截圖（2026-12-13 個人帳號、中文介面）：新增專案、專案名稱、父項資源「無組織」、
 * 選取專案、API 和服務、OAuth 同意畫面、尚未設定 Google 驗證平台、開始、應用程式資訊、
 * 目標對象、內部／外部、聯絡資訊、我同意《Google API 服務：使用者資料政策》、繼續、建立、
 * 建立 OAuth 用戶端、用戶端、建立用戶端、應用程式類型、網頁應用程式、已授權的 JavaScript 來源、
 * 新增 URI、已授權的重新導向 URI、OAuth 用戶端已建立、用戶端 ID、用戶端密碼、下載 JSON、確定、
 * 發布狀態「測試」、測試使用者、Add users。
 * 截圖裡的 Client ID 與密鑰都是假值、email 是 you@gmail.com。
 * 沒用到的兩張：gcp-12-clients-empty（「用戶端 → 建立用戶端」那條路，寫在第 9 步的提示裡）、
 * gcp-11-add-test-users（新增測試使用者的面板，第 14 步用文字帶過「輸入 Gmail → 儲存」）。
 *
 * 高度：提醒列 64 ＋ 16 ＋ 輪播 720（大圖區 612 ＋ 16 ＋ 分段小標＋縮圖 92）。
 * 右欄最長的一步（第 14 步）步驟卡約 504。
 * ══════════════════════════════════════════════════════════════ */

const GCP_PHASES: Phase[] = [
  { label: 'A 建立專案', count: 2 },
  { label: 'B 設定 Google 驗證平台', count: 6 },
  { label: 'C 建立 Client ID', count: 5 },
  { label: '補充', count: 1 },
];

const GCP_SHOTS: Shot[] = [
  /* ── A 建立專案 ── */
  {
    img: IMG.gcp01,
    title: '新增一個專案',
    text: (
      <>
        用你的 Google 帳號打開 Google Cloud，點上方的專案選單 → <Nw>「新增專案」</Nw>。名稱用英文（例如{' '}
        <Nw>my-cloudflare-site</Nw>
        ），「父項資源」是「無組織」不用改，按「建立」。
      </>
    ),
    tip: '第一次進來會先請你同意服務條款；「免費試用」的廣告不用理，這次不用綁信用卡',
    extra: <CopyRow text="console.cloud.google.com" />,
    marks: [
      { box: [4.6, 41.9, 64.4, 11.2], label: '取英文名字', at: 'right' },
      { box: [4.6, 67.4, 64.4, 11.6], label: '無組織，不用改', at: 'right' },
      { box: [4.6, 88.0, 7.4, 10.6], label: '建立', at: 'right' },
    ],
  },
  {
    img: IMG.gcp02,
    title: '切換到新專案',
    text: '建好之後，右上角的通知會出現「建立專案：my-cloudflare-site」，按「選取專案」切換過去。',
    tip: '上方的專案選單顯示 my-cloudflare-site，就代表切換好了',
    marks: [{ box: [9.2, 54.3, 21.5, 18.4], label: '選取專案', at: 'right' }],
  },

  /* ── B 設定 Google 驗證平台 ── */
  {
    img: IMG.gcp03,
    title: '打開「OAuth 同意畫面」',
    text: '點左上角的選單（☰），在「產品」底下找到「API 和服務」，再點右邊跳出的「OAuth 同意畫面」。',
    tip: (
      <>
        也可以直接打開 <Mono>console.cloud.google.com/auth/overview</Mono>
      </>
    ),
    marks: [
      { box: [0, 39.8, 62.4, 10.3], label: 'API 和服務', at: 'left' },
      { box: [62.2, 65.9, 35.4, 7.8], label: '再點這個', at: 'right' },
    ],
  },
  {
    img: IMG.gcp04,
    title: '按「開始」',
    text: '畫面寫著「尚未設定 Google 驗證平台」，按中間藍色的「開始」。',
    tip: '「Google 驗證平台」（Google Auth Platform）就是 Google 管登入設定的地方',
    marks: [{ box: [58.6, 87.0, 4.6, 7.2], label: '按開始', at: 'right' }],
  },
  {
    img: IMG.gcp05,
    title: '填「應用程式資訊」',
    text: '「應用程式名稱」取一個看得懂的名字（例如「我的 Cloudflare 網站」）；「使用者支援電子郵件」從下拉選單選你自己的 Gmail。按「下一步」。',
    tip: '名字別用 Google、Gmail 這種別人的品牌',
    marks: [
      { box: [8.4, 18.8, 61.7, 21.8], label: '填這兩欄', at: 'right' },
      { box: [8.4, 47.4, 9.6, 6.1], label: '下一步', at: 'right' },
    ],
  },
  {
    img: IMG.gcp06,
    title: '目標對象選「外部」',
    text: (
      <>
        個人帳號沒有「內部」可選（那是給公司、學校這種機構用的），選「外部」，按「下一步」。
        <br />
        說明寫「只有測試使用者可以存取」？照 Google 的說明，只拿名字、email、大頭貼的「用 Google
        登入」不受這個限制；萬一朋友被擋，看最後一步。
      </>
    ),
    tip: '如果你的畫面多一個「個人」，不要選：只有你自己登得進去，選了也改不回來',
    marks: [
      { box: [8.4, 46.8, 61.2, 31.0], label: '選外部', at: 'right' },
      { box: [8.4, 87.0, 9.4, 7.6], label: '下一步', at: 'right' },
    ],
  },
  {
    img: IMG.gcp07,
    title: '填「聯絡資訊」',
    text: '填你自己的 Gmail。這個專案有什麼變動，Google 會寄信到這裡通知你。按「下一步」。',
    marks: [
      { box: [8.4, 41.8, 61.6, 9.6], label: '你的 Gmail', at: 'right' },
      { box: [8.4, 59.6, 9.4, 7.9], label: '下一步', at: 'right' },
    ],
  },
  {
    img: IMG.gcp08,
    title: '勾選同意 → 繼續 → 建立',
    text: '勾選「我同意《Google API 服務：使用者資料政策》」，按「繼續」，最後按左下角的「建立」，Google 驗證平台就設定好了。',
    tip: '「建立」在最下面，別忘了按',
    marks: [
      { box: [8.4, 61.6, 44.0, 7.4], label: '勾選', at: 'right' },
      { box: [8.4, 73.6, 7.6, 8.8], label: '繼續', at: 'right' },
      { box: [2.4, 89.6, 7.4, 9.0], label: '最後按建立', at: 'right' },
    ],
  },

  /* ── C 建立 Client ID ── */
  {
    img: IMG.gcp09,
    title: '按「建立 OAuth 用戶端」',
    text: (
      <>
        回到「OAuth 總覽」，按右邊的「建立 OAuth 用戶端」。<b>Client ID</b>（用戶端 ID）就是在這裡申請的，Google
        靠它認出是哪個網站。
      </>
    ),
    tip: '也可以從左邊選單的「用戶端」→「＋ 建立用戶端」進去，是同一件事',
    marks: [
      { box: [88.6, 47.8, 9.8, 12.0], label: '點這個', at: 'below' },
      { box: [0.6, 52.6, 15.8, 8.8], label: '也可以從這裡', at: 'right' },
    ],
  },
  {
    img: IMG.gcp13,
    title: '類型選「網頁應用程式」',
    text: '「應用程式類型」選「網頁應用程式」，因為我們做的是用瀏覽器打開的網站。',
    marks: [{ box: [5.0, 43.4, 86.4, 9.4], label: '選這個', at: 'right' }],
  },
  {
    img: IMG.gcp14,
    title: '填「已授權的 JavaScript 來源」',
    text: '「名稱」隨意（只有你自己看得到）。在「已授權的 JavaScript 來源」按「＋ 新增 URI」，加上這兩個網址：',
    extra: (
      <div className="flex flex-col gap-2">
        <CopyRow text="http://localhost" />
        <CopyRow text="http://localhost:5173" />
      </div>
    ),
    tip: '結尾不要加 /。部署後的網址，等一下再回來加',
    marks: [
      { box: [3.0, 70.9, 82.0, 13.4], label: '加這兩個', at: 'right' },
      { box: [3.0, 86.9, 16.8, 5.0], label: '按這裡多一格', at: 'right' },
    ],
  },
  {
    img: IMG.gcp15,
    title: '往下捲，按「建立」',
    text: '「已授權的重新導向 URI」不用填，「讓 AI 代理使用這個用戶端」也不用勾。按「建立」。',
    tip: '設定要 5 分鐘到幾小時才生效：等一下登入失敗，先別急著改程式',
    marks: [{ box: [3.0, 85.4, 10.0, 11.0], label: '按建立', at: 'right' }, { box: [3.0, 74.0, 50.0, 7.6] }],
  },
  {
    img: IMG.gcp16,
    title: '複製「用戶端 ID」',
    text: (
      <>
        按用戶端 ID 旁邊的複製鈕，整段存起來（結尾是 <Mono>.apps.googleusercontent.com</Mono>
        ），等一下要用。下面的「用戶端密碼」就是 secret，這次用不到，也不用下載 JSON。
      </>
    ),
    tip: '上面寫「只有測試使用者具備存取權限」？只用名字、email、大頭貼的登入，照 Google 的說明不受限制；萬一朋友被擋，看最後一步',
    marks: [
      { box: [42.4, 30.4, 53.6, 11.6], label: '這就是 Client ID', at: 'below' },
      { box: [87.6, 91.2, 11.2, 5.8], label: '最後按確定', at: 'left' },
    ],
  },

  /* ── 補充：萬一朋友被擋 ── */
  {
    img: IMG.gcp10,
    title: '萬一朋友被擋：加進測試使用者',
    text: '左邊選單「目標對象」：發布狀態是「測試」。照 Google 的說明，只用名字、email、大頭貼登入不受測試名單限制；萬一朋友登入被擋，就在「測試使用者」按「＋ Add users」，輸入他的 Gmail，按「儲存」。',
    tip: '「發布應用程式」不用按。誰能用你的網站，由 Worker 的允許名單決定',
    marks: [
      { box: [2.2, 9.4, 34.0, 19.0], label: '狀態是「測試」', at: 'right' },
      { box: [2.2, 94.2, 15.0, 5.2], label: '加朋友的 Gmail', at: 'right' },
    ],
  },
];

/** 整段都要記得的三件事。steps 是第幾步（0 起算）會亮起來 */
const GCP_REMINDERS: { icon: string; text: string; steps: number[] }[] = [
  { icon: '👤', text: '用自己的 Google 帳號就可以', steps: [0, 1] },
  { icon: '🌐', text: '目標對象選「外部」', steps: [5, 13] },
  { icon: '🔒', text: '這次用不到用戶端密鑰（secret）', steps: [12] },
];

export function GcpSetupDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4 pt-2">
      {/* 上：整段都要記得。膠囊靠左排，右上角（浮水印）留空 */}
      <div className="flex h-[64px] shrink-0 items-center gap-4 rounded-2xl border border-line bg-panel pr-4 pl-3">
        <Sticker name="login-pass" size={48} alt="" />
        <span className={LABEL}>整段都要記得</span>
        {GCP_REMINDERS.map((item) => {
          const on = item.steps.includes(index);
          return (
            <span
              key={item.text}
              className={`flex h-11 items-center gap-2 rounded-full border px-4 text-[19px] font-semibold transition-colors duration-200 ${
                on ? TONE_SOLID.acid : 'border-line bg-ink-soft text-paper'
              }`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.text}
            </span>
          );
        })}
      </div>

      <ShotCarousel id="gcp" shots={GCP_SHOTS} index={index} onIndex={setIndex} phases={GCP_PHASES} panelW={500} thumbH={60} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * DeployEnvDemo — 實際部署，加入環境變數
 *
 * 六步：部署（跟第三站一樣）→ 第一次失敗（示意）→ 設定頁最上面那個「不是這個」
 * → 組建的「變數和祕密」加兩個變數 → 重新部署（示意）→ 回 Google 加正式網址。
 * 第 2、5 步是手繪的示意畫面：截圖拍不到「第一次失敗」的兩種樣子，重試組建的中文選單字樣也沒查到。
 *
 * 兩個名字很像的地方，照截圖原字：
 *   設定最上面「變數與機密」＝ 執行階段（網站開著的時候）用的 ← 這次不用
 *   設定往下「組建」→「變數和祕密」＝ 組建（打包網站）那一段用的 ← 兩個變數都加在這裡
 * ALLOWED_EMAILS 是 Worker 在網站開著時拿來比對的名單（只給 Worker，不放進前端），
 * 但它跟 GOOGLE_CLIENT_ID 一樣是組建時交給 Worker 的，所以一樣加在「組建」那張表。
 *
 * 高度：輪播 800（大圖區 668 ＋ 16 ＋ 分段小標＋縮圖 116）。
 * 右欄最長的是第 4 步：步驟卡約 624 ＋ 20 ＋ 底部小卡 118 ≈ 762。
 * ══════════════════════════════════════════════════════════════ */

/** 一種結果的小標：實心號碼 ＋ 一句話 */
function OutcomeLabel({ n, text }: { n: string; text: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-danger bg-danger font-display text-[17px] font-bold text-on-accent">
        {n}
      </span>
      <span className="text-[19px] font-semibold text-paper">{text}</span>
    </span>
  );
}

/** 示意畫面裡的「Workers 和 Pages › my-app」麵包屑 */
function Crumb() {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line-soft bg-ink-soft px-5 text-[18px] text-muted">
      Workers 和 Pages <span aria-hidden="true">›</span> <span className="font-semibold text-paper">my-app</span>
    </div>
  );
}

/**
 * 示意：第一次部署會失敗 —— 兩種樣子，同一個原因。
 *
 * 提示詞叫 AI「npm run build 讀不到 Client ID 就報錯」，照做的話組建直接失敗；
 * AI 沒照做的話，網站會上線，但 Google 登入不會動（ALLOWED_EMAILS 沒值時則是登入了也被擋）。
 * 兩種都畫出來，免得學員只認得其中一種。錯誤訊息放在 TermWindow（深色底板只放亮色字）。
 */
function FirstDeployFailMock() {
  return (
    <div className="flex w-[1120px] flex-col gap-5">
      <div className="grid grid-cols-2 gap-5">
        {/* 結果一：組建失敗 */}
        <div className="flex flex-col gap-3">
          <OutcomeLabel n="1" text="AI 照提示詞做：組建直接失敗" />
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
            <Crumb />
            <div className="flex flex-1 flex-col justify-center gap-3 px-6 py-5">
              <span className="self-start rounded-full border border-danger bg-danger px-4 py-1 text-[19px] font-semibold text-on-accent">
                ⚠ 最新的組建失敗
              </span>
              <TermWindow os="mac" title="組建紀錄" bodyClassName="py-3">
                <TermOut>
                  <TermBadge tone="danger">✗ 失敗</TermBadge> npm run build
                </TermOut>
                <TermOut>Error: 沒有設定 GOOGLE_CLIENT_ID</TermOut>
              </TermWindow>
            </div>
          </div>
        </div>

        {/* 結果二：上線了，登入不會動 */}
        <div className="flex flex-col gap-3">
          <OutcomeLabel n="2" text="AI 沒照做：網站打得開，登入不會動" />
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
            <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-line-soft bg-ink-soft px-5">
              <span className="size-3.5 rounded-full border border-line bg-panel" />
              <span className="size-3.5 rounded-full border border-line bg-panel" />
              <span className="size-3.5 rounded-full border border-line bg-panel" />
              <span className="ml-2 truncate font-mono text-[17px] text-paper">my-app.你的子網域.workers.dev</span>
            </div>
            <div className="flex flex-1 items-center gap-4 px-6 py-5">
              <Sticker name="frontend-web" size={72} alt="" />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="relative flex h-12 items-center gap-2.5 self-start rounded-full border border-line bg-panel pr-8 pl-2.5 text-[19px] font-semibold text-paper">
                  <span className="grid size-8 place-items-center rounded-full border border-line font-display text-[17px] font-bold">
                    G
                  </span>
                  用 Google 登入
                  <span className="absolute -top-3 -right-3 grid size-8 place-items-center rounded-full border border-danger bg-danger text-on-accent">
                    <CrossMark size={16} />
                  </span>
                </span>
                <span className="text-[18px] text-muted">按了沒反應、跳出錯誤，或說你沒有權限</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <ChainCard art={<Sticker name="local-folder" size={60} alt="" />} title="你的電腦" sub=".env 裡有 Client ID 和名單" ok />
        <ChainArrow label="推上去" />
        <ChainCard art={<span className="text-[40px] leading-none">🐙</span>} title="GitHub" sub=".env 不會跟著上去" />
        <ChainArrow label="組建" />
        <ChainCard art={<Sticker name="cf-cloud" size={60} alt="" />} title="Cloudflare" sub="組建時拿不到" />
      </div>

      <p className="text-center text-[18px] text-muted">兩種樣子，同一個原因：Cloudflare 還不知道你的 Client ID 和允許名單</p>
    </div>
  );
}

/** 鏈上的一格。✓ 用中性深色實心圓、✗ 用 danger，不另外多開一支強調色 */
function ChainCard({ art, title, sub, ok = false }: { art: ReactNode; title: string; sub: string; ok?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-panel px-4 py-3">
      <span className="grid size-16 shrink-0 place-items-center">{art}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-[22px] font-semibold text-paper">{title}</span>
        <span className="text-[18px] leading-snug text-muted">{sub}</span>
      </span>
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full border text-on-accent ${
          ok ? 'border-paper bg-paper' : 'border-danger bg-danger'
        }`}
      >
        {ok ? <CheckMark size={18} /> : <CrossMark size={18} />}
      </span>
    </div>
  );
}

function ChainArrow({ label }: { label: string }) {
  return (
    <span className="flex flex-col items-center text-[16px] font-semibold text-muted">
      {label}
      <span className="font-display text-[30px] leading-none text-paper">→</span>
    </span>
  );
}

const RETRY_ASK = '幫我推一個新的 commit 到 GitHub，讓 Cloudflare 重新部署';
/** 分頁名稱照 worker-settings-top 截圖 */
const WORKER_TABS = ['概觀', '指標', '部署', '繫結', 'Observability', '網域', '設定'];

/** 示意：到「部署」分頁重試最新那一次組建 */
function RetryBuildMock() {
  return (
    <div className="flex w-[1060px] flex-col gap-5">
      <div className="overflow-hidden rounded-2xl border border-line bg-panel">
        <Crumb />
        <div className="flex items-center gap-1 border-b border-line-soft bg-ink-soft px-4 py-2.5">
          {WORKER_TABS.map((tab) => (
            <span
              key={tab}
              className={
                tab === '部署'
                  ? 'rounded-lg border border-line bg-panel px-3 text-[18px] leading-[30px] font-semibold text-paper'
                  : 'border border-transparent px-3 text-[18px] leading-[30px] text-muted'
              }
            >
              {tab}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-2 px-6 pt-4 pb-5">
          <span className={LABEL}>組建紀錄</span>
          <div className="flex h-14 items-center gap-4 rounded-xl border border-line px-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-danger bg-danger text-on-accent">
              <CrossMark size={16} />
            </span>
            <span className="text-[19px] font-semibold text-paper">加上 Google 登入</span>
            <span className="font-mono text-[17px] text-muted">main</span>
            <span className="ml-auto text-[17px] text-muted">3 分鐘前</span>
            <span className="grid h-9 w-11 place-items-center rounded-lg border border-line bg-panel-lift text-[20px] font-bold text-paper">
              ⋯
            </span>
          </div>
          {/* 「⋯」打開的選單 */}
          <div className="flex justify-end">
            <div className="w-[340px] rounded-xl border border-line bg-panel p-2">
              <div className="relative rounded-lg border-[4px] border-dashed border-acid px-3 py-1.5 text-[19px] font-semibold text-paper">
                Retry build（重試組建）
                <span className="absolute top-1/2 right-full mr-3 -translate-y-1/2 whitespace-nowrap">
                  <PointHere label="點這個" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-panel px-5 py-3.5">
        <Sticker name="codex-mode" size={60} alt="" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={LABEL}>或者，跟 Codex 或 Claude Code 說</span>
          <span className="text-[20px] font-semibold text-paper">「{RETRY_ASK}」</span>
        </span>
        <CopyButton text={RETRY_ASK} />
      </div>
    </div>
  );
}

const DEPLOY_PHASES: Phase[] = [
  { label: 'A 先部署', count: 2 },
  { label: 'B 補上變數', count: 3 },
  { label: 'C 加正式網址', count: 1 },
];

const DEPLOY_SHOTS: Shot[] = [
  {
    img: IMG.deploy3,
    thumb: '部署',
    title: '部署，跟剛剛一樣',
    text: '「Workers 和 Pages」→「建立應用程式」→ 連 GitHub、選這次的專案。組建命令和部署命令照 AI 告訴你的填，按「部署」。',
    tip: '專案名稱要跟 wrangler.jsonc 裡的 name 一模一樣，不然組建會失敗',
    marks: [
      { box: [21.7, 33.6, 54.8, 6.4], label: '跟 wrangler.jsonc 的 name 一樣', at: 'right' },
      { box: [21.6, 43, 55, 23.7], label: '照 AI 給的填', at: 'right' },
    ],
  },
  {
    mock: <FirstDeployFailMock />,
    icon: '🚧',
    thumb: '示意：第一次失敗',
    title: '第一次部署會失敗，正常的',
    text: (
      <>
        組建失敗，或網站打得開、登入卻不會動，都是同一個原因：Client ID 和允許名單寫在你電腦裡的 <Mono>.env</Mono>
        （放設定值的小檔案），它不會推上 GitHub，Cloudflare 組建時拿不到。
      </>
    ),
    tip: '「我電腦上明明可以」—— 上線才壞，常常就是少了這種設定',
  },
  {
    img: IMG.workerSettings,
    thumb: '設定',
    title: '進到這個 Worker 的「設定」',
    text: '回到 Cloudflare，點進這個 Worker，切到「設定」。最上面的「變數與機密」是執行階段的區塊，這次不加在這裡，請一直往下捲。',
    tip: '兩個名字很像：要找的是「組建」底下的「變數和祕密」',
    marks: [
      { box: [34.3, 21.9, 5.2, 13.4], label: '設定', at: 'right' },
      { box: [12, 47.6, 86.7, 45.2], label: '不是這個', wrong: true },
    ],
  },
  {
    img: IMG.buildVariables,
    thumb: '變數和祕密',
    title: '在「組建」加兩個變數',
    text: (
      <>
        往下捲到「組建」的「變數和祕密」，按「新增」加這兩個，類型都選「變數」。<b>ALLOWED_EMAILS</b> 填可以登入的
        email（多個用逗號隔開），只給 Worker 檢查用，不會放進前端。
      </>
    ),
    extra: (
      <div className="flex flex-col gap-1.5">
        <CopyRow text="GOOGLE_CLIENT_ID" />
        <p className="pl-1 text-[17px] text-muted">值：貼上你的 Client ID</p>
        <CopyRow text="ALLOWED_EMAILS" />
        <p className="pl-1 text-[17px] text-muted">
          值：<code className="font-mono text-paper [font-variant-ligatures:none]">you@gmail.com,friend@gmail.com</code>
        </p>
      </div>
    ),
    tip: '兩個都不是密碼，用「變數」就好；截圖是講師的範例',
    marks: [
      { box: [2.2, 5.6, 8.8, 9] },
      { box: [90.4, 5.4, 6.4, 8.4], label: '按「新增」' },
      { box: [1.6, 71.9, 67.2, 13.1], label: '加好會長這樣', at: 'right' },
    ],
  },
  {
    mock: <RetryBuildMock />,
    icon: '🔁',
    thumb: '示意：重新部署',
    title: '重新部署一次',
    text: '存好變數不會自己重新部署。到「部署」分頁找組建紀錄，在最新那一筆的「⋯」選單按重試組建；或請 AI 再推一個 commit（存檔紀錄）上 GitHub。',
    tip: '等組建跑完、全部打勾，再重新整理網站。選單上的字以畫面為準',
  },
  {
    img: IMG.gcp19,
    thumb: '加正式網址',
    title: '到 Google 加上正式網址',
    text: (
      <>
        回到 Google Cloud 的「用戶端」，點剛剛那個用戶端，在「已授權的 JavaScript 來源」按<Nw>「＋ 新增 URI」</Nw>
        ，貼上部署後的網址（結尾不要 /），按「儲存」。等幾分鐘，再登入一次 🎉
      </>
    ),
    extra: (
      <p className="rounded-xl border border-line bg-ink-soft px-3 py-1.5 font-mono text-[18px] break-all text-paper [font-variant-ligatures:none]">
        https://專案名稱.你的子網域.workers.dev
      </p>
    ),
    tip: '改完要等 5 分鐘到幾小時才生效，先別急著改程式',
    marks: [
      { box: [7.2, 30.4, 82.0, 6.6], label: '加上 workers.dev 網址', at: 'right' },
      { box: [7.2, 93.6, 9.8, 6.0], label: '最後按儲存', at: 'right' },
    ],
  },
];

export function DeployEnvDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col pt-2">
      <ShotCarousel
        id="deploy"
        shots={DEPLOY_SHOTS}
        index={index}
        onIndex={setIndex}
        phases={DEPLOY_PHASES}
        panelW={480}
        side={
          <SideNote sticker="rocket-launch">
            改<b>程式</b> → 推上 GitHub，自動部署。
            <br />改<b>變數</b> → 要自己重新部署一次。
          </SideNote>
        }
      />
    </div>
  );
}
