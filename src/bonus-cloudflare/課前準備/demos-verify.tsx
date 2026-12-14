import { useState, type ReactNode } from 'react';
import { BTN_GHOST, BTN_OFF, CHIP, CHIP_OFF, LABEL, TONE_CARD, TONE_SOLID } from '../shared/kit';
import { CheckMark, CopyButton, CrossMark, HexNum, OsSwitch, Sticker } from '../shared/kit-ui';
import { OS_LABEL, useOs, type Os } from '../shared/os-store';
import { AiCopy, ModeSwitch, PromptBody } from './ai-mode';
import { useMode } from './mode-store';
import { buildPrompt, toPlainText, type Pick } from './prompts';

/* ══════════════════════════════════════════════════════════════
 * 課前準備 第 10 頁：③ 驗證，檢查有沒有裝好
 *
 *   VerifyDemo  上列 OsSwitch ＋ ModeSwitch（mode-store，跟第 5–9 頁共用同一個值）
 *     自己檢查      複製一行檢查指令 → 把終端機輸出貼回來 → 逐項 ✓／✗ ＋ 白話修法
 *     交給 AI 檢查  選 agent、勾要做的事 → 產生可以直接貼的提示詞
 *
 * 2026-12-14 講師回饋：舊第 10 頁的「交給 AI 檢查」跟舊第 11 頁（交給 AI：可以直接貼的提示詞）
 * 長得一樣，合成這一頁。舊第 10 頁的 AiPanel ＋ verifyPrompt 拿掉，換成舊第 11 頁的產生器；
 * 舊第 12–14 頁往前一頁，變成第 11–13 頁。兩種模式刻意長得不一樣：
 *   自己檢查＝貼上判讀（左邊指令與貼上框、右邊逐項結果）
 *   交給 AI＝提示詞產生器（agent 與勾選在上列；左邊貼到哪裡與停下來要做的事、右邊提示詞）
 * 進到這頁只勾「驗證」：buildPrompt 只勾驗證時回傳的就是 verifyPrompt（只讀的課前檢查）。
 *
 * 新寫的一頁（沒有來源簡報）。內容來源（查證日 2026-12-13）：
 *   - 研究筆記 node.md §6（驗證、失敗訊息）、§7.1（PowerShell 執行原則擋 npm.ps1）
 *   - gh.md §11（gh --version、gh auth status 成功與失敗長怎樣）、§13（無法辨識、找不到）
 *   - agents.md §5.1、§5.2（安裝提示詞）、§5.4（只讀驗證）、§1.1、§2.2（兩家 agent 的安裝指令）
 *
 * ── 自己檢查的檢查指令 ─────────────────────────────────────
 * Mac 與 Windows 用同一行，指令之間用「;」：Windows PowerShell 5.1 不支援 &&。
 * 解析規則（analyze）：
 *   - Node：行首的 vX.Y.Z。≥ 22.19.0 才過（Wrangler 4.173 的 engines）；
 *     單數版（已停止維護）與 27（alpha）照樣算過，但多一個「建議改裝 26」的標籤
 *   - npm：第一個「整行只有 X.Y.Z」的行（npx -v 印的是同一個數字，不另外算一項）
 *   - git／gh：「git version X.Y.Z」「gh version X.Y.Z」
 *   - 登入：有「Logged in to github.com」就過；「not logged into any GitHub hosts」→ 請跑 gh auth login
 *   - 找不到指令：zsh 的 command not found、PowerShell 的「無法辨識 'x'」／The term 'x' is not
 *     recognized、CMD 的「'x' 不是內部或外部命令」
 *   - npm.ps1／npx.ps1 ＋「已停用指令碼執行」→ 執行原則修法（Set-ExecutionPolicy … 輸入 Y）
 * 範例輸出照研究筆記裡實測或原始碼的字樣，PowerShell 的錯誤只留第一行。
 *
 * ── 文字原則（講師回饋 2026-12-14）──────────────────────────
 * 字太多反而不知道要看什麼：每一塊只說「做什麼」與「會看到什麼」，不寫原因。
 * 判讀結果只說「過了／沒過，沒過就做 X」，修法一句話＋頁碼連結（要貼的指令另成一列）。
 * 按鈕與連結上不放 emoji、✓、→（講師 2026-12-14），頁碼連結寫成「（第 5 頁）」。
 *
 * ── 交給 AI 檢查的提示詞 ───────────────────────────────────
 * 右欄的提示詞全部由 prompts.ts 的 buildPrompt 產生，這裡不寫提示詞的字。
 *
 * ── 待講師實測 ─────────────────────────────────────────────
 *   - Windows 從終端機「複製」輸出的操作（Windows 終端機選取後按 Ctrl+C）沒有實機確認
 *   - gh auth status 在 token 失效時的字樣（Failed to log in to github.com）依原始碼推論
 *   - Codex 免費方案能不能在桌面 App 用 Codex：官方只寫「依開放進度」
 *
 * 用色：同一個模式裡最多兩支。自己檢查 teal（通過）＋ danger（沒通過）；
 * 交給 AI 檢查 acid（選中、複製）＋ coral（警告）。
 * 按鈕都用中性的 ghost；Mac／Windows 切換的 blue、ModeSwitch 的墨色膠囊不算。
 * ══════════════════════════════════════════════════════════════ */

const PAGE = (n: number) => `#/bonus-cloudflare/setup?s=${n}`;

/** 一行可以複製的指令：會折行（不截斷），看到的字＝複製的字 */
function CmdRow({ text, button, label, small = false }: { text: string; button?: ReactNode; label?: string; small?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-ink-soft py-1.5 pr-1.5 pl-4">
      {label && <span className="shrink-0 text-[18px] font-semibold text-paper">{label}</span>}
      <code
        className={`min-w-0 flex-1 font-mono ${small ? 'text-[16px] leading-[23px]' : 'text-[18px] leading-[26px]'} break-all text-paper [font-variant-ligatures:none]`}
      >
        {text}
      </code>
      {button ?? <CopyButton text={text} className="h-10" />}
    </div>
  );
}

/** 修法後面的「（第 5 頁）」：括號是字，只有「第 5 頁」是連結 */
function PageLink({ page }: { page: number }) {
  return (
    <span className="whitespace-nowrap">
      （
      <a
        href={PAGE(page)}
        className="font-semibold text-paper underline decoration-line decoration-2 underline-offset-4 hover:decoration-paper"
      >
        第 {page} 頁
      </a>
      ）
    </span>
  );
}

/* ════════════════════════════════════════════════════════════
 * 自己檢查 · SelfCheck
 *
 * 高度預算（根 800）：上列 48 ＋ 20 ＋ 主區 732。
 *   左（860）：① 指令卡 ~150 ＋ 16 ＋ ② 貼上卡其餘（textarea 約 16 行 × 22）。
 *   右：總結 84 ＋ 12 ＋ 五列（列距 10）。通過的列 ~64；沒過的列 ~100（標題 40 ＋ 修法一行 29 ＋ 上下 24）；
 *       多一條可以複製的指令（執行原則、gh auth login）再 +58。
 *       最壞情況是 Node 沒過＋執行原則＋Git 沒過＋gh 過＋還沒登入：約 620，放得下 636。
 * textarea 是表單元件，貼上很長的輸出時它自己會出現捲軸，版面本身不捲動。
 * ════════════════════════════════════════════════════════════ */

const CHECK_CMD = 'node -v; npm -v; npx -v; git --version; gh --version; gh auth status';
const POLICY_CMD = 'Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned';

type CheckId = 'node' | 'npm' | 'git' | 'gh' | 'auth';
type CheckState = 'idle' | 'ok' | 'fail';

interface Fix {
  text: string;
  cmd?: string;
  page?: number;
}

interface CheckResult {
  id: CheckId;
  label: string;
  state: CheckState;
  value?: string;
  note?: string;
  fix?: Fix;
}

const LABELS: Record<CheckId, string> = {
  node: 'Node.js',
  npm: 'npm',
  git: 'Git',
  gh: 'GitHub CLI（gh）',
  auth: 'gh 已登入',
};

const IDS: readonly CheckId[] = ['node', 'npm', 'git', 'gh', 'auth'];

function escapeRe(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 終端機說「找不到這個指令」了嗎（zsh、bash、PowerShell 中英文、CMD） */
function isMissing(text: string, tool: string) {
  const t = escapeRe(tool);
  return new RegExp(
    [
      `command not found:\\s*${t}\\b`,
      `\\b${t}: command not found`,
      `無法辨識\\s*['‘]?${t}['’]?`,
      `The term '${t}' is not recognized`,
      `'${t}'\\s*不是內部或外部命令`,
      `'${t}' is not recognized as an internal or external command`,
    ].join('|'),
    'i',
  ).test(text);
}

/** 找不到指令時的修法：先重開終端機，還是不行就回去重裝 */
function missing(os: Os, page: number): Fix {
  const reopen = os === 'mac' ? '⌘Q 關掉終端機重開' : '關掉 PowerShell 視窗重開';
  return { text: `找不到：${reopen}，還是不行就重裝`, page };
}

/** 輸出裡完全沒有這一項 */
const NO_OUTPUT: Fix = { text: '沒看到結果：重跑檢查指令，整段貼回來' };

function analyze(raw: string, os: Os): CheckResult[] {
  const text = raw.trim();
  if (!text) return IDS.map((id) => ({ id, label: LABELS[id], state: 'idle' }));

  const results: CheckResult[] = [];

  /* Node.js */
  const nodeMatch = /^\s*v(\d+)\.(\d+)\.(\d+)\S*\s*$/m.exec(text);
  if (nodeMatch) {
    const [, majorText, minorText, patch] = nodeMatch;
    const major = Number(majorText);
    const minor = Number(minorText);
    const value = `v${major}.${minor}.${patch}`;
    if (major > 22 || (major === 22 && minor >= 19)) {
      results.push({
        id: 'node',
        label: LABELS.node,
        state: 'ok',
        value,
        note: major >= 27 || major % 2 === 1 ? '建議改裝 26' : undefined,
      });
    } else {
      results.push({
        id: 'node',
        label: LABELS.node,
        state: 'fail',
        value,
        fix: { text: '版本太舊：改裝 26', page: 5 },
      });
    }
  } else if (isMissing(text, 'node')) {
    results.push({
      id: 'node',
      label: LABELS.node,
      state: 'fail',
      fix: missing(os, 5),
    });
  } else {
    results.push({
      id: 'node',
      label: LABELS.node,
      state: 'fail',
      fix: NO_OUTPUT,
    });
  }

  /* npm（npx 是同一個數字，不另外算） */
  const policy =
    /(npm|npx)\.ps1/i.test(text) && /(已停用指令碼執行|running scripts is disabled|cannot be loaded|無法載入)/i.test(text);
  const npmMatch = /^\s*(\d+\.\d+\.\d+)\s*$/m.exec(text);
  if (policy) {
    results.push({
      id: 'npm',
      label: LABELS.npm,
      state: 'fail',
      fix: { text: '出現「已停用指令碼執行」：貼上這行，輸入 Y 再按 Enter', cmd: POLICY_CMD },
    });
  } else if (npmMatch) {
    results.push({
      id: 'npm',
      label: LABELS.npm,
      state: 'ok',
      value: npmMatch[1],
    });
  } else if (isMissing(text, 'npm')) {
    results.push({
      id: 'npm',
      label: LABELS.npm,
      state: 'fail',
      fix: { text: '找不到：重裝 Node.js', page: 5 },
    });
  } else {
    results.push({
      id: 'npm',
      label: LABELS.npm,
      state: 'fail',
      fix: NO_OUTPUT,
    });
  }

  /* Git */
  const gitMatch = /git version (\d+\.\d+\.\d+)/i.exec(text);
  if (gitMatch) {
    results.push({
      id: 'git',
      label: LABELS.git,
      state: 'ok',
      value: gitMatch[1],
    });
  } else if (/No developer tools were found|xcode-select: note/i.test(text)) {
    results.push({
      id: 'git',
      label: LABELS.git,
      state: 'fail',
      fix: { text: '跳出安裝視窗：按「安裝」，裝完再檢查一次', page: 6 },
    });
  } else if (isMissing(text, 'git')) {
    results.push({
      id: 'git',
      label: LABELS.git,
      state: 'fail',
      fix: missing(os, 6),
    });
  } else {
    results.push({
      id: 'git',
      label: LABELS.git,
      state: 'fail',
      fix: NO_OUTPUT,
    });
  }

  /* gh */
  const ghMatch = /gh version (\d+\.\d+\.\d+)/i.exec(text);
  const ghMissing = !ghMatch && isMissing(text, 'gh');
  if (ghMatch) {
    results.push({
      id: 'gh',
      label: LABELS.gh,
      state: 'ok',
      value: ghMatch[1],
    });
  } else if (ghMissing) {
    results.push({
      id: 'gh',
      label: LABELS.gh,
      state: 'fail',
      fix: missing(os, 7),
    });
  } else {
    results.push({
      id: 'gh',
      label: LABELS.gh,
      state: 'fail',
      fix: NO_OUTPUT,
    });
  }

  /* gh 登入 */
  const account = /Logged in to github\.com account (\S+)/i.exec(text);
  if (/Failed to log in to github\.com/i.test(text)) {
    results.push({
      id: 'auth',
      label: LABELS.auth,
      state: 'fail',
      fix: { text: '登入失效：貼上這行重新登入', cmd: 'gh auth login', page: 8 },
    });
  } else if (account || /Logged in to github\.com/i.test(text)) {
    results.push({
      id: 'auth',
      label: LABELS.auth,
      state: 'ok',
      value: account?.[1],
    });
  } else if (/not logged in/i.test(text)) {
    results.push({
      id: 'auth',
      label: LABELS.auth,
      state: 'fail',
      fix: { text: '還沒登入：貼上這行登入', cmd: 'gh auth login', page: 8 },
    });
  } else if (ghMissing) {
    results.push({
      id: 'auth',
      label: LABELS.auth,
      state: 'fail',
      fix: { text: '先裝好 gh', page: 7 },
    });
  } else {
    results.push({
      id: 'auth',
      label: LABELS.auth,
      state: 'fail',
      fix: NO_OUTPUT,
    });
  }

  return results;
}

/* ── 範例輸出（照研究筆記的實測字樣；帳號是假的） ── */

const AUTH_OK = [
  'github.com',
  '  ✓ Logged in to github.com account your-name (keyring)',
  '  - Active account: true',
  '  - Git operations protocol: https',
  '  - Token: gho_************************************',
  "  - Token scopes: 'gist', 'read:org', 'repo', 'workflow'",
];

const GH_OK = ['gh version 2.107.0 (2026-12-10)', 'https://github.com/cli/cli/releases/tag/v2.107.0'];

const EXAMPLES: Record<Os, { good: string; bad: string }> = {
  mac: {
    good: [`~ % ${CHECK_CMD}`, 'v26.15.0', '11.21.3', '11.21.3', 'git version 2.54.0 (Apple Git-157)', ...GH_OK, ...AUTH_OK].join(
      '\n',
    ),
    bad: [
      `~ % ${CHECK_CMD}`,
      'v20.11.1',
      '10.2.4',
      '10.2.4',
      'git version 2.54.0 (Apple Git-157)',
      'zsh: command not found: gh',
      'zsh: command not found: gh',
    ].join('\n'),
  },
  win: {
    good: [
      `PS C:\\Users\\you> ${CHECK_CMD}`,
      'v26.15.0',
      '11.21.3',
      '11.21.3',
      'git version 2.56.1.windows.2',
      ...GH_OK,
      ...AUTH_OK,
    ].join('\n'),
    bad: [
      `PS C:\\Users\\you> ${CHECK_CMD}`,
      'v26.15.0',
      'npm : 因為這個系統上已停用指令碼執行，所以無法載入 C:\\Program Files\\nodejs\\npm.ps1 檔案。',
      'npx : 因為這個系統上已停用指令碼執行，所以無法載入 C:\\Program Files\\nodejs\\npx.ps1 檔案。',
      'git version 2.56.1.windows.2',
      ...GH_OK,
      'You are not logged into any GitHub hosts. To log in, run: gh auth login',
    ].join('\n'),
  },
};

const COPY_KEYS: Record<Os, string> = {
  mac: '選取 → ⌘C',
  win: '選取 → Ctrl+C',
};

const TERMINAL: Record<Os, string> = {
  mac: '終端機',
  win: 'PowerShell',
};

function StateIcon({ state }: { state: CheckState }) {
  if (state === 'ok') {
    return (
      <span className={`grid size-10 shrink-0 place-items-center rounded-full border ${TONE_SOLID.teal}`}>
        <CheckMark size={22} />
      </span>
    );
  }
  if (state === 'fail') {
    return (
      <span className={`grid size-10 shrink-0 place-items-center rounded-full border ${TONE_SOLID.danger}`}>
        <CrossMark size={22} />
      </span>
    );
  }
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-dashed border-line font-display text-[18px] font-semibold text-faint">
      ?
    </span>
  );
}

function ResultRow({ result }: { result: CheckResult }) {
  const frame =
    result.state === 'fail'
      ? TONE_CARD.danger
      : result.state === 'ok'
        ? 'border border-line bg-panel'
        : 'border border-line-soft bg-panel';
  return (
    <div className={`flex gap-4 rounded-xl py-3 pr-5 pl-4 ${frame}`}>
      <StateIcon state={result.state} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-h-10 flex-wrap items-baseline gap-x-3 gap-y-0.5 pt-1">
          <span className="text-[22px] font-semibold text-paper">{result.label}</span>
          {result.value && <code className="font-mono text-[20px] text-paper">{result.value}</code>}
          {result.note && <span className="text-[19px] text-muted">{result.note}</span>}
          {result.state === 'idle' && <span className="text-[19px] text-faint">等你貼上</span>}
        </div>
        {result.fix && (
          <>
            <p className="text-[21px] leading-snug text-paper">
              {result.fix.text}
              {result.fix.page && <PageLink page={result.fix.page} />}
            </p>
            {result.fix.cmd && <CmdRow text={result.fix.cmd} />}
          </>
        )}
      </div>
    </div>
  );
}

/** 自己檢查：左邊複製指令、貼上結果；右邊逐項判讀 */
function SelfCheck({ os, text, onText }: { os: Os; text: string; onText: (value: string) => void }) {
  const results = analyze(text, os);
  const pasted = text.trim() !== '';
  const passed = results.filter((result) => result.state === 'ok').length;
  const allOk = pasted && passed === results.length;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[860px_minmax(0,1fr)] gap-6">
      {/* ── 左：指令與貼上 ── */}
      <div className="flex min-h-0 flex-col gap-4">
        <section className="flex shrink-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-6">
          <div className="flex items-center gap-4">
            <HexNum n={1} size={44} tone="teal" />
            <span className="text-[23px] font-semibold text-paper">複製這一行，貼到{TERMINAL[os]}，按 Enter</span>
          </div>
          <CmdRow text={CHECK_CMD} />
        </section>

        <section className="flex min-h-0 flex-1 flex-col gap-3 rounded-2xl border border-line bg-panel p-6">
          <div className="flex items-center gap-4">
            <HexNum n={2} size={44} tone="teal" on={pasted} />
            <label htmlFor="verify-output" className="text-[23px] font-semibold text-paper">
              結果整段貼到這裡
            </label>
            <span className="text-[19px] text-muted">{COPY_KEYS[os]}</span>
          </div>
          <textarea
            id="verify-output"
            value={text}
            onChange={(event) => onText(event.target.value)}
            spellCheck={false}
            placeholder={`例如：\nv26.15.0\n11.21.3\n11.21.3\ngit version …`}
            className="min-h-0 flex-1 resize-none rounded-xl border border-line bg-ink-soft px-4 py-3 font-mono text-[16px] leading-[22px] text-paper transition-colors placeholder:text-faint focus:border-teal focus:outline-none [font-variant-ligatures:none]"
          />
          <div className="flex shrink-0 items-center gap-3">
            <span className={LABEL}>範例</span>
            <button type="button" onClick={() => onText(EXAMPLES[os].good)} className={BTN_GHOST}>
              全部通過
            </button>
            <button type="button" onClick={() => onText(EXAMPLES[os].bad)} className={BTN_GHOST}>
              有問題
            </button>
            <button
              type="button"
              onClick={() => onText('')}
              disabled={!pasted}
              className={`ml-auto ${pasted ? BTN_GHOST : BTN_OFF}`}
            >
              清空
            </button>
          </div>
        </section>
      </div>

      {/* ── 右：結果 ── */}
      <div className="flex min-h-0 flex-col gap-3">
        {!pasted ? (
          <div className="flex h-[84px] shrink-0 items-center gap-4 rounded-2xl border border-line bg-panel px-5">
            <Sticker name="website-inspection" size={64} alt="" />
            <p className="text-[22px] text-paper">貼上後，這裡逐項打勾</p>
          </div>
        ) : allOk ? (
          <div className={`flex h-[84px] shrink-0 items-center gap-4 rounded-2xl px-5 ${TONE_CARD.teal}`}>
            <span className="text-[36px]" aria-hidden="true">
              🎉
            </span>
            <p className="text-[24px] font-semibold text-paper">全部通過！</p>
          </div>
        ) : (
          <div className="flex h-[84px] shrink-0 items-center gap-4 rounded-2xl border border-line bg-panel px-5">
            <span className="font-display text-[36px] font-semibold text-paper">
              {passed} / {results.length}
            </span>
            <p className="text-[22px] leading-snug text-paper">還差 {results.length - passed} 項：照紅框做完，再檢查一次</p>
          </div>
        )}
        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
          {results.map((result) => (
            <ResultRow key={result.id} result={result} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 交給 AI 檢查 · AiControls（上列）＋ AiCheck（主區）
 *
 * 上列：OsSwitch、ModeSwitch 後面接 │ 用哪個 AI（Codex／Claude Code）＋ 要它做（四個勾選）。
 *   寬度約 1310：OsSwitch ~205 ＋ ModeSwitch ~276 ＋ 分隔線 ＋ agent ~365 ＋ 勾選 ~385 ＋ 間距 80；
 *   可用 1600（1820 扣掉浮水印的 pr-[220px]）。勾選與 agent 的選中狀態靠實心 acid 與外框的差別，
 *   按鈕上不放 ✓、＋。
 *
 * 主區：左（520）：⚠ 貼到哪裡 ＋ 它停下來時你要做的事 ＋ 還沒裝的下載連結（貼底，mt-auto）
 *       右：產生的提示詞（標題列 ＋ 提示詞 ＋「跑完會看到」底列）。複製鈕在標題列，不在根容器的右上角
 *
 * 高度預算（根 800）：上列 48 ＋ 20 ＋ 主區 732。
 *   左：警告卡 ~140 ＋ 停下來卡 ~180（三條）／~220（四條）＋ 安裝卡 ~240（Windows 的 Codex 安裝指令
 *       會折成四行，最高）＋ 間距 32，最多約 630。每條提醒都要一行放得下（寬約 436，21px 約 20 個字）。
 *       只勾「驗證」時不裝東西，「要密碼／使用者帳戶控制」那條不顯示。
 *   右：標題列 56 ＋ 提示詞 ＋ 底列 ~56。提示詞用 md（28px 起，放不下自動退階）：
 *       只勾驗證約 9 行，28px 放得下；四項全勾約 17 行，退到 22px 左右。
 * ════════════════════════════════════════════════════════════ */

type Agent = 'codex' | 'claude';

const AGENTS: readonly Agent[] = ['codex', 'claude'];

const AGENT_LABEL: Record<Agent, string> = {
  codex: 'Codex',
  claude: 'Claude Code',
};

const PICKS: readonly { id: Pick; label: string }[] = [
  { id: 'node', label: 'Node.js' },
  { id: 'git', label: 'Git' },
  { id: 'gh', label: 'gh' },
  { id: 'verify', label: '驗證' },
];

/** 進到這頁只勾「驗證」 */
const VERIFY_ONLY: Record<Pick, boolean> = { node: false, git: false, gh: false, verify: true };

/* ── agent 的安裝指令與方案（agents.md §1.1、§1.4、§2.2、§2.5） ── */

const INSTALL: Record<Agent, Record<Os, string>> = {
  codex: {
    mac: 'curl -fsSL https://chatgpt.com/codex/install.sh | sh',
    win: 'powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"',
  },
  claude: {
    mac: 'curl -fsSL https://claude.ai/install.sh | bash',
    win: 'irm https://claude.ai/install.ps1 | iex',
  },
};

/** 貼到哪裡：[App › 分頁, 要選的設定] */
const WHERE: Record<Agent, readonly [string, string]> = {
  codex: ['ChatGPT App › Codex', 'Work in 選 This computer'],
  claude: ['Claude App › Code', '環境選 Local'],
};

/** 桌面 App 的官方下載頁（查證日 2026-12-13：兩個都回 200，標題是 Download ChatGPT／Download Claude） */
const APP: Record<Agent, { label: string; url: string }> = {
  codex: { label: '桌面 App', url: 'https://chatgpt.com/download' },
  claude: { label: '桌面 App', url: 'https://claude.com/download' },
};

const PLAN: Record<Agent, string> = {
  codex: '建議 Plus 以上',
  claude: '要 Pro 以上',
};

/** 它停下來時，學員自己要做的事（每條一行）。installs：有勾 Node.js／Git／gh 才會跳密碼或系統視窗 */
function asksFor(os: Os, installs: boolean) {
  const system =
    os === 'mac'
      ? { icon: '🔑', text: '要密碼、跳出視窗：自己輸入、自己按' }
      : { icon: '🛡', text: '跳出「使用者帳戶控制」：按「是」' };
  return [
    { icon: '🙋', text: '跳出核准：看一眼，按允許' },
    ...(installs ? [system] : []),
    { icon: '⌨️', text: `要你跑的指令：開新的${os === 'mac' ? '終端機' : ' PowerShell '}視窗貼上` },
    { icon: '⏸', text: '卡住不動：按 Esc，請它把指令給你' },
  ];
}

/** 上列的 agent 切換與勾選（接在 OsSwitch、ModeSwitch 後面） */
function AiControls({
  agent,
  onAgent,
  picks,
  onToggle,
}: {
  agent: Agent;
  onAgent: (next: Agent) => void;
  picks: Record<Pick, boolean>;
  onToggle: (id: Pick) => void;
}) {
  return (
    <>
      <span aria-hidden="true" className="h-8 w-px shrink-0 bg-line" />
      <div className="flex shrink-0 items-center gap-3">
        <span className={LABEL}>用哪個 AI</span>
        <div
          role="radiogroup"
          aria-label="AI agent"
          className="inline-flex h-12 items-center gap-1 rounded-full border border-line bg-panel p-1"
        >
          {AGENTS.map((value) => {
            const on = agent === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onAgent(value)}
                className={`inline-flex h-10 items-center rounded-full border px-5 text-[19px] font-semibold whitespace-nowrap transition-colors duration-200 ${
                  on ? TONE_SOLID.acid : 'border-transparent text-muted hover:text-paper'
                }`}
              >
                {AGENT_LABEL[value]}
              </button>
            );
          })}
        </div>
      </div>
      <div role="group" aria-label="要它做的事" className="flex shrink-0 items-center gap-2.5">
        <span className={`${LABEL} mr-0.5`}>要它做</span>
        {PICKS.map((pick) => {
          const on = picks[pick.id];
          return (
            <button
              key={pick.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => onToggle(pick.id)}
              className={on ? `${CHIP} ${TONE_SOLID.acid}` : CHIP_OFF}
            >
              {pick.label}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** 交給 AI 檢查：左邊貼到哪裡、停下來時、還沒裝；右邊產生的提示詞 */
function AiCheck({ os, agent, picks }: { os: Os; agent: Agent; picks: Record<Pick, boolean> }) {
  const blocks = buildPrompt(os, picks);
  const plain = toPlainText(blocks);
  const installs = picks.node || picks.git || picks.gh;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[520px_minmax(0,1fr)] gap-6">
      {/* ── 左：貼到哪裡、它停下來時、還沒裝 ── */}
      <div className="flex min-h-0 flex-col gap-4">
        <section className={`flex shrink-0 flex-col gap-1.5 rounded-2xl px-6 py-4 ${TONE_CARD.coral}`}>
          <p className="text-[24px] leading-snug font-semibold text-paper">⚠ 必須貼到 Codex 或 Claude Code</p>
          <p className="text-[21px] leading-snug font-semibold text-paper">{WHERE[agent][0]}</p>
          <p className="text-[21px] leading-snug text-paper">{WHERE[agent][1]}，選一個空資料夾</p>
        </section>

        <section className="flex shrink-0 flex-col gap-2.5 rounded-2xl border border-line bg-panel px-6 py-4">
          <span className={LABEL}>它停下來時，你要做</span>
          <ul className="flex flex-col gap-2 text-[21px] leading-snug text-paper">
            {asksFor(os, installs).map((ask) => (
              <li key={ask.icon} className="flex gap-3">
                <span aria-hidden="true" className="shrink-0">
                  {ask.icon}
                </span>
                <span>{ask.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-auto flex shrink-0 flex-col gap-2.5 rounded-2xl border border-line bg-panel px-6 py-4">
          <div className="flex items-baseline gap-3">
            <span className={LABEL}>還沒裝 {AGENT_LABEL[agent]}？</span>
            <span className="ml-auto text-[19px] text-muted">方案：{PLAN[agent]}</span>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-line bg-ink-soft py-1.5 pr-1.5 pl-4">
            <span className="shrink-0 text-[18px] font-semibold text-paper">{APP[agent].label}</span>
            <a
              href={APP[agent].url}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 flex-1 truncate font-mono text-[18px] text-paper underline decoration-line underline-offset-4 hover:decoration-paper"
            >
              {APP[agent].url.replace('https://', '')}
            </a>
            <AiCopy text={APP[agent].url} label="複製" tone="acid" />
          </div>
          <CmdRow
            label="終端機版"
            small
            text={INSTALL[agent][os]}
            button={<AiCopy text={INSTALL[agent][os]} label="複製" tone="acid" />}
          />
        </section>
      </div>

      {/* ── 右：產生的提示詞 ── */}
      <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line">
        <div className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-6">
          <span className={LABEL}>產生的提示詞</span>
          <span className="min-w-0 truncate text-[19px] text-muted">
            {OS_LABEL[os]} · 貼到 {AGENT_LABEL[agent]}
          </span>
          <span className="ml-auto">
            <AiCopy text={plain} label="複製提示詞" big tone="acid" />
          </span>
        </div>
        {blocks.length === 0 ? (
          <div className="flex min-h-0 flex-1 flex-col bg-ink-soft px-6 py-4">
            <p className="m-auto text-[22px] text-muted">上面至少勾一項</p>
          </div>
        ) : (
          <>
            <PromptBody blocks={blocks} className="flex min-h-0 flex-1 flex-col bg-ink-soft px-7 py-5" />
            <div className="flex shrink-0 items-baseline gap-4 border-t border-line bg-panel px-6 py-3.5">
              <span className={`${LABEL} shrink-0`}>跑完會看到</span>
              <p className="min-w-0 text-[21px] leading-snug text-paper">
                {picks.verify ? '一張表格，全部通過就完成；沒過的，照它說的做' : '各項的版本號；裝完再勾「驗證」跑一次'}
              </p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 10 頁 · VerifyDemo
 *
 * 上列（h-12，右邊留 pr-[220px] 給浮水印）：OsSwitch ＋ ModeSwitch，
 *   自己檢查時接一句「複製 → 執行 → 結果貼回來」；交給 AI 檢查時接 AiControls。
 * 貼上的文字、agent、勾選都放在這裡：切換模式時 SelfCheck／AiCheck 會卸載，值不會丟。
 * ════════════════════════════════════════════════════════════ */

export function VerifyDemo() {
  const [os] = useOs();
  const [mode] = useMode();
  const [text, setText] = useState('');
  const [agent, setAgent] = useState<Agent>('codex');
  const [picks, setPicks] = useState<Record<Pick, boolean>>(VERIFY_ONLY);
  const toggle = (id: Pick) => setPicks((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-5">
      <div className="flex h-12 shrink-0 items-center gap-5 pr-[220px]">
        <OsSwitch />
        <ModeSwitch labels={['自己檢查', '交給 AI 檢查']} />
        {mode === 'ai' ? (
          <AiControls agent={agent} onAgent={setAgent} picks={picks} onToggle={toggle} />
        ) : (
          <p className="min-w-0 truncate text-[20px] text-muted">複製 → 執行 → 結果貼回來</p>
        )}
      </div>

      {mode === 'ai' ? <AiCheck os={os} agent={agent} picks={picks} /> : <SelfCheck os={os} text={text} onText={setText} />}
    </div>
  );
}
