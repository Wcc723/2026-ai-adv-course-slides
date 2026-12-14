import { Fragment, useState, type ReactNode } from 'react';
import { BTN, BTN_GHOST, BTN_OFF, LABEL, TERM_BTN, TONE_SOLID, useCopy, useTyper } from '../shared/kit';
import {
  Callout,
  CheckMark,
  CopyButton,
  HexNum,
  MockTag,
  OsSwitch,
  PointHere,
  StepControls,
  Sticker,
  TermBadge,
  TermCmd,
  TermOut,
  TermWindow,
} from '../shared/kit-ui';
import { useOs, type Os } from '../shared/os-store';
import { AgentOnly, AiPanel, ModeSwitch, PromptSection } from './ai-mode';
import { useMode } from './mode-store';
import { ghLoginPrompt, gitIdentityPrompt } from './prompts';

/* ══════════════════════════════════════════════════════════════
 * 課前準備 第 8–9 頁：用 gh 登入 GitHub、告訴 Git 你是誰
 *
 *   GhLoginDemo      第 8 頁 gh auth login 的逐步模擬（左：假終端機，右：瀏覽器示意）
 *   GitIdentityDemo  第 9 頁 填名字與 noreply 信箱 → 產生三行 git config 指令
 *
 * 這兩頁沒有來源簡報，是新寫的。內容來源：研究筆記 gh.md（§8 登入流程、§9 setup-git、
 * §10 commit 身分），查證日 2026-12-13，對照 gh v2.107.0 原始碼與 GitHub Docs。
 *
 * ── 第 8 頁的提問順序 ──────────────────────────────────────
 * gh v2.103.0（2026-10）起順序改了：Where → 登入方式 → 協定 → Authenticate Git。
 * 網路上的舊教學是「Where → 協定 → Authenticate Git → 登入方式」，這裡照新版。
 * 四題的建議答案剛好都是游標一開始就指著的那一個（GitHub.com、Login with a web
 * browser、HTTPS、Y），所以每一題的標題都是「選 X，按 Enter」。
 * 終端機與瀏覽器上的英文字樣都來自原始碼字串或 2026-12-13 實際打開的
 * github.com/login/device；代碼 ABCD-1234、帳號 your-name 是假的。
 *
 * ── 字數原則（2026-12-14 講師回饋「字太多」）──────────────
 * 步驟卡只放「做什麼」（標題）與「會看到什麼／卡住怎麼辦」（一行，寫成「看到 X → 做 Y」），
 * 不寫原因。沒有要補的就只放標題。
 *
 * ── 待講師實測 ─────────────────────────────────────────────
 *   - 第三個瀏覽器畫面（授權 GitHub CLI 的權限頁）沒有實機截圖，按鈕的英文
 *     研究筆記只寫「通常是 Authorize github」，示意畫面的按鈕寫 Authorize（MockTag 已標示意）
 *   - 授權完成後瀏覽器顯示的字樣沒有查證，示意畫面只寫「授權完成」
 *   - 第 9 頁 github.com/settings/emails 的示意只畫勾選框，信箱另外用「要填的長這樣」拆開標示
 *   - 第 9 頁：中文名字在 Windows PowerShell 5.1 寫進 git config 後，git log 顯示是否正常
 *   - 第 9 頁：git config --global --list 會不會多出 gh auth setup-git 寫的 credential 幾行
 *     （依 gh 原始碼推論會，畫面上用一句話帶過，沒有列出確切字樣）
 *
 * 用色：第 8 頁 acid（步驟、要點的地方）＋ teal（GitHub 的按鈕、成功）；
 *       第 9 頁 teal（填好了、noreply ✓）＋ coral（注意）。Mac／Windows 切換的 blue 不算。
 * 浮水印在根容器右上角：兩頁的第一列都留 pr-[220px]，OsSwitch 放左上。
 *
 * ── 交給 AI（ModeSwitch，mode-store）──────────────────────
 * 第 8 頁：AI 不替你登入（agents 的背景 shell 不能互動，gh 會改走只印網址的流程、也不會設好
 *   git 憑證，gh.md §8），提示詞是「帶我自己在另一個視窗做，做完幫我用 gh auth status 檢查」。
 * 第 9 頁：左邊的輸入框照留，右邊的終端機換成用那兩個值組出來的提示詞。
 *
 * 按鈕（含切換鈕、複製鈕）的文字不放 emoji 或圖示字元（2026-12-14 講師回饋）。
 * ══════════════════════════════════════════════════════════════ */

const PASTE: Record<Os, string> = { mac: '⌘V', win: 'Ctrl+V' };

/* ════════════════════════════════════════════════════════════
 * 第 8 頁 · GhLoginDemo
 *
 * 高度預算（根 800）：上列 48 ＋ 16 ＋ 主區 608 ＋ 16 ＋ 下方步驟卡 112。
 *   終端機：標題列 48 ＋ 內容 560（py-4）→ 18 行 × 28。最後一拍約 15 行
 *   （寬 ~1076，約 90 個等寬字一行；只有 ! Did you know 那行會折成兩行）。
 *   瀏覽器：720 寬，網址列 52 ＋ 內容 556。
 * ════════════════════════════════════════════════════════════ */

const CODE = 'ABCD-1234';
const CODE_RAW = CODE.replace('-', '');
const ACCOUNT = 'your-name';
const TIP_LINE =
  '! Did you know that expiring tokens can be requested with --expiring? Read more at https://gh.io/gh-expiring-tokens';

interface Ask {
  q: string;
  /** 沒有 options 就是 (Y/n) 題 */
  options?: readonly string[];
  answer: string;
}

/** v2.103.0 之後的順序（gh.md §8） */
const ASKS: readonly Ask[] = [
  { q: 'Where do you use GitHub?', options: ['GitHub.com', 'Other'], answer: 'GitHub.com' },
  {
    q: 'How would you like to authenticate GitHub CLI?',
    options: ['Login with a web browser', 'Paste an authentication token'],
    answer: 'Login with a web browser',
  },
  {
    q: 'What is your preferred protocol for Git operations on this host?',
    options: ['HTTPS', 'SSH'],
    answer: 'HTTPS',
  },
  { q: 'Authenticate Git with your GitHub credentials?', answer: 'Yes' },
];

interface Beat {
  /** 做什麼 */
  title: string;
  /** 會看到什麼／卡住時怎麼辦（「看到 X → 做 Y」）。沒有就只放標題 */
  text?: (os: Os) => ReactNode;
  /** 這一拍要貼的指令（步驟卡上放複製鈕） */
  copy?: string;
}

const BEATS: readonly Beat[] = [
  { title: '輸入 gh auth login，按 Enter', text: (os) => `複製後到終端機按 ${PASTE[os]} 貼上`, copy: 'gh auth login' },
  { title: '第 1 題：選 GitHub.com，按 Enter', text: () => '看到 ! 開頭那行 → 不用理它' },
  { title: '第 2 題：選 Login with a web browser，按 Enter' },
  { title: '第 3 題：選 HTTPS，按 Enter' },
  { title: '第 4 題：Authenticate Git？按 Enter（Yes）', text: () => '說找不到 git → 回第 6 頁先裝 Git' },
  { title: '記下 8 碼代碼，按 Enter', text: () => '瀏覽器會自動打開。代碼過期 → 重跑 gh auth login' },
  { title: '瀏覽器：確認是你的帳號，按 Continue', text: () => '瀏覽器沒打開 → 自己開 github.com/login/device' },
  { title: '瀏覽器：輸入 8 碼代碼，按 Continue' },
  { title: '瀏覽器：按綠色的授權按鈕' },
  { title: '回到終端機：看到 ✓ Logged in as 就成功' },
  { title: '再輸入 gh auth setup-git，按 Enter', text: () => '沒有任何輸出就是成功 🎉', copy: 'gh auth setup-git' },
];

/** 終端機裡的閃爍游標（跟 TermCmd 的同一個樣子） */
function Cursor() {
  return <span className="ml-0.5 inline-block h-[19px] w-[10px] animate-pulse bg-ink align-middle" />;
}

/** 深底上的中性註記（不是終端機真的印出來的字） */
function TermNote({ children }: { children: ReactNode }) {
  return (
    <span className="ml-2 inline-flex items-center rounded-md bg-ink/20 px-2 font-sans text-[16px] leading-[24px] font-semibold text-ink">
      {children}
    </span>
  );
}

function ActiveAsk({ ask }: { ask: Ask }) {
  return (
    <div>
      <div className="break-all whitespace-pre-wrap">
        <span className="text-line">? </span>
        <span className="font-semibold text-ink">{ask.q}</span>
        {!ask.options && (
          <>
            <span className="text-ink-soft"> (Y/n)</span>
            <Cursor />
          </>
        )}
      </div>
      {ask.options?.map((option) =>
        option === ask.answer ? (
          <div key={option} className="font-semibold whitespace-pre text-ink">
            {'> '}
            {option}
          </div>
        ) : (
          <div key={option} className="whitespace-pre text-line">
            {'  '}
            {option}
          </div>
        ),
      )}
    </div>
  );
}

function AnsweredAsk({ ask }: { ask: Ask }) {
  return (
    <div className="break-all whitespace-pre-wrap">
      <span className="text-line">? </span>
      <span className="text-ink-soft">{ask.q} </span>
      <span className="font-semibold text-ink">{ask.answer}</span>
    </div>
  );
}

function LoginTerminal({ os, beat, onEnter }: { os: Os; beat: number; onEnter: () => void }) {
  const canEnter = beat <= 5 || beat === 9;
  const right =
    beat >= 10 ? (
      <TermBadge tone="teal">設定完成</TermBadge>
    ) : canEnter ? (
      <>
        <PointHere label="點這裡" />
        <button type="button" onClick={onEnter} className={TERM_BTN}>
          {beat === 9 ? '輸入下一行' : 'Enter'}
        </button>
      </>
    ) : (
      <span className="text-[16px] text-line">等你在瀏覽器授權…</span>
    );

  return (
    <TermWindow os={os} right={right} className="h-full">
      <TermCmd os={os} cursor={beat === 0}>
        gh auth login
      </TermCmd>
      {beat >= 1 && <TermOut dim>{TIP_LINE}</TermOut>}
      {ASKS.map((ask, index) => {
        const at = index + 1;
        if (beat < at) return null;
        return beat === at ? <ActiveAsk key={ask.q} ask={ask} /> : <AnsweredAsk key={ask.q} ask={ask} />;
      })}
      {beat >= 5 && (
        <>
          <TermOut>
            ! First copy your one-time code: <span className="font-semibold text-ink">{CODE}</span>
          </TermOut>
          <TermOut>
            Press Enter to open https://github.com/login/device in your browser...
            {beat === 5 && <Cursor />}
            {beat >= 6 && beat <= 8 && <TermNote>等待中</TermNote>}
          </TermOut>
        </>
      )}
      {beat >= 9 && (
        <>
          <TermOut>✓ Authentication complete.</TermOut>
          <TermOut>- gh config set -h github.com git_protocol https</TermOut>
          <TermOut>✓ Configured git protocol</TermOut>
          <TermOut>
            ✓ Logged in as <span className="font-semibold text-ink">{ACCOUNT}</span>
            <span className="ml-3">
              <TermBadge tone="teal">登入成功</TermBadge>
            </span>
          </TermOut>
        </>
      )}
      {beat === 9 && <TermCmd os={os} cursor />}
      {beat >= 10 && (
        <>
          <TermCmd os={os}>gh auth setup-git</TermCmd>
          <TermCmd os={os} cursor />
        </>
      )}
    </TermWindow>
  );
}

/* ── 瀏覽器示意 ─────────────────────────────────────────── */

const H_BROWSER = 'font-display text-[34px] leading-tight font-semibold text-paper';
/** 示意畫面裡 GitHub 的綠色主要按鈕（這裡用 teal） */
const GH_BTN = `inline-flex h-12 items-center justify-center rounded-xl border px-10 text-[21px] font-semibold transition-colors duration-200 ${TONE_SOLID.teal} hover:border-paper hover:bg-paper`;

function CodeBoxes({ chars }: { chars: string }) {
  return (
    <div className="flex items-center gap-2" aria-label={`代碼 ${chars}`}>
      {Array.from({ length: 8 }, (_, index) => {
        const char = chars[index] ?? '';
        return (
          <Fragment key={index}>
            {index === 4 && <span className="px-1 font-mono text-[28px] text-faint">-</span>}
            <span
              className={`grid h-16 w-[52px] place-items-center rounded-lg border bg-panel font-mono text-[30px] font-semibold text-paper ${
                char ? 'border-paper' : 'border-line'
              }`}
            >
              {char}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}

function DeviceBrowser({
  beat,
  chars,
  typing,
  onType,
  onNext,
}: {
  beat: number;
  chars: string;
  typing: boolean;
  onType: () => void;
  onNext: () => void;
}) {
  const opened = beat >= 6;
  const stage = beat <= 5 ? 'wait' : beat >= 9 ? 'done' : `b${beat}`;
  const full = chars.length >= 8;

  let body: ReactNode;
  if (beat <= 5) {
    body = (
      <>
        <Sticker name="authorized-app" size={150} alt="" />
        <p className="max-w-[520px] text-center text-[24px] leading-snug text-paper">按 Enter 後，瀏覽器會自動打開</p>
        {beat === 5 && (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-ink-soft px-8 py-4">
            <span className={LABEL}>一次性代碼</span>
            <span className="font-mono text-[44px] leading-none font-semibold tracking-[0.08em] text-paper">{CODE}</span>
          </div>
        )}
      </>
    );
  } else if (beat === 6) {
    body = (
      <>
        <p className={H_BROWSER}>Device Activation</p>
        <div className="flex items-center gap-4 rounded-xl border border-line bg-ink-soft px-6 py-3">
          <span
            className="grid size-12 place-items-center rounded-full border border-line bg-panel text-[24px]"
            aria-hidden="true"
          >
            🙂
          </span>
          <span className="text-[21px] text-paper">
            Signed in as <span className="font-semibold">{ACCOUNT}</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onNext} className={GH_BTN}>
            Continue
          </button>
          <PointHere label="確認是你，再按" />
        </div>
        <span className="text-[19px] text-muted underline underline-offset-4">Use a different account</span>
      </>
    );
  } else if (beat === 7) {
    body = (
      <>
        <p className={H_BROWSER}>Authorize your device</p>
        <p className="max-w-[560px] text-center text-[18px] leading-snug text-muted">
          Enter the code displayed in the app or on the device you&apos;re signing in to. Never use a code sent by someone else.
        </p>
        <CodeBoxes chars={chars} />
        <div className="flex items-center gap-3">
          <button type="button" onClick={onType} disabled={typing || full} className={typing || full ? BTN_OFF : BTN_GHOST}>
            打入終端機上的代碼
          </button>
          <button type="button" onClick={onNext} disabled={!full} className={full ? `${BTN} ${TONE_SOLID.teal}` : BTN_OFF}>
            Continue
          </button>
        </div>
      </>
    );
  } else if (beat === 8) {
    body = (
      <>
        <span
          className="grid size-16 place-items-center rounded-2xl bg-paper font-mono text-[24px] font-bold text-ink"
          aria-hidden="true"
        >
          &gt;_
        </span>
        <p className="font-display text-[30px] leading-tight font-semibold text-paper">授權 GitHub CLI 使用你的帳號</p>
        <div className="flex gap-2">
          {['repo', 'read:org', 'gist', 'workflow'].map((scope) => (
            <span
              key={scope}
              className="rounded-md border border-line bg-ink-soft px-2.5 font-mono text-[17px] leading-[30px] text-paper"
            >
              {scope}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={onNext} className={GH_BTN}>
            Authorize
          </button>
          <PointHere label="綠色的授權按鈕" />
        </div>
      </>
    );
  } else {
    body = (
      <>
        <span className={`grid size-20 place-items-center rounded-full border ${TONE_SOLID.teal}`}>
          <CheckMark size={44} />
        </span>
        <p className={H_BROWSER}>授權完成</p>
        <p className="text-center text-[22px] leading-snug text-muted">關掉這頁，回到終端機</p>
      </>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex h-[52px] shrink-0 items-center gap-3 border-b border-line bg-ink-soft px-5">
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="size-3 rounded-full bg-line" />
        <span className="ml-2 flex h-9 min-w-0 flex-1 items-center truncate rounded-full border border-line bg-panel px-4 font-mono text-[17px] text-paper">
          {opened ? 'github.com/login/device' : <span className="font-sans text-faint">（還沒打開）</span>}
        </span>
        <MockTag />
      </div>
      <div key={stage} className="slide-enter flex min-h-0 flex-1 flex-col items-center justify-center gap-6 px-10">
        {body}
      </div>
    </div>
  );
}

export function GhLoginDemo() {
  const [os] = useOs();
  const [mode] = useMode();
  const [beat, setBeat] = useState(0);
  const typer = useTyper(110);
  const last = BEATS.length - 1;
  const step = BEATS[beat];

  const go = (next: number) => {
    typer.reset();
    setBeat(Math.min(Math.max(next, 0), last));
  };

  const chars = beat > 7 ? CODE_RAW : beat === 7 ? typer.typed : '';

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      <div className="flex h-12 shrink-0 items-center gap-6 pr-[220px]">
        <OsSwitch />
        <ModeSwitch labels={['自己一步一步登入', '讓 AI 帶我登入']} />
      </div>

      {mode === 'ai' ? (
        <AiPanel
          key={`gh-login-ai-${os}`}
          os={os}
          title="帶我自己用 gh 登入"
          blocks={ghLoginPrompt(os)}
          asks={[
            { icon: '✋', text: '在另一個終端機視窗，自己跑 gh auth login 和 gh auth setup-git' },
            { icon: '👀', text: '在瀏覽器確認是你的帳號，輸入 8 碼代碼，按授權' },
          ]}
          after={<>它回報你的帳號、協定是 https，就完成了。</>}
        />
      ) : (
        <>
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_720px] gap-6">
            <LoginTerminal os={os} beat={beat} onEnter={() => go(beat + 1)} />
            <DeviceBrowser
              beat={beat}
              chars={chars}
              typing={typer.typing}
              onType={() => typer.start(CODE_RAW)}
              onNext={() => go(beat + 1)}
            />
          </div>

          <div className="flex h-[112px] shrink-0 items-center gap-5 rounded-2xl border border-line border-l-[6px] border-l-acid bg-panel pr-5 pl-6">
            <HexNum n={beat + 1} size={52} />
            <div key={beat} className="slide-enter flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-[26px] leading-tight font-semibold text-paper">{step.title}</p>
              {step.text && <p className="text-[21px] leading-snug text-muted">{step.text(os)}</p>}
            </div>
            {step.copy && <CopyButton text={step.copy} label="複製指令" />}
            <StepControls current={beat} total={BEATS.length} onPick={go} onReset={() => go(0)} />
          </div>
        </>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 9 頁 · GitIdentityDemo
 *
 * 左（720）：名字卡 ＋ 信箱卡（① 打開設定頁 ② 勾選，附示意 ＋「要填的長這樣」③ 貼上）。
 *     欄位的狀態（範例值、noreply ✓、格式不對）放在欄位標題右邊的膠囊，不另佔一行。
 *
 * ── noreply 信箱（查證日 2026-12-14，GitHub Docs〈Setting your commit email address〉）──
 *   格式：數字 ID ＋ 「+」＋ 帳號 ＋ @users.noreply.github.com（2017-07-18 之後建立的帳號）。
 *   2017-07-18 之前建立、而且那之前就開了隱私的帳號是 帳號@users.noreply.github.com，
 *   這個例外畫面上不寫（NOREPLY 的檢查照樣接受）。
 *   到 github.com/settings/emails 勾選 Keep my email addresses private 後，那一塊會顯示自己的信箱。
 *   不用 noreply 也可以填註冊 GitHub 的 Email，但會公開在每一筆紀錄上（信箱卡最下面一行小字）。
 * 右：深色終端機，三行 git config 跟著輸入即時改寫，每行一顆複製鈕；
 *     最下面是 git config --global --list 預期會看到的結果。
 * 一行一行貼，不給「全部複製」：多行貼上在 Windows 終端機可能先跳一個確認框，
 * 一行一行貼兩邊都一樣、也最不會出錯。
 *
 * 高度預算（根 800）：上列 48 ＋ 20 ＋ 主區 732。
 *   左：名字卡 172 ＋ 16 ＋ 信箱卡 flex-1（544，扣 p-6 剩 496）：標題 44 ＋ ① 44 ＋ ②與示意 104
 *       ＋ 要填的長這樣 ~118 ＋ ③與小字 ~99 ≈ 409，加四個 gap-3 約 457，剩下的由 justify-between 平均分掉。
 *   右：終端機 flex-1（Windows 下信箱那行會折成兩行，最多約 11 行 ＋ 列距）＋ 說明 ~100。
 * ════════════════════════════════════════════════════════════ */

const NOREPLY = /^[^\s@]+@users\.noreply\.github\.com$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SAMPLE_NAME = 'Xiao Ming';

/** 「要填的長這樣」：把範例信箱拆開，有 label 的段落底下標示那段是什麼 */
const SAMPLE_PARTS: readonly { text: string; label?: string; fixed?: boolean }[] = [
  { text: '12345678', label: '數字 ID' },
  { text: '+' },
  { text: 'xiaoming', label: '你的帳號' },
  { text: '@users.noreply.github.com', label: '固定不變', fixed: true },
];
const SAMPLE_EMAIL = SAMPLE_PARTS.map((part) => part.text).join('');

const DOCS_COMMIT_EMAIL =
  'https://docs.github.com/zh/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address';

/** 雙引號、反引號、錢字號、反斜線在 zsh／PowerShell 的雙引號裡都有特殊意義，直接拿掉 */
function cleanName(value: string) {
  return value.replace(/["`$\\]/g, '').trim();
}

function cleanEmail(value: string) {
  return value.replace(/["'`$\\\s]/g, '');
}

type EmailState = 'empty' | 'sample' | 'noreply' | 'other' | 'bad';

/** 深色終端機上的小複製鈕：中性色，不用強調色（深底上強調色會掉對比） */
function TermCopy({ text, disabled = false }: { text: string; disabled?: boolean }) {
  const { status, copy } = useCopy(1800);
  if (disabled) {
    return (
      <span className="inline-flex h-8 shrink-0 items-center rounded-full border border-ink/20 px-3.5 text-[16px] font-semibold text-line">
        複製
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={
        status === 'copied'
          ? 'inline-flex h-8 shrink-0 items-center rounded-full border border-ink bg-ink px-3.5 text-[16px] font-semibold text-paper'
          : `${TERM_BTN} shrink-0`
      }
    >
      {status === 'copied' ? '已複製' : status === 'failed' ? '請手動複製' : '複製'}
    </button>
  );
}

/** 一行 git config：有值就照打，沒值就用淡色佔位字，複製鈕停用（範例值也停用） */
function ConfigLine({
  os,
  prefix,
  value,
  placeholder,
  ready = true,
  locked = false,
}: {
  os: Os;
  prefix: string;
  value?: string;
  placeholder?: string;
  ready?: boolean;
  /** 範例值：照樣顯示，但不給複製 */
  locked?: boolean;
}) {
  const quoted = placeholder !== undefined;
  const text = quoted ? `${prefix} "${value ?? ''}"` : prefix;
  return (
    <div className="flex items-start gap-4">
      <div className="min-w-0 flex-1">
        <TermCmd os={os}>
          {prefix}
          {quoted && (
            <>
              {' "'}
              {ready ? value : <span className="font-normal text-line">{placeholder}</span>}
              {'"'}
            </>
          )}
        </TermCmd>
      </div>
      <TermCopy text={text} disabled={!ready || locked} />
    </div>
  );
}

function FieldNumber({ n, done }: { n: number; done: boolean }) {
  return <HexNum n={n} size={44} tone="teal" on={done} />;
}

/** 字級另外加：名字 24、信箱用等寬 21（44 個字元要塞進 578 寬） */
const INPUT =
  'h-16 w-full min-w-0 rounded-xl border border-line bg-panel px-5 text-paper transition-colors placeholder:text-faint focus:border-teal focus:outline-none';

/** 欄位標題旁的狀態膠囊：teal 是好了、coral 是要改 */
function Chip({ tone, children }: { tone: 'teal' | 'coral'; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[17px] font-semibold ${TONE_SOLID[tone]}`}
    >
      {children}
    </span>
  );
}

function EmailStatus({ state }: { state: EmailState }) {
  if (state === 'empty') return null;
  if (state === 'noreply') {
    return (
      <Chip tone="teal">
        <CheckMark size={16} /> noreply
      </Chip>
    );
  }
  return (
    <Chip tone="coral">
      {state === 'sample' ? '範例，換成你自己的' : state === 'other' ? '建議換成 noreply 信箱' : '格式不對，檢查 @'}
    </Chip>
  );
}

function MiniNum({ n }: { n: number }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-ink-soft font-display text-[19px] font-semibold text-paper">
      {n}
    </span>
  );
}

/** github.com/settings/emails 上要勾的那一項（示意）。勾了之後顯示的信箱，由下面的 NoreplyExample 拆開說明 */
function EmailsMock() {
  return (
    <div className="ml-[52px] flex items-center gap-3 rounded-xl border border-line bg-ink-soft px-5 py-3">
      <span className={`grid size-7 shrink-0 place-items-center rounded-md border ${TONE_SOLID.teal}`}>
        <CheckMark size={16} />
      </span>
      <span className="text-[21px] font-semibold text-paper">Keep my email addresses private</span>
      <MockTag className="ml-auto" />
    </div>
  );
}

/**
 * 「要填的長這樣」：範例信箱一整串連著寫（不留空格，免得學員照打出空格），
 * 會變的兩段（數字 ID、帳號）底線用墨色，固定的那段用淡線，段落名稱掛在底線下面。
 * 只是給你看長相：沒有複製鈕。字寬：SF Mono 0.6em × 21px × 42 字 ≈ 530，框內可用 580。
 */
function NoreplyExample() {
  return (
    <div className="ml-[52px] flex flex-col gap-2 rounded-xl border-2 border-dashed border-line px-5 pt-3 pb-9">
      <div className="flex items-center gap-3">
        <span className="text-[19px] leading-snug font-semibold text-paper">要填的長這樣</span>
        <a
          href={DOCS_COMMIT_EMAIL}
          target="_blank"
          rel="noreferrer"
          className="ml-auto text-[19px] leading-snug font-semibold text-paper underline decoration-line underline-offset-4 hover:decoration-paper"
        >
          GitHub 官方說明
        </a>
      </div>
      <p className="font-mono text-[21px] leading-[32px] whitespace-nowrap text-paper [font-variant-ligatures:none]">
        {SAMPLE_PARTS.map((part) =>
          part.label ? (
            <span key={part.text} className={`relative border-b-2 ${part.fixed ? 'border-line' : 'border-paper'}`}>
              {part.text}
              <span className="absolute top-full left-1/2 mt-1.5 -translate-x-1/2 font-sans text-[16px] leading-none font-semibold whitespace-nowrap text-muted">
                {part.label}
              </span>
            </span>
          ) : (
            <span key={part.text}>{part.text}</span>
          ),
        )}
      </p>
    </div>
  );
}

export function GitIdentityDemo() {
  const [os] = useOs();
  const [mode] = useMode();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const n = cleanName(name);
  const e = cleanEmail(email);
  const emailState: EmailState = !e
    ? 'empty'
    : e === SAMPLE_EMAIL
      ? 'sample'
      : NOREPLY.test(e)
        ? 'noreply'
        : EMAIL.test(e)
          ? 'other'
          : 'bad';
  const nameReady = n !== '';
  const nameSample = n === SAMPLE_NAME;
  const emailReady = emailState === 'noreply' || emailState === 'other' || emailState === 'sample';
  /* 「用範例填入」只是給你看長相：範例值不給複製，提示詞也不帶進去（不然會把假的身分寫進 ~/.gitconfig） */
  const nameReal = nameReady && !nameSample;
  const emailReal = emailReady && emailState !== 'sample';

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <div className="flex h-12 shrink-0 items-center gap-6 pr-[220px]">
        <OsSwitch />
        <ModeSwitch labels={['自己貼指令', '交給 AI 設定']} />
        <button
          type="button"
          onClick={() => {
            setName(SAMPLE_NAME);
            setEmail(SAMPLE_EMAIL);
          }}
          className={`${BTN_GHOST} ml-auto`}
        >
          用範例填入
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[720px_minmax(0,1fr)] gap-6">
        {/* ── 左：輸入 ── */}
        <div className="flex min-h-0 flex-col gap-4">
          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-6">
            <div className="flex h-11 items-center gap-4">
              <FieldNumber n={1} done={nameReal} />
              <label htmlFor="git-name" className="text-[26px] font-semibold text-paper">
                你的名字
              </label>
              {nameSample && <Chip tone="coral">範例，換成你自己的</Chip>}
            </div>
            <input
              id="git-name"
              type="text"
              value={name}
              maxLength={40}
              onChange={(event) => setName(event.target.value)}
              placeholder="例如：Xiao Ming 或 王小明"
              className={`${INPUT} text-[24px]`}
            />
          </section>

          <section className="flex min-h-0 flex-1 flex-col justify-between gap-3 rounded-2xl border border-line bg-panel p-6">
            <div className="flex h-11 items-center gap-4">
              <FieldNumber n={2} done={emailReal} />
              <label htmlFor="git-email" className="text-[26px] font-semibold text-paper">
                GitHub noreply 信箱
              </label>
              <EmailStatus state={emailState} />
            </div>
            <div className="flex items-center gap-3 text-[24px] text-paper">
              <MiniNum n={1} />
              <span className="shrink-0">打開</span>
              <a
                href="https://github.com/settings/emails"
                target="_blank"
                rel="noreferrer"
                className="min-w-0 truncate font-mono text-[21px] text-paper underline decoration-line underline-offset-4 hover:decoration-paper"
              >
                github.com/settings/emails
              </a>
              <CopyButton text="github.com/settings/emails" className="ml-auto" />
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-[24px] text-paper">
                <MiniNum n={2} />
                <span>勾選這一項，複製 GitHub 顯示的那串信箱</span>
              </div>
              <EmailsMock />
            </div>
            <NoreplyExample />
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <MiniNum n={3} />
                <input
                  id="git-email"
                  type="text"
                  value={email}
                  maxLength={80}
                  spellCheck={false}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="貼上你的 noreply 信箱"
                  className={`${INPUT} font-mono text-[21px]`}
                />
              </div>
              <p className="ml-[52px] text-[19px] leading-snug text-muted">
                也可以填你註冊 GitHub 的 Email，但會公開在每一筆紀錄上
              </p>
            </div>
          </section>
        </div>

        {/* ── 右：產生的指令（交給 AI 時換成提示詞） ── */}
        {mode === 'ai' ? (
          <div className="flex min-h-0 flex-col gap-4">
            <PromptSection
              os={os}
              title="用左邊填的名字和信箱設定 Git"
              blocks={gitIdentityPrompt(nameReal ? n : '', emailReal ? e : '', os)}
              className="flex-1"
            />
            <AgentOnly compact />
          </div>
        ) : (
          <div className="flex min-h-0 flex-col gap-4">
            <TermWindow os={os} className="min-h-0 flex-1" bodyClassName="flex flex-col gap-3 py-5">
              <ConfigLine
                os={os}
                prefix="git config --global user.name"
                value={n}
                placeholder="你的名字"
                ready={nameReady}
                locked={nameSample}
              />
              <ConfigLine
                os={os}
                prefix="git config --global user.email"
                value={e}
                placeholder="你的 noreply 信箱"
                ready={emailReady}
                locked={emailState === 'sample'}
              />
              <ConfigLine os={os} prefix="git config --global init.defaultBranch main" />
              <div className="my-1 border-t border-ink/20" />
              <ConfigLine os={os} prefix="git config --global --list" />
              <div>
                <TermOut>
                  user.name=
                  {nameReady ? <span className="font-semibold text-ink">{n}</span> : <span className="text-line">你的名字</span>}
                </TermOut>
                <TermOut>
                  user.email=
                  {emailReady ? (
                    <span className="font-semibold text-ink">{e}</span>
                  ) : (
                    <span className="text-line">你的 noreply 信箱</span>
                  )}
                </TermOut>
                <TermOut>init.defaultbranch=main</TermOut>
              </div>
            </TermWindow>

            <Callout tone="teal" icon="💡" className="shrink-0">
              <div className="flex flex-col gap-1 text-[21px]">
                <p>每一行：按複製 → 終端機按 {PASTE[os]} 貼上 → Enter</p>
                <p>--list 列出你的名字和信箱就完成；多出 credential 開頭的行不用理</p>
              </div>
            </Callout>
          </div>
        )}
      </div>
    </div>
  );
}
