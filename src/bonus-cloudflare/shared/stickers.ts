/* ══════════════════════════════════════════════════════════════
 * 貼紙圖（512×512 透明 WebP）
 *
 * 來源是六角內部教育訓練那套簡報的素材庫（Codex Image 產的貼紙：粗描邊、
 * 白色裁切邊、糖果色）。它們是「這一系列」的輕鬆感來源，所以照原樣帶過來，
 * 不進本 repo 的 manifest（manifest 只掃 svg、而且那批 SVG 是為深底畫的線稿，風格不同）。
 *
 * 貼紙自帶白邊，直接放在紙面或 bg-panel 上就站得住 —— **不要**墊 bg-paper 底板，
 * 那條規則是給 manifest 裡的奶白線稿 SVG 用的。
 * 例外：放進 title 版型的 `image` 時，TitleBody 一定會墊 420px 的深色畫框，
 * 白邊貼紙壓在深色上像貼在筆電上，這是可以接受的。
 *
 * 用 <Sticker name="cf-cloud" size={120} />（kit-ui.tsx）。
 * hex-mascot 是 1024×744 的橫幅，其他都是正方形。
 * ══════════════════════════════════════════════════════════════ */

import authorizedApp from './stickers/authorized-app.webp';
import cfCloud from './stickers/cf-cloud.webp';
import codexMode from './stickers/codex-mode.webp';
import database from './stickers/database.webp';
import domainSign from './stickers/domain-sign.webp';
import frontendWeb from './stickers/frontend-web.webp';
import hexMascot from './stickers/hex-mascot.webp';
import localFolder from './stickers/local-folder.webp';
import loginPass from './stickers/login-pass.webp';
import nodeInstall from './stickers/node-install.webp';
import pagesUpload from './stickers/pages-upload.webp';
import r2Bucket from './stickers/r2-bucket.webp';
import rocketLaunch from './stickers/rocket-launch.webp';
import terminalTools from './stickers/terminal-tools.webp';
import websiteInspection from './stickers/website-inspection.webp';
import workerBot from './stickers/worker-bot.webp';
import wranglerCli from './stickers/wrangler-cli.webp';

export const STICKERS = {
  'authorized-app': { src: authorizedApp, alt: '網頁視窗前面一面打了勾的盾牌和一把鑰匙' },
  'cf-cloud': { src: cfCloud, alt: '帶著閃電的橘色雲朵小幫手' },
  'codex-mode': { src: codexMode, alt: '螢幕上滿是程式碼的筆電，旁邊有齒輪和扳手' },
  database: { src: database, alt: '藍色的資料庫圓桶' },
  'domain-sign': { src: domainSign, alt: '頂著地球的路標' },
  'frontend-web': { src: frontendWeb, alt: '有圖片和按鈕的網頁視窗' },
  'hex-mascot': { src: hexMascot, alt: '戴學士帽的六角形吉祥物指著上升的長條圖' },
  'local-folder': { src: localFolder, alt: '掛著鎖頭的黃色資料夾' },
  'login-pass': { src: loginPass, alt: '掛繩通行證和一把鑰匙' },
  'node-install': { src: nodeInstall, alt: '箭頭往下裝進紙箱，旁邊有齒輪' },
  'pages-upload': { src: pagesUpload, alt: '一疊網頁沿著箭頭飛上雲端' },
  'r2-bucket': { src: r2Bucket, alt: '裝滿照片的小水桶' },
  'rocket-launch': { src: rocketLaunch, alt: '從筆電螢幕升空的火箭' },
  'terminal-tools': { src: terminalTools, alt: '終端機視窗旁邊放著扳手和鐵鎚' },
  'website-inspection': { src: websiteInspection, alt: '放大鏡檢查網頁，鏡片裡一個勾' },
  'worker-bot': { src: workerBot, alt: '戴安全帽、拿扳手的小機器人' },
  'wrangler-cli': { src: wranglerCli, alt: '戴牛仔帽、甩套索的終端機視窗' },
} as const;

export type StickerName = keyof typeof STICKERS;
