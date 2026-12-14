import { useState, type ReactNode } from 'react';
import { LABEL, TONE_CARD, TONE_SOLID } from '../shared/kit';
import { CopyButton, CrossMark, OsSwitch, PointHere, TermBadge, TermCmd, TermOut, TermWindow } from '../shared/kit-ui';
import { useOs, type Os } from '../shared/os-store';
import { ShotCarousel, type Img, type Mark, type Phase, type Shot } from '../shared/shot-carousel';
import { AiPanel, AiSideHint, ModeSwitch, type Ask } from './ai-mode';
import { useMode } from './mode-store';
import { ghPrompt, gitPrompt, nodePrompt, NVM_TAG, type Block } from './prompts';
import nvmTopShot from './images/node-macos-nvm-top.webp';
import msiShot from './images/node-windows-prebuilt-msi.webp';

/* ══════════════════════════════════════════════════════════════
 * 〈課前準備〉第 5–7 頁：安裝 Node.js、Git、GitHub CLI（gh）
 *
 *   NodeInstallDemo  第 5 頁 · ① 安裝 Node.js（Mac 9 步，用 nvm／Windows 8 步）
 *   GitInstallDemo   第 6 頁 · ② 安裝 Git（Mac 4 步／Windows 5 步）
 *   GhInstallDemo    第 7 頁 · ② 安裝 GitHub CLI（Mac 6 步／Windows 4 步）
 *
 * 講師原則（2026-12-14）：每一步只寫「做什麼」與「會看到什麼」，不寫理由、背景、版本相容性。
 * 錯誤處理只寫「看到 X → 做 Y」。Mac 原本第 2 步「官網預設用 nvm」的截圖頁整步拿掉（只是在說明為什麼用 nvm）。
 *
 * 新寫的三頁（沒有來源簡報；〈Cloudflare 入門〉第 21 頁只有 Mac＋nvm，這裡整個重寫）。
 * 三頁共用同一個殼：左上 OsSwitch ＋ ModeSwitch（自己裝／交給 AI）＋ 一句導言，
 * 下面是 ShotCarousel（左大圖、下縮圖、右這一步要做什麼，右欄最下面是「交給 AI」的入口）。
 * 切到「交給 AI」時整塊換成 AiPanel：那一頁的提示詞（prompts.ts）＋ 一定要用 Codex／Claude Code 的警告。
 * 切 Mac／Windows 時整組步驟換掉、回到第 1 步（內層元件 key={os}）。
 * 每一步：右欄有可以複製的指令（CmdCard，會折行不截斷，看到的字＝複製的字）＋ 💡 提示，
 * 左邊是截圖或手繪示意（ShotCarousel 自動貼「示意畫面」）；終端機畫面一律是預期看到的輸出。
 *
 * ──────────────────────────────────────────────────────────────
 * 內容來源（查證日 2026-12-13；研究筆記 node.md、gh.md）
 * ──────────────────────────────────────────────────────────────
 * Node.js
 * - 26 是 Active LTS：v26.15.0（2026-12-07），附 npm 11.21.3（nodejs.org/dist/index.json）。
 * - Mac：用 nvm（講師指定；nodejs.org 在 macOS 預設的安裝方式就是 nvm，constants.json 的第一筆、recommended）。
 *   nvm v0.42.0（2026-12-12 發布；官網的 snippet 當天還是 v0.41.0，PR #9391 待合併，兩版都能用）。
 *   順序：xcode-select --install（install.sh 第 495 行：沒有命令列開發者工具、git 與 curl 都是系統內建時
 *   直接 exit 1）→ touch ~/.zshrc（新 Mac 沒有這個檔，install.sh 只印 Profile not found、不會建立）→
 *   curl … | bash → 重開終端機、command -v nvm → nvm install 26（第一個裝的版本自動成為 default）→
 *   新視窗 node -v; npm -v。終端機畫面照 install.sh／nvm.sh v0.42.0 的 echo 字串（研究筆記 nvm.md §4、§5），
 *   Creating default alias 那行的「 *」是 v0.40.4 起才有的（輸出不是 tty 時），網路上沒有 * 的舊截圖是更早的版本。
 * - Windows 主線：.msi，一般電腦 x64、ARM 筆電 arm64。安裝精靈只有英文（i18n 只有 en-us.wxl），
 *   頁面標題與「Tools for Native Modules」的勾選文字照 product.wxs；勾了會另外裝 Chocolatey、
 *   Python 與 VS Build Tools（install_tools.bat 寫約 7 GiB），這堂課用不到。
 * - Windows 備案：winget install -e --id OpenJS.NodeJS.LTS（裝的是同一個官方 .msi，machine scope，會跳 UAC）。
 * - Windows 第一次跑 npm 會被執行原則擋（.msi 有裝 npm.ps1，Win10／11 用戶端預設 Restricted）：
 *   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned，輸入 Y（預設是 N），不用系統管理員；
 *   或改打 npm.cmd。PowerShell 的錯誤只留第一句（繁中字樣照台灣社群文章核對過）。
 * - 官網頂端的綠色「Want new features sooner?」橫幅連到 27 alpha，標成「不要點」。
 * - 截圖：node-macos-nvm-top、node-windows-prebuilt-msi（1161×689，講師 Chrome）。
 *   Windows 那張選的是 ARM64，畫面上的提示寫「一般電腦選 x64」；下載頁上方那張是在 Mac 拍的，Windows 版沿用並註明。
 *   標記座標量自原圖像素。
 * Git
 * - Mac：第 5 頁裝 nvm 前已經裝了命令列開發者工具，Git 就在裡面，這頁多半只是確認。
 *   還沒裝的人：git --version 觸發命令列開發者工具（Apple 文件：fresh install 執行 git 會提示安裝 CLT），
 *   按「安裝」、同意授權、等它跑完。大小 0.5～1 GB、5～15 分鐘是經驗值，畫面寫「大約」。
 *   Apple 內建 git 版本實測為 2.54.0 (Apple Git-157)。
 * - Windows：winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements，
 *   會跳 UAC；備案 git-scm.com/install/windows（64-bit x64 Setup／ARM64 Setup），精靈只改兩頁：
 *   編輯器改 Notepad、預設分支改 main（照 Git for Windows 的 install.iss）。版本 2.56.1.windows.2。
 * GitHub CLI
 * - v2.107.0（2026-12-10）。Mac：github.com/cli/cli/releases/latest 的 gh_2.107.0_macOS_universal.pkg（約 29 MB），
 *   沒有簽章（pkgutil 實測 no signature），第一次會被擋，到「系統設定 › 隱私權與安全性」按「強制打開」
 *   （Apple 繁中說明 102445；按鈕約一小時內有效）。macOS 15 起右鍵 › 打開已經不能繞過，所以不教。
 *   cli.github.com 首頁的 Download 給的是 Intel 的 .zip，所以叫學員走發行頁。有 Homebrew 的人 brew install gh。
 * - Windows：winget install --id GitHub.cli -e --source winget --accept-source-agreements --accept-package-agreements，
 *   官方文件特別寫「要開新視窗，只開新分頁不夠」。winget 上當天是 2.106.1（通常晚幾天）。備案 .msi。
 * - 先裝 Git 再裝 gh：gh auth login 回答 Authenticate Git 時，電腦沒有 git 會直接中止。
 * - 多個指令用「;」分隔（Windows PowerShell 5.1 不支援 &&）。
 *
 * ──────────────────────────────────────────────────────────────
 * 待講師實測（手繪示意的字樣沒有實機截圖核對）
 * ──────────────────────────────────────────────────────────────
 * - macOS 安裝程式左欄的步驟名稱（簡介／許可證／目標位置／安裝類型／安裝／摘要）與按鈕「返回／繼續／關閉」；
 *   gh 的安裝程式左欄是否跟 Node 一樣
 * - 命令列開發者工具的對話框字樣與按鈕（畫面標「大意」）、下載進度視窗的長相
 * - gh .pkg 被擋的對話框（「無法打開」、「完成」、「丟到垃圾桶」）與「隱私權與安全性」裡那一列的字樣
 * - Windows「使用者帳戶控制」視窗上顯示的程式名稱（畫面留白註明）
 * - winget 安裝時的輸出（畫面只寫「印出下載進度和幾行訊息」，沒有逐字列出）
 * - Set-ExecutionPolicy 確認提示的繁中字樣（只寫「跳出一段執行原則變更的說明」）
 *
 * ──────────────────────────────────────────────────────────────
 * 用色（每頁兩支）：acid（ShotCarousel 的步驟、標記、PointHere、終端機裡的狀態章）＋ amber（💡 提示）
 * ──────────────────────────────────────────────────────────────
 * 示意畫面一律中性色（panel／ink-soft／line）；「不是這個」用 faint 字 ＋ 叉，不另外加強調色。
 * ShotCarousel 的 wrong 標記會多一顆實心 danger 叉（第三支色），所以 27 alpha 橫幅只用手指貼寫「這條不要點」。
 *
 * ──────────────────────────────────────────────────────────────
 * 高度預算：根容器 h-[800px] max-w-[1820px]（bare）
 * ──────────────────────────────────────────────────────────────
 *   TopBar 48 ＋ gap 20 ＋ ShotCarousel 732
 *   左欄：大圖框 600（內框約 1238 × 558）＋ 16 ＋ 縮圖列 116（分組小標 26 ＋ 縮圖 84）
 *   示意畫面一律 ≤ 480 高、≤ 1100 寬：大圖框左上角的「示意畫面」標籤才不會被蓋住
 *   右欄 500 寬（內文約 437）：步驟卡最多約 500 高（標題兩行、內文四行、指令、提示三行）
 * ══════════════════════════════════════════════════════════════ */

/* ── 共用的殼 ─────────────────────────────────────────────── */

/**
 * 每頁最上面一列：Mac／Windows 切換 ＋「自己裝／交給 AI」切換 ＋ 一句導言。
 * 右邊 220px 留白給公開版浮水印。
 */
function TopBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-5 pr-[220px]">
      <OsSwitch />
      <ModeSwitch />
      <p className="min-w-0 truncate text-[21px] text-muted">{children}</p>
    </div>
  );
}

interface Flow {
  shots: Shot[];
  phases: Phase[];
}

/** 「交給 AI」時右邊要寫的東西（提示詞本身在 prompts.ts） */
interface AiSpec {
  title: string;
  blocks: Block[];
  asks: Ask[];
  after: ReactNode;
}

/** 一組步驟。外層用 key={os} 換掉整個元件，切作業系統時會回到第 1 步 */
function StepFlow({ id, flow }: { id: string; flow: Flow }) {
  const [index, setIndex] = useState(0);
  return (
    <ShotCarousel
      id={id}
      shots={flow.shots}
      phases={flow.phases}
      index={index}
      onIndex={setIndex}
      panelW={500}
      side={<AiSideHint />}
    />
  );
}

function InstallPage({
  name,
  lead,
  flows,
  ai,
}: {
  name: string;
  lead: ReactNode;
  flows: Record<Os, Flow>;
  ai: Record<Os, AiSpec>;
}) {
  const [os] = useOs();
  const [mode] = useMode();
  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <TopBar>{lead}</TopBar>
      {mode === 'ai' ? (
        <AiPanel key={`${name}-ai-${os}`} os={os} {...ai[os]} />
      ) : (
        <StepFlow key={os} id={`${name}-${os}`} flow={flows[os]} />
      )}
    </div>
  );
}

/* ── 零件 ─────────────────────────────────────────────────── */

/** 說明文字裡的一小段指令 */
function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md bg-ink-soft px-1.5 font-mono text-[18px] text-paper [font-variant-ligatures:none]">
      {children}
    </code>
  );
}

/**
 * agent 的環境是 App 啟動時、對話開始時拍的快照：裝完要完全結束 App、開新對話（agents-nvm.md §2）。
 * Windows 的 App 關掉視窗還會留在通知區域，所以要寫出怎麼真的結束。
 */
const AGENT_REOPEN: Record<Os, Ask> = {
  mac: { icon: '🔁', text: '裝完：用 ⌘Q 結束終端機和 Codex／Claude App，重開後開新對話。' },
  win: { icon: '🔁', text: '裝完：關掉 PowerShell；Codex／Claude App 在右下角通知區域按右鍵結束，重開後開新對話。' },
};

/**
 * 一行可以複製的指令或網址：會折行，不截斷（看到的字＝複製的字）。
 * sunk：放在右欄（bg-panel）時用凹下去的 ink-soft 底；放在大圖框（ink-soft）裡用 panel 底。
 * stack：太長的網址，複製鈕換到下一行。
 */
function CmdCard({ cmd, sunk = false, stack = false }: { cmd: string; sunk?: boolean; stack?: boolean }) {
  return (
    <div
      className={`flex w-full rounded-xl border border-line py-1.5 pr-1.5 pl-5 ${sunk ? 'bg-ink-soft' : 'bg-panel'} ${
        stack ? 'flex-col items-stretch gap-1.5 pt-2.5' : 'items-center gap-4'
      }`}
    >
      <code
        className={`min-w-0 font-mono text-[19px] leading-[28px] break-all text-paper [font-variant-ligatures:none] ${stack ? '' : 'flex-1'}`}
      >
        {cmd}
      </code>
      <CopyButton text={cmd} className={`h-10 ${stack ? 'self-end' : ''}`} />
    </div>
  );
}

/** 終端機示意 */
function Term({ os, className = 'w-[980px]', children }: { os: Os; className?: string; children: ReactNode }) {
  return (
    <TermWindow os={os} className={className}>
      {children}
    </TermWindow>
  );
}

/** 提示字元又出現 ＋ 一顆狀態章 */
function Done({ os, children = '✓ 跑完了' }: { os: Os; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <TermCmd os={os} cursor />
      <TermBadge tone="acid">{children}</TermBadge>
    </div>
  );
}

/** 「先看看有沒有裝過」：指令 → 找不到的訊息 → 提示字元 */
function CheckTerm({ os, cmd, out, dim }: { os: Os; cmd: string; out: string; dim?: string }) {
  return (
    <Term os={os}>
      <TermCmd os={os}>{cmd}</TermCmd>
      <TermOut>{out}</TermOut>
      {dim && <TermOut dim>{dim}</TermOut>}
      <TermCmd os={os} cursor />
    </Term>
  );
}

/** 「裝好了」：指令 → 版本號 → 提示字元 ＋ 狀態章 */
function VerifyTerm({ os, cmd, out }: { os: Os; cmd: string; out: string[] }) {
  return (
    <Term os={os}>
      <TermCmd os={os}>{cmd}</TermCmd>
      {out.map((line) => (
        <TermOut key={line}>{line}</TermOut>
      ))}
      <Done os={os}>✓ 裝好了</Done>
    </Term>
  );
}

/** 手繪畫面上的假按鈕 */
function FakeBtn({
  children,
  main = false,
  off = false,
  wide = false,
}: {
  children: ReactNode;
  main?: boolean;
  off?: boolean;
  wide?: boolean;
}) {
  const skin = main ? TONE_SOLID.acid : off ? 'border-line-soft bg-panel text-faint' : 'border-line bg-panel text-paper';
  return (
    <span
      className={`inline-flex h-10 items-center justify-center rounded-lg border px-5 text-[18px] font-semibold whitespace-nowrap ${
        wide ? 'w-full' : ''
      } ${skin}`}
    >
      {children}
    </span>
  );
}

/** 按鈕底下掛一張手指貼（外層要留 pb-12 給它） */
function Pointed({ children, label, side = 'left' }: { children: ReactNode; label: string; side?: 'left' | 'right' }) {
  return (
    <span className="relative inline-flex">
      {children}
      <span className={`absolute top-full mt-2 ${side === 'left' ? 'left-0' : 'right-0'}`}>
        <PointHere label={label} />
      </span>
    </span>
  );
}

/** 按鈕底下的「不是這個」 */
function NotThis({ children, label = '不要按' }: { children: ReactNode; label?: string }) {
  return (
    <span className="relative inline-flex">
      {children}
      <span className="absolute top-full left-0 mt-2.5 inline-flex items-center gap-1.5 text-[17px] font-semibold whitespace-nowrap text-muted">
        <CrossMark size={15} />
        {label}
      </span>
    </span>
  );
}

/** 文字的灰色佔位條：手繪畫面裡「這裡有一段說明」 */
function Placeholder({ widths = ['92%', '78%', '86%', '58%'] }: { widths?: string[] }) {
  return (
    <div className="flex flex-col gap-3">
      {widths.map((width, i) => (
        <span key={i} className="block h-3 rounded-full bg-line-soft" style={{ width }} />
      ))}
    </div>
  );
}

function MacWindow({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-line bg-panel ${className}`}>
      <div className="relative flex h-11 items-center gap-2 border-b border-line-soft bg-ink-soft px-4">
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold text-muted">{title}</span>
      </div>
      {children}
    </div>
  );
}

function WinWindow({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-lg border border-line bg-panel ${className}`}>
      <div className="flex h-10 items-center border-b border-line-soft bg-ink-soft pl-4 text-[17px] text-muted">
        <span className="truncate">{title}</span>
        <span aria-hidden="true" className="ml-auto flex gap-5 pr-4 font-mono text-[16px]">
          <span>—</span>
          <span>☐</span>
          <span>✕</span>
        </span>
      </div>
      {children}
    </div>
  );
}

/** 一串提醒（emoji ＋ 一句話） */
function NoteList({ items }: { items: [string, ReactNode][] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map(([icon, text]) => (
        <li
          key={icon}
          className="flex items-start gap-3 rounded-xl border border-line bg-panel px-5 py-3 text-[19px] leading-snug text-paper"
        >
          <span aria-hidden="true" className="shrink-0">
            {icon}
          </span>
          <span className="min-w-0">{text}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── macOS 安裝程式 ───────────────────────────────────────── */

const MAC_STEPS = ['簡介', '許可證', '目標位置', '安裝類型', '安裝', '摘要'];

function MacInstallerMock({
  app,
  at,
  button,
  point,
  children,
}: {
  app: string;
  /** 目前在左欄第幾步（0 起算） */
  at: number;
  button: string;
  point: string;
  children?: ReactNode;
}) {
  return (
    <MacWindow title={`安裝 ${app}`} className="w-[900px]">
      <div className="grid h-[400px] grid-cols-[220px_minmax(0,1fr)]">
        <ol className="flex flex-col gap-3.5 border-r border-line-soft bg-ink-soft px-6 py-7">
          {MAC_STEPS.map((name, i) => (
            <li
              key={name}
              className={`flex items-center gap-3 text-[19px] ${i === at ? 'font-semibold text-paper' : i < at ? 'text-muted' : 'text-faint'}`}
            >
              <span
                className={`size-3 shrink-0 rounded-full ${i === at ? 'bg-acid' : i < at ? 'bg-muted' : 'border border-line bg-panel'}`}
              />
              {name}
            </li>
          ))}
        </ol>
        <div className="flex min-w-0 flex-col px-8 pt-8">
          <div className="min-h-0 flex-1">{children ?? <Placeholder />}</div>
          <div className="flex justify-end gap-3 pb-14">
            <FakeBtn off={at >= MAC_STEPS.length - 1}>返回</FakeBtn>
            <Pointed label={point} side="right">
              <FakeBtn main>{button}</FakeBtn>
            </Pointed>
          </div>
        </div>
      </div>
    </MacWindow>
  );
}

/* ── Windows 安裝精靈 ─────────────────────────────────────── */

interface WizardRow {
  page: string;
  action: string;
  hot?: boolean;
}

/** 英文安裝精靈的「每一頁按什麼」對照表 */
function WizardTable({ title, rows }: { title: string; rows: WizardRow[] }) {
  return (
    <div className="w-[1040px] overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 border-b border-line bg-ink-soft px-6 py-2.5">
        <span className={LABEL}>{title}</span>
        <span className={LABEL}>你要按的</span>
      </div>
      {rows.map((row, i) => (
        <div
          key={row.page}
          className={`grid grid-cols-[minmax(0,1fr)_400px] items-center gap-4 px-6 py-2.5 ${
            row.hot ? TONE_CARD.acid : i > 0 ? 'border-t border-line-soft' : ''
          }`}
        >
          <span className="flex items-center gap-3 text-[19px] leading-snug text-paper">
            <span className="w-6 shrink-0 font-display text-[17px] font-semibold text-faint">{i + 1}</span>
            {row.page}
          </span>
          <span className="text-[19px] leading-snug font-semibold text-paper">{row.action}</span>
        </div>
      ))}
    </div>
  );
}

const MSI_PAGES: WizardRow[] = [
  { page: 'Welcome to the Node.js Setup Wizard', action: 'Next' },
  { page: 'End-User License Agreement', action: '勾 I accept → Next' },
  { page: 'Destination Folder', action: 'Next' },
  { page: 'Custom Setup', action: 'Next' },
  { page: 'Tools for Native Modules', action: '⚠ 不要勾 → Next', hot: true },
  { page: 'Ready to install Node.js', action: 'Install' },
  { page: '使用者帳戶控制', action: '是' },
  { page: 'Completed the Node.js Setup Wizard', action: 'Finish' },
];

const GIT_PAGES: WizardRow[] = [
  { page: '前面幾頁', action: 'Next' },
  { page: 'Choosing the default editor used by Git', action: "選 Use Notepad as Git's default editor", hot: true },
  {
    page: 'Adjusting the name of the initial branch in new repositories',
    action: '選 Override the default branch name…，輸入 main',
    hot: true,
  },
  { page: 'Adjusting your PATH environment', action: '保持 Recommended' },
  { page: '其他頁', action: 'Next' },
  { page: '最後', action: 'Install →「使用者帳戶控制」按「是」' },
];

/** Node.js 安裝精靈的「Tools for Native Modules」那一頁（勾選文字照 product.wxs） */
function NativeToolsMock() {
  return (
    <WinWindow title="Node.js Setup" className="w-[880px]">
      <div className="border-b border-line-soft px-8 py-5">
        <p className="text-[24px] font-semibold text-paper">Tools for Native Modules</p>
      </div>
      <div className="px-8 pt-7 pb-6">
        <div className="flex items-start gap-4">
          <span className="mt-1.5 size-7 shrink-0 rounded-[5px] border border-paper bg-panel" />
          <p className="text-[20px] leading-relaxed text-paper">
            Automatically install the necessary tools. Note that this will also install Chocolatey. The script will pop-up in a
            new window after the installation completes.
          </p>
        </div>
        <div className="mt-3">
          <PointHere label="不要勾" />
        </div>
      </div>
      <div className="flex justify-end gap-3 border-t border-line-soft bg-ink-soft px-6 py-4">
        <FakeBtn>Back</FakeBtn>
        <FakeBtn main>Next</FakeBtn>
        <FakeBtn>Cancel</FakeBtn>
      </div>
    </WinWindow>
  );
}

/** Windows 的「使用者帳戶控制」 */
function UacMock() {
  return (
    <div className="w-[660px] overflow-hidden rounded-lg border border-line bg-panel">
      <div className="flex h-11 items-center border-b border-line-soft bg-ink-soft px-5 text-[17px] text-muted">
        使用者帳戶控制
        <span aria-hidden="true" className="ml-auto font-mono">
          ✕
        </span>
      </div>
      <div className="flex flex-col gap-5 px-8 pt-7 pb-6">
        <p className="text-[26px] leading-snug font-semibold text-paper">要允許此 App 變更您的裝置嗎？</p>
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-ink-soft text-[24px]">
            🛡️
          </span>
          <span className="text-[18px] leading-snug text-faint">（安裝程式的名稱）</span>
        </div>
        <div className="grid grid-cols-2 gap-3 pb-12">
          <Pointed label="按「是」">
            <span className="w-[290px]">
              <FakeBtn main wide>
                是
              </FakeBtn>
            </span>
          </Pointed>
          <FakeBtn wide>否</FakeBtn>
        </div>
      </div>
    </div>
  );
}

/** winget 指令 ＋ 跑起來的樣子 */
function WingetMock({ cmd }: { cmd: string }) {
  return (
    <div className="flex w-[1080px] flex-col gap-4">
      <CmdCard cmd={cmd} />
      <Term os="win" className="w-full">
        <TermCmd os="win">{cmd}</TermCmd>
        <TermOut dim>（跑下載進度，中間會跳出「使用者帳戶控制」）</TermOut>
        <Done os="win">✓ 提示字元回來了＝裝完了</Done>
      </Term>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 5 頁 · NodeInstallDemo — ① 安裝 Node.js
 * ══════════════════════════════════════════════════════════════ */

const NODE_URL = 'nodejs.org/en/download';
const POLICY = 'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned';

const NVM_TOP: Img = { src: nvmTopShot, w: 1161, h: 689 };
const MSI: Img = { src: msiShot, w: 1161, h: 689 };

/** 下載頁上方：版本選單（v26.15.0 LTS）、27 alpha 的綠色橫幅 */
const MARK_LTS: Mark = { box: [18.4, 29.0, 13.2, 7.0], label: '要是 LTS', at: 'left' };
const MARK_BANNER: Mark = { box: [9.1, 36.9, 81.6, 5.9], label: '這條不要點', at: 'below' };
/** 下載頁下方（Windows）：作業系統＋架構選單、Windows Installer (.msi) */
const MARK_WIN_SELECT: Mark = { box: [28.8, 46.3, 30.2, 7.4], label: '選 Windows、x64', at: 'above' };
const MARK_MSI: Mark = { box: [9.0, 54.4, 20.5, 7.0], label: '再按這個', at: 'below' };

const NODE_TIP_SKIP = '印出 v24、v26 開頭 → 已經裝好，跳到第 6 頁。';

/** nvm 官方的安裝指令（README 與 nodejs.org 同一行，只差版本號） */
const NVM_CURL = `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/${NVM_TAG}/install.sh | bash`;

/** install.sh v0.42.0 在一般 Mac 上的輸出（nvm.md §4-1；/Users/you 換成你的帳號） */
function NvmInstallTerm() {
  return (
    <Term os="mac" className="w-[1100px]">
      <TermCmd os="mac">{NVM_CURL}</TermCmd>
      <TermOut dim>（幾行下載進度）</TermOut>
      <TermOut>=&gt; Downloading nvm from git to &apos;/Users/you/.nvm&apos;</TermOut>
      <TermOut>=&gt; Initialized empty Git repository in /Users/you/.nvm/.git/</TermOut>
      <TermOut>=&gt; Compressing and cleaning up git repository</TermOut>
      <TermOut> </TermOut>
      <TermOut>=&gt; Appending nvm source string to /Users/you/.zshrc</TermOut>
      <TermOut>=&gt; Appending bash_completion source string to /Users/you/.zshrc</TermOut>
      <TermOut>=&gt; Close and reopen your terminal to start using nvm or run the following to use it now:</TermOut>
      <TermOut dim>（後面還有三行設定，不用貼）</TermOut>
      <Done os="mac">✓ nvm 裝好了</Done>
    </Term>
  );
}

/** nvm install 26 在 Apple 晶片上第一次安裝（nvm.md §5） */
function NvmNodeTerm() {
  return (
    <Term os="mac" className="w-[1100px]">
      <TermCmd os="mac">nvm install 26</TermCmd>
      <TermOut>Downloading and installing node v26.15.0...</TermOut>
      <TermOut>Downloading https://nodejs.org/dist/v26.15.0/node-v26.15.0-darwin-arm64.tar.xz...</TermOut>
      <TermOut>{'#'.repeat(64)} 100.0%</TermOut>
      <TermOut>Computing checksum with sha256sum</TermOut>
      <TermOut>Checksums matched!</TermOut>
      <TermOut>Now using node v26.15.0 (npm v11.21.3)</TermOut>
      <TermOut>Creating default alias: default -&gt; 26 (-&gt; v26.15.0 *)</TermOut>
      <Done os="mac">✓ Node.js 26 裝好了</Done>
    </Term>
  );
}

/** 「什麼都沒印就是成功」的指令 */
function QuietTerm({ os, cmd, badge }: { os: Os; cmd: string; badge: string }) {
  return (
    <Term os={os}>
      <TermCmd os={os}>{cmd}</TermCmd>
      <Done os={os}>{badge}</Done>
    </Term>
  );
}

/** 第 5 頁 Mac 的排錯：錯誤訊息（英文照原文）→ 怎麼辦 */
function NvmTroubleMock() {
  const rows: { see: string; todo: ReactNode }[] = [
    {
      see: 'You may be on a Mac, and need to install the Xcode Command Line Developer Tools.',
      todo: '回第 2 步裝開發者工具，再貼 curl 那行。',
    },
    {
      see: '=> Profile not found. Tried ~/.bashrc, ~/.bash_profile, …',
      todo: '貼 touch ~/.zshrc，再貼 curl 那行。',
    },
    {
      see: 'zsh: command not found: nvm',
      todo: '貼 grep NVM_DIR ~/.zshrc，沒印東西就照上一條做。',
    },
    {
      see: "hint: Using 'master' as the name for the initial branch…",
      todo: '不用管。',
    },
    {
      see: '（Codex／Claude 裡）zsh: command not found: node',
      todo: '⌘Q 結束 App，重開後開新對話。',
    },
  ];
  return (
    <div className="flex w-[1100px] flex-col gap-3">
      <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-5 px-5">
        <span className={LABEL}>看到這行</span>
        <span className={LABEL}>就這樣做</span>
      </div>
      {rows.map((row) => (
        <div
          key={row.see}
          className="grid grid-cols-[minmax(0,1fr)_400px] items-center gap-5 rounded-xl border border-line bg-panel px-5 py-3"
        >
          <code className="font-mono text-[18px] leading-[26px] break-all text-paper [font-variant-ligatures:none]">
            {row.see}
          </code>
          <span className="text-[20px] leading-snug text-paper">{row.todo}</span>
        </div>
      ))}
    </div>
  );
}

const NODE_FLOWS: Record<Os, Flow> = {
  mac: {
    phases: [
      { label: '檢查', count: 1 },
      { label: '開發者工具', count: 2 },
      { label: 'nvm', count: 3 },
      { label: 'Node.js', count: 1 },
      { label: '驗證', count: 1 },
      { label: '排錯', count: 1 },
    ],
    shots: [
      {
        title: '先檢查有沒有裝過',
        text: '在終端機貼上這行。看到 command not found ＝還沒裝。',
        extra: <CmdCard sunk cmd="node -v" />,
        tip: NODE_TIP_SKIP,
        mock: <CheckTerm os="mac" cmd="node -v" out="zsh: command not found: node" />,
        icon: '🔍',
        thumb: '檢查',
      },
      {
        title: '裝「命令列開發者工具」',
        text: '貼上這行，跳出視窗按「安裝」→「同意」。',
        extra: <CmdCard sunk cmd="xcode-select --install" />,
        tip: '印出 already installed → 跳到第 4 步。',
        mock: <CltDialogMock tool="xcode-select" />,
        icon: '🧩',
        thumb: '按安裝',
      },
      {
        title: '等它跑完，按「完成」',
        text: '大約 5～15 分鐘。',
        mock: <CltProgressMock />,
        icon: '⏳',
        thumb: '等它跑',
      },
      {
        title: '建立 ~/.zshrc',
        text: '貼上這行。什麼都沒印＝成功。',
        extra: <CmdCard sunk cmd="touch ~/.zshrc" />,
        mock: <QuietTerm os="mac" cmd="touch ~/.zshrc" badge="✓ 什麼都沒印＝成功" />,
        icon: '📄',
        thumb: 'zshrc',
      },
      {
        title: '裝 nvm',
        text: '貼上這行。',
        extra: <CmdCard sunk stack cmd={NVM_CURL} />,
        tip: '出現 Close and reopen your terminal ＝裝好了。',
        mock: <NvmInstallTerm />,
        icon: '🧰',
        thumb: '裝 nvm',
      },
      {
        title: '重開終端機，確認 nvm',
        text: '⌘Q 關掉終端機再打開，貼上這行。',
        extra: <CmdCard sunk cmd="command -v nvm" />,
        tip: '印出 nvm ＝成功。沒印 → 看最後一步。',
        mock: <VerifyTerm os="mac" cmd="command -v nvm" out={['nvm']} />,
        icon: '🔁',
        thumb: '重開',
      },
      {
        title: '裝 Node.js 26',
        text: '貼上這行。',
        extra: <CmdCard sunk cmd="nvm install 26" />,
        tip: '出現 Now using node v26 ＝成功。',
        mock: <NvmNodeTerm />,
        icon: '⬇️',
        thumb: '裝 26',
      },
      {
        title: '開新視窗驗證',
        text: '⌘N 開新視窗，貼上這行。',
        extra: <CmdCard sunk cmd="node -v; npm -v" />,
        tip: '印出 v26 開頭和 npm 版本號＝完成 🎉',
        mock: <VerifyTerm os="mac" cmd="node -v; npm -v" out={['v26.15.0', '11.21.3']} />,
        icon: '✅',
        thumb: '驗證',
      },
      {
        title: '卡住了？',
        text: '找左邊跟你一樣的訊息，照右邊做。',
        tip: '還是不行 → 切到「交給 AI 裝」。',
        mock: <NvmTroubleMock />,
        icon: '🛟',
        thumb: '排錯',
      },
    ],
  },
  win: {
    phases: [
      { label: '檢查', count: 1 },
      { label: '下載', count: 2 },
      { label: '安裝', count: 2 },
      { label: '驗證', count: 2 },
      { label: '備案', count: 1 },
    ],
    shots: [
      {
        title: '先檢查有沒有裝過',
        text: "在 PowerShell 貼上這行。看到「無法辨識 'node'」＝還沒裝。",
        extra: <CmdCard sunk cmd="node -v" />,
        tip: NODE_TIP_SKIP,
        mock: (
          <CheckTerm os="win" cmd="node -v" out="node : 無法辨識 'node' 詞彙是否為 Cmdlet、函數、指令檔或可執行程式的名稱。……" />
        ),
        icon: '🔍',
        thumb: '檢查',
      },
      {
        title: '打開 Node.js 下載頁',
        text: '打開這個網址，確認選的是 v26.15.0 LTS。',
        extra: <CmdCard sunk cmd={NODE_URL} />,
        tip: '你的畫面旁邊會是 Windows 和 fnm，不用動。',
        img: NVM_TOP,
        marks: [MARK_LTS, MARK_BANNER],
        thumb: '下載頁',
      },
      {
        title: '下載 .msi 安裝檔',
        text: '往下捲，選 Windows、x64，按 Windows Installer (.msi)。',
        tip: 'Snapdragon 這類 ARM 筆電才選 ARM64。',
        img: MSI,
        marks: [MARK_WIN_SELECT, MARK_MSI],
        thumb: '.msi',
      },
      {
        title: '雙擊安裝檔，照表按',
        text: '雙擊下載的 .msi，照左邊的表一頁一頁按。',
        mock: <WizardTable title="Node.js 安裝精靈（英文）" rows={MSI_PAGES} />,
        icon: '🧙',
        thumb: 'Next',
      },
      {
        title: '「Tools for Native Modules」不要勾',
        text: '勾選框保持空白，按 Next。',
        tip: '勾到了 → 最後跳出的黑色視窗按 ✕ 關掉。',
        mock: <NativeToolsMock />,
        icon: '🚫',
        thumb: '不要勾',
      },
      {
        title: '重開 PowerShell 驗證',
        text: '關掉整個 PowerShell 視窗再打開，貼上這行。',
        extra: <CmdCard sunk cmd="node -v; npm -v" />,
        tip: '印出兩行版本號＝完成 🎉',
        mock: <VerifyTerm os="win" cmd="node -v; npm -v" out={['v26.15.0', '11.21.3']} />,
        icon: '✅',
        thumb: '驗證',
      },
      {
        title: 'npm -v 跳紅字？',
        text: '看到「已停用指令碼執行」→ 貼左邊那行，問你時打 Y 再按 Enter。',
        tip: '再打一次 npm -v，印出版本號＝好了。',
        mock: (
          <div className="flex w-[1080px] flex-col gap-4">
            <CmdCard cmd={POLICY} />
            <Term os="win" className="w-full">
              <TermCmd os="win">npm -v</TermCmd>
              <TermOut>
                {'npm : 因為這個系統上已停用指令碼執行，所以無法載入 C:\\Program Files\\nodejs\\npm.ps1 檔案。……'}
              </TermOut>
              <TermCmd os="win">{POLICY}</TermCmd>
              <TermOut dim>（問你要不要變更 → 打 Y，按 Enter）</TermOut>
              <TermCmd os="win">npm -v</TermCmd>
              <TermOut>11.21.3</TermOut>
              <Done os="win">✓ 好了</Done>
            </Term>
          </div>
        ),
        icon: '🩹',
        thumb: '紅字',
      },
      {
        title: '備案：用 winget 裝',
        text: '安裝檔不能用時，改貼左邊這行。',
        tip: '裝完一樣重開 PowerShell 驗證。',
        mock: (
          <div className="flex w-[1000px] flex-col gap-4">
            <CmdCard cmd="winget install -e --id OpenJS.NodeJS.LTS" />
            <NoteList
              items={[
                ['🛡️', '跳出「使用者帳戶控制」→ 按「是」。'],
                ['📝', '問你同不同意來源條款 → 同意就打 Y。'],
              ]}
            />
          </div>
        ),
        icon: '🧰',
        thumb: 'winget',
      },
    ],
  },
};

const NODE_AI: Record<Os, AiSpec> = {
  mac: {
    title: '用 nvm 裝 Node.js 26',
    blocks: nodePrompt('mac'),
    asks: [{ icon: '🧩', text: '跳出「命令列開發者工具」視窗：按「安裝」，跑完告訴它。' }, AGENT_REOPEN.mac],
    after: (
      <>
        新的終端機貼 <Code>node -v; npm -v</Code>，印出 v26 開頭＝完成。
      </>
    ),
  },
  win: {
    title: '用 winget 裝 Node.js LTS',
    blocks: nodePrompt('win'),
    asks: [
      { icon: '🛡️', text: '跳出「使用者帳戶控制」：按「是」。' },
      { icon: '✍️', text: 'npm -v 跳紅字：貼它給的那行，打 Y。' },
      AGENT_REOPEN.win,
    ],
    after: (
      <>
        新的 PowerShell 貼 <Code>node -v; npm -v</Code>，印出兩行版本號＝完成。
      </>
    ),
  },
};

export function NodeInstallDemo() {
  return (
    <InstallPage
      name="node"
      lead={
        <>
          裝好後：<Code>node -v</Code> 印出 v26 開頭
        </>
      }
      flows={NODE_FLOWS}
      ai={NODE_AI}
    />
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 6 頁 · GitInstallDemo — ② 安裝 Git
 * ══════════════════════════════════════════════════════════════ */

const WINGET_GIT = 'winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements';

/** 「命令列開發者工具」的安裝視窗（字樣是大意）。tool：觸發它的指令（git --version 或 xcode-select --install） */
function CltDialogMock({ tool = 'git' }: { tool?: 'git' | 'xcode-select' }) {
  return (
    <div className="flex w-[700px] flex-col gap-6 rounded-2xl border border-line bg-panel px-9 py-8">
      <div className="flex items-start gap-5">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-line bg-ink-soft text-[34px]">
          🛠️
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-[23px] leading-snug font-semibold text-paper">
            「{tool}」指令需要命令列開發者工具。要現在安裝這些工具嗎？
          </p>
          <p className="text-[17px] text-faint">（大意）</p>
        </div>
      </div>
      <div className="flex justify-end gap-6 pb-12">
        <NotThis>
          <FakeBtn>取得 Xcode</FakeBtn>
        </NotThis>
        <Pointed label="按「安裝」">
          <FakeBtn main>安裝</FakeBtn>
        </Pointed>
      </div>
    </div>
  );
}

/** 命令列開發者工具的下載進度（示意） */
function CltProgressMock() {
  return (
    <div className="flex w-[700px] flex-col gap-6 rounded-2xl border border-line bg-panel px-9 py-8">
      <div className="flex items-center gap-5">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-line bg-ink-soft text-[34px]">
          🛠️
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="text-[22px] font-semibold text-paper">命令列開發者工具</p>
          <div className="h-3 overflow-hidden rounded-full bg-line-soft">
            <div className="h-full w-[45%] rounded-full bg-acid" />
          </div>
          <p className="text-[18px] text-muted">下載、安裝中……</p>
        </div>
      </div>
      <div className="flex justify-end">
        <FakeBtn off>完成</FakeBtn>
      </div>
    </div>
  );
}

const GIT_FLOWS: Record<Os, Flow> = {
  mac: {
    phases: [
      { label: '檢查', count: 1 },
      { label: '安裝', count: 2 },
      { label: '驗證', count: 1 },
    ],
    shots: [
      {
        title: '先檢查有沒有裝過',
        text: '在終端機貼上這行。跳出安裝視窗 → 看下一步。',
        extra: <CmdCard sunk cmd="git --version" />,
        tip: '印出 git version 開頭 → 已經裝好，跳到第 7 頁。',
        mock: (
          <CheckTerm
            os="mac"
            cmd="git --version"
            out="xcode-select: note: No developer tools were found, requesting install."
            dim="（後面幾行英文不用管）"
          />
        ),
        icon: '🔍',
        thumb: '檢查',
      },
      {
        title: '跳出視窗，按「安裝」',
        text: '按「安裝」→「同意」。',
        mock: <CltDialogMock />,
        icon: '🧩',
        thumb: '按安裝',
      },
      {
        title: '等它跑完，按「完成」',
        text: '大約 5～15 分鐘。',
        mock: <CltProgressMock />,
        icon: '⏳',
        thumb: '等它跑',
      },
      {
        title: '再打一次 git --version',
        text: '貼上這行。',
        extra: <CmdCard sunk cmd="git --version" />,
        tip: '印出 git version 開頭＝完成 🎉',
        mock: <VerifyTerm os="mac" cmd="git --version" out={['git version 2.54.0 (Apple Git-157)']} />,
        icon: '✅',
        thumb: '驗證',
      },
    ],
  },
  win: {
    phases: [
      { label: '檢查', count: 1 },
      { label: '安裝', count: 2 },
      { label: '驗證', count: 1 },
      { label: '備案', count: 1 },
    ],
    shots: [
      {
        title: '先檢查有沒有裝過',
        text: "在 PowerShell 貼上這行。看到「無法辨識 'git'」＝還沒裝。",
        extra: <CmdCard sunk cmd="git --version" />,
        tip: '印出 git version 開頭 → 已經裝好，跳到第 7 頁。',
        mock: (
          <CheckTerm
            os="win"
            cmd="git --version"
            out="git : 無法辨識 'git' 詞彙是否為 Cmdlet、函數、指令檔或可執行程式的名稱。……"
          />
        ),
        icon: '🔍',
        thumb: '檢查',
      },
      {
        title: '用 winget 安裝',
        text: '複製左邊這行，貼到 PowerShell。',
        tip: '提示字元回來＝裝完了。',
        mock: <WingetMock cmd={WINGET_GIT} />,
        icon: '⌨️',
        thumb: 'winget',
      },
      {
        title: '「使用者帳戶控制」按「是」',
        text: '跳出這個視窗，按「是」。',
        tip: '沒看到視窗 → 點工作列上閃爍的盾牌圖示。',
        mock: <UacMock />,
        icon: '🛡️',
        thumb: '按是',
      },
      {
        title: '重開 PowerShell 驗證',
        text: '關掉整個 PowerShell 視窗再打開，貼上這行。',
        extra: <CmdCard sunk cmd="git --version" />,
        tip: '印出 git version 開頭＝完成 🎉',
        mock: <VerifyTerm os="win" cmd="git --version" out={['git version 2.56.1.windows.2']} />,
        icon: '✅',
        thumb: '驗證',
      },
      {
        title: '備案：官網安裝程式',
        text: 'winget 不能用時，到官網下載「64-bit x64 Setup」，照左邊的表按。',
        extra: <CmdCard sunk stack cmd="git-scm.com/install/windows" />,
        tip: 'ARM 電腦選 ARM64 Setup。裝完一樣重開 PowerShell 驗證。',
        mock: <WizardTable title="Git 安裝精靈（英文）" rows={GIT_PAGES} />,
        icon: '🧙',
        thumb: '安裝程式',
      },
    ],
  },
};

const GIT_AI: Record<Os, AiSpec> = {
  mac: {
    title: '確認 Git（命令列開發者工具）',
    blocks: gitPrompt('mac'),
    asks: [{ icon: '🧩', text: '跳出安裝視窗：按「安裝」，跑完告訴它。' }],
    after: (
      <>
        終端機貼 <Code>git --version</Code>，印出 git version 開頭＝完成。
      </>
    ),
  },
  win: {
    title: '用 winget 裝 Git',
    blocks: gitPrompt('win'),
    asks: [{ icon: '🛡️', text: '跳出「使用者帳戶控制」：按「是」。' }, AGENT_REOPEN.win],
    after: (
      <>
        新的 PowerShell 貼 <Code>git --version</Code>，印出 git version 開頭＝完成。
      </>
    ),
  },
};

export function GitInstallDemo() {
  return (
    <InstallPage
      name="git"
      lead={
        <>
          裝好後：<Code>git --version</Code> 印出 git version 開頭
        </>
      }
      flows={GIT_FLOWS}
      ai={GIT_AI}
    />
  );
}

/* ══════════════════════════════════════════════════════════════
 * 第 7 頁 · GhInstallDemo — ② 安裝 GitHub CLI（gh）
 * ══════════════════════════════════════════════════════════════ */

const GH_RELEASES = 'github.com/cli/cli/releases/latest';
const WINGET_GH = 'winget install --id GitHub.cli -e --source winget --accept-source-agreements --accept-package-agreements';
const GH_VERSION = ['gh version 2.107.0 (2026-12-10)', 'https://github.com/cli/cli/releases/tag/v2.107.0'];

interface Asset {
  name: string;
  hint?: string;
  pick?: boolean;
  /** 「不是這個」 */
  no?: boolean;
}

const MAC_ASSETS: Asset[] = [
  { name: 'gh_2.107.0_linux_amd64.deb' },
  { name: 'gh_2.107.0_macOS_amd64.zip', no: true, hint: '不是這個' },
  { name: 'gh_2.107.0_macOS_arm64.zip', no: true, hint: '不是這個' },
  { name: 'gh_2.107.0_macOS_universal.pkg', pick: true },
  { name: 'gh_2.107.0_windows_amd64.msi' },
];

const WIN_ASSETS: Asset[] = [
  { name: 'gh_2.107.0_macOS_universal.pkg' },
  { name: 'gh_2.107.0_windows_386.msi', no: true, hint: '不是這個' },
  { name: 'gh_2.107.0_windows_amd64.msi', pick: true, hint: '一般電腦' },
  { name: 'gh_2.107.0_windows_arm64.msi', hint: 'ARM 筆電才用這個' },
];

/** GitHub 發行頁最下面的 Assets（示意，只列跟你有關的幾個） */
function AssetsMock({ assets, note }: { assets: Asset[]; note?: string }) {
  return (
    <div className="flex w-[980px] flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="flex items-center gap-3 border-b border-line bg-ink-soft px-6 py-3">
          <span className="text-[20px] font-semibold text-paper">▾ Assets</span>
          <span className="text-[17px] text-faint">（發行頁最下面）</span>
        </div>
        {assets.map((asset, i) => (
          <div
            key={asset.name}
            className={`flex h-14 items-center gap-4 px-6 ${asset.pick ? TONE_CARD.acid : i > 0 ? 'border-t border-line-soft' : ''}`}
          >
            <span aria-hidden="true" className="text-[22px]">
              📦
            </span>
            <code
              className={`font-mono text-[19px] [font-variant-ligatures:none] ${
                asset.pick ? 'font-semibold text-paper' : asset.no ? 'text-faint' : 'text-muted'
              }`}
            >
              {asset.name}
            </code>
            <span className="ml-auto flex items-center gap-3 text-[17px] font-semibold whitespace-nowrap text-muted">
              {asset.no && <CrossMark size={15} />}
              {asset.hint}
              {asset.pick && <PointHere label="下載這個" />}
            </span>
          </div>
        ))}
      </div>
      {note && <p className="text-[19px] leading-snug text-muted">{note}</p>}
    </div>
  );
}

/** 第一次打開沒有簽章的 .pkg（字樣是大意） */
function BlockedMock() {
  return (
    <div className="flex w-[600px] flex-col items-center gap-4 rounded-3xl border border-line bg-panel px-9 pt-8 pb-6 text-center">
      <span className="grid size-16 place-items-center rounded-2xl border border-line bg-ink-soft text-[34px]">⚠️</span>
      <p className="text-[24px] font-semibold text-paper">無法打開</p>
      <code className="font-mono text-[18px] text-muted">gh_2.107.0_macOS_universal.pkg</code>
      <p className="text-[19px] leading-snug text-muted">（大意）Apple 無法驗證這個檔案沒有惡意軟體。</p>
      <div className="mt-2 grid w-full grid-cols-2 gap-3 pb-12 text-left">
        <NotThis>
          <span className="w-[255px]">
            <FakeBtn wide>丟到垃圾桶</FakeBtn>
          </span>
        </NotThis>
        <Pointed label="按「完成」">
          <span className="w-[255px]">
            <FakeBtn main wide>
              完成
            </FakeBtn>
          </span>
        </Pointed>
      </div>
    </div>
  );
}

const SETTINGS_SIDEBAR = ['Wi‑Fi', '藍牙', '網路', '一般', '隱私權與安全性'];

/** 系統設定 › 隱私權與安全性，往下捲到「安全性」 */
function PrivacyMock() {
  return (
    <MacWindow title="系統設定" className="w-[1000px]">
      <div className="grid h-[400px] grid-cols-[240px_minmax(0,1fr)]">
        <ul className="flex flex-col gap-1.5 border-r border-line-soft bg-ink-soft px-4 py-5">
          {SETTINGS_SIDEBAR.map((name) => {
            const on = name === '隱私權與安全性';
            return (
              <li
                key={name}
                className={`rounded-lg px-4 py-2 text-[19px] ${on ? `font-semibold text-paper ${TONE_CARD.acid}` : 'text-muted'}`}
              >
                {name}
              </li>
            );
          })}
        </ul>
        <div className="flex min-w-0 flex-col gap-4 px-8 py-6">
          <p className="text-[22px] font-semibold text-paper">隱私權與安全性</p>
          <Placeholder widths={['88%', '72%', '80%']} />
          <p className="text-[18px] text-faint">⋮ 往下捲</p>
          <p className="text-[21px] font-semibold text-paper">安全性</p>
          <div className="flex items-start gap-5 rounded-xl border border-line bg-panel px-5 pt-4 pb-14">
            <p className="min-w-0 flex-1 text-[19px] leading-snug text-paper">
              剛剛被擋下的 <code className="font-mono text-[18px]">gh_2.107.0_macOS_universal.pkg</code> 會出現在這裡
            </p>
            <Pointed label="按這個" side="right">
              <FakeBtn main>強制打開</FakeBtn>
            </Pointed>
          </div>
        </div>
      </div>
    </MacWindow>
  );
}

const GH_FLOWS: Record<Os, Flow> = {
  mac: {
    phases: [
      { label: '下載', count: 1 },
      { label: '打開', count: 2 },
      { label: '安裝', count: 1 },
      { label: '驗證', count: 1 },
      { label: '備案', count: 1 },
    ],
    shots: [
      {
        title: '下載 Mac 安裝檔',
        text: '打開發行頁，在最下面的 Assets 下載 macOS_universal.pkg。',
        extra: <CmdCard sunk stack cmd={GH_RELEASES} />,
        mock: <AssetsMock assets={MAC_ASSETS} />,
        icon: '⬇️',
        thumb: '下載',
      },
      {
        title: '被擋下來，按「完成」',
        text: '雙擊 .pkg，跳出「無法打開」→ 按「完成」。',
        mock: <BlockedMock />,
        icon: '🚧',
        thumb: '被擋',
      },
      {
        title: '按「強制打開」',
        text: '系統設定 › 隱私權與安全性，捲到「安全性」，按「強制打開」，輸入密碼。',
        tip: '找不到按鈕 → 再雙擊一次 .pkg，馬上回來這裡。',
        mock: <PrivacyMock />,
        icon: '🔓',
        thumb: '強制打開',
      },
      {
        title: '跟著安裝程式按',
        text: '跳出提醒按「打開」，接著：繼續 → 同意 → 安裝 → 輸入密碼 → 關閉。',
        mock: <MacInstallerMock app="GitHub CLI" at={3} button="繼續" point="一路按「繼續」" />,
        icon: '📦',
        thumb: '安裝',
      },
      {
        title: '重開終端機驗證',
        text: '⌘Q 關掉終端機再打開，貼上這行。',
        extra: <CmdCard sunk cmd="gh --version" />,
        tip: '印出 gh version 開頭＝完成 🎉 看到 command not found → 回第 3 步。',
        mock: <VerifyTerm os="mac" cmd="gh --version" out={GH_VERSION} />,
        icon: '✅',
        thumb: '驗證',
      },
      {
        title: '備案：有 Homebrew 的人',
        text: '改貼這行，前面幾步都不用做。',
        extra: <CmdCard sunk cmd="brew install gh" />,
        mock: (
          <Term os="mac">
            <TermCmd os="mac">brew install gh</TermCmd>
            <TermOut dim>（下載、安裝訊息）</TermOut>
            <TermCmd os="mac">gh --version</TermCmd>
            {GH_VERSION.map((line) => (
              <TermOut key={line}>{line}</TermOut>
            ))}
            <Done os="mac">✓ 裝好了</Done>
          </Term>
        ),
        icon: '🍺',
        thumb: 'brew',
      },
    ],
  },
  win: {
    phases: [
      { label: '安裝', count: 2 },
      { label: '驗證', count: 1 },
      { label: '備案', count: 1 },
    ],
    shots: [
      {
        title: '用 winget 安裝',
        text: '複製左邊這行，貼到 PowerShell。',
        tip: '先裝好 Git（第 6 頁）再裝 gh。',
        mock: <WingetMock cmd={WINGET_GH} />,
        icon: '⌨️',
        thumb: 'winget',
      },
      {
        title: '「使用者帳戶控制」按「是」',
        text: '跳出這個視窗，按「是」。',
        tip: '沒看到視窗 → 點工作列上閃爍的盾牌圖示。',
        mock: <UacMock />,
        icon: '🛡️',
        thumb: '按是',
      },
      {
        title: '開新的 PowerShell 視窗驗證',
        text: '關掉整個 PowerShell 視窗再打開，貼上這行。',
        extra: <CmdCard sunk cmd="gh --version" />,
        tip: '印出 gh version 開頭＝完成 🎉 版本號小一點也沒關係。',
        mock: <VerifyTerm os="win" cmd="gh --version" out={GH_VERSION} />,
        icon: '✅',
        thumb: '新視窗',
      },
      {
        title: '備案：下載 .msi',
        text: 'winget 不能用時，在 Assets 下載 windows_amd64.msi，雙擊 → Next → Install →「是」→ Finish。',
        extra: <CmdCard sunk stack cmd={GH_RELEASES} />,
        tip: '裝完一樣重開 PowerShell 驗證。',
        mock: <AssetsMock assets={WIN_ASSETS} note="不確定是不是 ARM → 設定 › 系統 › 關於 › 系統類型。" />,
        icon: '📦',
        thumb: '.msi',
      },
    ],
  },
};

const GH_AI: Record<Os, AiSpec> = {
  mac: {
    title: '裝 GitHub CLI（gh）',
    blocks: ghPrompt('mac'),
    asks: [
      { icon: '🔐', text: '它停下來要密碼：照它說的，自己輸入。' },
      AGENT_REOPEN.mac,
      { icon: '➡️', text: '登入：下一頁自己來。' },
    ],
    after: (
      <>
        重開終端機貼 <Code>gh --version</Code>，印出 gh version 開頭＝完成。
      </>
    ),
  },
  win: {
    title: '用 winget 裝 GitHub CLI（gh）',
    blocks: ghPrompt('win'),
    asks: [
      { icon: '🛡️', text: '跳出「使用者帳戶控制」：按「是」。' },
      AGENT_REOPEN.win,
      { icon: '➡️', text: '登入：下一頁自己來。' },
    ],
    after: (
      <>
        新的 PowerShell 貼 <Code>gh --version</Code>，印出 gh version 開頭＝完成。
      </>
    ),
  },
};

export function GhInstallDemo() {
  return (
    <InstallPage
      name="gh"
      lead={
        <>
          裝好後：<Code>gh --version</Code> 印出 gh version 開頭
        </>
      }
      flows={GH_FLOWS}
      ai={GH_AI}
    />
  );
}
