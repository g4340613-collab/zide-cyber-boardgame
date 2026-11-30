# 七段桌邊運鏡與粗圓介面字體 — 2026-10-12

## 已完成

入口右側改為同一個即時 3D 房間：六位原始 GLB 角色各坐在固定座位，沿用已校正的桌椅、坐姿持牌動畫與手上牌背。攝影機依序拍攝 char_01～char_06 的正面臉部與上半身，最後拍攝原始 CDM 桌遊板。全程共七段、49 秒循環，每段停留並輕微移動 3.8 秒，再以 3.2 秒移到下一個視角。

沒有切換角色或重新播放人物動畫。單一攝影機使用位置與旋轉插值，過場兩端速度與加速度歸零，最後一段連接回第一段；轉場過半時更新下方的段落名稱與七格進度。玩家可按「暫停運鏡／繼續運鏡」。暫停攝影機時人物仍會活動；「減少動態」設定也會停止自動運鏡。

展示場景與遊戲房間獨立。入座後停用展示渲染及動畫處理，回入口時接續原運鏡位置。較高、較窄的展示框會拉遠板圖鏡頭，使板圖四角完整可見；展示房間的天花板隱藏，避免鏡頭拉遠時擋住板圖。正式房間天花板保留。

## 字體與顏色

介面改用 [源泉圓體 TW](https://github.com/ButTaiwan/gensen-font) 的 B 粗體與 H 特粗體：標題、按鈕使用 H，一般提示、數字、角色標籤與桌面文字使用 B。Web 載入頁、登入、暱稱與紀錄面板也載入同一家族。字體以專案資源及 Web 同源靜態檔交付，不依賴玩家裝置安裝或第三方字體 CDN。

主要文字深棕 `#382719`，次要文字 `#66482f`。主要文字對橘色 `#ee993e` 的對比為 6.29:1，對奶油色 `#fff3d2` 為 12.91:1；次要文字對奶油色為 7.50:1。這些是指定不透明配色的計算值，不代表已對所有動畫過場或 3D 背景逐像素審核。卡面與板圖中的原始文字仍屬附件圖像，未重新繪製。

字體原檔、來源網址、SHA-256 與 SIL OFL 1.1 授權保存在 `assets/fonts/GenSen*`。Web 匯出同時附上授權文件。

## 驗證

- Godot 4.7.2 Compatibility 實際執行：七段運鏡 **96 項檢查，0 失敗**。
- 1280×720、844×390、667×375、743×680 四個尺寸：六張臉部都在取景框內，攝影機位於人物正面；板圖四角完整顯示；選單、入口按鈕及頁尾沒有相互遮擋。
- 每秒 60 次取樣整個 49 秒路徑及循環接點，位置／旋轉沒有跳切。原生渲染截圖已逐類查看，並修正高窄視窗的天花板遮擋。
- Web 本機 HTTP 已實際檢查桌面與手機橫向尺寸：七段展示運行、暫停／繼續、模式設定、抽籤、入座、桌邊選單及回入口；最終版本瀏覽器警告／錯誤為 0。截圖：`web_entrance_desktop.png`、`web_entrance_mobile.png`、`web_game_mobile.png`。
- 新字體套用後，遊戲 UI 回歸檢查 **249 項，0 失敗**：包括兩種遊戲、事件放大、手牌操作、俯視全板、抽籤、結果浮層，以及滑鼠／注入觸控事件。
- UI 測試初次與另一個圖形測試同時執行時，事件卡放大有兩項斷言失敗；獨立重跑完整套件後全部通過，最終紀錄保存在下列資料夾。

測試與截圖：`qa/tour_20261012/results.json`、`qa/tour_20261012/ui_regression/ui_results.json`。七張桌面鏡頭圖為 `shot_01_1280x720.png`～`shot_07_1280x720.png`，其他尺寸亦保存第一位角色與板圖特寫。Web 驗證另記於 `browser_results.json`。亦修正重新整理時載入面板已移除、延遲的進度回呼仍寫入面板而產生錯誤的情況。

這些是本機與桌面瀏覽器尺寸測試，未聲稱實體手機／平板已測試。Google OAuth、正式多人連線與雲端的既有待驗證項目不受本次視覺改動影響。

## 修改與執行

新增 `scripts/lobby_tour.gd` 管理七段運鏡；更新 `scripts/party_lobby.gd`、`scripts/party_theme.gd`、`scripts/geometry.gd`、`scripts/main.gd`，以及 `web/cloud.css`、`web/shell.html`、`tools/export_web.sh`、`export_presets.cfg`。驗證入口為 `tests/tour_qa.gd`，既有 `tests/ui_qa.gd` 新增獨立輸出資料夾選項。

從專案根目錄執行：

```sh
'/Applications/Godot.app/Contents/MacOS/Godot' --path godot
'/Applications/Godot.app/Contents/MacOS/Godot' --path godot -- --tour-qa
'/Applications/Godot.app/Contents/MacOS/Godot' --path godot -- --ui-qa --tour-style
./godot/tools/export_web.sh
python3 godot/tools/serve_web.py
```

8060 已有伺服器時直接使用 [本機 Web 預覽](http://127.0.0.1:8060/index.html)，重新整理載入新版。
