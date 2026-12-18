import { useEffect, useState, type ReactNode } from 'react';
import { BTN_GHOST, LABEL, TONE_CARD, TONE_SOLID, useCopy } from '../shared/kit';
import { CheckMark, CrossMark, HexNum, Sticker } from '../shared/kit-ui';
import { setAnswers, useAnswers, type DataMode, type PromptAnswers } from './prompt-store';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 兩頁提示詞產生器
 *
 *   DbPromptDemo    第 30 頁  建立第一個有資料庫的應用程式（問三題）
 *   AuthPromptDemo  第 34 頁  請 AI 加入登入功能（接著第 30 頁的答案，再貼 Client ID）
 *
 * 左邊問題、右邊提示詞：畫面上看到的字 ＝ 複製出去的字，改到哪一行就亮哪一行。
 * 兩頁的答案放在 prompt-store.ts（sessionStorage），翻頁、重新整理都還在。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源
 * ──────────────────────────────────────────────────────────────
 * 六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 demos-prompt.tsx（第 10、14 頁，
 * 2026-10-13）。那份提示詞是照〈第二堂〉現場示範專案 group-order 寫的，技術要求的出處
 * 都寫在原檔的檔頭：@cloudflare/vite-plugin 讓前後端同一個網址、d1 create 要加 --binding
 * 才會寫進 wrangler.jsonc、migrations 要 --remote、R2 bucket 的命名、Workers Builds 的
 * 組建／部署命令、.env 與 .wrangler 不進 git、GIS 按鈕 popup 只要 client_id、jose 驗 token、
 * Referrer-Policy 只加在本機、授權來源兩筆 localhost 結尾不加 /。這些全部保留。
 *
 * ──────────────────────────────────────────────────────────────
 * 相對來源改了什麼（查證日 2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * - ⚠ P0 vite-plugin 寫死第 1 版：stack 那一行改成 `npm i -D @cloudflare/vite-plugin@1`。
 *   @cloudflare/vite-plugin 2.x 在 2026-12-08 變成 npm 的 latest：v2 不讀 wrangler.jsonc、
 *   改讀 cloudflare.config.ts，官方文件也寫明 Wrangler 不能部署 v2 組建出來的東西（要改用
 *   cf CLI）。這兩頁從 `d1 create --binding` 寫進 wrangler.jsonc、`cloudflare()` 的
 *   `config.vars`，到 Workers Builds 的部署命令 `npx wrangler deploy` 全是 v1 的做法，
 *   AI 照預設裝到 v2 整條流程就斷。提示詞順便附上理由，免得 AI「好心」幫你升級。
 *   v1 仍在維護（1.72.2，2026-12-11）。Wrangler 4.173.1 需要 Node ≥ 22.19.0（課前裝的
 *   Node.js 26 LTS 可以）。
 * - 對象換成一般個人：「給公司同事用」→「給自己和朋友用」、「所有同事」→「所有登入的人」；
 *   點子的「公司書櫃借閱／報帳收據夾／活動照片牆」→「共享書櫃借閱／發票收據夾／聚會照片牆」；
 *   GitHub 改建 private repository（.env 雖然排除了，專案名稱、Worker 網址、程式還是會公開）。
 * - 「貼給 ChatGPT 桌面版的 Codex」→「貼給 Codex 或 Claude Code」，並註明要能在電腦上執行
 *   指令的 AI；聊天視窗版的 ChatGPT、Claude 不能執行指令，貼了也做不出來。
 * - 登入改成個人 Google 帳號：GCP 的目標對象只能選「外部」，Google 不會替你擋陌生帳號，
 *   Worker 的檢查變成唯一一道鎖。所以：
 *   · 首句「只讓 @hexschool.com 的公司帳號使用」→「只讓允許名單上的 Google 帳號使用」
 *   · 拿掉 hd 檢查（個人 Gmail 的 ID token 沒有 hd），改成 email 轉小寫後比對
 *     ALLOWED_EMAILS（逗號分隔）；名單空的就全部拒絕 —— 跟 GOOGLE_CLIENT_ID 同一個原則，
 *     壞掉時是關門不是開門
 *   · ALLOWED_EMAILS 只放進 cloudflare() 的 config.vars 給 Worker，**不能**放進 vite 的
 *     define（會被打包進前端的 JS，誰都看得到）；也不寫死在程式碼或 wrangler.jsonc
 *   · 讀不到 ALLOWED_EMAILS 時組建「不」失敗：第 36 頁的部署流程只靠 GOOGLE_CLIENT_ID
 *     讓第一次組建失敗，名單空著時網站打得開、只是大家都被擋（403）
 *   · token 無效回 401、不在名單上回 403；前端收到 403 要顯示「沒有使用權限」，不然
 *     「收到 401 就請我重新登入」會讓他一直被叫回登入頁
 *   · 叫 AI「前端不要另外擋帳號」：現場示範專案的前端也檢查了 hd，AI 很容易照樣再加一次
 *   · 資料擁有者一律用 sub 判斷（同一份 → created_by ＝ sub，修改、刪除只限新增的人；
 *     各自分開 → owner_id ＝ sub，Worker 查詢一律用 sub 過濾）
 *   · 名單上的 email 不放進提示詞（左欄沒有輸入框）：提示詞請 AI 寫 .env 之前先問
 * - 「Client ID 我等一下再給你，先在 .env 留好位置」→「之後再貼給你，到時請你寫進 .env」：
 *   不讓學員自己去改 .env（Mac 的 Finder 預設看不到點開頭的檔案；Windows 的記事本可能
 *   存成 .env.txt）。Client ID 的格式檢查保留（結尾要是 .apps.googleusercontent.com，
 *   不對就不放進提示詞），另外多認一種：貼的是 GOCSPX- 開頭的「用戶端密碼」就直接警告。
 *   「用戶端 ID」「用戶端密碼」兩個字樣對過 images/gcp-16、gcp-18 截圖（2026-12-13 重拍）。
 * - 樣式從貼紙風翻成本 repo 的編輯風：HexBadge → HexNum、Asset → Sticker、
 *   pop 色與硬陰影與 pressable 拿掉；「選中」＝ TONE_CARD（淡底 ＋ 6px 左粗條）或實心 acid，
 *   亮起來的那一行一樣是 6px 左粗條 ＋ 淡底。
 *
 * ──────────────────────────────────────────────────────────────
 * 待講師實測（沒有實際跑過的）
 * ──────────────────────────────────────────────────────────────
 * 1. 從空資料夾照第 30 頁的提示詞跑一次：vite 8.4 ＋ @cloudflare/vite-plugin@1（1.72.x）＋
 *    wrangler 4.173.1 的 peer 相依有沒有衝突；AI 如果改用 create-cloudflare 建專案，
 *    會不會先裝成 v2（產生 cloudflare.config.ts）。Mac、Windows 各一次。
 * 2. ALLOWED_EMAILS 走 loadEnv → config.vars 進 Worker：GOOGLE_CLIENT_ID 那條路在
 *    2026-10-13 用 vite 8.3 ＋ plugin 1.63 ＋ jose 6.2 實測過（.env、組建時的環境變數
 *    都會進到兩邊），ALLOWED_EMAILS 是照同一條路推的，沒有實測。
 * 3. 真正的 Workers Builds 組建（含「讀不到 GOOGLE_CLIENT_ID 就失敗」）還沒有實測過。
 * 4. Codex、Claude Code 會不會照「寫 .env 之前先問 email」做；不在名單上的 Gmail
 *    登入時是不是回 403、畫面有沒有提示。
 *
 * ──────────────────────────────────────────────────────────────
 * 版面
 * ──────────────────────────────────────────────────────────────
 * 根容器 `h-[800px] w-full max-w-[1820px]`，bare，裡面不能捲動。
 * 右欄提示詞：標題列 48 ＋ 內容 678（上下 12）＋ 底列 72。
 *   第 30 頁：左欄 680、右欄 1112，字 20px／行高 28.4，文字欄寬約 1014。
 *     最長的情況（選了照片、各自分開）估 20 行 ＋ 2 個段落間距 ≈ 610，上限 654。
 *     左欄：標頭 72 ＋ 第 1 題 280 ＋ 第 2、3 題各 122 ＋ 提示 28 ＋ 間距 80 ≈ 704，上限 750。
 *   第 34 頁：左欄 560、右欄 1232，字 19px／行高 26.6，文字欄寬約 1134。
 *     最長的情況（同一份＋照片、貼了 Client ID）估 22 行 ≈ 613，上限 654。
 *     左欄：標頭 64 ＋ 第四站的答案 225 ＋ Client ID 150 ＋ 兩張提醒卡 210 ＋ 間距 64 ≈ 713。
 * 公開版的浮水印在舞台右上角：右欄標題列的字全部靠左，右端 200px 空著，
 * 「清空」在左欄、「複製提示詞」在右欄底列。
 *
 * 用色（兩支）：acid ＝ 選中的點子與選項、答過的題號、亮起來的那一行、複製鈕；
 * teal ＝ 已複製、Client ID 格式正確。警告（格式不對、貼成密碼、不用 secret）用中性的
 * 深墨實心圓（bg-paper），不再多開一支 danger。
 * ══════════════════════════════════════════════════════════════ */

/* ── 提示詞的資料結構 ───────────────────────────────────── */

interface Line {
  /** 亮起來的時候靠它認行 */
  key: string;
  text: string;
  /** 條列記號（'1.'、'・'）。沒有就是一般段落 */
  mark?: string;
  /** 前面空一行 —— 複製出去的文字也會多一個空行 */
  gap?: boolean;
  /** 小標（「技術要求：」），畫面上退成 muted */
  head?: boolean;
  /** 開頭那一句，畫面上加粗 */
  lead?: boolean;
}

function toPlainText(lines: Line[]) {
  return lines
    .flatMap((line) => {
      const text = line.mark ? `${line.mark} ${line.text}` : line.text;
      return line.gap ? ['', text] : [text];
    })
    .join('\n');
}

/** 不該從中間折開的英數片段：函式呼叫 loadEnv(mode, process.cwd(), '')（括號裡可再一層）、
 *  一整句的指令（npm run dev、npm i -D @cloudflare/vite-plugin@1、npx wrangler deploy）、
 *  Authorization: Bearer，以及帶連字號的 no-referrer-when-downgrade、--binding。
 *  括號只認半形的 ( )，提示詞裡全形的（說明）不會被抓進來 */
const UNBREAKABLE =
  /(\w+\((?:[\x20-\x27\x2A-\x7E]|\([\x20-\x27\x2A-\x7E]*\))*\)|npm run \w+|npm i -D [\w.@/-]+|npx wrangler \w+|Authorization: Bearer|[\w.@/:-]*-[\w.@/:-]*)/;

/** 畫面上不讓上面那種片段折成兩行（「no-」掛在行尾、「loadEnv(mode,」斷在逗號都很難讀）。
 *  只包 48 字以內的：Client ID 這種長串照常可以折行，不會撐破欄寬。複製出去的字不受影響 */
function KeepTokens({ text }: { text: string }) {
  return text.split(UNBREAKABLE).map((part, index) =>
    index % 2 === 1 && part.length <= 48 ? (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const IDEA_MAX = 20;

/** 去掉開頭的 emoji 與結尾的標點，讓「🍱 團購訂餐。」變成「團購訂餐」 */
function cleanIdea(value: string) {
  return value
    .replace(/^[\p{Extended_Pictographic}\u{FE0F}\s]+/u, '')
    .trim()
    .replace(/[。．.！!？?，,、；;：:\s]+$/u, '');
}

/** Client ID 長這樣：123456789012-abc123def456ghi789jkl0mnopqrstuv.apps.googleusercontent.com */
const CLIENT_ID_SUFFIX = '.apps.googleusercontent.com';
/** 兩行框放得下的長度（真的 Client ID 約 72 字；框寬約 41 個等寬字一行） */
const CLIENT_ID_MAX = 80;

type IdState = 'empty' | 'ok' | 'bad' | 'secret';

function clientIdState(value: string): IdState {
  const id = value.trim();
  if (!id) return 'empty';
  /* GCP 同一個對話框裡，用戶端 ID 正下方就是「用戶端密碼」（GOCSPX- 開頭），最容易貼錯 */
  if (/^GOCSPX-/i.test(id)) return 'secret';
  return /^[0-9A-Za-z-]+\.apps\.googleusercontent\.com$/.test(id) ? 'ok' : 'bad';
}

/* ── 第 30 頁的提示詞 ───────────────────────────────────── */

const PHOTO_LINE: Record<'yes' | 'no' | 'unset', string> = {
  yes: '要能上傳照片：用 Wrangler 建立 R2 bucket（一樣加 --binding；名稱只用小寫英文、數字、連字號），照片放 R2、D1 只記檔名，照片透過 Worker 讀出來。',
  no: '不需要上傳照片或檔案，不使用 R2。',
  unset: '要不要上傳照片（存在 R2）我還沒決定，開始前先問我。',
};

const DB_MODE_LINE: Record<DataMode | 'unset', string> = {
  shared: '之後會加上 Google 登入（這次先不用做），所有登入的人看同一份資料：資料表先留 created_by 欄位，記下是誰新增的。',
  own: '之後會加上 Google 登入（這次先不用做），每個人只看得到自己的資料：資料表先留 owner_id 欄位，之後存 Google 帳號的 sub。',
  unset: '之後會加上 Google 登入（這次先不用做）。資料要大家看同一份，還是各自分開？開始前先問我。',
};

function photoKey(photo: boolean | null) {
  return photo === null ? 'unset' : photo ? 'yes' : 'no';
}

function buildDbPrompt({ idea, photo, mode }: PromptAnswers): Line[] {
  const topic = cleanIdea(idea);
  return [
    {
      key: 'first',
      lead: true,
      text: topic
        ? `我想做一個給自己和朋友用的小網站：${topic}。`
        : '我想做一個給自己和朋友用、會把資料存進資料庫的小網站，但還沒想好做什麼，請先給我三個點子讓我選。',
    },
    { key: 'h-tech', head: true, gap: true, text: '技術要求：' },
    {
      key: 'stack',
      mark: '1.',
      text: '前端用 Vite ＋ Vue 3，後端用 Cloudflare Worker。用 npm i -D @cloudflare/vite-plugin@1 安裝外掛（一定要第 1 版：第 2 版改讀 cloudflare.config.ts，Wrangler 不能部署它的組建結果），讓 npm run dev 一個指令同時跑前後端，固定在 http://localhost:5173（設定 server.strictPort，port 被占用時不要自動換）。',
    },
    {
      key: 'd1',
      mark: '2.',
      text: '在專案裡安裝 Wrangler（npm i -D wrangler@latest），用它建立 D1 資料庫；建立時加上 --binding DB，讓設定直接寫進 wrangler.jsonc。',
    },
    { key: 'migrate', mark: '3.', text: '資料表用 migrations 建立，本機和遠端（--remote）都要套用。' },
    { key: 'photo', mark: '4.', text: PHOTO_LINE[photoKey(photo)] },
    { key: 'api', mark: '5.', text: '前端不能直接碰資料庫，所有讀寫都經過 Worker 的 /api。' },
    { key: 'mode', mark: '6.', text: DB_MODE_LINE[mode ?? 'unset'] },
    {
      key: 'deploy',
      mark: '7.',
      text: '不要幫我部署：最後告訴我 Cloudflare 的「組建命令」和「部署命令」要填什麼（應該是 npm run build 和 npx wrangler deploy），以及 wrangler.jsonc 裡的 name（Cloudflare 上的專案名稱要跟它一樣）。',
    },
    {
      key: 'github',
      mark: '8.',
      text: '做完後把專案推到我的 GitHub（建立一個新的 private repository）；.gitignore 要排除 .env、dist、.wrangler。',
    },
    { key: 'h-flow', head: true, gap: true, text: '進行方式：' },
    { key: 'ask', mark: '・', text: '開始前先問我問題，一次只問一題；再列出功能清單讓我確認。' },
    {
      key: 'step',
      mark: '・',
      text: '功能清單確認後就一路做完，最後再告訴我怎麼在 http://localhost:5173 一項一項試。',
    },
    {
      key: 'consent',
      mark: '・',
      text: '需要我在瀏覽器按 Authorize（例如 npx wrangler login），或要選哪個 Cloudflare 帳號時，先告訴我。',
    },
  ];
}

/* ── 第 34 頁的提示詞 ───────────────────────────────────── */

const AUTH_MODE_LINE: Record<DataMode | 'unset', string> = {
  shared: '名單上的人看同一份資料：新增時把 sub 存進 created_by，再記下名字和 email 顯示在畫面上；修改、刪除只限新增的人。',
  own: '每筆資料只屬於新增它的人（owner_id = sub），Worker 查詢時一律用 sub 過濾，只靠前端過濾不算數。',
  unset: '資料要大家看同一份（created_by），還是各自分開（owner_id）？先問我再做。',
};

const PHOTO_TAIL: Record<DataMode | 'unset', string> = {
  shared: '照片也要登入才能看。',
  own: '照片也一樣，只有本人看得到。',
  unset: '照片也照同樣的規則。',
};

function buildAuthPrompt({ idea, photo, mode, clientId }: PromptAnswers): Line[] {
  const topic = cleanIdea(idea);
  const id = clientId.trim();
  const modeKey = mode ?? 'unset';
  return [
    {
      key: 'first',
      lead: true,
      text: `幫${topic ? `目前這個網站（${topic}）` : '目前這個網站'}加上 Google 登入，只讓允許名單上的 Google 帳號使用。`,
    },
    {
      key: 'client',
      text: clientIdState(id) === 'ok' ? `我的 Client ID：${id}` : 'Client ID 我之後再貼給你，到時請你寫進 .env。',
    },
    {
      key: 'gis',
      gap: true,
      mark: '1.',
      text: '用 Google Identity Services 的「Sign in with Google」按鈕（JavaScript 版、popup ＋ callback，不用 One Tap）。只用 Client ID，不使用 client secret，也不需要重新導向 URI。',
    },
    {
      key: 'env',
      mark: '2.',
      text: "Client ID 放在環境變數 GOOGLE_CLIENT_ID：本機寫在 .env，部署時我會在 Cloudflare「設定 → 組建 → 變數和祕密」加同名變數。vite.config 用 loadEnv(mode, process.cwd(), '') 讀（讀不到就用空字串），define 給前端、cloudflare() 的 config.vars 給 Worker；npm run build 時讀不到就直接報錯。",
    },
    {
      key: 'allow',
      mark: '3.',
      text: '允許名單放在環境變數 ALLOWED_EMAILS（多個 email 用逗號隔開），寫法跟 GOOGLE_CLIENT_ID 一樣，但讀不到不用報錯，而且只放進 config.vars 給 Worker，不能放進 define（會被打包進前端）。.env 要放哪些 email 先問我。',
    },
    {
      key: 'bearer',
      mark: '4.',
      text: '登入後拿到的 ID token（通行證）放在 Authorization: Bearer 標頭呼叫 /api；收到 401 就請我重新登入，收到 403 就顯示「這個帳號沒有使用權限」。畫面右上角顯示登入者的名字、頭像和登出按鈕。',
    },
    {
      key: 'verify',
      mark: '5.',
      text: 'Worker 每個 /api 請求都先驗證 token：用 jose 的 createRemoteJWKSet ＋ jwtVerify（金鑰 https://www.googleapis.com/oauth2/v3/certs，JWKS 建在 fetch 外面），檢查 aud 是我的 Client ID、iss 是 accounts.google.com 或 https://accounts.google.com、沒過期、email_verified 是 true；不要檢查 hd（一般 Gmail 沒有）。',
    },
    {
      key: 'gate',
      mark: '6.',
      text: '再比對 email（轉成小寫）在不在 ALLOWED_EMAILS 裡，名單是空的就全部拒絕；前端不要另外擋帳號。token 沒通過或 GOOGLE_CLIENT_ID 沒有值回 401，不在名單上回 403，兩種都不碰 D1。',
    },
    {
      key: 'mode',
      mark: '7.',
      text: `用 token 的 sub 當使用者 ID（不要用 email）。${AUTH_MODE_LINE[modeKey]}${photo ? PHOTO_TAIL[modeKey] : ''}`,
    },
    {
      key: 'local',
      mark: '8.',
      text: '本機一律用 http://localhost:5173 開（不要用 127.0.0.1）；用 vite.config 的 server.headers 加上 Referrer-Policy: no-referrer-when-downgrade（Google 對 http://localhost 測試的要求，只加在本機）。',
    },
    {
      key: 'origins',
      mark: '9.',
      text: '全部做完再啟動 npm run dev，告訴我怎麼測試，並列出 Google Cloud「已授權的 JavaScript 來源」要加的網址：本機的 http://localhost 和 http://localhost:5173，以及部署後的 workers.dev 網址（結尾都不要加 /）。',
    },
  ];
}

/* ── 共用的小零件 ───────────────────────────────────────── */

/** 改到的行亮 0.9 秒。ping 給要亮的行的 key */
function useFlash() {
  const [flash, setFlash] = useState<{ keys: string[]; n: number }>({ keys: [], n: 0 });

  useEffect(() => {
    if (flash.n === 0) return;
    const id = window.setTimeout(() => setFlash({ keys: [], n: 0 }), 900);
    return () => window.clearTimeout(id);
  }, [flash.n]);

  const ping = (keys: string[]) => {
    if (keys.length) setFlash((old) => ({ keys, n: old.n + 1 }));
  };

  return { flash: flash.keys, ping };
}

/** 題目標題：答了之後六角號碼變實心 */
function Question({ n, done, children }: { n: number | string; done: boolean; children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[22px] leading-tight font-semibold text-paper">
      <HexNum n={n} size={40} on={done} />
      {children}
    </p>
  );
}

interface Option<T> {
  value: T;
  title: string;
  sub?: string;
}

/**
 * 二選一的大按鈕。選中的那顆：TONE_CARD（淡底 ＋ 6px 左粗條）＋ 實心勾勾。
 * 左邊的 padding 跟著邊框補：選中 6px 粗條 ＋ pl-3、沒選 1px ＋ 17px，字才不會跳。
 * compact：只有一行標題、高 48（第 34 頁左欄放不下副標）。
 */
function Choice<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  compact = false,
}: {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  compact?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-3">
      {options.map((option) => {
        const on = option.value === value;
        const tall = !compact && Boolean(option.sub);
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.value)}
            className={`flex items-center gap-3 rounded-xl pr-4 text-left transition-colors duration-200 ${
              tall ? 'min-h-[74px] py-2' : 'h-12'
            } ${on ? `${TONE_CARD.acid} pl-3` : 'border border-line bg-panel pl-[17px] hover:border-faint hover:bg-panel-lift'}`}
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full border ${
                on ? TONE_SOLID.acid : 'border-line bg-panel'
              }`}
            >
              {on && <CheckMark size={18} />}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className={`${tall ? 'text-[22px]' : 'text-[19px]'} leading-tight font-semibold text-paper`}>
                {option.title}
              </span>
              {tall && <span className="text-[17px] leading-snug text-muted">{option.sub}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const MODE_OPTIONS: Option<DataMode>[] = [
  { value: 'shared', title: '大家看同一份', sub: '像一起訂餐' },
  { value: 'own', title: '各自分開', sub: '像個人記事本' },
];

/** 輸入框：1px 框，focus 換成 acid 框 ＋ 淡色光暈（光暈只是陪襯，實心邊框才是訊號）。
 *  框的顏色另外給（一般是 border-line），同一個元素上不能同時有兩個 border-* 顏色 */
const INPUT =
  'rounded-xl border bg-panel text-paper transition-colors placeholder:text-muted focus:border-acid focus:ring-2 focus:ring-acid/30 focus:outline-none';

/**
 * 右邊的提示詞面板：看到的字 ＝ 複製的字。
 * 標題列的字全部靠左 —— 右端 200px 是公開版浮水印的位置。
 * 底列兩行：平常是 hint；複製成功後第一行換成「到哪裡、按什麼貼上」（Mac／Windows 都寫）。
 */
function PromptPanel({
  lines,
  flash,
  note,
  hint,
  dense = false,
}: {
  lines: Line[];
  flash: string[];
  note: string;
  hint: [string, string];
  /** 第 34 頁的提示詞比較長：19px／行高 1.4（第 30 頁 20px／1.42） */
  dense?: boolean;
}) {
  const { status, copy } = useCopy();
  const first =
    status === 'failed'
      ? '瀏覽器擋下了複製，請手動選取上面的文字'
      : status === 'copied'
        ? '已複製！到 Codex 或 Claude Code 按 ⌘V（Windows 按 Ctrl+V）貼上'
        : hint[0];

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex h-12 shrink-0 items-center gap-4 border-b border-line bg-ink-soft px-6">
        <span className={LABEL}>產生的提示詞</span>
        <span className="text-[18px] text-muted">{note}</span>
      </div>

      <div
        className={`flex min-h-0 flex-1 flex-col gap-0.5 px-5 py-3 text-paper ${
          dense ? 'text-[19px] leading-[1.4]' : 'text-[20px] leading-[1.42]'
        }`}
      >
        {lines.map((line) => {
          const on = flash.includes(line.key);
          return (
            <div
              key={line.key}
              className={`flex gap-1.5 rounded-r-md border-l-[6px] px-2.5 transition-colors ${line.gap ? 'mt-2' : ''} ${
                line.head ? 'text-muted' : ''
              } ${line.lead ? 'font-semibold' : ''} ${
                on ? 'border-l-acid bg-acid/14 duration-0' : 'border-l-transparent duration-700'
              }`}
            >
              {line.mark && <span className={`w-6 shrink-0 font-mono ${on ? 'text-paper' : 'text-faint'}`}>{line.mark}</span>}
              <span className="min-w-0 break-words">
                <KeepTokens text={line.text} />
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex h-[72px] shrink-0 items-center justify-between gap-5 border-t border-line bg-ink-soft pr-4 pl-6">
        <div className="min-w-0 text-[18px] leading-[1.35] text-muted">
          <p className={status === 'idle' ? '' : 'font-semibold text-paper'}>{first}</p>
          <p>{hint[1]}</p>
        </div>
        <button
          type="button"
          onClick={() => copy(toPlainText(lines))}
          className={`inline-flex h-[50px] min-w-[200px] shrink-0 items-center justify-center gap-2 rounded-full border px-6 text-[21px] font-semibold transition-colors duration-200 ${
            status === 'copied' ? TONE_SOLID.teal : 'border-acid bg-acid text-on-accent hover:border-paper hover:bg-paper'
          }`}
        >
          {status === 'copied' ? '已複製' : '複製提示詞'}
        </button>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════
 * DbPromptDemo — 建立第一個有資料庫的應用程式（第 30 頁）
 *
 * 三題：想做什麼（點子會順便幫你選好後兩題）、要不要放照片、加上登入後資料怎麼分。
 * 沒選的題目不會卡住：提示詞會改成「我還沒決定，開始前先問我」。
 * ══════════════════════════════════════════════════════════════ */

interface Idea {
  label: string;
  mode: DataMode;
  photo: boolean;
}

/** 左欄「同一份」、右欄「各自」，兩個要放照片。
 *  點子是按鈕，不放 emoji（講師 2026-12-14）；cleanIdea 仍會去掉學員自己打的開頭 emoji */
const IDEAS: Idea[] = [
  { label: '團購訂餐', mode: 'shared', photo: false },
  { label: '個人記事本', mode: 'own', photo: false },
  { label: '共享書櫃借閱', mode: 'shared', photo: false },
  { label: '發票收據夾', mode: 'own', photo: true },
  { label: '聚會照片牆', mode: 'shared', photo: true },
  { label: '個人待辦清單', mode: 'own', photo: false },
];

const PHOTO_OPTIONS: Option<boolean>[] = [
  { value: false, title: '不用', sub: '只用 D1 存資料' },
  { value: true, title: '要', sub: '再加上 R2（要先開通）' },
];

export function DbPromptDemo() {
  const answers = useAnswers();
  const { flash, ping } = useFlash();
  const lines = buildDbPrompt(answers);

  const changeIdea = (value: string) => {
    setAnswers({ idea: value.slice(0, IDEA_MAX) });
    ping(['first']);
  };

  const pickIdea = (idea: Idea) => {
    if (answers.idea === idea.label) {
      changeIdea('');
      return;
    }
    const changed = ['first'];
    if (answers.photo !== idea.photo) changed.push('photo');
    if (answers.mode !== idea.mode) changed.push('mode');
    setAnswers({ idea: idea.label, photo: idea.photo, mode: idea.mode });
    ping(changed);
  };

  return (
    <div className="grid h-[800px] w-full max-w-[1820px] grid-cols-[680px_minmax(0,1fr)] gap-7 pt-2">
      {/* 左：三題 */}
      <section className="flex min-h-0 flex-col gap-5 rounded-2xl border border-line bg-panel px-8 py-6">
        <div className="flex items-center gap-4">
          <Sticker name="database" size={72} alt="" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[28px] leading-tight font-semibold text-paper">回答三題就好</p>
            <p className="text-[19px] text-muted">技術需求已經寫好，沒想好的 AI 會問你</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAnswers({ idea: '', photo: null, mode: null });
              ping(['first', 'photo', 'mode']);
            }}
            className={BTN_GHOST}
          >
            清空
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <Question n={1} done={cleanIdea(answers.idea) !== ''}>
            想做什麼？用一句話說
          </Question>
          <input
            type="text"
            value={answers.idea}
            maxLength={IDEA_MAX + 4}
            onChange={(event) => changeIdea(event.target.value)}
            placeholder="例如：團購訂餐"
            aria-label="想做什麼網站"
            className={`h-14 border-line px-5 text-[23px] ${INPUT}`}
          />
          <div className="grid grid-cols-2 gap-2.5">
            {IDEAS.map((idea) => {
              const on = answers.idea === idea.label;
              return (
                <button
                  key={idea.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pickIdea(idea)}
                  className={`flex h-12 items-center gap-2 rounded-full border pr-2 pl-4 text-[19px] font-semibold transition-colors duration-200 ${
                    on ? TONE_SOLID.acid : 'border-line bg-panel text-paper hover:border-faint hover:bg-panel-lift'
                  }`}
                >
                  <span className="min-w-0 flex-1 text-left whitespace-nowrap">{idea.label}</span>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 text-[16px] leading-7 font-medium whitespace-nowrap ${
                      on ? 'border-on-accent/60 text-on-accent' : 'border-line bg-ink-soft text-muted'
                    }`}
                  >
                    {idea.mode === 'shared' ? '同一份' : '各自'}
                    {idea.photo ? ' ＋照片' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Question n={2} done={answers.photo !== null}>
            要放照片或檔案嗎？
          </Question>
          <Choice
            label="要放照片或檔案嗎"
            options={PHOTO_OPTIONS}
            value={answers.photo}
            onChange={(photo) => {
              setAnswers({ photo });
              ping(['photo']);
            }}
          />
        </div>

        <div className="flex flex-col gap-3">
          <Question n={3} done={answers.mode !== null}>
            等一下加上登入後，資料怎麼分？
          </Question>
          <Choice
            label="加上登入後資料怎麼分"
            options={MODE_OPTIONS}
            value={answers.mode}
            onChange={(mode) => {
              setAnswers({ mode });
              ping(['mode']);
            }}
          />
        </div>

        <p className="mt-auto text-[19px] text-muted">💡 點一個點子，第 2、3 題會順便選好；選完還是可以改</p>
      </section>

      {/* 右：產生的提示詞 */}
      <PromptPanel
        lines={lines}
        flash={flash}
        note="貼給 Codex 或 Claude Code"
        hint={['AI 會一題一題問你，照實回答就好', '要用能在電腦上執行指令的 AI；聊天視窗版的 ChatGPT、Claude 做不到']}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * AuthPromptDemo — 請 AI 加入登入功能（第 34 頁）
 *
 * 第 30 頁的答案自動帶過來（這裡也能改），再多一格 Client ID。
 * Client ID 本來就會出現在網頁上，貼進提示詞沒關係；格式不對就先不放進去 ——
 * 萬一學員貼成了「用戶端密碼」（client secret），它也不會跟著被複製出去。
 * 允許名單的 email 刻意不在這裡填：提示詞請 AI 寫 .env 之前先問。
 * ══════════════════════════════════════════════════════════════ */

const AUTH_PHOTO_OPTIONS: Option<boolean>[] = [
  { value: false, title: '沒有照片' },
  { value: true, title: '有照片（R2）' },
];

/** 左欄下方的提醒卡：中性的白卡，圖示放在左邊的圓裡 */
function NoteCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl border border-line bg-panel px-4 py-3">
      {icon}
      <div className="min-w-0">
        <p className="text-[20px] leading-snug font-semibold text-paper">{title}</p>
        <p className="mt-0.5 text-[18px] leading-snug text-muted">{children}</p>
      </div>
    </div>
  );
}

export function AuthPromptDemo() {
  const answers = useAnswers();
  const { flash, ping } = useFlash();
  const lines = buildAuthPrompt(answers);
  const idState = clientIdState(answers.clientId);

  /* 框的顏色跟著狀態：空的虛線、格式正確 teal、格式不對或貼成密碼換成深墨 */
  const idBorder = idState === 'empty' ? 'border-dashed border-line' : idState === 'ok' ? 'border-teal' : 'border-paper';

  return (
    <div className="grid h-[800px] w-full max-w-[1820px] grid-cols-[560px_minmax(0,1fr)] gap-7 pt-2">
      {/* 左：第四站的答案 ＋ Client ID ＋ 兩張提醒卡。五塊平均分掉多出來的高度 */}
      <section className="flex min-h-0 flex-col justify-between gap-4 rounded-2xl border border-line bg-panel px-7 py-6">
        <div className="flex items-center gap-4">
          <Sticker name="login-pass" size={64} alt="" />
          <div className="min-w-0">
            <p className="font-display text-[26px] leading-tight font-semibold text-paper">接著第四站的網站做</p>
            <p className="text-[18px] text-muted">在同一個專案裡，貼給 Codex 或 Claude Code</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-dashed border-line bg-ink-soft px-5 py-3.5">
          <span className={LABEL}>↩ 第四站選的（這裡也能改）</span>
          <input
            type="text"
            value={answers.idea}
            maxLength={IDEA_MAX + 4}
            onChange={(event) => {
              setAnswers({ idea: event.target.value.slice(0, IDEA_MAX) });
              ping(['first']);
            }}
            placeholder="你的網站，例如：團購訂餐"
            aria-label="你的網站在做什麼"
            className={`h-12 border-line px-4 text-[21px] ${INPUT}`}
          />
          <Choice
            compact
            label="網站有沒有照片"
            options={AUTH_PHOTO_OPTIONS}
            value={answers.photo}
            onChange={(photo) => {
              setAnswers({ photo });
              ping(['mode']);
            }}
          />
          <Choice
            compact
            label="加上登入後資料怎麼分"
            options={MODE_OPTIONS}
            value={answers.mode}
            onChange={(mode) => {
              setAnswers({ mode });
              ping(['mode']);
            }}
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <Question n="🔑" done={idState === 'ok'}>
            貼上你的 Client ID（可以先空著）
          </Question>
          {/* 兩行、會折行的框：一組真的 Client ID 約 72 字，單行的 input 看不完。
              空的時候是虛線框 ＋ 一句中文，不放範例 ID —— 範例長得太像真的，學員會以為已經填好了 */}
          <textarea
            rows={2}
            value={answers.clientId}
            maxLength={CLIENT_ID_MAX}
            spellCheck={false}
            autoComplete="off"
            onChange={(event) => {
              setAnswers({ clientId: event.target.value.replace(/[\r\n]+/g, '') });
              ping(['client']);
            }}
            placeholder="還沒貼。把 GCP 的「用戶端 ID」貼在這裡"
            aria-label="Google Client ID"
            className={`h-[70px] resize-none overflow-hidden px-4 py-2 font-mono text-[19px] leading-[1.35] break-all [font-variant-ligatures:none] placeholder:font-sans ${INPUT} ${idBorder}`}
          />
          <ClientIdHint state={idState} />
        </div>

        <NoteCard
          icon={
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-ink-soft text-[17px]">
              👥
            </span>
          }
          title="只有名單上的 Google 帳號能登入"
        >
          名單放在環境變數 ALLOWED_EMAILS，只有 Worker 看得到；要放哪些 email，AI 會先問你。
        </NoteCard>

        <NoteCard
          icon={
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-ink">
              <CrossMark size={16} />
            </span>
          }
          title="這次用不到 client secret"
        >
          GCP 上的「用戶端密碼」（GOCSPX- 開頭）不要貼給 AI、不要放進程式碼；Client ID 可以放心貼。
        </NoteCard>
      </section>

      {/* 右：產生的提示詞 */}
      <PromptPanel
        dense
        lines={lines}
        flash={flash}
        note="貼到同一個專案的 Codex 或 Claude Code 對話"
        hint={['做完 AI 會列出要登記的網址，下一頁教你填', '名單上的 email 不在提示詞裡，AI 問你時再回答']}
      />
    </div>
  );
}

/** Client ID 格式的提示：實心圓點 ＋ 一句話，不靠底色 */
function ClientIdHint({ state }: { state: IdState }) {
  const warn = 'border-paper bg-paper text-ink';
  const view: Record<IdState, { dot: string; mark: ReactNode; text: string }> = {
    empty: { dot: 'border-line bg-panel text-faint', mark: '…', text: `「用戶端 ID」結尾是 ${CLIENT_ID_SUFFIX}` },
    ok: { dot: TONE_SOLID.teal, mark: <CheckMark size={14} />, text: '格式正確，已經放進提示詞' },
    bad: { dot: warn, mark: '!', text: `結尾不是 ${CLIENT_ID_SUFFIX}，先不放進去` },
    secret: { dot: warn, mark: '!', text: '這是用戶端密碼（secret）！請刪掉，改貼用戶端 ID' },
  };
  const { dot, mark, text } = view[state];

  return (
    <p className="flex items-center gap-2 text-[17px] leading-snug text-muted">
      <span className={`grid size-6 shrink-0 place-items-center rounded-full border text-[15px] font-bold ${dot}`}>{mark}</span>
      <span className={state === 'bad' || state === 'secret' ? 'font-semibold text-paper' : ''}>{text}</span>
    </p>
  );
}
