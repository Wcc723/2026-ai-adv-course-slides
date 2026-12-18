import { useEffect, useState, type ReactNode } from 'react';
import { CHIP, CHIP_OFF, LABEL, TONE_SOLID, useCopy } from '../shared/kit';
import { CheckMark, HexNum, MockTag, Sticker } from '../shared/kit-ui';
import { ShotCarousel, type Shot } from '../shared/shot-carousel';
import deploy1 from './images/deploy-1.webp';
import deploy2 from './images/deploy-2.webp';
import deploy3 from './images/deploy-3.webp';
import deploy4 from './images/deploy-4.webp';
import deploy5 from './images/deploy-5.webp';
import deploy6 from './images/deploy-6.webp';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉第三站：動手做（第 21–23 頁）
 *
 *   EnvCheckDemo         確認工具都裝好了：一段提示詞，交給 Codex 或 Claude Code 檢查
 *   PromptGeneratorDemo  請 AI 建構一個網站：只問一題的提示詞產生器
 *   DeployCarouselDemo   丟上 Cloudflare：六張步驟截圖輪播（shared 的 ShotCarousel）
 *
 * 三頁都是 bare，根容器 `h-[800px] w-full max-w-[1820px]`。
 * 接在第 23 頁後面的「線上 Q&A」（第 24 頁）在 ./demos-qa.tsx。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源與改動（查證日 2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 來源：六角內部教育訓練〈Cloudflare 入門〉demos-handson.tsx（貼紙風、只有 macOS）。
 *
 * EnvCheckDemo（第 21 頁）
 *   - 安裝 Node.js 整段移到〈課前準備〉，這裡只「確認裝好了」。
 *   - 2026-12-18 講師：「直接提供一個提示詞，讓同學可以複製到 AI Agent，讓 AI Agent 幫忙確認就好了」。
 *     原本的四顆指令鈕＋假終端機＋對答案＋依 Mac／Windows 分開的修法整頁拿掉
 *     （舊版在 git 歷史的 84699d5），換成一段提示詞。
 *   - 檢查的四項＝第 22 頁提示詞第一條寫的前提：Node.js 22.19 以上（Wrangler 4.173 的 engines）、
 *     npm、Git、gh 已登入。Wrangler 本身第三站用不到（部署是 Cloudflare 後台自己跑），不放。
 *   - 不分 Mac／Windows：AI 自己看得出是哪一種，提示詞裡不用寫，這頁也就不放 OsSwitch。
 *   - 寫法照〈課前準備〉prompts.ts 的 verifyPrompt：指令用反引號、「只檢查，不要安裝或修改」、
 *     gh 不要顯示 token、用表格回報。講師原則（2026-12-14）：只寫要做什麼與預期結果，不寫理由。
 *   - 示意表格的數字沿用舊版的研究值（Node.js 26 LTS v26.15.0、npm 11.21.3、Mac 的 git 2.54.0），
 *     學員的數字會不同，所以貼了「示意畫面」。
 *   - 「有沒過的」連回〈課前準備〉：5 Node.js、6 Git、7 gh 安裝、8 gh 登入，開新分頁
 *     （target=_blank），學員不會丟掉這份簡報看到的位置。
 *   - 還沒裝 Codex／Claude Code：直接放兩個桌面 App 的下載頁（〈課前準備〉第 10 頁同一組，
 *     查證日 2026-12-13）。那一頁的下載連結只在「交給 AI 檢查」模式看得到，所以不連過去。
 *
 * PromptGeneratorDemo（第 22 頁）
 *   - 照來源的極簡版：只問一題「想做什麼」，其他需求寫死。
 *   - 「給公司同事用的小網站」→「小網站」；範例點子換成個人情境（午餐轉盤、生日倒數、
 *     旅行打包、飲料點單）。
 *   - 「貼給 ChatGPT 桌面版的 Codex」→「貼給 Codex 或 Claude Code」，並提醒聊天視窗版的
 *     ChatGPT／Claude 不行（碰不到學員的電腦，不能執行指令）。
 *   - 寫死的需求多了三條：①電腦已經裝好 Node.js 22.19 以上、Git，也用 gh 登入了；
 *     ②不需要 @cloudflare/vite-plugin，真的要用就裝 @1——v2 在 2026-12-08 變成 npm latest，
 *     改讀 cloudflare.config.ts，Wrangler 不能部署 v2 的組建產物，AI 自己挑最新版就會壞；
 *     ③推到 GitHub 改成「用 gh 建立 private repository」。
 *   - 畫面上的字 ＝ 複製出去的字（toPlainText 跟畫面是同一份資料）。
 *
 * DeployCarouselDemo（第 23 頁）
 *   - 改用 shared 的 ShotCarousel。六張圖跟來源同一批（講師帳號、2026-07 拍的），
 *     標記框座標照來源；第 3 張多標一個「部署」鈕（說明文字本來就叫學員按它）。
 *   - 「分享給同事」→「任何人都打得開，可以直接傳給朋友」。
 *   - 第 5 步說明網址的組成：<專案名稱>.<子網域>.workers.dev，截圖裡的 casper-lecturer
 *     是講師的子網域，會換成學員課前設定的那個（〈課前準備〉第 12 頁；2026-12-14 課前準備
 *     第 10、11 頁合併成一頁，原本的第 13 頁往前挪一頁）。
 *   - 第 4 張截圖的「組建命令：無」跟第 3 步叫學員填 npm run build 對不起來，用 tip 先講清楚。
 *   - 第 2 步補「第一次會跳到 GitHub 選要開放哪些 repository」（Cloudflare 文件：
 *     All repositories／Only select repositories），並提醒不要點底下的 Pages 連結。
 *   - 第 1 步的選單路徑「運算 → Workers 和 Pages」是 2026-12 研究時實機看到的繁中介面。
 *
 * ──────────────────────────────────────────────────────────────
 * 待講師實測
 * ──────────────────────────────────────────────────────────────
 *   - 第 21 頁的檢查提示詞還沒有實際貼給 Codex／Claude Code 跑過：會不會真的只檢查不安裝、
 *     是不是用表格回報、Windows 上 npm 被執行原則擋下時會不會照實回報。
 *   - 第 22 頁的提示詞還沒有實際貼給 Codex／Claude Code 跑過：AI 會不會照做 @1、會不會用 gh
 *     建 private repository、最後給的組建／部署命令是不是 npm run build／npx wrangler deploy。
 *   - 六張部署截圖是 2026-07 的後台，沒有重拍；deploy-5 的兩個開關看起來是灰的，
 *     沒確認 workers.dev 網址是不是預設就開；「造訪」鈕在哪一個分頁沒確認。
 *   - 第 3 步 tip「專案名稱要跟 wrangler.jsonc 的 name 一樣」沿用來源第二份簡報的講法，沒有重新查證。
 *   - GitHub App 的授權畫面（選 repository 那一頁）沒有截圖，只用文字帶過。
 *
 * ──────────────────────────────────────────────────────────────
 * 用色與浮水印
 * ──────────────────────────────────────────────────────────────
 *   第 21 頁 acid（複製鈕、課前準備連結）＋ teal（示意表格的通過、已複製）。
 *   第 22 頁 acid（選中的點子、複製鈕、剛改到的那一行）＋ teal（上鎖需求的 ✓、已複製）。
 *   第 23 頁 acid（ShotCarousel 的標記與號碼）＋ amber（ShotCarousel 的 tip），自己加的東西不再用別的色。
 *   公開版浮水印在根容器右上角：三頁最上面都是一條 h-12 的說明列，右側 220px 留空，
 *   底下的卡片從 y = 64 以後才開始。
 * ══════════════════════════════════════════════════════════════ */

/** 〈課前準備〉的頁碼（1 起算，對應 ?s=N） */
const SETUP_PAGE = { node: 5, git: 6, ghInstall: 7, ghLogin: 8, cfReady: 12 } as const;

function setupHref(page: number) {
  return `#/bonus-cloudflare/setup?s=${page}`;
}

/** 連到〈課前準備〉某一頁的小膠囊。開新分頁，不會丟掉這份簡報的位置 */
function SetupLink({ page, label }: { page: number; label?: string }) {
  return (
    <a
      href={setupHref(page)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-9 shrink-0 items-center rounded-full border border-acid/55 bg-panel px-3.5 text-[17px] font-semibold whitespace-nowrap text-acid transition-colors duration-200 hover:border-acid hover:bg-acid/14"
    >
      {label ?? `課前準備 第 ${page} 頁`}
    </a>
  );
}

/** 最上面的說明列。右側 220px 留給公開版浮水印 */
function TopBar({ children }: { children: ReactNode }) {
  return <div className="flex h-12 shrink-0 items-center gap-5 pr-[220px]">{children}</div>;
}

/* ══════════════════════════════════════════════════════════════
 * EnvCheckDemo — 確認工具都裝好了（交給 AI 檢查）
 *
 * 左：提示詞（看到的字＝複製的字）＋ 它要執行指令時你要做的事
 * 右：貼到哪裡 ／ 跑完會看到（示意表格）／ 有沒過的（連回〈課前準備〉）
 *
 * 高度預算（800）：說明列 48 ＋ 20 ＋ 主體 732
 *   左：提示詞卡撐滿（標題列 72 ＋ 上下 56 ＋ 7 行 × 46 ＋ 段落間距 20 ≈ 470，多的是提示詞框的留白）
 *       ＋ 16 ＋ 底下的提醒卡（三行）≈ 140。
 *       提示詞 30px：最長一行約 820px，文字欄寬約 1116 − 64 ＝ 1052，每一行都不會折。
 *   右（680）：貼到哪裡 ≈ 180 ＋ 跑完會看到 ≈ 328 ＋ 有沒過的（撐滿，需要 ≈ 150）＋ 間距 32。
 *       「貼到哪裡」每一列都要一行放得下（App 名稱欄 140 ＋ 路徑約 430），
 *       四顆課前準備連結要一排放得下（約 600 ／ 可用 630）。第一版右欄 600 寬，兩者都折行，
 *       「有沒過的」被擠出卡片 24px（稽核腳本量不到 overflow: visible，是另外量出來的）。
 *
 * 提醒卡（講師審查後補，2026-12-18）：
 *   - 不寫「不會改你的電腦」這種保證（還沒實測，而且會讓學員不看就按允許），改成教他哪些按允許、哪些按拒絕。
 *   - 最常見的假警報：App 在裝 Node.js 之前就開著，AI 會回報找不到 node。照〈課前準備〉的
 *     AGENT_REOPEN：完全結束 App（Mac ⌘Q；Windows 在右下角通知區域按右鍵結束），重開後開新對話。
 * ══════════════════════════════════════════════════════════════ */

/** 檢查用的提示詞：一行一個元素，空字串是段落間距。指令用反引號，畫面上顯示成等寬字的小框 */
const CHECK_PROMPT = [
  '請幫我確認這台電腦的開發環境準備好了沒。',
  '只檢查，不要安裝或修改任何東西：',
  '1. `node -v`：v22.19.0 以上',
  '2. `npm -v`：有版本號',
  '3. `git --version`：有版本號',
  '4. `gh auth status`：已登入 GitHub（不要顯示 token）',
  '',
  '用表格回報每一項有沒有通過，沒通過的告訴我要做什麼。',
];

/** 複製出去的字：跟畫面同一份資料，保留反引號（AI 最熟的「這是指令」寫法） */
const CHECK_PROMPT_TEXT = CHECK_PROMPT.join('\n');

/** 貼到哪裡：[App › 分頁，要選的設定]，下載頁跟〈課前準備〉第 10 頁同一組 */
const AGENT_WHERE: readonly { name: string; path: string; download: string }[] = [
  { name: 'Codex', path: 'ChatGPT App › Codex，Work in 選 This computer', download: 'https://chatgpt.com/download' },
  { name: 'Claude Code', path: 'Claude App › Code，環境選 Local', download: 'https://claude.com/download' },
];

/** 示意表格：AI 回報長這樣（數字是研究時的值，學員的會不同） */
const SAMPLE_RESULT: readonly { item: string; value: string }[] = [
  { item: 'Node.js', value: 'v26.15.0' },
  { item: 'npm', value: '11.21.3' },
  { item: 'Git', value: '2.54.0' },
  { item: 'GitHub 登入', value: '已登入 your-name' },
];

const REINSTALL: readonly { label: string; page: number }[] = [
  { label: 'Node.js', page: SETUP_PAGE.node },
  { label: 'Git', page: SETUP_PAGE.git },
  { label: '安裝 gh', page: SETUP_PAGE.ghInstall },
  { label: '登入 gh', page: SETUP_PAGE.ghLogin },
];

/**
 * 句子裡用反引號標起來的指令顯示成等寬字的小框，反引號本身不顯示。
 * Avenir Next 的兩個連字號會黏成一條（--version 看起來像 –version），學員照著看會看錯。
 */
function InlineCode({ text }: { text: string }) {
  return text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="mx-1 rounded-md bg-panel px-2 font-mono text-[0.9em] [font-variant-ligatures:none]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/** 提醒卡裡的指令：等寬字，關掉連字（--version 才不會黏成一條） */
function Cmd({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.9em] [font-variant-ligatures:none]">{children}</code>;
}

export function EnvCheckDemo() {
  const { status, copy } = useCopy(2400);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <TopBar>
        <p className="min-w-0 text-[21px] text-paper">
          📋 複製提示詞，貼給 <b>Codex</b> 或 <b>Claude Code</b>，請它幫你確認工具都裝好了。
          <span className="text-muted">聊天視窗版的 ChatGPT／Claude 碰不到你的電腦，做不到。</span>
        </p>
      </TopBar>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_680px] gap-6">
        {/* 左：提示詞 ＋ 它要執行指令時 */}
        <div className="flex min-h-0 flex-col gap-4">
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line">
            <div className="flex h-[72px] shrink-0 items-center gap-4 border-b border-line bg-panel pr-3 pl-7">
              <span className={LABEL}>交給 AI 的提示詞</span>
              <span className="min-w-0 truncate text-[19px] text-muted">畫面上的字 ＝ 複製出去的字</span>
              <button
                type="button"
                onClick={() => copy(CHECK_PROMPT_TEXT)}
                className={`ml-auto inline-flex h-[52px] min-w-[210px] shrink-0 items-center justify-center gap-2 rounded-full border px-6 text-[21px] font-semibold transition-colors duration-200 ${
                  status === 'copied' ? TONE_SOLID.teal : 'border-acid bg-acid text-on-accent hover:border-paper hover:bg-paper'
                }`}
              >
                {status === 'copied' ? '已複製' : status === 'failed' ? '請手動複製' : '複製提示詞'}
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col bg-ink-soft px-8 py-7 text-[30px] leading-[46px] text-paper">
              {CHECK_PROMPT.map((line, index) =>
                line === '' ? (
                  <div key={index} className="h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <p key={index}>
                    <InlineCode text={line} />
                  </p>
                ),
              )}
            </div>
          </section>

          <section className="flex shrink-0 items-center gap-5 rounded-2xl border border-line bg-panel px-6 py-4">
            <Sticker name="codex-mode" size={72} alt="" />
            <div className="flex min-w-0 flex-col gap-1 text-[21px] leading-snug text-paper">
              <p>
                🙋 它要執行指令時會先問你：查版本的（<Cmd>node -v</Cmd>、<Cmd>git --version</Cmd> 這類）按允許
              </p>
              <p>🔒 要安裝、修改設定或刪東西的，按拒絕</p>
              <p>
                🔁 說找不到 node：先完全結束 App，重開後開新對話再貼一次
                <span className="block pl-[1.6em] text-[19px] text-muted">Mac 按 ⌘Q；Windows 在右下角通知區域按右鍵結束</span>
              </p>
            </div>
          </section>
        </div>

        {/* 右：貼到哪裡、跑完會看到、有沒過的 */}
        <div className="flex min-h-0 flex-col gap-4">
          <section className="flex shrink-0 flex-col gap-2.5 rounded-2xl border border-line bg-panel px-6 py-4">
            <span className={LABEL}>貼到哪裡</span>
            <ul className="flex flex-col gap-1.5">
              {AGENT_WHERE.map((agent) => (
                <li key={agent.name} className="flex items-baseline gap-3 text-[20px] leading-snug text-paper">
                  <b className="w-[140px] shrink-0 whitespace-nowrap">{agent.name}</b>
                  <span className="min-w-0">{agent.path}</span>
                </li>
              ))}
            </ul>
            <p className="text-[18px] leading-snug text-muted">
              還沒裝：
              {AGENT_WHERE.map((agent, index) => (
                <span key={agent.name}>
                  {index > 0 && '、'}
                  <a
                    href={agent.download}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-paper underline decoration-line underline-offset-4 hover:decoration-paper"
                  >
                    {agent.download.replace('https://', '')}
                  </a>
                </span>
              ))}
            </p>
          </section>

          <section className="flex shrink-0 flex-col gap-3 rounded-2xl border border-line bg-panel px-6 py-4">
            <div className="flex items-center gap-3">
              <span className={LABEL}>跑完會看到</span>
              <MockTag className="ml-auto" />
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <div className="grid h-9 grid-cols-[170px_minmax(0,1fr)_64px] items-center bg-ink-soft px-4 text-[17px] font-semibold text-muted">
                <span>項目</span>
                <span>結果</span>
                <span className="text-center">通過</span>
              </div>
              {SAMPLE_RESULT.map((row) => (
                <div
                  key={row.item}
                  className="grid h-11 grid-cols-[170px_minmax(0,1fr)_64px] items-center border-t border-line-soft px-4 text-[19px] text-paper"
                >
                  <span className="font-semibold">{row.item}</span>
                  <code className="min-w-0 truncate font-mono text-[18px] [font-variant-ligatures:none]">{row.value}</code>
                  <span className="grid size-[26px] place-items-center justify-self-center rounded-full bg-teal text-on-accent">
                    <CheckMark size={14} />
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[19px] leading-snug text-paper">四項都通過，就可以到下一頁請 AI 做網站 🎉</p>
          </section>

          <section className="flex min-h-0 flex-1 flex-col gap-2.5 rounded-2xl border border-line bg-panel px-6 py-4">
            <span className={LABEL}>有沒過的</span>
            <p className="text-[20px] leading-snug text-paper">照 AI 說的做；要重裝，回〈課前準備〉：</p>
            <div className="flex flex-wrap gap-2.5">
              {REINSTALL.map((item) => (
                <SetupLink key={item.page} page={item.page} label={`${item.label} 第 ${item.page} 頁`} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * PromptGeneratorDemo — 請 AI 建構一個網站
 *
 * 只問一題「想做什麼」，其他八條需求寫死在提示詞裡（左邊列成上鎖的標籤）。
 * 畫面上看到的字 ＝ 複製出去的字。改到開頭那一行時會亮一下（6px acid 左粗條 ＋ 淡底，
 * 亮起瞬間、0.7 秒淡出）。
 *
 * 高度預算（800）：說明列 48 ＋ 16 ＋ 兩張卡 736
 *   左 736 ＝ 上下 48 ＋ 標題 84 ＋ 24 ＋ 題目 206（題目列 36、輸入框 56、點子兩排 90、間距 24）
 *        ＋ 24 ＋ 上鎖區 ≈ 350（需要 306：四排 48 ＋ 間距 36 ＋ 標籤 24 ＋ 14 ＋ 上下 40）。
 *   右 736 ＝ 上 20 ＋ 小標 26 ＋ 8 ＋ 提示詞 ≈ 560 ＋ 下 16 ＋ 底列 76。
 *        提示詞 21px、行高 31.5，文字寬約 970px（一行約 46 個中文字）：開頭 1 行、
 *        「技術要求：」1 行、八條共約 12 行、最後一句 1 行，≈ 15 行 × 31.5 ＝ 473，
 *        加條目間距 28、段落間距 20 ≈ 521。第 3、4、7 條會折成兩行，其餘刻意寫短保持一行。
 * 第一題的輸入框限制 24 個字，開頭那一行最長 34 字，不會折行。
 * ══════════════════════════════════════════════════════════════ */

/** 點子是按鈕，不放 emoji（講師 2026-12-14） */
const IDEAS = ['午餐吃什麼轉盤', '生日倒數計時', '旅行打包清單', '飲料點單小幫手'];
const WHAT_MAX = 24;

const FIXED: { tag: string; line: string }[] = [
  {
    tag: 'Node.js 22.19 以上',
    line: '我的電腦已經裝好 Node.js 22.19 以上和 Git，也已經用 gh 登入 GitHub。',
  },
  { tag: 'Vue 3 ＋ Vite', line: '使用 Vite 建立 Vue 3 專案。' },
  {
    tag: '純前端，不用 D1、R2',
    line: '只做前端：不使用 Cloudflare D1、R2，也不要寫後端；需要記住的資料先存在瀏覽器（localStorage）。',
  },
  {
    tag: '加上 Wrangler 設定',
    line: '加上 Wrangler 設定檔（wrangler.jsonc），讓 npm run build 產生的 dist 資料夾可以用 npx wrangler deploy 部署成 Cloudflare 的靜態網站。',
  },
  {
    tag: 'vite-plugin 只用 @1',
    line: '不需要 @cloudflare/vite-plugin；真的要用就裝 @cloudflare/vite-plugin@1，不要用 v2。',
  },
  { tag: '先在我的電腦預覽', line: '做好後，先教我用 npm run dev 在自己的電腦上預覽。' },
  {
    tag: '我自己手動部署',
    line: '不要幫我部署。我會自己到 Cloudflare 後台手動部署，最後告訴我「組建命令」和「部署命令」要填什麼。',
  },
  {
    tag: '推到我的 GitHub（private）',
    line: '完成後，用 gh 在我的 GitHub 建立一個 private repository，把專案推上去。',
  },
];

/** 去掉開頭的 emoji 與空白、結尾的標點 */
function cleanWhat(value: string) {
  return value
    .replace(/^[\p{Extended_Pictographic}️\s]+/u, '')
    .trim()
    .replace(/[。．.！!？?，,、；;：:\s]+$/u, '');
}

function buildPrompt(what: string) {
  const topic = cleanWhat(what);
  const first = topic ? `我想做一個小網站：${topic}。` : '我想做一個小網站，但還沒想好要做什麼，請先給我三個點子讓我選。';
  return { first, rules: FIXED.map((item) => item.line), last: '開始之前，有不清楚的地方先問我，一次只問一題。' };
}

function toPlainText(prompt: ReturnType<typeof buildPrompt>) {
  return [prompt.first, '', '技術要求：', ...prompt.rules.map((rule, i) => `${i + 1}. ${rule}`), '', prompt.last].join('\n');
}

export function PromptGeneratorDemo() {
  const [what, setWhat] = useState('');
  const [flash, setFlash] = useState(0);
  const { status, copy } = useCopy(2400);
  const prompt = buildPrompt(what);
  const answered = cleanWhat(what) !== '';

  useEffect(() => {
    if (flash === 0) return;
    const id = window.setTimeout(() => setFlash(0), 900);
    return () => window.clearTimeout(id);
  }, [flash]);

  const change = (value: string) => {
    setWhat(value.slice(0, WHAT_MAX));
    setFlash((v) => v + 1);
  };

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      <TopBar>
        <p className="min-w-0 text-[21px] text-paper">
          📋 複製後貼給 <b>Codex</b> 或 <b>Claude Code</b>（要能在你電腦上執行指令的 AI）。
          <span className="text-muted">聊天視窗版的 ChatGPT／Claude 碰不到你的電腦，做不到。</span>
        </p>
      </TopBar>

      <div className="grid min-h-0 flex-1 grid-cols-[700px_minmax(0,1fr)] gap-8">
        {/* 左：只問一題 */}
        <section className="flex min-h-0 flex-col gap-6 rounded-2xl border border-line bg-panel px-8 py-6">
          <div className="flex items-center gap-4">
            <Sticker name="codex-mode" size={84} />
            <div>
              <p className="font-display text-[30px] font-semibold text-paper">你只要回答一題</p>
              <p className="text-[19px] text-muted">其他技術需求，已經幫你寫進右邊的提示詞了</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-3 text-[24px] font-semibold text-paper">
              <HexNum n="1" size={40} on={answered} />
              想做什麼？用一句話說
            </p>
            <input
              type="text"
              value={what}
              maxLength={WHAT_MAX + 4}
              onChange={(event) => change(event.target.value)}
              placeholder="例如：午餐吃什麼轉盤"
              aria-label="想做什麼網站"
              className="h-14 rounded-xl border border-line bg-panel px-5 text-[24px] text-paper transition-colors duration-200 placeholder:text-muted focus:border-acid focus:outline-none"
            />
            <div className="flex flex-wrap gap-2.5">
              {IDEAS.map((idea) => {
                const on = what === idea;
                return (
                  <button
                    key={idea}
                    type="button"
                    aria-pressed={on}
                    onClick={() => change(on ? '' : idea)}
                    className={on ? `${CHIP} ${TONE_SOLID.acid}` : CHIP_OFF}
                  >
                    {idea}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-3.5 rounded-2xl border border-dashed border-line bg-ink-soft px-5 py-5">
            <span className={LABEL}>🔒 已經幫你寫好的需求</span>
            <div className="grid grid-cols-2 gap-3">
              {FIXED.map((item) => (
                <span
                  key={item.tag}
                  className="flex h-12 min-w-0 items-center gap-2 rounded-xl border border-line bg-panel px-3 text-[18px] font-semibold text-paper"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal text-on-accent">
                    <CheckMark size={14} />
                  </span>
                  <span className="truncate">{item.tag}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 右：產生的提示詞 */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
          <div className="flex min-h-0 flex-1 flex-col gap-1 px-7 pt-5 pb-4 text-[21px] leading-[1.5] text-paper">
            <span className={`${LABEL} mb-2`}>產生的提示詞（畫面上的字 ＝ 複製出去的字）</span>
            <p
              className={`rounded-lg border-l-[6px] px-3 font-semibold transition-colors ${
                flash ? 'border-l-acid bg-acid/14 duration-0' : 'border-l-transparent bg-transparent duration-700'
              }`}
            >
              {prompt.first}
            </p>
            <p className="mt-2.5 px-3 text-muted">技術要求：</p>
            <ol className="flex flex-col gap-1">
              {prompt.rules.map((rule, index) => (
                <li key={rule} className="flex gap-2 px-3">
                  <span className="w-7 shrink-0 font-mono text-faint">{index + 1}.</span>
                  <span className="min-w-0">{rule}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2.5 px-3">{prompt.last}</p>
          </div>

          <div className="flex h-[76px] shrink-0 items-center justify-between gap-5 border-t border-line bg-ink-soft pr-4 pl-7">
            <p className="text-[19px] text-muted">
              {status === 'failed' ? '瀏覽器擋下了複製，請手動選取上面的文字' : 'AI 會先問你幾個問題，照實回答就好 🙋'}
            </p>
            <button
              type="button"
              onClick={() => copy(toPlainText(prompt))}
              className={`inline-flex h-[52px] min-w-[210px] shrink-0 items-center justify-center gap-2 rounded-full border px-6 text-[21px] font-semibold transition-colors duration-200 ${
                status === 'copied' ? TONE_SOLID.teal : 'border-acid bg-acid text-on-accent hover:border-paper hover:bg-paper'
              }`}
            >
              {status === 'copied' ? '已複製' : '複製提示詞'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * DeployCarouselDemo — 丟上 Cloudflare
 *
 * 六張步驟截圖，用 shared 的 ShotCarousel。方向鍵留給翻投影片，輪播只用按鈕與縮圖。
 * 標記框 box 是以圖片本身為 100% 的百分比，量自 images/ 裡的原始截圖：
 *   deploy-1 1800×761   「建立應用程式」鈕 x 1595–1782、y 17–91
 *   deploy-2 1800×920   「Continue with GitHub」x 374–850、y 259–381
 *   deploy-3 1800×1257  組建命令輸入框 x 381–1381、y 583–676；「部署」鈕 x 1301–1424、y 1061–1141
 *   deploy-4 1800×750   四段進度列 x 7–1793、y 501–564
 *   deploy-5 1800×410   「生產」那一列 x 65–1735、y 203–295
 *   deploy-6 460×126    「造訪」鈕 x 246–438、y 20–95（小圖，maxZoom 2 → 顯示 920 寬）
 *
 * 高度預算（800）：說明列 48 ＋ 16 ＋ 輪播 736
 *   左：大圖框 ≈ 636（內容區 ≈ 1258 × 594）＋ 16 ＋ 縮圖 84
 *   右（480 寬）：步驟卡最高 ≈ 540（第 5 步多一塊網址說明）＋ 20 ＋ 自動部署小卡 ≈ 120
 * ══════════════════════════════════════════════════════════════ */

const UNDERLINE = 'font-semibold underline decoration-acid decoration-2 underline-offset-4';

/** 第 5 步：網址怎麼組成的 */
function UrlAnatomy() {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-ink-soft px-4 py-3">
      <code className="font-mono text-[18px] leading-snug break-all text-paper [font-variant-ligatures:none]">
        <span className={UNDERLINE}>你的專案名稱</span>.<span className={UNDERLINE}>你的子網域</span>.workers.dev
      </code>
      <p className="text-[17px] leading-snug text-muted">
        截圖裡的 casper-lecturer 是講師的子網域，你的會換成課前設定的那個（
        <a
          href={setupHref(SETUP_PAGE.cfReady)}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-acid underline underline-offset-2"
        >
          課前準備第 {SETUP_PAGE.cfReady} 頁
        </a>
        ）。
      </p>
    </div>
  );
}

const SHOTS: Shot[] = [
  {
    title: '建立應用程式',
    img: { src: deploy1, w: 1800, h: 761 },
    marks: [{ box: [88.6, 2.2, 10.4, 9.8], label: '點這裡' }],
    text: '登入 Cloudflare，左邊選單找到「運算 → Workers 和 Pages」，再按右上角的「建立應用程式」。',
    tip: 'Workers 和 Pages 共用這個入口，今天建立的是 Worker',
  },
  {
    title: '連接 GitHub',
    img: { src: deploy2, w: 1800, h: 920 },
    marks: [{ box: [20.8, 28.2, 26.4, 13.2], label: '選這個' }],
    text: '選「Continue with GitHub」。第一次會跳到 GitHub，問你要開放哪些 repository（All repositories 或 Only select repositories 都可以），授權完回來選你的專案。',
    tip: '下面那行「想要部署 Pages? 開始使用」不要點，今天走 Worker',
  },
  {
    title: '填組建命令，按「部署」',
    img: { src: deploy3, w: 1800, h: 1257 },
    marks: [
      { box: [21.2, 46.4, 55.6, 7.4], label: '填 npm run build' },
      { box: [72.3, 84.4, 6.8, 6.4], label: '最後按這個', at: 'left' },
    ],
    text: '「組建命令」填 npm run build，「部署命令」維持 npx wrangler deploy（就是 AI 最後告訴你的那兩行），再按右下角的「部署」。',
    tip: '「專案名稱」要跟 AI 寫的 wrangler.jsonc 裡的 name 一樣',
  },
  {
    title: '等它自動部署',
    img: { src: deploy4, w: 1800, h: 750 },
    marks: [{ box: [0.4, 66.8, 99.2, 8.4], label: '等它全部打勾' }],
    text: '它會自己跑：初始化 → 複製 → 安裝 → 部署。全部打勾就完成了，大約一兩分鐘，可以先去倒杯水 ☕',
    tip: '截圖上的「組建命令：無」是講師的範例專案，你的會顯示 npm run build',
  },
  {
    title: '切到「網域」，拿到網址',
    img: { src: deploy5, w: 1800, h: 410 },
    marks: [{ box: [3.6, 49.5, 92.8, 22.5], label: '這就是你的網址' }],
    text: '上方切到「網域」分頁，「生產」那一列就是你的網址。',
    extra: <UrlAnatomy />,
    tip: '這個網址任何人都打得開，可以直接傳給朋友',
  },
  {
    title: '按「造訪」，打開你的網站',
    img: { src: deploy6, w: 460, h: 126 },
    marks: [{ box: [53.5, 15.5, 41.8, 60], label: '造訪' }],
    text: '右上角的「造訪」會直接打開你的網站。旁邊的「編輯代碼」可以在線上看程式，今天先不用碰。',
    tip: '🎉 恭喜，你的網站上線了！',
  },
];

function RedeployNote() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-dashed border-line bg-ink-soft px-5 py-4">
      <Sticker name="rocket-launch" size={88} alt="" />
      <p className="text-[19px] leading-relaxed text-paper">
        之後改了程式、再推上 GitHub，Cloudflare 會<b>自動重新部署</b>，不用再按一次。
      </p>
    </div>
  );
}

export function DeployCarouselDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      <TopBar>
        <p className="min-w-0 text-[21px] text-paper">
          先確認：上一頁的 AI 已經把專案推上你的 GitHub（private 也可以），再跟著截圖一步一步按 👇
        </p>
      </TopBar>
      <ShotCarousel id="deploy" shots={SHOTS} index={index} onIndex={setIndex} maxZoom={2} side={<RedeployNote />} />
    </div>
  );
}
