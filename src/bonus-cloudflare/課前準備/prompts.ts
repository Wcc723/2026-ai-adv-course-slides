import { OS_LABEL, type Os } from '../shared/os-store';

/* ══════════════════════════════════════════════════════════════
 * 〈課前準備〉所有「交給 AI」的提示詞 —— 唯一的來源
 *
 *   第 5 頁  nodePrompt         Mac：nvm 裝 Node.js 26；Windows：winget
 *   第 6 頁  gitPrompt          Git
 *   第 7 頁  ghPrompt           GitHub CLI（gh），先不登入
 *   第 8 頁  ghLoginPrompt      帶學員自己跑 gh auth login
 *   第 9 頁  gitIdentityPrompt  用左邊填的名字和信箱設定 git config
 *   第 10 頁 buildPrompt        「交給 AI 檢查」：勾哪幾項就合成一份；只勾驗證時就是 verifyPrompt
 *
 * 講師原則（2026-12-14）：AI 不是新手，提示詞只寫「裝什麼」和「預期結果」，
 * 加上 AI 做不到、一定要學員自己來的那幾件事（密碼、系統視窗、gh auth login）。不寫理由、不寫步驟細節。
 *
 * 每一份都是 Block[]：畫面上看到的字＝複製出去的字（toPlainText）。
 * 句子裡的指令用反引號標起來（`node -v`）：畫面上顯示成等寬字的小框，複製出去保留反引號。
 * 不是元件，所以放 .ts（Fast Refresh 規定 .tsx 只能匯出元件）。
 * ══════════════════════════════════════════════════════════════ */

export type Block = { kind: 'text'; text: string } | { kind: 'cmd'; text: string } | { kind: 'gap' };

export const GAP: Block = { kind: 'gap' };
export const T = (text: string): Block => ({ kind: 'text', text });
export const C = (text: string): Block => ({ kind: 'cmd', text });

export function toPlainText(blocks: readonly Block[]) {
  return blocks.map((block) => (block.kind === 'gap' ? '' : block.text)).join('\n');
}

/* ── 共用的指令 ─────────────────────────────────────────────── */

export const NVM_TAG = 'v0.42.0';
export const NVM_INSTALL = `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/${NVM_TAG}/install.sh | bash`;
export const NODE_MAJOR = '26';

/** 夾在中文裡用 */
const SHELL: Record<Os, string> = { mac: '終端機', win: ' PowerShell ' };

/** AI 做不到、要停下來交給學員的事 */
const STOP: Record<Os, string> = {
  mac: '要輸入密碼或在跳出的視窗按按鈕時，停下來告訴我。',
  win: '跳出「使用者帳戶控制」視窗時，提醒我按「是」。',
};

const NPM_POLICY = '`npm -v` 出現「npm.ps1 無法載入」的紅字時，告訴我要貼哪一行，我自己貼。';

const VERIFY_ITEMS = [
  '`node -v`：v22.19.0 以上',
  '`npm -v`：有版本號',
  '`git --version`：有版本號',
  '`gh --version`：有版本號',
  '`gh auth status`：已登入 GitHub（不要顯示 token）',
  '`npx --yes wrangler@latest --version`：有版本號',
];

function expect(os: Os, checks: string): Block {
  return T(`預期結果：我開一個新的${SHELL[os]}視窗，${checks}。`);
}

/* ── 第 5 頁：Node.js ─────────────────────────────────────── */

export function nodePrompt(os: Os): Block[] {
  return [
    T(
      os === 'mac'
        ? `我用 Mac，請用 nvm 幫我安裝 Node.js ${NODE_MAJOR}（不要用 Homebrew 或 .pkg 安裝檔）。`
        : `我用 Windows，請用 winget 幫我安裝 Node.js ${NODE_MAJOR}（LTS 版）。`,
    ),
    T(STOP[os]),
    ...(os === 'win' ? [T(NPM_POLICY)] : []),
    GAP,
    expect(os, `輸入 \`node -v\` 會看到 v${NODE_MAJOR} 開頭的版本號，\`npm -v\` 會看到版本號`),
  ];
}

/* ── 第 6 頁：Git ─────────────────────────────────────────── */

export function gitPrompt(os: Os): Block[] {
  return [
    T(os === 'mac' ? '我用 Mac，請幫我確認有沒有 Git，沒有就幫我裝好。' : '我用 Windows，請用 winget 幫我安裝 Git。'),
    T(STOP[os]),
    GAP,
    expect(os, '輸入 `git --version` 會看到 git version 開頭的一行'),
  ];
}

/* ── 第 7 頁：GitHub CLI ──────────────────────────────────── */

export function ghPrompt(os: Os): Block[] {
  return [
    T(
      os === 'mac'
        ? '我用 Mac，請幫我安裝 GitHub CLI（gh），先不要登入。'
        : '我用 Windows，請用 winget 幫我安裝 GitHub CLI（gh），先不要登入。',
    ),
    T(STOP[os]),
    GAP,
    expect(os, '輸入 `gh --version` 會看到 gh version 開頭的版本號'),
  ];
}

/* ── 第 8 頁：用 gh 登入（學員自己做） ──────────────────────── */

export function ghLoginPrompt(os: Os): Block[] {
  return [
    T(`請帶我把 gh 登入我的 GitHub 帳號。\`gh auth login\` 我會在另一個${SHELL[os]}視窗自己執行，你告訴我每一題怎麼選。`),
    T('登入後再叫我執行 `gh auth setup-git`。'),
    GAP,
    T('預期結果：你執行 `gh auth status`，會看到我已經登入 github.com 的帳號（不要顯示 token）。'),
  ];
}

/* ── 第 9 頁：告訴 Git 你是誰 ─────────────────────────────── */

export function gitIdentityPrompt(name: string, email: string, os: Os): Block[] {
  const n = name || '（你的名字）';
  const e = email || '（你的 noreply 信箱）';
  return [
    T(`我用 ${OS_LABEL[os]}，請幫我執行這三行：`),
    C(`git config --global user.name "${n}"`),
    C(`git config --global user.email "${e}"`),
    C('git config --global init.defaultBranch main'),
    ...(name && email ? [] : [T('名字或信箱還是括號裡的提示文字的話，先問我要填什麼。')]),
    GAP,
    T('預期結果：`git config --global --list` 會看到 user.name、user.email、init.defaultBranch 這三行。'),
  ];
}

/* ── 第 10 頁：只讀的課前檢查（只勾驗證時）─────────────────────────────── */

export function verifyPrompt(os: Os): Block[] {
  return [
    T(`我用 ${OS_LABEL[os]}，請幫我檢查課前環境。只檢查，不要安裝或修改任何東西：`),
    ...VERIFY_ITEMS.map((item, index) => T(`${index + 1}. ${item}`)),
    GAP,
    T('用表格回報每一項有沒有通過，沒通過的告訴我要做什麼。'),
  ];
}

/* ── 第 10 頁：勾選合成（可以一次全包）───────────────────────────────────── */

export type Tool = 'node' | 'git' | 'gh';
export type Pick = Tool | 'verify';

const TOOL_LINE: Record<Os, Record<'node' | 'git', string>> = {
  mac: { node: `Node.js ${NODE_MAJOR}（用 nvm，不要用 Homebrew 或 .pkg 安裝檔）`, git: 'Git' },
  win: { node: `Node.js ${NODE_MAJOR}（LTS 版）`, git: 'Git' },
};
const VERSION_CHECK: Record<Tool, string[]> = { node: ['`npm -v`'], git: ['`git --version`'], gh: ['`gh --version`'] };

export function buildPrompt(os: Os, picks: Record<Pick, boolean>): Block[] {
  const tools = (['node', 'git', 'gh'] as const).filter((tool) => picks[tool]);
  if (tools.length === 0) return picks.verify ? verifyPrompt(os) : [];

  const line = (tool: Tool) => (tool === 'gh' ? `GitHub CLI（gh）${picks.verify ? '' : '，先不要登入'}` : TOOL_LINE[os][tool]);
  const blocks: Block[] = [
    T(`我用 ${OS_LABEL[os]}，請${os === 'win' ? '用 winget ' : ''}幫我裝好：`),
    ...tools.map((tool) => T(`- ${line(tool)}`)),
    T(STOP[os]),
    ...(os === 'win' && picks.node ? [T(NPM_POLICY)] : []),
    ...(picks.gh && picks.verify
      ? [T(`gh 裝好後，帶我在另一個${SHELL[os]}視窗自己執行 \`gh auth login\` 和 \`gh auth setup-git\`。`)]
      : []),
    GAP,
  ];

  if (picks.verify) {
    blocks.push(
      T('最後檢查這幾項，用表格回報有沒有通過，沒通過的告訴我要做什麼：'),
      ...VERIFY_ITEMS.map((item, index) => T(`${index + 1}. ${item}`)),
    );
    return blocks;
  }

  const list = tools.flatMap((tool) => VERSION_CHECK[tool]);
  const versions = `${list.join('、')} ${list.length > 1 ? '都' : ''}有版本號`;
  const node = picks.node ? `\`node -v\` 是 v${NODE_MAJOR} 開頭，` : '';
  blocks.push(expect(os, `${node}${versions}`));
  return blocks;
}
