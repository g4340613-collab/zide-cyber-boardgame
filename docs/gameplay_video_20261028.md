# 實機操作教學影片（2026-10-28）

## 內容與入口

大廳 →「影片教學」→ 選遊戲 1 或遊戲 2。兩支影片已改為實際執行 Godot 4.7.2、Compatibility 的本機試玩錄影。不是卡牌示意動畫或靜態截圖輪播。

遊戲 1 為 74.46 秒，遊戲 2 為 83.83 秒。遊戲 2 這次錄到先行駭客缺少手法、資安直接得分的結果；未將此片段假稱為完整的雙方回應範例。

內容包含本機試玩、選模式、抽身分／陣營、起始發牌與特殊卡介紹、閱讀事件、展開手牌、卡面並排比對、放回／出牌、展示席交牌、CDM 揭曉、詳細判定，以及下一輪。遊戲 2 另示範選事件與隊伍出牌；錄到的勝敗由當次實際手牌和既有規則計算。

錄影是原生 Godot 本機模式，因此沒有錄製網頁版建房／加入房號、Google 登入或真人多人操作。字幕提醒網頁版需先建立或加入房號。影片標示「本機試玩・展示席代操作」，不宣稱正式多人或權威伺服器戰績。

使用原本卡片、模型、動畫、計時及規則。錄製工具以滑鼠事件操作現有按鈕與手牌；原生下拉選單不包含在 Movie Maker 主視窗，因此透過現有 OptionButton 選取 60 秒選項，開局正常讀取該選項。沒有修改發牌內容、強制勝敗或新增遊戲規則。遊戲 2 拍攝時選取駭客陣營的抽籤位置，以示範第一輪先行；不把此選位能力暴露給遊戲玩家。

## 播放方式

- 1280×800 連續遊戲錄影，24 fps；影片下方額外加上 120 px 字幕區，輸出 1280×920，字幕不遮住遊戲。
- 游標移動及點擊變色協助辨認操作位置。
- 無旁白、無影片音軌，避免與遊戲背景音樂重疊；中文操作字幕已燒錄。
- 保留暫停、進度拖曳、重播與瀏覽器內建全螢幕。小螢幕可全螢幕或暫停查看卡片。
- 事件解說及移除「閱讀原頁」的行為維持原樣。

## 修改檔案

- `tools/record_gameplay.gd`：啟動真實遊戲與操作錄製；輸出步驟時間及實際截圖至 `output/gameplay_recording/`。
- `tools/build_tutorial_videos.py`：將 Godot AVI 錄影編碼為 MP4，按步驟時間加入字幕。已移除原先合成卡牌示意畫面的實作。
- `web/tutorial_media/game1.mp4`、`game2.mp4`：替換後影片。
- `scripts/main.gd`、`web/tutorial_video.js`、`web/tutorial_video.css`：實機錄影標示、更新影片版本參數及播放器比例。
- `web/vendor/cloud.bundle.js`、`build/web/`：重新打包及匯出。

## 重製與啟動

```sh
cd '/Users/wei/Documents/Codex/資得其樂/godot'
'/Applications/Godot.app/Contents/MacOS/Godot' --path . --script tools/record_gameplay.gd --write-movie /tmp/zide-game1-live.avi --fixed-fps 24 --disable-vsync --audio-driver Dummy -- game1
'/Applications/Godot.app/Contents/MacOS/Godot' --path . --script tools/record_gameplay.gd --write-movie /tmp/zide-game2-live.avi --fixed-fps 24 --disable-vsync --audio-driver Dummy -- game2
python3 tools/build_tutorial_videos.py --ffmpeg /path/to/ffmpeg
npm run build:bridge
sh tools/export_web.sh
CHAT_PORT=8061 python3 tools/serve_web.py
```

製作影片需可顯示畫面的 Godot 與支援 libx264／drawtext 的 ffmpeg。日常啟動直接使用已製作的 MP4，不需要重錄。原始 AVI 在 `/tmp`，不屬公開匯出；重錄會產生新的隨機手牌和結果。遇到特殊卡或畫面不符合錄製腳本預期時，腳本中止，應檢查日誌後重錄，不能把未完成片段當成交付影片。

目前本機預覽網址為 http://127.0.0.1:8061/index.html 。重新整理後點「影片教學」。

## 已執行檢查

- 兩次正式錄影均完成全部操作及下一輪；遊戲 1 共 1787 幀、遊戲 2 共 2012 幀。操作日誌與截圖位於 `qa/gameplay_video_20261028/` 及 `output/gameplay_recording/`。
- 兩支 MP4 全片解碼檢查成功，無解碼錯誤；檢視抽選、發牌、事件、卡面、結算、下一輪截圖及燒錄字幕畫面。
- 51 項 Godot 介面／事件檢查、20 項影片 HTTP／Range 檢查通過；Web 匯出完成，來源影片與 Web 影片 SHA-256 相同。
- Chrome 從大廳實際點選影片入口與遊戲 1，確認播放新錄影（74.458 秒、1280×920）；切換遊戲 2 後正常播放（83.833 秒、readyState 4），點進度列從 1.425 秒跳至 41.917 秒。點關閉後確認影片暫停且面板隱藏。瀏覽器截圖為 `output/playwright/live-video-game1.png`、`live-video-game2.png`。
- Godot 結束時仍回報 2 個 ObjectDB 實例及 1 個資源參考警告；錄製與匯出未出現腳本解析錯誤。
- 手機／平板實機、Safari 播放、實體滑鼠由真人逐步操作，以及真人多人對局不在本次實測範圍。
