# 完整板圖、事件對照與保留手牌

> 歷史驗收文件。本機攻防與勝負已於後續實作；目前功能與限制請見 [最新規則更新](rules_gameplay_update.md)。

2026-10-09，接續角色持牌原型的三項調整。

## 操作與範圍

1. 按「俯視全板」會完整框住 CDM 原圖與板旁公開事件列。鏡頭依螢幕比例及上方 HUD 的空間調整，不再只放大中央出牌區；切換螢幕大小時重新取景。回到手牌後仍保留原座位和轉頭角度。
2. 出牌時右側固定展示原始事件卡；Game 1 顯示本輪一張，Game 2 顯示四張。點手牌後，手牌與事件並排，事件可另行放大並返回原選牌畫面。這些都是公開卡面，不替 Game 2 擅自選定或結算其中一張。
3. 換輪保留所有未出的手牌，再追加新牌。舊牌的實例 ID、卡面及順序不變，新的牌標示「新抽」，只讓新牌播放入手動畫；下方文字顯示本輪保留與新抽張數。

Game 1 依既有規則每人追加一張；Game 2 保留剩餘牌後補回兩人隊六張／三人隊四張，不額外改成無上限累加。特殊卡也不因換輪而重抽。只有「重設示範」會刻意還原起始手牌。

## 修改檔案

- `scripts/seat_camera.gd`、`tabletop.gd`、`data/room.json`：完整板圖與事件列的範圍、避開介面的取景、尺寸變動後重新取景。
- `scripts/event_display.gd`、`main.gd`：事件預覽、點牌並排比較、返回手牌、保留／新抽張數提示。
- `scripts/session.gd`、`hand_view.gd`：保留卡片實例、逐張追加及新牌標記；沿用各模式抽牌數量。
- `tests/runtime_qa.gd`：多輪卡片身分與順序不變、已出牌不回手、僅新牌入手、全板角落不被介面遮擋、事件比較及返回。
- `qa/revision_20261009/`：本次實際執行的日誌、結果及截圖；上一批證據仍在 `qa/revision_20261008/`。

## 執行

沿用 [README](../README.md) 的 Godot 啟動與 Web 匯出方式。已啟動本機伺服器時，重新整理 [本機 Web 原型](http://127.0.0.1:8060/index.html) 即可讀取最新匯出。

## 驗證

Godot 4.7.2／Compatibility 實際開視窗驗證：**17,376 項斷言，0 失敗**。[執行日誌](../qa/revision_20261009/runtime.log)、[結果 JSON](../qa/revision_20261009/runtime_results.json)。

- 五種模式配置各取 100 個種子，並在各配置連續換三輪，核對剩餘卡片 ID、卡面、順序、追加數量及不回收已出牌；共用特殊卡保持不變。
- 換輪沿用同一個舊卡片 3D 節點，只新增應抽取的卡；新牌標記與「保留＋新抽」文字一致。
- 原生桌面、844 × 390 橫向及俯視中重新調整回桌面尺寸，板圖與事件列的四角都落在 HUD 下方可見範圍。
- 真正注入滑鼠事件，點事件比較卡、放大、返回選中手牌；原有拖曳、放回、單張限制、到期代出與重設仍通過。
- 官方 Web 範本匯出成功，無脚本／資源錯誤。[匯出日誌](../qa/revision_20261009/export.log)。
- 內建瀏覽器 844 × 390 實際操作通過：Game 1 事件固定預覽、事件／手牌並排、放大事件後返回相同選牌、出牌、全板俯視、回到座位與下一輪。實際保留 ROOT／身分驗證／防火牆／資料加密，追加備份還原，畫面顯示「保留 4 張＋新抽 1 張＝5 張」；當輪事件同步更新。重新載入後至驗證結束的 error 日誌為空。[瀏覽器結果](../qa/revision_20261009/browser_results.json)。

| 實際執行畫面 | 截圖 |
|---|---|
| 完整板圖與公開事件 | [桌面全板](../qa/revision_20261009/07_overhead_round_cards.png)、[橫向全板](../qa/revision_20261009/10_mobile_overhead.png) |
| 舊牌保留＋新抽牌標記 | [11_leftovers_plus_new.png](../qa/revision_20261009/11_leftovers_plus_new.png) |
| Game 1 手牌與本輪事件並排 | [12_event_and_hand_comparison.png](../qa/revision_20261009/12_event_and_hand_comparison.png) |
| Game 2 四事件並排對照 | [09_mobile_card_closeup.png](../qa/revision_20261009/09_mobile_card_closeup.png) |
| Web 事件與手牌並排 | [web_01_event_comparison.png](../qa/revision_20261009/web_01_event_comparison.png) |
| Web 全板俯視 | [web_03_full_board.png](../qa/revision_20261009/web_03_full_board.png) |
| Web 換輪前後的保留牌 | [換輪前四張](../qa/revision_20261009/web_02_remaining_hand.png)、[保留四張再加一張](../qa/revision_20261009/web_04_retained_plus_draw.png) |

正式攻防、特殊效果、多人及真實 Google／雲端服務的既有驗證限制不變；橫向瀏覽器尺寸測試不等於手機實機觸控。
