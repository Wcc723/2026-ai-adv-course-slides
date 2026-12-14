import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { CHIP, CHIP_OFF, LABEL, TERM_BTN, TONE_CARD, TONE_SOLID, useCopy, useTyper } from '../shared/kit';
import {
  CheckMark,
  CopyButton,
  HexNum,
  MockTag,
  OsSwitch,
  OsTag,
  Sticker,
  TermBadge,
  TermCmd,
  TermOut,
  TermWindow,
} from '../shared/kit-ui';
import { useOs, type Os } from '../shared/os-store';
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
 *   EnvCheckDemo         確認工具都裝好了（新頁，取代來源的「安裝 Node.js（Mac · nvm）」）
 *   PromptGeneratorDemo  請 AI 建構一個網站：只問一題的提示詞產生器
 *   DeployCarouselDemo   丟上 Cloudflare：六張步驟截圖輪播（shared 的 ShotCarousel）
 *
 * 三頁都是 bare，根容器 `h-[800px] w-full max-w-[1820px]`。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源與改動（查證日 2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 來源：六角內部教育訓練〈Cloudflare 入門〉demos-handson.tsx（貼紙風、只有 macOS）。
 *
 * EnvCheckDemo（第 21 頁）
 *   - 安裝 Node.js 整段移到〈課前準備〉，這裡只「確認裝好了」：node -v、npm -v、
 *     git --version、gh auth status 四行。終端機依 Mac／Windows 換標題與提示字元。
 *   - 版本：Node.js 26 LTS v26.15.0、npm 11.21.3；Wrangler 4.173 需要 Node ≥ 22.19.0，
 *     所以及格線寫「22.19 以上」。git 的版本字串：Mac 是 Command Line Tools 附的
 *     git version 2.54.0 (Apple Git-157)（研究時的本機實測，學員的數字會不同），
 *     Windows 是 Git for Windows 2.56.1(2) 的 git version 2.56.1.windows.2。
 *   - gh auth status 的輸出照 gh 2.102.0 本機實測的格式，帳號換成 your-name，
 *     拿掉最後一行 Token scopes（各版本預設 scope 不一樣，不寫死）。
 *   - 「沒看到的話」連回〈課前準備〉：5 Node.js、6 Git、7 gh 安裝、8 gh 登入、10 檢查器。
 *     連結開新分頁（target=_blank），學員不會丟掉這份簡報看到的位置。
 *   - Windows 補充：npm 被執行原則擋下（「因為這個系統上已停用指令碼執行」）→
 *     Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned，要輸入 Y
 *     （預設是 N，只按 Enter 等於取消），不需要系統管理員，立即生效；
 *     裝完東西要開新的 PowerShell 視窗才抓得到（開新分頁不算）。
 *   - 「一次打完」用分號：node -v; npm -v; git --version; gh auth status。
 *     Windows PowerShell 5.1 不支援 &&，分號在 zsh 與 PowerShell 都能用。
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
 *   - 新的提示詞還沒有實際貼給 Codex／Claude Code 跑過：AI 會不會照做 @1、會不會用 gh
 *     建 private repository、最後給的組建／部署命令是不是 npm run build／npx wrangler deploy。
 *   - Windows 的「無法辨識 'node' 詞彙…」繁中字樣只核對過搜尋摘要；「已停用指令碼執行」
 *     那句有打開頁面核對。
 *   - 六張部署截圖是 2026-07 的後台，沒有重拍；deploy-5 的兩個開關看起來是灰的，
 *     沒確認 workers.dev 網址是不是預設就開；「造訪」鈕在哪一個分頁沒確認。
 *   - 第 3 步 tip「專案名稱要跟 wrangler.jsonc 的 name 一樣」沿用來源第二份簡報的講法，沒有重新查證。
 *   - GitHub App 的授權畫面（選 repository 那一頁）沒有截圖，只用文字帶過。
 *
 * ──────────────────────────────────────────────────────────────
 * 用色與浮水印
 * ──────────────────────────────────────────────────────────────
 *   第 21 頁 acid（選中、連結）＋ teal（✓ 跑過、終端機的「對了」章）；blue 只給 OsSwitch／OsTag。
 *   第 22 頁 acid（選中的點子、複製鈕、剛改到的那一行）＋ teal（上鎖需求的 ✓、已複製）。
 *   第 23 頁 acid（ShotCarousel 的標記與號碼）＋ amber（ShotCarousel 的 tip），自己加的東西不再用別的色。
 *   公開版浮水印在根容器右上角：三頁最上面都是一條 h-12 的說明列，右側 220px 留空，
 *   底下的卡片從 y = 64 以後才開始。
 * ══════════════════════════════════════════════════════════════ */

/** 〈課前準備〉的頁碼（1 起算，對應 ?s=N） */
const SETUP_PAGE = { node: 5, git: 6, ghInstall: 7, ghLogin: 8, verify: 10, cfReady: 12 } as const;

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
 * EnvCheckDemo — 確認工具都裝好了
 *
 * 左：四顆指令鈕 ＋ 假終端機。點一顆就用 useTyper 打出來、再印出輸出；
 *     「一次跑完」依序跑還沒跑過的。終端機底板是 TermWindow（bg-paper 近黑），
 *     裡面只放 ink 系的字，「對了」用 TermBadge 實心章標。
 * 右：「看到這些就對了」檢查清單 ＋ 目前選中那一行的「沒看到的話」修法。
 *
 * 高度預算（800）：說明列 48 ＋ 20 ＋ 主體 732
 *   左 732 ＝ 指令鈕 84 ＋ 16 ＋ 終端機 560 ＋ 16 ＋ 一次打完 56。
 *        終端機內容最多 13 行 × 28 ＝ 364（node 2、npm 2、git 2、gh 6、提示字元 1），
 *        加標題列 48、上下 32，共 444。
 *   右 732 ＝ 檢查清單 ≈ 273 ＋ 16 ＋ 修法卡 ≈ 443。修法卡最多三條（gh），
 *        每條 ≈ 108（錯誤訊息一行 30 ＋ 6 ＋ 說明兩行 52 ＋ 上下 20），三條 ＋ 間距 ＋ 標題 ≈ 420。
 *        錯誤訊息一律截成一行（後面用「…」），寬度 664px 的 17px 等寬字約 60 字。
 * ══════════════════════════════════════════════════════════════ */

type CheckId = 'node' | 'npm' | 'git' | 'gh';

interface Fix {
  /** 學員看到的東西：終端機印出的原文（raw），或一句描述 */
  see: string;
  raw?: boolean;
  /** 怎麼做 */
  todo: string;
  /** 連到〈課前準備〉第幾頁 */
  page?: number;
  /** 要貼的指令（附複製鈕） */
  copy?: string;
}

interface Check {
  id: CheckId;
  cmd: string;
  label: string;
  out: Record<Os, string[]>;
  /** 第幾行輸出旁邊蓋「✓ 對了」 */
  hit: number;
  /** 檢查清單：看到這個就對了 */
  expect: string;
  expectNote: string;
  fixes: Record<Os, Fix[]>;
}

const EXEC_POLICY = 'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned';
const ALL_IN_ONE = 'node -v; npm -v; git --version; gh auth status';

/** Windows PowerShell 找不到指令時的紅字（只取開頭，畫面放得下一行） */
function notFoundWin(name: string) {
  return `${name} : 無法辨識 '${name}' 詞彙是否為 Cmdlet…`;
}

const NODE_TOO_OLD: Fix = {
  see: '版本比 v22.19 舊，例如 v20.x、v22.12',
  todo: 'Wrangler 需要 22.19 以上，照課前準備裝 Node.js 26（LTS）。',
  page: SETUP_PAGE.node,
};

const NUMBER_DIFFERS: Fix = {
  see: '數字跟這裡不一樣',
  todo: '沒關係，有印出「數字.數字.數字」就是裝好了。',
};

const GH_NOT_LOGGED_IN: Fix = {
  see: 'You are not logged into any GitHub hosts.',
  raw: true,
  todo: '還沒登入：照課前準備跑 gh auth login，用瀏覽器授權。',
  page: SETUP_PAGE.ghLogin,
};

const GH_WRONG_ACCOUNT: Fix = {
  see: 'Logged in 後面不是你的帳號',
  todo: '先打 gh auth logout 登出，再照課前準備重新登入。',
  page: SETUP_PAGE.ghLogin,
};

const CHECKS: Check[] = [
  {
    id: 'node',
    cmd: 'node -v',
    label: 'Node.js 的版本',
    out: { mac: ['v26.15.0'], win: ['v26.15.0'] },
    hit: 0,
    expect: 'v26.15.0',
    expectNote: '22.19 以上都可以',
    fixes: {
      mac: [
        {
          see: 'zsh: command not found: node',
          raw: true,
          todo: '把終端機整個關掉（⌘Q）再打開，重打一次。還是一樣就照課前準備用 nvm 重裝。',
          page: SETUP_PAGE.node,
        },
        NODE_TOO_OLD,
      ],
      win: [
        {
          see: notFoundWin('node'),
          raw: true,
          todo: '把 PowerShell 視窗整個關掉，開一個新的（開新分頁不算）。還是一樣就照課前準備重裝。',
          page: SETUP_PAGE.node,
        },
        NODE_TOO_OLD,
      ],
    },
  },
  {
    id: 'npm',
    cmd: 'npm -v',
    label: 'npm 的版本',
    out: { mac: ['11.21.3'], win: ['11.21.3'] },
    hit: 0,
    expect: '11.21.3',
    expectNote: '有版本號就對了',
    fixes: {
      mac: [
        {
          see: 'zsh: command not found: npm',
          raw: true,
          todo: 'npm 是跟著 Node.js 一起裝的。node -v 也不行的話，照課前準備裝 Node.js。',
          page: SETUP_PAGE.node,
        },
        NUMBER_DIFFERS,
      ],
      win: [
        {
          see: 'npm : 因為這個系統上已停用指令碼執行…',
          raw: true,
          todo: '貼上這行，問你要不要變更時輸入 Y 再按 Enter（只按 Enter 等於取消）。只改你自己的帳號，不需要系統管理員。',
          copy: EXEC_POLICY,
        },
        NUMBER_DIFFERS,
      ],
    },
  },
  {
    id: 'git',
    cmd: 'git --version',
    label: 'Git 的版本',
    out: { mac: ['git version 2.54.0 (Apple Git-157)'], win: ['git version 2.56.1.windows.2'] },
    hit: 0,
    expect: 'git version 2.…',
    expectNote: '數字不一樣沒關係',
    fixes: {
      mac: [
        {
          see: 'xcode-select: note: No developer tools were found…',
          raw: true,
          todo: '同時會跳出安裝視窗：按「安裝」（不要按「取得 Xcode」），跑完再打一次。',
          page: SETUP_PAGE.git,
        },
      ],
      win: [
        {
          see: notFoundWin('git'),
          raw: true,
          todo: '先開一個新的 PowerShell 視窗再試。還是一樣，照課前準備用 winget 安裝 Git。',
          page: SETUP_PAGE.git,
        },
      ],
    },
  },
  {
    id: 'gh',
    cmd: 'gh auth status',
    label: 'GitHub 登入了沒',
    out: {
      mac: [
        'github.com',
        '  ✓ Logged in to github.com account your-name (keyring)',
        '  - Active account: true',
        '  - Git operations protocol: https',
        '  - Token: gho_************************************',
      ],
      win: [
        'github.com',
        '  ✓ Logged in to github.com account your-name (keyring)',
        '  - Active account: true',
        '  - Git operations protocol: https',
        '  - Token: gho_************************************',
      ],
    },
    hit: 1,
    expect: 'Logged in',
    expectNote: '後面是你的帳號',
    fixes: {
      mac: [
        GH_NOT_LOGGED_IN,
        {
          see: 'zsh: command not found: gh',
          raw: true,
          todo: 'gh 還沒裝好，照課前準備安裝。',
          page: SETUP_PAGE.ghInstall,
        },
        GH_WRONG_ACCOUNT,
      ],
      win: [
        GH_NOT_LOGGED_IN,
        {
          see: notFoundWin('gh'),
          raw: true,
          todo: '先開一個新的 PowerShell 視窗再試；還是一樣，照課前準備安裝 gh。',
          page: SETUP_PAGE.ghInstall,
        },
        GH_WRONG_ACCOUNT,
      ],
    },
  },
];

const CHECK: Record<CheckId, Check> = {
  node: CHECKS[0],
  npm: CHECKS[1],
  git: CHECKS[2],
  gh: CHECKS[3],
};

/** 深底終端機標題列上的按鈕；停用時換成 line 字，不用 opacity */
const TERM_BTN_SAFE = `${TERM_BTN} disabled:cursor-default disabled:border-ink/20 disabled:text-line disabled:hover:bg-transparent`;

/** 實心 teal 的小勾（跑過了） */
function DoneDot() {
  return (
    <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-teal text-on-accent">
      <CheckMark size={14} />
    </span>
  );
}

export function EnvCheckDemo() {
  const [os] = useOs();
  const [ran, setRan] = useState<CheckId[]>([]);
  const [active, setActive] = useState<CheckId>('node');
  const [current, setCurrent] = useState<CheckId | null>(null);
  const typer = useTyper(45);
  const busy = current !== null;
  const pending = CHECKS.filter((item) => !ran.includes(item.id)).map((item) => item.id);
  const check = CHECK[active];

  /** 依序打出 queue 裡的指令，每打完一行就印出輸出、再打下一行 */
  function typeQueue(queue: CheckId[]) {
    const [head, ...rest] = queue;
    if (!head) return;
    setActive(head);
    setCurrent(head);
    typer.start(CHECK[head].cmd, () => {
      setRan((prev) => (prev.includes(head) ? prev : [...prev, head]));
      setCurrent(null);
      typeQueue(rest);
    });
  }

  const run = (id: CheckId) => {
    setActive(id);
    if (busy || ran.includes(id)) return;
    typeQueue([id]);
  };

  const runAll = () => {
    if (busy) return;
    typeQueue(pending);
  };

  const clear = () => {
    typer.reset();
    setCurrent(null);
    setRan([]);
  };

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <TopBar>
        <OsSwitch />
        <p className="min-w-0 text-[21px] text-paper">
          {os === 'mac' ? (
            <>
              打開<b>「終端機」</b>，一行一行打（或點下面的指令），跟右邊對答案 👉
            </>
          ) : (
            <>
              打開 <b>PowerShell</b>，一行一行打（或點下面的指令），跟右邊對答案。剛裝完東西？
              <b>開一個新視窗</b>再打 👉
            </>
          )}
        </p>
      </TopBar>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_736px] gap-6">
        {/* 左：指令鈕 ＋ 終端機 */}
        <div className="flex min-h-0 flex-col gap-4">
          <div className="grid shrink-0 grid-cols-4 gap-3">
            {CHECKS.map((item) => {
              const on = item.id === active;
              const done = ran.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => run(item.id)}
                  className={`flex h-[84px] min-w-0 flex-col justify-center gap-1 rounded-xl px-4 text-left transition-colors duration-200 ${
                    on ? TONE_CARD.acid : 'border border-line border-l-[6px] border-l-line bg-panel hover:border-faint'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {done ? <DoneDot /> : <span className="size-[26px] shrink-0 rounded-full border border-faint" />}
                    <code className="min-w-0 truncate font-mono text-[20px] font-semibold text-paper [font-variant-ligatures:none]">
                      {item.cmd}
                    </code>
                  </span>
                  <span className="truncate pl-9 text-[17px] text-muted">{done ? '跑過了，對一下答案' : item.label}</span>
                </button>
              );
            })}
          </div>

          <TermWindow
            os={os}
            className="flex-1"
            right={
              <>
                <MockTag>✏️ 示意畫面</MockTag>
                <button type="button" onClick={runAll} disabled={busy || pending.length === 0} className={TERM_BTN_SAFE}>
                  一次跑完
                </button>
                <button type="button" onClick={clear} disabled={!busy && ran.length === 0} className={TERM_BTN_SAFE}>
                  清除
                </button>
              </>
            }
          >
            {!busy && ran.length === 0 && <TermOut dim>（點上面的指令，這裡會一個字一個字打出來）</TermOut>}
            {ran.map((id) => {
              const item = CHECK[id];
              return (
                <Fragment key={id}>
                  <TermCmd os={os}>{item.cmd}</TermCmd>
                  {item.out[os].map((line, index) => (
                    <TermOut key={line}>
                      {line}
                      {index === item.hit && (
                        <span className="ml-3 align-middle">
                          <TermBadge tone="teal">✓ 對了</TermBadge>
                        </span>
                      )}
                    </TermOut>
                  ))}
                </Fragment>
              );
            })}
            {busy ? (
              <TermCmd os={os} cursor>
                {typer.typed}
              </TermCmd>
            ) : (
              <TermCmd os={os} cursor />
            )}
          </TermWindow>

          <div className="flex h-14 shrink-0 items-center gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-ink-soft py-1.5 pr-1.5 pl-4">
              <span className="shrink-0 text-[17px] font-semibold text-muted">一次打完</span>
              <code className="min-w-0 flex-1 truncate font-mono text-[19px] text-paper [font-variant-ligatures:none]">
                {ALL_IN_ONE}
              </code>
              <CopyButton text={ALL_IN_ONE} className="h-10" />
            </div>
            <SetupLink page={SETUP_PAGE.verify} label="貼進課前準備的檢查器" />
          </div>
        </div>

        {/* 右：檢查清單 ＋ 沒看到的話 */}
        <div className="flex min-h-0 flex-col gap-4">
          <section className="shrink-0 rounded-2xl border border-line bg-panel px-5 py-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-[21px] font-semibold text-paper">✅ 看到這些就對了</p>
              <span className="text-[17px] text-muted">跑過 {ran.length} / 4</span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {CHECKS.map((item) => {
                const on = item.id === active;
                const done = ran.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(item.id)}
                      className={`flex h-[46px] w-full items-center gap-3 rounded-lg px-3 text-left transition-colors duration-200 ${
                        on ? TONE_CARD.acid : 'border border-transparent border-l-[6px] border-l-transparent hover:bg-panel-lift'
                      }`}
                    >
                      {done ? <DoneDot /> : <span className="size-[26px] shrink-0 rounded-full border border-faint" />}
                      <code className="w-[160px] shrink-0 font-mono text-[18px] text-paper [font-variant-ligatures:none]">
                        {item.cmd}
                      </code>
                      <code className="shrink-0 font-mono text-[18px] font-semibold text-paper">{item.expect}</code>
                      <span className="min-w-0 truncate text-[17px] text-muted">{item.expectNote}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="flex min-h-0 flex-1 flex-col gap-3 rounded-2xl border border-line bg-panel px-5 py-4">
            <div className="flex items-center gap-3">
              <p className="text-[21px] font-semibold text-paper">🔧 沒看到的話</p>
              <code className="rounded-md border border-line bg-ink-soft px-2 font-mono text-[18px] leading-[30px] text-paper [font-variant-ligatures:none]">
                {check.cmd}
              </code>
              <OsTag os={os} className="ml-auto" />
            </div>
            <ul key={`${active}-${os}`} className="slide-enter flex flex-col gap-2.5">
              {check.fixes[os].map((fix) => (
                <FixItem key={fix.see} fix={fix} />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function FixItem({ fix }: { fix: Fix }) {
  return (
    <li className="flex flex-col gap-1.5 rounded-xl border border-line-soft bg-panel px-4 py-2.5">
      {fix.raw ? (
        <code className="truncate rounded-md bg-ink-soft px-2.5 font-mono text-[17px] leading-[30px] text-paper [font-variant-ligatures:none]">
          {fix.see}
        </code>
      ) : (
        <p className="text-[19px] leading-[30px] font-semibold text-paper">🤔 {fix.see}</p>
      )}
      <div className="flex items-start gap-3">
        <p className="min-w-0 flex-1 text-[19px] leading-[26px] text-paper">
          <span aria-hidden="true" className="text-muted">
            →{' '}
          </span>
          {fix.todo}
        </p>
        {fix.page !== undefined && <SetupLink page={fix.page} />}
      </div>
      {fix.copy && (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-ink-soft py-1.5 pr-1.5 pl-3">
          <code className="min-w-0 flex-1 font-mono text-[17px] leading-[24px] break-all text-paper [font-variant-ligatures:none]">
            {fix.copy}
          </code>
          <CopyButton text={fix.copy} className="h-10" />
        </div>
      )}
    </li>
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
