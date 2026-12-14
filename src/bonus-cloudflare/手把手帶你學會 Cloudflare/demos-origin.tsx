import { useState, type ReactNode } from 'react';
import { BTN_OFF, LABEL, TONE_SOLID } from '../shared/kit';
import { CopyButton, HexNum, PointHere } from '../shared/kit-ui';
import gcp18 from './images/gcp-18-client-detail.webp';
import gcp19 from './images/gcp-19-add-workers-origin.webp';

/* ══════════════════════════════════════════════════════════════
 * 〈手把手帶你學會 Cloudflare〉— 提醒：授權網域（第 34 頁）
 *
 *   OriginsDemo   左上（主角）：要加的三個網址，點六角號碼標記已填（號碼變實心；按鈕上不放 ✓，
 *                 講師 2026-12-14），第三個自己組
 *                 左下（配角）：格式檢查器 —— 貼一個網址，看能不能填、要怎麼改
 *                 右上：填在哪裡 —— 三小步的截圖（新增一格、按儲存、存好了）
 *                 右下：填完之後的三個提醒
 *
 * 第 32 頁建用戶端時已經加了兩個 localhost，第 35 頁部署完會再提醒加 workers.dev ——
 * 這一頁是把三個放在一起對一次，所以第三個寫「也可以部署完再回來加」。
 *
 * ──────────────────────────────────────────────────────────────
 * 來源與改動（2026-12-13）
 * ──────────────────────────────────────────────────────────────
 * 來源是六角內部教育訓練〈Cloudflare D1、R2 與登入驗證〉的 demos-origin.tsx（第 15 頁）。
 *   - 右上的截圖換掉：來源用的 gcp-12-origins-crop（從〈從 0 到 1〉的舊圖裁的，
 *     上面是 casper.tw 的範例網址）已經不在了，改用 2026-12-13 個人帳號重拍的
 *     gcp-19-add-workers-origin 與 gcp-18-client-detail。檔案沒有另外裁，
 *     是在 CropShot 裡用 CSS 只露出要看的那一段（座標以原圖像素為準）。
 *     因為新圖的第三格已經是 workers.dev 網址，原本「✗ 範例，不要照抄」的紅章拿掉。
 *   - 「帳號（上週網址的中間那段）」→「帳號子網域（前半段部署時，網址中間那一段）」；
 *     例子從 my-todo 換成 my-app（跟 gcp-19 截圖一致）。
 *   - 樣式：pop 色、硬邊陰影、border-3、HexBadge、pressable、歪貼全部拿掉。
 *     用色收斂成兩支：acid（手指貼、標記框、打勾、計數）＋ danger（✗ 不行、不能有的段落）。
 *     「✓ 可以填」和選中的例子用中性深色實心塊（bg-paper ＋ text-on-accent），不佔強調色額度；
 *     網址拆開的「開頭／網域／port」只用中性底，靠下面那行小字分辨。
 *     黃色輸入框（amber-pop）改成 ink-soft 底，說明裡的「黃色兩格」改成「兩格空白」。
 *   - 這頁沒有作業系統的差別（npm run dev 兩邊一樣、其他都在瀏覽器），所以不放 Mac／Windows 切換。
 *
 * ──────────────────────────────────────────────────────────────
 * 規則的出處（來源 2026-10-13 查，2026-12-13 用 google-oauth 研究再對一次）
 * ──────────────────────────────────────────────────────────────
 * - 只能有「開頭 ＋ 網域（＋ port）」；不能有路徑、?、#、*；除了 localhost 一律 https；
 *   不能直接用 IP（localhost 的 IP 例外）、不能有 帳號@：
 *   support.google.com/cloud/answer/15549257（Manage OAuth Clients）。
 * - 本機要「同時新增 http://localhost 和 http://localhost:<port_number>」：
 *   developers.google.com/identity/gsi/web/guides/get-google-api-clientid。
 * - 結尾的 /：官方文件沒單獨寫（「不能有路徑」涵蓋它），後台實際會擋，所以檢查器照擋。
 * - 改完要等「5 分鐘到幾小時」：同上 15549257；gcp-19 截圖最下面那行中文也是這句。
 * - 填錯時：錯誤碼 origin_mismatch；按鈕版（GIS）在主控台印
 *   "The given origin is not allowed for the given client ID."。畫面上只說「錯誤訊息提到 origin」。
 * - 提示詞要 AI 固定用 5173（server.strictPort）：被占用時 Vite 印
 *   "Port 5173 is already in use" 然後結束，不會自己換 port。
 * - workers.dev 網址是 <Worker 名稱>.<帳號子網域>.workers.dev：
 *   developers.cloudflare.com/workers/configuration/routing/workers-dev/
 *
 * 待講師實測：外部＋「測試」狀態下加 workers.dev 來源時，主控台會不會要求先到「品牌」
 * 登記授權網域（google-oauth 研究 §7 沒查到明確說法；gcp-14 上寫「您在下方新增的 URI 網域
 * 會自動新增為…已授權網域」，看起來不用）。
 *
 * ──────────────────────────────────────────────────────────────
 * 高度預算（根容器 h-[800px] max-w-[1820px]，不會捲動）
 * ──────────────────────────────────────────────────────────────
 * 左右兩欄各自往下排（不共用列高）：
 *   左（≈1148 寬）：三個網址 ≈ 374 ＋ 24 ＋ 檢查器 flex-1 ≈ 402
 *     檢查器：標題列 48、規則 26、例子兩列 78、間距與 padding 58 → 結果區 ≈ 192；
 *     結果區最高的是「不行 ＋ 改成」：段落 56 ＋ 原因 24 ＋ 改成那列 44（複製鈕 h-11）＋ 間距 16 ＋ padding 26 ≈ 166
 *   右（640 寬）：填在這裡 ≈ 530（截圖框 596×336）＋ 24 ＋ 填完之後 flex-1 ≈ 246（三條提示 ≈ 150）
 * 浮水印在根容器右上角：右欄最上面只有「📍 填在這裡」靠左的標題，三顆小步驟在下一列。
 * ══════════════════════════════════════════════════════════════ */

/* ── 檢查一個網址能不能當「已授權的 JavaScript 來源」 ────── */

type PartKind = 'scheme' | 'host' | 'port' | 'bad' | 'missing';

interface Verdict {
  ok: boolean;
  /** 拆開來的網址：bad 是不能留的、missing 是少了要補的；label 覆寫下面那行小字 */
  parts: { text: string; kind: PartKind; label?: string }[];
  /** 不行的原因（白話） */
  reasons: string[];
  /** 改成這樣就可以；沒辦法自動改時留空 */
  fix?: string;
  /** 可以填，但要注意的事 */
  note?: string;
}

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

function isLocal(host: string) {
  return LOCAL_HOSTS.includes(host.toLowerCase()) || /^127\.\d+\.\d+\.\d+$/.test(host);
}

/** 太長就從中間截掉，頭尾都看得到 */
function clip(text: string, max: number) {
  if (text.length <= max) return text;
  const head = Math.ceil((max - 1) / 2);
  return `${text.slice(0, head)}…${text.slice(text.length - (max - 1 - head))}`;
}

function checkOrigin(raw: string): Verdict | null {
  const value = raw.trim();
  if (!value) return null;

  const reasons: string[] = [];
  let fixable = true;

  /* 中間有空白：拿掉之後再檢查一次，改好的寫法才保證能用 */
  if (/\s/.test(value)) {
    const compact = value.replace(/\s+/g, '');
    const stripped = checkOrigin(compact);
    if (!stripped) return null;
    return {
      ...stripped,
      ok: false,
      reasons: ['網址中間不能有空白', ...stripped.reasons],
      fix: stripped.ok ? compact : stripped.fix,
    };
  }

  // 開頭://帳號@網域:port/路徑?參數#片段
  const match = value.match(/^(?:([a-zA-Z][a-zA-Z0-9+.-]*):\/\/)?([^/?#]*)(.*)$/);
  const scheme = match?.[1]?.toLowerCase();
  const authority = match?.[2] ?? '';
  const rest = match?.[3] ?? '';

  const at = authority.lastIndexOf('@');
  const userinfo = at >= 0 ? authority.slice(0, at + 1) : '';
  const hostPort = at >= 0 ? authority.slice(at + 1) : authority;
  const hp = hostPort.match(/^(\[[^\]]*\]|[^:]*)(?::(.*))?$/);
  const host = hp?.[1] ?? '';
  const port = hp?.[2];
  const local = isLocal(host);
  const wantScheme = local ? 'http' : 'https';

  const parts: Verdict['parts'] = [];

  /* 開頭 */
  if (!scheme) {
    reasons.push(`少了開頭的 ${wantScheme}://`);
    parts.push({ text: `${wantScheme}://`, kind: 'missing' });
  } else if (scheme !== 'http' && scheme !== 'https') {
    reasons.push('開頭只能是 http:// 或 https://');
    parts.push({ text: `${scheme}://`, kind: 'bad' });
  } else if (scheme === 'http' && !local) {
    reasons.push('除了 localhost，開頭一律要 https://');
    parts.push({ text: 'http://', kind: 'bad', label: '✗ 要 https' });
  } else {
    parts.push({ text: `${scheme}://`, kind: 'scheme' });
  }

  /* 帳號@ */
  if (userinfo) {
    reasons.push('網域前面不能有「帳號@」');
    parts.push({ text: userinfo, kind: 'bad' });
  }

  /* 網域 */
  if (!host) {
    reasons.push('少了網域');
    fixable = false;
  } else if (host.includes('*')) {
    reasons.push('不能用 * 一次包一整批，要一個一個加');
    parts.push({ text: host, kind: 'bad' });
    fixable = false;
  } else if (/^\d+\.\d+\.\d+\.\d+$/.test(host) && !local) {
    reasons.push('不能直接填 IP 位址，要用網域');
    parts.push({ text: host, kind: 'bad' });
    fixable = false;
  } else {
    parts.push({ text: host, kind: 'host' });
  }

  /* port */
  if (port !== undefined) {
    if (/^\d{1,5}$/.test(port)) {
      parts.push({ text: `:${port}`, kind: 'port' });
    } else {
      reasons.push('冒號後面的 port 只能是數字');
      parts.push({ text: `:${port}`, kind: 'bad' });
      fixable = false;
    }
  }

  /* 路徑、?、# */
  if (rest) {
    parts.push({ text: rest, kind: 'bad' });
    const path = rest.split(/[?#]/)[0];
    if (path === '/') reasons.push('結尾多了一個 /');
    else if (path.length > 1) reasons.push(`後面多了路徑 ${clip(path, 14)}`);
    if (rest.includes('?')) reasons.push('不能有 ? 參數');
    if (rest.includes('#')) reasons.push('不能有 # 片段');
  }

  if (reasons.length > 0) {
    const fix = fixable && host ? `${wantScheme}://${host}${port !== undefined ? `:${port}` : ''}` : undefined;
    return { ok: false, parts, reasons, fix };
  }

  /* 可以填 —— 再補一句要注意的事 */
  let note = 'http／https、有沒有 www、port 不一樣，都算不同的網址：跟網址列一字不差才算數';
  if (local && scheme === 'https') {
    note = '格式可以，但 npm run dev 開的是 http://，網址列是哪個就填哪個';
  } else if (local && host.toLowerCase() !== 'localhost') {
    note = '格式可以，但它跟 localhost 算不同的網址；這堂課一律用 http://localhost:5173 開';
  } else if (local && port !== undefined) {
    note = '記得把不帶 port 的 http://localhost 也加上';
  } else if (local) {
    note = '記得把帶 port 的 http://localhost:5173 也加上';
  }
  return { ok: true, parts, reasons: [], note };
}

/* ── 資料 ───────────────────────────────────────────────── */

/*
 * 部署後的例子跟 gcp-19 截圖同名（my-app）。帳號子網域取短的 amy，三顆才排得進一列；
 * 結尾 / 在本機那組示範過，這裡不重複
 */
const PRESETS: { group: string; items: string[] }[] = [
  {
    group: '本機',
    items: ['http://localhost:5173', 'http://localhost:5173/', 'http://localhost', 'localhost:5173'],
  },
  {
    group: '部署後',
    items: ['https://my-app.amy.workers.dev', 'https://my-app.amy.workers.dev/login', 'http://my-app.amy.workers.dev'],
  },
];

/** 拆開的網址段落。只有「不能有」是實心 danger；其他靠下面的小字分辨，不多開強調色 */
const PART_STYLE: Record<PartKind, { fill: string; label: string; labelClass: string }> = {
  scheme: { fill: 'border-line bg-panel-lift text-paper', label: '開頭', labelClass: 'text-muted' },
  host: { fill: 'border-line bg-panel text-paper', label: '網域', labelClass: 'text-muted' },
  port: { fill: 'border-line bg-panel-lift text-paper', label: 'port', labelClass: 'text-muted' },
  bad: { fill: 'border-danger bg-danger text-on-accent', label: '✗ 不能有', labelClass: 'font-semibold text-danger' },
  missing: { fill: 'border-dashed border-paper bg-panel text-paper', label: '＋ 要補上', labelClass: 'font-semibold text-paper' },
};

const LOCAL_ORIGINS: { url: string; note: ReactNode }[] = [
  {
    url: 'http://localhost:5173',
    note: (
      <>
        終端機印的是 <code className="font-mono text-paper">http://localhost:5173/</code>
        <br />
        結尾的 / 不要抄進來
      </>
    ),
  },
  {
    url: 'http://localhost',
    note: 'Google 說：本機測試時，帶 port 和不帶 port 的兩個都要加',
  },
];

const TIPS: { icon: string; text: ReactNode }[] = [
  { icon: '⏳', text: '存檔後要等 5 分鐘到幾小時才生效，先別急著改程式' },
  { icon: '❌', text: '登入失敗、錯誤訊息提到 origin？網址列跟名單要一字不差' },
  {
    icon: '🔁',
    text: (
      <>
        看到 <code className="font-mono text-[18px]">Port 5173 is already in use</code>？請 AI 關掉占著的伺服器再重開，不要換 port
      </>
    ),
  },
];

/** 只留 Worker 名稱、子網域可以用的字 */
function cleanLabel(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 40);
}

/* ══════════════════════════════════════════════════════════════
 * OriginsDemo
 * ══════════════════════════════════════════════════════════════ */

export function OriginsDemo() {
  return (
    /* 網址要一字一字照抄，關掉連字，不讓字型把符號黏在一起 */
    <div className="flex h-[800px] w-full max-w-[1820px] gap-8 pt-2 [font-variant-ligatures:none]">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <OriginList />
        <OriginChecker />
      </div>
      <div className="flex w-[640px] shrink-0 flex-col gap-6">
        <WhereCard />
        <TipsCard />
      </div>
    </div>
  );
}

/* ── 左上：要加的三個網址（這一頁的主角） ───────────────── */

function OriginList() {
  const [done, setDone] = useState([false, false, false]);
  const [name, setName] = useState('');
  const [account, setAccount] = useState('');

  const deployUrl = name && account ? `https://${name}.${account}.workers.dev` : '';
  const count = done.filter(Boolean).length;

  const flip = (index: number) => setDone((prev) => prev.map((item, i) => (i === index ? !item : item)));

  /** 有人會把整個網址貼進來：認得出來就拆成兩格 */
  const paste = (value: string, set: (v: string) => void) => {
    const whole = value.match(/([a-z0-9-]+)\.([a-z0-9-]+)\.workers\.dev/i);
    if (whole) {
      setName(whole[1].toLowerCase());
      setAccount(whole[2].toLowerCase());
      return;
    }
    set(cleanLabel(value));
  };

  const badge = (index: number) => (
    <button
      type="button"
      onClick={() => flip(index)}
      aria-pressed={done[index]}
      aria-label={`第 ${index + 1} 個網址：${done[index] ? '已經填好' : '標記為填好了'}`}
      className="shrink-0 rounded-md"
    >
      <HexNum n={index + 1} size={46} on={done[index]} />
    </button>
  );

  const tag = (text: string) => <b className="mr-2 font-semibold text-paper">{text}</b>;
  const input =
    'h-12 rounded-xl border border-line bg-ink-soft px-3 font-mono text-[22px] text-paper placeholder:font-sans placeholder:text-faint focus:border-acid focus:bg-panel focus:outline-none';

  return (
    <section className="flex shrink-0 flex-col gap-2 rounded-2xl border border-line bg-panel px-6 pt-4 pb-4">
      <div className="flex flex-col gap-1">
        <div className="flex h-10 items-center gap-4">
          <span className="font-display text-[30px] font-semibold text-paper">要加的三個網址</span>
          <span className="ml-auto text-[17px] text-muted">點號碼標記已填</span>
          <span
            className={`rounded-full border px-3 py-0.5 text-[17px] font-semibold ${
              count === 3 ? TONE_SOLID.acid : 'border-line bg-panel text-paper'
            }`}
          >
            {count === 3 ? '🎉 都加好了，記得儲存' : `已填 ${count} / 3`}
          </span>
        </div>
        <p className="text-[20px] leading-snug text-muted">
          先請 AI 開本機伺服器（npm run dev），再到「已授權的 JavaScript 來源」按「＋ 新增 URI」，一格填一個
        </p>
      </div>

      {LOCAL_ORIGINS.map((item, index) => (
        <div key={item.url} className="flex h-[62px] items-center gap-4 rounded-xl border border-line bg-panel px-4">
          {badge(index)}
          <code className="w-[350px] shrink-0 font-mono text-[26px] font-semibold text-paper">{item.url}</code>
          <CopyButton text={item.url} />
          <p className="min-w-0 flex-1 text-[19px] leading-snug text-muted">
            {tag('本機')}
            {item.note}
          </p>
        </div>
      ))}

      <div className="flex flex-col gap-1 rounded-xl border border-line bg-panel px-4 pt-1.5 pb-2">
        <div className="flex items-center gap-4">
          {badge(2)}
          {/* 兩格跟著字數變寬（size），最寬的時候整列還是放得下 */}
          <div className="flex min-w-0 items-center gap-1 font-mono text-[26px] font-semibold text-paper">
            <span>https://</span>
            <input
              value={name}
              onChange={(event) => paste(event.target.value, setName)}
              spellCheck={false}
              placeholder="專案名稱"
              aria-label="專案名稱（Worker 名稱）"
              size={Math.max(9, name.length + 1)}
              className={`${input} max-w-[300px]`}
            />
            <span>.</span>
            <input
              value={account}
              onChange={(event) => paste(event.target.value, setAccount)}
              spellCheck={false}
              placeholder="你的子網域"
              aria-label="你的帳號子網域"
              size={Math.max(8, account.length + 1)}
              className={`${input} max-w-[220px]`}
            />
            <span>.workers.dev</span>
          </div>
          <span className="ml-auto">
            {deployUrl ? (
              <CopyButton text={deployUrl} />
            ) : (
              <button type="button" disabled className={BTN_OFF}>
                複製
              </button>
            )}
          </span>
        </div>
        <p className="pl-[62px] text-[19px] leading-snug text-muted">
          {tag('部署後')}
          兩格空白換成你的：專案名稱（Cloudflare 上的 Worker 名稱）＋
          帳號子網域（前半段部署時，網址中間那一段）。也可以部署完再回來加
        </p>
      </div>
    </section>
  );
}

/* ── 左下：格式檢查器（配角，預設空白） ─────────────────── */

function OriginChecker() {
  const [value, setValue] = useState('');
  const verdict = checkOrigin(value);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2 rounded-2xl border border-line bg-panel px-6 pt-4 pb-4">
      <div className="flex h-12 shrink-0 items-center gap-4">
        <span className="shrink-0 font-display text-[24px] font-semibold text-paper">🔍 不確定格式？貼進來檢查</span>
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          spellCheck={false}
          placeholder="貼一個網址進來試試"
          aria-label="要檢查的網址"
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-panel px-4 font-mono text-[19px] text-paper placeholder:font-sans placeholder:text-faint focus:border-acid focus:outline-none"
        />
      </div>
      <p className="shrink-0 text-[19px] text-muted">
        只能有 <b className="text-paper">開頭 ＋ 網域（＋ port）</b>；不能有路徑、結尾的 /、? 參數、#、*；除了 localhost 一律
        https
      </p>

      <div className="flex shrink-0 flex-col gap-1.5">
        {PRESETS.map((group) => (
          <div key={group.group} className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-2">
            <span className={`${LABEL} leading-9`}>{group.group}</span>
            <div className="flex flex-wrap gap-x-2 gap-y-1.5">
              {group.items.map((item) => {
                const on = value.trim() === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setValue(item)}
                    className={`h-9 rounded-full border px-3 font-mono text-[16px] font-semibold transition-colors duration-200 ${
                      on ? 'border-paper bg-paper text-on-accent' : 'border-line bg-panel text-paper hover:bg-panel-lift'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <Result verdict={verdict} />
    </section>
  );
}

function Result({ verdict }: { verdict: Verdict | null }) {
  if (!verdict) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-line bg-ink-soft text-[20px] text-muted">
        貼一個網址，或點上面的例子
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-0 flex-1 items-stretch gap-5 rounded-xl border border-l-[6px] border-line bg-ink-soft py-3 pr-5 pl-4 ${
        verdict.ok ? 'border-l-paper' : 'border-l-danger'
      }`}
    >
      {/* 結論：實心章，不靠底色 */}
      <div
        className={`grid w-[132px] shrink-0 place-items-center self-center rounded-xl border py-2.5 font-display text-[24px] font-semibold text-on-accent ${
          verdict.ok ? 'border-paper bg-paper' : 'border-danger bg-danger'
        }`}
      >
        {verdict.ok ? '✓ 可以填' : '✗ 不行'}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
        {/* 拆開來看：太長的段落截短；亂打的超長網址就切掉，不讓這排把下面兩行擠出去 */}
        <div className="flex items-start gap-1 overflow-hidden">
          {verdict.parts.map((part, index) => (
            <span key={`${part.text}-${index}`} className="flex flex-col items-center gap-0.5">
              <span
                className={`rounded-lg border px-1.5 font-mono text-[19px] leading-[32px] font-semibold whitespace-nowrap ${PART_STYLE[part.kind].fill}`}
              >
                {clip(part.text, part.kind === 'host' ? 34 : 14)}
              </span>
              <span className={`text-[16px] whitespace-nowrap ${PART_STYLE[part.kind].labelClass}`}>
                {part.label ?? PART_STYLE[part.kind].label}
              </span>
            </span>
          ))}
        </div>

        {!verdict.ok && <Reasons reasons={verdict.reasons} />}

        {verdict.ok ? (
          <p className="text-[19px] leading-snug text-paper">💡 {verdict.note}</p>
        ) : verdict.fix ? (
          <div className="flex items-center gap-3">
            <span className="shrink-0 text-[19px] font-semibold text-paper">👉 改成</span>
            <code className="min-w-0 truncate rounded-lg border border-line bg-panel px-3 font-mono text-[20px] leading-[40px] font-semibold text-paper">
              {verdict.fix}
            </code>
            <CopyButton text={verdict.fix} />
          </div>
        ) : (
          <p className="text-[19px] text-paper">這個沒辦法直接改，換成完整的網址再試一次</p>
        )}
      </div>
    </div>
  );
}

/**
 * 不行的原因，排成一行。問題超過兩個時只列第一個，其他收成「還有幾個」——
 * 上面實心的段落已經全部標出來了。
 */
function Reasons({ reasons }: { reasons: string[] }) {
  const shown = reasons.length > 2 ? [reasons[0], `還有 ${reasons.length - 1} 個：實心的段落都要拿掉`] : reasons;

  return (
    <p className="flex flex-wrap items-baseline gap-x-5 gap-y-0.5">
      {shown.map((reason) => (
        <span key={reason} className="text-[19px] leading-tight font-semibold text-paper">
          ✗ {reason}
        </span>
      ))}
    </p>
  );
}

/* ── 右上：填在哪裡（三小步） ───────────────────────────── */

type LabelAt = 'above' | 'below' | 'right';

const LABEL_AT: Record<LabelAt, string> = {
  above: 'bottom-full right-0 mb-2',
  below: 'top-full right-0 mt-2',
  right: 'top-1/2 left-full ml-3 -translate-y-1/2',
};

interface CropStep {
  chip: string;
  img: { src: string; w: number; h: number };
  /** 要露出的那一段：x / y / w / h，原圖像素 */
  crop: [number, number, number, number];
  alt: string;
  /** 標記框：left / top / width / height，單位 %，以露出的那一段為 100% */
  marks: { box: [number, number, number, number]; label?: string; at?: LabelAt }[];
  caption: ReactNode;
}

const GCP19 = { src: gcp19, w: 1039, h: 1148 };
const GCP18 = { src: gcp18, w: 1568, h: 689 };

/** 截圖框的可用大小（右欄 640 − 卡片左右 padding 40 − 框線） */
const SHOT_BOX = { w: 596, h: 336 };

/*
 * 座標量自原圖（2026-12-13 個人帳號重拍）：
 *   gcp-19：URI 3 欄位 x 75–924、y 349–425；「＋ 新增 URI」x 75–250、y 461–518；
 *           「注意：…5 分鐘至數小時才會生效」x 75–590、y 1012–1050；「儲存」x 78–175、y 1075–1142
 *   gcp-18：三個 URI 欄位 x 47–621、y 445–627（「＋ 新增 URI」在 y 640–672）
 * 手指貼都放在框的上方、下方或右邊，算過不會超出截圖框：
 *   ① 截圖顯示 596×310，「先按這裡多一格」右邊停在 x≈336；URI 3 的貼紙放上方，蓋在 URI 2 欄位右半的空白
 *   ② 596×222，「最後按儲存」右邊停在 x≈307
 *   ③ 596×310，「三個都在」放下方靠右（x≈406–536），不會壓到左邊的「＋ 新增 URI」
 */
const WHERE_STEPS: CropStep[] = [
  {
    chip: '① 新增一格、貼上',
    img: GCP19,
    crop: [0, 0, 1039, 540],
    alt: 'Google 用戶端設定的「已授權的 JavaScript 來源」：URI 1 http://localhost:5173、URI 2 http://localhost、URI 3 https://my-app.your-name.workers.dev，下面是「＋ 新增 URI」按鈕',
    marks: [
      { box: [6.8, 63.8, 82.4, 15.4], label: '貼上 workers.dev 網址', at: 'above' },
      { box: [6.8, 84.6, 17.6, 12.2], label: '先按這裡多一格', at: 'right' },
    ],
    caption: 'Google Cloud →「用戶端」→ 點剛剛那個用戶端。按「＋ 新增 URI」多一格，貼上部署後的網址',
  },
  {
    chip: '② 按「儲存」',
    img: GCP19,
    crop: [0, 880, 720, 268],
    alt: '用戶端設定頁最下面：「注意：設定可能需要 5 分鐘至數小時才會生效」，以及「儲存」「取消」兩顆按鈕',
    marks: [{ box: [10.4, 49.0, 72.0, 15.0] }, { box: [10.2, 71.6, 14.6, 27.0], label: '最後按儲存', at: 'right' }],
    caption: '拉到最下面按「儲存」。畫面上也提醒了：設定要 5 分鐘到幾小時才會生效',
  },
  {
    chip: '③ 存好了',
    img: GCP18,
    crop: [0, 330, 690, 359],
    alt: '用戶端詳細頁的「已授權的 JavaScript 來源」：三個 URI 都在，下面是「＋ 新增 URI」',
    marks: [{ box: [6.6, 31.6, 83.6, 51.6], label: '三個都在', at: 'below' }],
    caption: '回到用戶端頁，「已授權的 JavaScript 來源」有三個就對了',
  },
];

/** 只露出原圖的一段（CSS 裁切，不另外存檔），標記框疊在上面、不被裁掉 */
function CropShot({ step }: { step: CropStep }) {
  const [cx, cy, cw, ch] = step.crop;
  const scale = Math.min(SHOT_BOX.w / cw, SHOT_BOX.h / ch);
  const width = Math.round(cw * scale);
  const height = Math.round(ch * scale);

  return (
    <div className="relative" style={{ width, height }}>
      {/* 用背景圖定位裁切：<img> 加負位移會撐大外層的捲動範圍，背景圖不會 */}
      <div
        role="img"
        aria-label={step.alt}
        className="absolute inset-0 rounded-xl border border-line bg-panel bg-no-repeat"
        style={{
          backgroundImage: `url(${step.img.src})`,
          backgroundSize: `${step.img.w * scale}px ${step.img.h * scale}px`,
          backgroundPosition: `${-cx * scale}px ${-cy * scale}px`,
        }}
      />
      {step.marks.map((mark) => {
        const [left, top, w, h] = mark.box;
        return (
          <span
            key={mark.box.join()}
            className="pointer-events-none absolute rounded-xl border-[4px] border-dashed border-acid"
            style={{ left: `${left}%`, top: `${top}%`, width: `${w}%`, height: `${h}%` }}
          >
            {mark.label && (
              <span className={`absolute z-10 whitespace-nowrap ${LABEL_AT[mark.at ?? 'below']}`}>
                <PointHere label={mark.label} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function WhereCard() {
  const [index, setIndex] = useState(0);
  const step = WHERE_STEPS[index];

  return (
    <section className="flex shrink-0 flex-col gap-2.5 rounded-2xl border border-line bg-panel px-5 pt-4 pb-5">
      <span className="font-display text-[24px] leading-[30px] font-semibold text-paper">📍 填在這裡</span>

      <div className="flex h-10 items-center gap-2">
        {WHERE_STEPS.map((item, i) => {
          const on = i === index;
          return (
            <button
              key={item.chip}
              type="button"
              aria-pressed={on}
              onClick={() => setIndex(i)}
              className={`inline-flex h-10 items-center rounded-full border px-4 text-[18px] font-semibold transition-colors duration-200 ${
                on ? TONE_SOLID.acid : 'border-line bg-panel text-paper hover:bg-panel-lift'
              }`}
            >
              {item.chip}
            </button>
          );
        })}
      </div>

      <div className="grid h-[340px] place-items-center rounded-xl bg-ink-soft">
        <div key={index} className="slide-enter">
          <CropShot step={step} />
        </div>
      </div>

      <p className="min-h-[50px] text-[19px] leading-snug text-paper">{step.caption}</p>
    </section>
  );
}

/* ── 右下：填完之後 ─────────────────────────────────────── */

function TipsCard() {
  return (
    <section className="flex min-h-0 flex-1 flex-col gap-2.5 rounded-2xl border border-line bg-panel px-5 pt-4 pb-5">
      <span className="font-display text-[24px] leading-[30px] font-semibold text-paper">填完之後</span>
      <ul className="flex min-h-0 flex-1 flex-col justify-around gap-2.5">
        {TIPS.map((tip) => (
          <li key={tip.icon} className="flex items-start gap-3 text-[19px] leading-snug text-paper">
            <span aria-hidden="true" className="w-7 shrink-0 text-[22px] leading-[24px]">
              {tip.icon}
            </span>
            <span className="min-w-0">{tip.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
