# 2026-10-29：修正結算提示偶發放大與空白

## 原因與修正

結算提示原先用 PanelContainer 包含自動換行文字。首次顯示、改變視窗大小或更新文字時，文字在取得實際欄寬前可能回報很大的最小高度。外框依照這個暫時高度被撐大；文字重新換行後，外框與內層容器沒有同步縮回，造成大部分空白。

`scripts/round_effects.gd` 現在使用不受內文暫時最小尺寸影響的 Panel：一般高度 144、矮視窗高度 112、寬度最多 710（Godot UI 座標）。內層每次動畫更新依外框重新收合。新結果先以透明狀態完成排版，再淡入，避免隱藏容器延後排版造成第一幀跳動。保留原本色彩、徽章、標記光圈與淡入滑入；動畫不放大外框。沒有修改事件判定、分數或勝負。

## 驗證

- `tests/outcome_qa.gd`：實際 Godot Compatibility 視窗執行，171 項通過。涵蓋遊戲 1 成功／感染、遊戲 2 雙方勝出、最終勝利、重複同步、查看詳情、下一輪、重設、離房、減少動態，及 1280×720、688×680、844×390、667×375。
- 新增 `tests/result_layout_qa.gd`：首次布局、連續切換四種結果、四種尺寸、動畫中縮放及取消，取樣 320 幀；外框高度、視窗邊界、文字位於框內、無縮放超量檢查全部通過。
- 已目視確認桌面與橫向小尺寸的實際截圖，文字、圖示與結果徽章同在緊湊提示內。結果與截圖保存在 `qa/result_layout_20261029/`。
- 已重新匯出 `build/web/`。重新整理 http://127.0.0.1:8061/index.html 載入。

```sh
/Applications/Godot.app/Contents/MacOS/Godot --path . --disable-vsync -- --outcome-qa
/Applications/Godot.app/Contents/MacOS/Godot --headless --path . --script tests/result_layout_qa.gd
sh tools/export_web.sh
```

本次實機畫面檢查使用 macOS 原生 Godot；手機尺寸為桌面模擬，沒有實體手機觸控測試。
