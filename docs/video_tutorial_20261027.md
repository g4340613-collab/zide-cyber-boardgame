# 影片教學與事件解說

> 舊版製作紀錄：兩支 30 秒示意動畫已由 [2026-10-28 實機操作錄影](gameplay_video_20261028.md)取代。目前入口播放的是正在執行的 Godot 遊戲畫面。

2026-10-27 製作，2026-10-28 完成驗證。

## 使用方式

- 大廳底列的「影片教學」取代「親手練習」。選遊戲 1 或遊戲 2 後播放約 30 秒的示意影片，可暫停、拖曳進度、重播或切換影片。
- 影片使用現有卡牌、標記與 CDM 板圖，搭配動畫與繁體中文字幕，沒有旁白。這是玩法示意影片，不是實際 3D 對局錄影，也不是完整特殊卡教學。
- Web 在遊戲內播放；Godot 編輯器／專案原生執行時交由系統播放器開啟 MP4。原生系統播放器尚未實際操作驗證。
- 點公開事件開啟小型「事件解說」，分成「發生了什麼？」、「如何防守？」；遊戲 2 另列「攻擊手法」，標題下顯示區域及分數。長內容可捲動，並保留返回手牌、選擇事件等適用操作。
- 已移除「閱讀原頁」。保留原始素材與來源對照；事件背景沿用使用者介紹本，攻防需求取自已核對的卡片資料。Seiko 年份差異仍明確提示。
- 閱讀不暫停倒數、不更改事件或回合規則。影片入口只在大廳，觀看不建立對局或寫入遊戲紀錄。

## 主要檔案

- `scripts/party_lobby.gd`、`scripts/main.gd`：入口、影片橋接、事件解說。
- `web/tutorial_video.js`、`web/tutorial_video.css`：HTML 影片面板、模式切換、播放錯誤與關閉。
- `web/tutorial_media/game1.mp4`、`game2.mp4`：1280×720、15 fps、H.264、無聲。
- `tools/build_tutorial_videos.py`：從既有素材重建影片；需要 Python Pillow 與 ffmpeg。
- `web/cloud.js`、`web/vendor/cloud.bundle.js`、`web/shell.html`、`tools/export_web.sh`：載入與匯出。
- `server/chat_server.mjs`：MP4 MIME、HTTP Range／HEAD，讓瀏覽器能拖曳影片。
- `tests/reading_guide_qa.gd`、`tests/video_guide_visual.gd`、`tests/video_http_qa.mjs`：檢查與截圖。

舊親手練習源碼保留，相關測試改為 `.gd.legacy`；目前入口不再執行該練習。

## 啟動與重建

```sh
cd '/Users/wei/Documents/Codex/資得其樂/godot'
python3 tools/serve_web.py
```

預設網址為 `http://127.0.0.1:8060/index.html`。本次保留原先正在運行的 8060 服務，避免清除其記憶體房間，另啟新版於 **http://127.0.0.1:8061/index.html** 驗證。下次啟動可用 `CHAT_PORT=8061 python3 tools/serve_web.py`；若要沿用 8060，需要在房間不用時重新啟動舊服務以載入 MP4 傳輸更新。

```sh
python3 tools/build_tutorial_videos.py --ffmpeg /path/to/ffmpeg
npm run build:bridge
sh tools/export_web.sh
node tests/video_http_qa.mjs
node tests/chat_api.mjs
'/Applications/Godot.app/Contents/MacOS/Godot' --headless --path . --script tests/reading_guide_qa.gd
```

影片已產生，正常啟動不需要重新製作。

## 已執行與限制

- Godot 4.7.2 headless：51 項檢查、0 失敗。退出仍有 2 個 ObjectDB 實例／1 個資源參考警告；未出現腳本解析或載入失敗。
- Godot 實際圖形執行：793×680 及 844×390 版面截圖，見 `qa/video_guide_20261027/`；屬桌面尺寸測試，非實機觸控。
- Web 匯出完成。Chrome 真實瀏覽器從大廳點影片入口、選遊戲 1，成功播放；切換遊戲 2 亦成功播放（duration 30、readyState 4、paused false），點進度列後由 2.46 秒跳至 16.73 秒。844×390 播放器版面完整顯示。截圖見 `output/playwright/video-game1.png`、`video-game2.png`、`video-landscape.png`。
- HTTP 實際請求：兩支影片完整內容、HEAD、一般／後綴／開放結尾範圍，以及無效範圍共 20 項通過。
- Chrome 點「關閉影片」後，確認播放器隱藏、播放停止且來源已清除。
- 聊天回歸：29 組狀態、路由與權限檢查通過。首輪曾有連線重置，重跑完成；不代表真人語音或遠端連線驗證。
- 手機／平板實機播放、Safari 與原生系統播放器尚未驗證；瀏覽器若限制自動播放，可點內建播放鍵開始。
