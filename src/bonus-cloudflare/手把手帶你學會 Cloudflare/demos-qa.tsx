import type { ReactNode } from 'react';
import qaDiscord from './images/qa-discord.webp';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉線上 Q&A（第 24 頁，2026-12-18 新增）
 *
 *   QaDemo  卡住了到 Discord 發問：左邊講師的示範截圖（紅框編號），右邊三條規則（紅框卡片）
 *
 * 講師要求（2026-12-18）：接在第 23 頁「丟上 Cloudflare」後面，重點都用紅框框起來。
 *   1. 一定要問清楚：在同一則訊息裡把問題寫完整，建議附上截圖
 *   2. 一定要 @ 機器人：掃描時才會回覆
 *   3. 大約 5 到 10 分鐘，AI 就會回覆
 *   講師原話是「同一段對話裡」，這裡寫成「同一則訊息」：值班的 bot 以「一則 @ 它的訊息」為單位
 *   回覆，問題和截圖分成好幾則發，它不一定接得起來。
 *
 * 頻道與機器人（值班 skill discord-course-qa 的 config.json 與 SKILL.md，2026-12-18）：
 *   - 六角學院伺服器 › AI 開發進化營｜2026 › 手把手加碼課-發問頻道
 *   - bot 顯示名稱「課程使用的 Bot」，身分組 course-samplebot；@ 哪一個都算，
 *     用 Discord 的「回覆」回 bot 的訊息也算
 *   - 第 2 條教學員從 @ 清單點選「課程使用的 Bot」（bot 本人），不教直接打 @course-samplebot：
 *     講師截圖裡那個是 bot 的身分組，Discord 預設不讓一般成員 @ 身分組（講師是管理員才打得出來）。
 *     只打字沒點選清單，送出的是純文字，bot 掃不到。
 *   - 一律從那則訊息開討論串回覆；討論串裡的追問也要 @ 才會回
 *   - 大約每 5 分鐘掃一次（所以講師估 5 到 10 分鐘）
 *
 * 截圖 images/qa-discord.webp：講師 2026-12-18 在發問頻道的示範（CODD 附件 20261218-161250）。
 *   - 裁掉左邊的頻道側欄（其他班級的頻道與同學的作業標題），只留訊息區（原圖 x 445–1270）。
 *   - 「@course-samplebot」與問題文字之間只隔 4px，兩個紅框會黏在一起：在那裡補 20 列、
 *     截圖與討論串之間補 14 列。補的是複製純背景列（只有背景與左邊的連接線），沒有拉長任何圖形。
 *   - 紅框與號碼直接畫在圖上，紅色跟值班 bot 的 annotate.py 同一個（RGB 214, 51, 32），
 *     同學收到的回覆圖也是這個紅。不用 CSS 疊框：截圖是 Discord 的深色介面，色票的 danger
 *     壓在近黑上不到 2:1，投影時會看不見。
 *   - 2x 輸出 1650×1360，顯示成 825×680。
 *   - 圖上的號碼：① 問題文字＋截圖（同一則訊息）、② @course-samplebot、③ 討論串裡的回覆，
 *     跟右邊三張卡的號碼一一對應。
 *
 * 用色：整頁只有 danger 一支（講師指定的紅框）：卡片是 3px 不透明實線框 ＋ 實心號碼，
 * 沒有靠淡底承擔語意。
 * 浮水印：上列 pr-[220px]，右欄的卡片從 y = 64 以後才開始。
 *
 * 高度預算（800）：上列 48 ＋ 16 ＋ 主體 736
 *   左（825）：截圖 825 × 680 ＋ 12 ＋ 圖說 30 ＝ 722
 *   右（1820 − 825 − 32 ＝ 963）：三張卡平分（flex-1），每張約 234，內容垂直置中；
 *       內容最高的是第 1、2 張：標題 40 ＋ 8 ＋ 說明 34 ＋ 12 ＋ 兩行小字或膠囊 ≈ 60 ＋ 上下 40 ≈ 194
 * ══════════════════════════════════════════════════════════════ */

/** @ 的對象：等寬字的小框（跟 Discord 裡看到的 @ 名字一樣是英數） */
function Handle({ children }: { children: ReactNode }) {
  return (
    <code className="mx-1 rounded-md border border-line bg-ink-soft px-2 font-mono text-[0.9em] whitespace-nowrap text-paper [font-variant-ligatures:none]">
      {children}
    </code>
  );
}

interface Rule {
  title: string;
  text: ReactNode;
  extra: ReactNode;
}

/** 問清楚要寫的三件事（值班 bot 資訊不夠時會回頭問的就是這三樣） */
const ASK_WITH = ['卡在簡報第幾頁、哪一步', 'Mac 還是 Windows', '看到的畫面或錯誤訊息'];

const RULES: readonly Rule[] = [
  {
    title: '一定要問清楚',
    text: (
      <>
        在<b>同一則訊息</b>裡把問題寫完整，建議<b>附上截圖</b>
      </>
    ),
    extra: (
      <ul className="flex flex-wrap gap-2.5">
        {ASK_WITH.map((item) => (
          <li
            key={item}
            className="inline-flex h-10 items-center rounded-full border border-line bg-ink-soft px-4 text-[18px] font-semibold text-paper"
          >
            {item}
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: '一定要 @ 我們的機器人',
    text: (
      <>
        訊息開頭打 @，從清單點選「課程使用的 Bot」，掃描時才會回覆
      </>
    ),
    extra: (
      <p className="text-[19px] leading-snug text-muted">
        送出後顯示成<Handle>@課程使用的 Bot</Handle>或<Handle>@course-samplebot</Handle>都可以
        <span className="block">沒變成 @ 標籤的，掃描時會直接跳過</span>
      </p>
    ),
  },
  {
    title: '大約 5 到 10 分鐘，AI 就會回覆',
    text: (
      <>
        回覆在你那則訊息底下的<b>討論串</b>裡
      </>
    ),
    extra: <p className="text-[19px] leading-snug text-muted">還想追問：在討論串裡再 @ 它一次</p>,
  },
];

export function QaDemo() {
  return (
    <div className="flex h-[800px] w-full max-w-[1820px] flex-col gap-4">
      {/* 上列：去哪裡問。右側 220px 留給公開版浮水印 */}
      <div className="flex h-12 shrink-0 items-center gap-4 pr-[220px]">
        <p className="shrink-0 text-[22px] font-semibold text-paper">🙋 卡住了？到 Discord 發問</p>
        <p className="flex min-w-0 items-center gap-2 text-[19px] text-muted">
          <span className="shrink-0">六角學院 › AI 開發進化營｜2026 ›</span>
          <span className="truncate rounded-full border border-line bg-panel px-3.5 py-0.5 font-semibold text-paper">
            # 手把手加碼課-發問頻道
          </span>
        </p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[825px_minmax(0,1fr)] gap-8">
        {/* 左：講師的示範截圖，紅框號碼對應右邊三張卡 */}
        <figure className="flex min-h-0 flex-col gap-3">
          <img
            src={qaDiscord}
            width={825}
            height={680}
            draggable={false}
            alt="講師在 Discord 發問頻道的示範：紅框 1 是問題文字和截圖在同一則訊息裡，紅框 2 是訊息開頭的 @course-samplebot，紅框 3 是機器人在討論串裡的回覆"
            className="shrink-0 rounded-2xl border border-line"
          />
          <figcaption className="text-[19px] leading-[30px] text-muted">講師示範 · 圖上的紅框號碼對應右邊三條</figcaption>
        </figure>

        {/* 右：三條規則，全部紅框 */}
        <ol className="flex min-h-0 flex-col gap-4">
          {RULES.map((rule, index) => (
            <li
              key={rule.title}
              className="flex min-h-0 flex-1 items-center gap-5 rounded-2xl border-[3px] border-danger bg-panel px-7 py-5"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-danger font-display text-[26px] font-bold text-on-accent">
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-2">
                <p className="font-display text-[30px] leading-[40px] font-semibold text-paper">{rule.title}</p>
                <p className="text-[22px] leading-[34px] text-paper">{rule.text}</p>
                <div className="mt-1.5">{rule.extra}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
