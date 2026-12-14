import type { Step } from '../../types/slide';
import { STICKERS } from '../shared/stickers';
import { OpenTerminalDemo, SetupOverviewDemo, TwoWaysDemo } from './demos-start';
import { GhInstallDemo, GitInstallDemo, NodeInstallDemo } from './demos-install';
import { GhLoginDemo, GitIdentityDemo } from './demos-github';
import { VerifyDemo } from './demos-verify';
import { CfReadyDemo, CfSignupDemo, FinalChecklistDemo } from './demos-cloudflare';

/* ══════════════════════════════════════════════════════════════
 * 加碼課〈手把手帶你學會 Cloudflare〉— 課前準備（13 頁）
 *
 * 不錄影片的課前引導：學員在家照著一頁一頁做。四件事：
 *   1. 安裝 Node.js  2. 安裝 Git 與 GitHub CLI（gh），用 gh auth login 綁定自己的帳號
 *   3. 驗證前兩項有沒有裝好（貼上終端機的輸出，頁面幫你判斷）  4. 申請 Cloudflare 帳號
 *
 * 每一頁的做法都分 Mac／Windows（左上角切換，整份共用同一個值，見 ../shared/os-store.ts）。
 * 也可以把安裝交給 AI agent，但**只有 Codex 或 Claude Code 這類能在電腦上執行指令的工具**
 * 才做得到；ChatGPT、Claude 的聊天視窗碰不到你的電腦。agent 也沒辦法替你輸入密碼、
 * 按系統視窗的按鈕、完成 gh auth login 的瀏覽器授權，這幾步一定要自己來。
 * 第 5–10 頁的上列都有「自己一步一步裝／交給 AI 裝」切換（mode-store.ts，跨頁保留），
 * 切到 AI 就換成那一頁的提示詞（prompts.ts）；第 10 頁的「交給 AI 檢查」可以勾選，合成一份一次全包。
 * 按鈕上不放 emoji（講師 2026-12-14）。
 *
 * 內容查證日：2026-12-13（版本號、畫面字樣、安裝程式的選項都是這天查的）：
 *   - Node.js 26 是 Active LTS（v26.15.0，npm 11.21.3）；官網頂端的 27 alpha 橫幅不要點
 *   - Mac 用 nvm 裝（官網 macOS 的預設選項）：先裝命令列開發者工具，nvm 的安裝腳本沒有它會中止；
 *     新 Mac 沒有 ~/.zshrc，要先 touch，不然 nvm 不會寫入載入設定。Windows 用 winget
 *   - Wrangler 4.173 需要 Node.js ≥ 22.19.0，官方只支援 macOS 13.5+ 與 Windows 11
 *   - gh 2.107.0：Mac 的 .pkg 沒有簽章，要到「隱私權與安全性」強制打開；Windows 用 winget
 *   - Cloudflare 註冊頁有 Google／Apple／GitHub／Email 四種；Email 沒驗證，部署會出錯碼 10034
 *   上課前一週再查一次版本號。
 * ══════════════════════════════════════════════════════════════ */

export const slideTitle = '課前準備：把工具裝好';
export const slideSubtitle = '手把手帶你學會 Cloudflare';

export const steps: Step[] = [
  {
    id: 'cover',
    title: '封面',
    body: {
      kind: 'title',
      kicker: '加碼課 · 課前準備',
      heading: '上課前，先把工具裝好',
      lead: ['裝好 Node.js、Git、gh，驗證，再申請 Cloudflare 帳號。', '左上角切換 Mac／Windows'],
      image: STICKERS['terminal-tools'],
    },
  },
  {
    id: 'overview',
    title: '課前要完成的四件事',
    body: { kind: 'demo', render: SetupOverviewDemo, bare: true },
  },
  {
    id: 'terminal',
    title: '打開終端機',
    body: { kind: 'demo', render: OpenTerminalDemo, bare: true },
  },
  {
    id: 'two-ways',
    title: '兩種裝法：自己貼，或交給 AI',
    body: { kind: 'demo', render: TwoWaysDemo, bare: true },
  },
  {
    id: 'node',
    title: '① 安裝 Node.js',
    body: { kind: 'demo', render: NodeInstallDemo, bare: true },
  },
  {
    id: 'git',
    title: '② 安裝 Git',
    body: { kind: 'demo', render: GitInstallDemo, bare: true },
  },
  {
    id: 'gh-install',
    title: '② 安裝 GitHub CLI（gh）',
    body: { kind: 'demo', render: GhInstallDemo, bare: true },
  },
  {
    id: 'gh-login',
    title: '② 用 gh 登入你的 GitHub 帳號',
    body: { kind: 'demo', render: GhLoginDemo, bare: true },
  },
  {
    id: 'git-identity',
    title: '② 告訴 Git 你是誰',
    body: { kind: 'demo', render: GitIdentityDemo, bare: true },
  },
  {
    id: 'verify',
    title: '③ 驗證：檢查有沒有裝好',
    body: { kind: 'demo', render: VerifyDemo, bare: true },
  },
  {
    id: 'cf-signup',
    title: '④ 申請 Cloudflare 帳號',
    body: { kind: 'demo', render: CfSignupDemo, bare: true },
  },
  {
    id: 'cf-ready',
    title: '④ 確認 Cloudflare 帳號準備好了',
    body: { kind: 'demo', render: CfReadyDemo, bare: true },
  },
  {
    id: 'checklist',
    title: '上課前的最後檢查',
    body: { kind: 'demo', render: FinalChecklistDemo, bare: true },
  },
];
