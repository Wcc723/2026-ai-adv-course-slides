import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LABEL, ROUND } from './kit';
import { HexNum, PointHere } from './kit-ui';

/* ══════════════════════════════════════════════════════════════
 * ShotCarousel — 截圖輪播（兩份簡報共用）
 *
 * 左：大圖（虛線框 ＋ 手指指示貼標出要點哪裡）＋ 一排縮圖；右：這一步要做什麼。
 * 由外面握著 index（受控），外層才能依步驟改提醒列之類的東西。
 *
 * 照來源〈D1、R2 與登入驗證〉demos-console.tsx 的同名元件翻成 technical-editorial：
 * 拿掉 border-3／shadow-pop／amber-pop，步驟卡改成 6px 左粗條，號碼保留六角形。
 *
 * 標記座標 `box: [left, top, width, height]` 的單位是 %，以圖片本身為 100%，
 * 量自原始截圖（images/ 裡那張檔案的像素）。
 * ══════════════════════════════════════════════════════════════ */

export interface Img {
  src: string;
  /** 原始像素寬高 */
  w: number;
  h: number;
}

export type LabelAt = 'below' | 'above' | 'right' | 'left';

export interface Mark {
  /** 標記框：left / top / width / height，單位 %，以圖片本身為 100% */
  box: [number, number, number, number];
  label?: string;
  /** 手指指示貼放在框的哪一邊，預設下方靠右 */
  at?: LabelAt;
  /** 「不是這個」：框照舊，右上角多一顆實心的 ✗ */
  wrong?: boolean;
}

export interface Shot {
  title: string;
  text: ReactNode;
  tip?: ReactNode;
  /** 截圖。跟 mock 二選一 */
  img?: Img;
  /** 手繪示意畫面，取代截圖。畫面左上角會自動貼「示意畫面」 */
  mock?: ReactNode;
  /** 舊欄位：縮圖是按鈕，不放 emoji（講師 2026-12-14），示意畫面的縮圖一律顯示「示意」。留著只是不用改各頁的資料 */
  icon?: string;
  /** 縮圖底下的短字。同一張截圖用在好幾步時，靠它分辨 */
  thumb?: string;
  marks?: Mark[];
  /** 說明文字下面多放的東西，例如可以複製的網址（kit-ui 的 CopyRow） */
  extra?: ReactNode;
}

/** 縮圖分組：依序取 count 張，上面掛一個小標 */
export interface Phase {
  label: string;
  count: number;
}

const LABEL_AT: Record<LabelAt, string> = {
  below: 'top-full right-0 mt-2',
  above: 'bottom-full right-0 mb-2',
  right: 'top-1/2 left-full ml-3 -translate-y-1/2',
  left: 'top-1/2 right-full mr-3 -translate-y-1/2',
};

/** 手指貼伸出框外要多少空間：上下是貼紙高 ＋ 間距 */
const LABEL_H = 46;

/** 估手指貼的寬度。照 PointHere 的 17px 字級：中文 17、英數約 9.5 */
function labelWidth(label: string) {
  let width = 40; // 左右 padding ＋ 框線 ＋ ml-3
  for (const char of label) width += char.charCodeAt(0) > 255 ? 17 : 9.5;
  return width;
}

/**
 * 算圖片要顯示多寬：不放大超過 maxZoom、塞得進框，而且每個標記的手指貼伸出去時
 * 也還在框裡。圖片置中，所以伸出去的那一側只分到「剩下空間的一半」。
 *   下方：(areaH − h) / 2 ≥ LABEL_H − (1 − 框底)·h  →  h ≤ (areaH − 2·LABEL_H) / (2·框底 − 1)
 *   右方：(areaW − w) / 2 ≥ 貼紙寬 − (1 − 框右)·w   →  w ≤ (areaW − 2·貼紙寬) / (2·框右 − 1)
 * 上方、左方同理。框靠近哪一邊不到一半時，那一側怎樣都放得下，不用限制。
 */
function fitWidth(img: Img, marks: Mark[], area: { w: number; h: number }, maxZoom: number) {
  const ratio = img.w / img.h;
  let width = Math.min(img.w * maxZoom, area.w, area.h * ratio);
  for (const mark of marks) {
    if (!mark.label) continue;
    const [left, top, w, h] = mark.box.map((v) => v / 100);
    const at = mark.at ?? 'below';
    const side =
      at === 'below' ? 2 * (top + h) - 1 : at === 'above' ? 1 - 2 * top : at === 'right' ? 2 * (left + w) - 1 : 1 - 2 * left;
    if (side <= 0) continue;
    if (at === 'below' || at === 'above') {
      width = Math.min(width, ((area.h - 2 * LABEL_H) / side) * ratio);
    } else {
      width = Math.min(width, (area.w - 2 * labelWidth(mark.label)) / side);
    }
  }
  return Math.max(0, Math.floor(width));
}

/** 量一個元素的內容區大小（舞台座標，不受外層 scale 影響：clientWidth 是未縮放的值） */
function useBoxSize(fallback: { w: number; h: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    /* observe() 一開始就會回報一次，不用自己先量 */
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, size] as const;
}

function MarkBox({ mark }: { mark: Mark }) {
  const [left, top, width, height] = mark.box;
  return (
    <span
      className="pointer-events-none absolute rounded-xl border-[4px] border-dashed border-acid"
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
    >
      {mark.wrong && (
        <span className="absolute -top-5 -right-5 grid size-10 place-items-center rounded-full border border-danger bg-danger font-display text-[22px] font-bold text-on-accent">
          ✗
        </span>
      )}
      {mark.label && (
        <span className={`absolute z-10 whitespace-nowrap ${LABEL_AT[mark.at ?? 'below']}`}>
          <PointHere label={mark.label} />
        </span>
      )}
    </span>
  );
}

/** 一張截圖：顯示寬度不超過原圖的 maxZoom 倍，也不超過可用的框 */
function ShotImage({
  img,
  marks = [],
  alt,
  area,
  maxZoom,
}: {
  img: Img;
  marks?: Mark[];
  alt: string;
  area: { w: number; h: number };
  maxZoom: number;
}) {
  const ratio = img.w / img.h;
  const width = fitWidth(img, marks, area, maxZoom);
  return (
    <div className="relative" style={{ width, height: Math.round(width / ratio) }}>
      <img src={img.src} alt={alt} className="block size-full rounded-xl border border-line bg-panel" draggable={false} />
      {marks.map((mark) => (
        <MarkBox key={mark.box.join()} mark={mark} />
      ))}
    </div>
  );
}

export function ShotCarousel({
  id,
  shots,
  index,
  onIndex,
  phases,
  side,
  panelW = 480,
  thumbH = 84,
  thumbW,
  maxZoom = 1,
}: {
  /** 換一組 shots 時給不同的 id，切換動畫才會重播 */
  id: string;
  shots: Shot[];
  index: number;
  onIndex: (index: number) => void;
  phases?: Phase[];
  /** 右欄最下面的補充 */
  side?: ReactNode;
  panelW?: number;
  thumbH?: number;
  /** 給了就是固定寬度的縮圖、整排置中；沒給就平分整排 */
  thumbW?: number;
  /**
   * 小截圖最多放大幾倍。預設 1（不放大）。GCP 的截圖多半是 2x 的局部截圖，
   * 原尺寸已經夠大；只有原本就很小的圖才需要 > 1。
   */
  maxZoom?: number;
}) {
  const [stageRef, area] = useBoxSize({ w: 1200, h: 560 });
  const shot = shots[index];
  const atStart = index === 0;
  const atEnd = index === shots.length - 1;

  /* 沒分組就當成一組沒有小標的 */
  const groups: (Phase & { from: number })[] = [];
  let from = 0;
  for (const phase of phases ?? [{ label: '', count: shots.length }]) {
    groups.push({ ...phase, from });
    from += phase.count;
  }
  const current = groups.find((group) => index >= group.from && index < group.from + group.count);

  return (
    <div className="grid min-h-0 flex-1 gap-8" style={{ gridTemplateColumns: `minmax(0, 1fr) ${panelW}px` }}>
      {/* 左：大圖 ＋ 縮圖 */}
      <div className="flex min-h-0 min-w-0 flex-col gap-4">
        <div className="relative flex min-h-0 flex-1 rounded-2xl border border-line bg-ink-soft px-6 py-5">
          {shot.mock && (
            <span className="absolute top-4 left-5 z-20 rounded-full border border-line bg-panel px-3 py-0.5 text-[16px] font-semibold text-muted">
              ✏️ 示意畫面，不是真的截圖
            </span>
          )}
          <div ref={stageRef} className="grid min-h-0 min-w-0 flex-1 place-items-center">
            <div key={`${id}-${index}`} className="slide-enter">
              {shot.img ? (
                <ShotImage
                  img={shot.img}
                  marks={shot.marks}
                  alt={`第 ${index + 1} 步：${shot.title}`}
                  area={area}
                  maxZoom={maxZoom}
                />
              ) : (
                shot.mock
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-end gap-3">
          <button
            type="button"
            disabled={atStart}
            onClick={() => onIndex(index - 1)}
            aria-label="上一張"
            className={`${ROUND} ${atStart ? 'cursor-default border-line-soft bg-panel text-faint' : 'border-line bg-panel text-paper hover:bg-panel-lift'}`}
          >
            ←
          </button>

          <div className={`flex min-w-0 flex-1 items-end gap-4 ${thumbW ? 'justify-center' : ''}`}>
            {groups.map((group) => {
              const on = group === current;
              return (
                <div
                  key={group.from}
                  className="flex min-w-0 flex-col gap-1.5"
                  style={thumbW ? undefined : { flex: `${group.count} 1 0` }}
                >
                  {group.label && (
                    <div className="flex items-center gap-2">
                      <span
                        className={`shrink-0 rounded-full border px-2.5 text-[16px] leading-[26px] font-semibold ${
                          on ? 'border-acid bg-acid text-on-accent' : 'border-line bg-panel text-muted'
                        }`}
                      >
                        {group.label}
                      </span>
                      <span className={`h-[3px] min-w-2 flex-1 rounded-full ${on ? 'bg-acid' : 'bg-line-soft'}`} />
                    </div>
                  )}
                  <div
                    className="grid gap-2"
                    style={{
                      gridTemplateColumns: thumbW
                        ? `repeat(${group.count}, ${thumbW}px)`
                        : `repeat(${group.count}, minmax(0, 1fr))`,
                    }}
                  >
                    {shots.slice(group.from, group.from + group.count).map((item, offset) => {
                      const i = group.from + offset;
                      return <Thumb key={i} shot={item} n={i + 1} on={i === index} height={thumbH} onClick={() => onIndex(i)} />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={atEnd}
            onClick={() => onIndex(index + 1)}
            aria-label="下一張"
            className={`${ROUND} ${atEnd ? 'cursor-default border-line-soft bg-panel text-faint' : 'border-acid bg-acid text-on-accent hover:border-paper hover:bg-paper'}`}
          >
            →
          </button>
        </div>
      </div>

      {/* 右：這一步要做什麼 */}
      <div className="flex min-h-0 flex-col gap-5">
        <div
          key={`${id}-${index}`}
          className="slide-enter flex flex-col gap-4 rounded-2xl border border-line border-l-[6px] border-l-acid bg-panel px-7 py-6"
        >
          <div className="flex items-center gap-4">
            <HexNum n={index + 1} size={56} />
            <span className="flex flex-col gap-0.5">
              <span className={LABEL}>
                第 {index + 1} 步 / 共 {shots.length} 步
              </span>
              {current?.label && <span className="text-[17px] font-semibold text-muted">{current.label}</span>}
            </span>
          </div>
          <p className="font-display text-[30px] leading-tight font-semibold text-paper">{shot.title}</p>
          <div className="text-[21px] leading-relaxed text-paper">{shot.text}</div>
          {shot.extra}
          {shot.tip && (
            /* 中性色：輪播已經用了 acid，tip 再用 amber 會讓整頁只剩零支強調色可用 */
            <p className="rounded-xl border border-line border-l-[6px] border-l-paper bg-panel-lift px-5 py-3 text-[19px] leading-snug font-semibold text-paper">
              💡 {shot.tip}
            </p>
          )}
        </div>
        {side && <div className="mt-auto shrink-0">{side}</div>}
      </div>
    </div>
  );
}

/** 一張縮圖：有標記的截圖會把畫面對準第一個標記 */
function Thumb({ shot, n, on, height, onClick }: { shot: Shot; n: number; on: boolean; height: number; onClick: () => void }) {
  const focus = shot.marks?.[0]?.box;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`第 ${n} 步：${shot.title}`}
      aria-current={on}
      className={`relative overflow-hidden rounded-xl border bg-panel transition-[border-color,box-shadow,transform] duration-200 ${
        on ? '-translate-y-1 border-acid ring-2 ring-acid' : 'border-line hover:border-faint'
      }`}
      style={{ height }}
    >
      {shot.img ? (
        <img
          src={shot.img.src}
          alt=""
          className="size-full object-cover"
          style={{ objectPosition: focus ? `${focus[0] + focus[2] / 2}% ${focus[1] + focus[3] / 2}%` : 'top' }}
          draggable={false}
        />
      ) : (
        <span className="grid size-full place-items-center bg-panel-lift text-[16px] font-semibold text-muted">示意</span>
      )}
      <span
        className={`absolute top-1 left-1 grid size-7 place-items-center rounded-full border font-display text-[16px] font-semibold ${
          on ? 'border-acid bg-acid text-on-accent' : 'border-line bg-panel text-paper'
        }`}
      >
        {n}
      </span>
      {shot.thumb && (
        <span className="absolute inset-x-0 bottom-0 border-t border-line bg-panel py-0.5 text-center text-[16px] font-semibold whitespace-nowrap text-paper">
          {shot.thumb}
        </span>
      )}
    </button>
  );
}
