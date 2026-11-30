# 最新實機教學影片 2026-11-09

## 觀看入口

首頁右下角選單圖示 → 影片教學 → 遊戲 1 或遊戲 2。

兩支影片從最新版首頁開始，示範本機試玩、選擇遊戲、120 秒階段設定、抽選身分或隊伍、入座發牌與特殊卡介紹、事件手冊暫停倒數、卡牌比對、放回與出牌、回合結算、詳細判定及下一輪準備。字幕和游標協助定位操作，字幕區不遮住遊戲內容。

錄影使用實際執行的 Godot 原生版與現有滑鼠事件操作，沒有替換手牌或強制勝敗。遊戲 2 的錄影片段包含駭客先行成功、資安回應不足的判定。片中明確標示本機試玩與展示席代操作，沒有錄製 Google 登入、網頁建房或真人多人連線。

## 檔案

1. tools/record_gameplay.gd 為可重製的錄製流程
2. tools/build_tutorial_videos.py 將實機 AVI 編碼並燒錄中文字幕
3. web/tutorial_media/game1.mp4 與 game2.mp4 為更新後影片
4. web/tutorial_video.js 更新播放器說明與 20261109 快取版本
5. web/vendor/cloud.bundle.js 與 build/web 為重新打包的網頁版本
6. qa/gameplay_video_20261109 保存錄影日誌、編碼截圖與驗證結果

遊戲 1 長度 94.25 秒，共 2262 幀。遊戲 2 長度 104.96 秒，共 2519 幀。

影片為 1280×920、24 fps、H.264 MP4，遊戲畫面為 1280×800，下方 120 px 為字幕。保留暫停、拖曳進度及全螢幕功能。沒有旁白或影片音軌。

## 重製

使用 Godot 4.7.2 的 Movie Maker，指令如下。

```sh
/Applications/Godot.app/Contents/MacOS/Godot --path . --resolution 1280x800 --fixed-fps 24 --write-movie /tmp/zide-game1-live.avi --script tools/record_gameplay.gd -- game1
/Applications/Godot.app/Contents/MacOS/Godot --path . --resolution 1280x800 --fixed-fps 24 --write-movie /tmp/zide-game2-live.avi --script tools/record_gameplay.gd -- game2
python3 tools/build_tutorial_videos.py --ffmpeg /path/to/ffmpeg
sh tools/build_bridge.sh
sh tools/export_web.sh
```

原生下拉視窗不包含在 Movie Maker 畫面，因此工具透過既有 OptionButton 選取 120 秒。離線錄影工具將出牌倒數同步至影片幀時間，避免電腦每幀渲染耗時造成影片倒數過快。這個補償僅存在錄製工具，未改動正式遊戲計時或規則。遊戲 1 本次使用補償，遊戲 2 在加入補償前已完成錄製。

輸出前需確認兩份日誌皆出現 RECORD_COMPLETE。編碼先寫入 pending 檔，成功後才替換正式 MP4，避免未完成影片覆蓋成品。

## 驗證範圍

完成後的實際測試結果記錄於同目錄 QA 檔案。手機與平板實機、Safari、真人多人對局不在本次錄製與驗證範圍。

## 已完成驗證

1. 兩支錄影均有 RECORD_COMPLETE，全部流程完成
2. 兩支 MP4 全片解碼成功，沒有解碼錯誤
3. HTTP、HEAD 與 Range 共 20 項檢查通過
4. 原始成品與 Web 匯出影片 SHA-256 完全相同
5. 2026-11-12 Chrome 從首頁選單開啟遊戲 1，確認新版 94.25 秒影片正常播放
6. 暫停成功，點進度列由 15.3924 秒跳至 47.031683 秒
7. 切換遊戲 2，確認新版 104.958333 秒影片正常播放，兩者均為 1280×920、readyState 4
8. 關閉播放器後暫停播放、移除來源並隱藏面板

瀏覽器結果為 qa/gameplay_video_20261109/browser_results.json，畫面為 browser_playback.jpg。手機、平板及 Safari 尚未實機驗證。
