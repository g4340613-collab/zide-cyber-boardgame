# 2026-10-15 · 短版 CDM 區域板

使用提供的 `短版資得其樂遊戲板.png`，原始 1738 × 905 像素、約 1.9204：1 比例。僅作無損 WebP 格式轉換，未重畫、裁切或拉伸。兩種遊戲、手動俯視、回合自動揭曉及入口七段運鏡共用新版貼圖。

## 修改

- `assets/board/cdm.webp`：新版顯示貼圖。
- `data/board_art.json`：原始檔位置、原始尺寸、SHA256、標記中心與出牌區量測依據。
- `data/room.json`：五區透明點擊範圍與感染圓圈位置重設；中央出牌安全範圍位於圍欄內且避開「出牌區」標題。
- `scripts/tabletop.gd`：出牌定位改用實際板圖高度，移除舊版 3：2 假設。依出牌區大小及張數計算卡片尺寸，仍保持卡片 70：120 比例。感染／控制標記縮放至新版圓圈內。
- `tools/update_board.py`：可重建的來源保留與貼圖更新工具。
- `tests/board_qa.gd`、`scripts/main.gd`：專用板圖驗收入口 `--board-qa`。
- `tests/card_art_qa.gd`：卡片範圍驗收使用現行板圖安全範圍，移除舊板高度限制。

原始 PNG、舊版板圖與舊座標保存在 `source_archive/board_20261015/`。下載項目原件保留。既有卡面、牌背、分隊與攻防規則沒有變更；牌堆及事件仍放板旁。

## 執行

正常開啟 `project.godot` 或啟動本機 Web：<http://127.0.0.1:8060/index.html>。

```sh
python3 tools/update_board.py
'/Applications/Godot.app/Contents/MacOS/Godot' --headless --path . --editor --import --quit
'/Applications/Godot.app/Contents/MacOS/Godot' --path . -- --board-qa
./tools/export_web.sh
```

工具需要 Pillow。測試證據保存在 `qa/board_20261015/`。標記定位與多張牌排版截圖使用隔離 QA fixture，不代表一局真實遊戲已完成或正式戰績。

實機觸控與真實 OAuth／雲端驗證不屬於本次板圖更新；既有音訊退出清理警告詳見前次卡牌更新文件。

## 驗證結果

Godot 4.7.2 Compatibility 實際執行 **1,587 項通過，0 失敗**：

- Game 1 五席、Game 2 四／五／六席，五人涵蓋兩種分隊配置。
- 五個感染圓圈的像素中心與 3D 標記座標對齊；每區實際射線點選能開啟資訊。
- 1、5、6、12、24、36 張出牌的四角都在新版圍欄內，不互相重疊，維持 70：120 比例。
- 1280 × 720、844 × 390、667 × 375 完整板圖可見。
- 真正執行 Game 1 本機失敗事件後，自動俯視新板圖，駭客感染標記落在新資料區圓圈。
- 原圖與無損工作複本像素完全相同；來源雜湊驗證通過。
- 腳本／資源匯入與 Web 匯出完成。
- 瀏覽器重新載入後，已實際確認新板圖、倒數後自動翻牌與感染標記；點新版設備區圓圈會開啟正確資訊。此次 Web console 沒有 error／warn。

![新版板圖與實際回合結果](../qa/board_20261015/game1_actual_round_result.png)

![Web 實際新版板圖](../qa/board_20261015/browser_round_result.png)
