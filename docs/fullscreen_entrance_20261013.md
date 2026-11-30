# 滿版運鏡入口 — 2026-10-13

七段連續鏡頭現在直接覆蓋入口全畫面：依序展示六位原有角色的入座臉部與 CDM 板圖，再平滑循環。移除原本的展示框、鏡頭編號、進度短線及「暫停／繼續運鏡」按鈕。

人物與板圖構圖移至右側，左側以漸淡陰影維持文字對比；背景仍然是現有 3D 房間，沒有另外建立影片或更換人物素材。主要文字使用奶油白粗圓字、描邊與厚度投影。兩個模式按鈕保留蜂蜜色，加入底緣厚度、落影、懸停抬升與按下回饋；入口選單有低幅度浮動。帳號、紀錄、音樂及登出流程沿用原本實作。

整體「減少動態」偏好仍會停止運鏡與浮動，保留可操作的靜態入口；入口不額外提供暫停按鈕。進入遊戲後會停止入口 SubViewport 的渲染與處理，返回入口時再恢復。

## 修改檔案

- `scripts/party_lobby.gd`：滿版背景、漸淡遮罩、浮動字體及按鈕、響應式排版。
- `scripts/lobby_tour.gd`：右側構圖與滿版板圖取景，保留七鏡頭連續路徑。
- `tests/tour_qa.gd`：更新入口取景與遮擋檢查。
- `tests/ui_qa.gd`：本次回歸測試輸出路徑。

## 執行與驗證

從專案根目錄執行：

```sh
'/Applications/Godot.app/Contents/MacOS/Godot' --path godot
'/Applications/Godot.app/Contents/MacOS/Godot' --path godot -- --tour-qa
'/Applications/Godot.app/Contents/MacOS/Godot' --path godot -- --ui-qa --fullscreen-style --party-style
./godot/tools/export_web.sh
python3 godot/tools/serve_web.py
```

本機網址：<http://127.0.0.1:8060/index.html>。

Godot 4.7.2 Compatibility 已執行七鏡頭實際渲染檢查：**124 項檢查、0 失敗**。確認 1280×720、844×390、667×375、743×680 的滿版範圍、六位角色臉部位置、板圖四角、選單避讓、七段路徑與循環接縫、減少動態偏好，以及入座後停止入口渲染。每秒 60 點取樣的最大相鄰鏡頭位移為 0.036 公尺、旋轉約 0.029 弧度。

既有介面回歸測試另通過 **250 項檢查、0 失敗**，包含入口登入提示、本機試玩、模式選擇、抽選、入座、兩種遊戲介面及手機尺寸。Web 匯出成功，沒有腳本／資源載入錯誤。

Codex 內建瀏覽器已透過本機 HTTP 重載新版，實際確認 793×680 與 844×390 滿版入口、背景持續換鏡、本機試玩、兩個模式設定按鈕及返回入口。瀏覽器紀錄與截圖見 `browser_results.json`、`browser_entrance.png`、`browser_844.png`。

本次驗證結果與實際截圖保存於 `qa/fullscreen_entrance_20261013/`。本次使用視窗尺寸模擬橫向手機，尚未在實體手機驗證觸控；本次不涉及正式對局、Google OAuth 或雲端設定變更。
