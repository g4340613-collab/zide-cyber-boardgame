# 2026-10-29：可讀性、桌邊選單與持牌位置

本次只調整介面與呈現，沒有修改攻防、購買價格、分隊或勝負規則。

## 修改

- `web/chat.css`：建立房間的 hover／鍵盤 focus 維持深綠底、奶白字。Chrome 實測文字 RGB(255,251,234)、背景 RGB(33,84,72)，對比值 8.34:1。
- `scripts/opening_flow.gd`：移除「手牌已到齊，認識這張團隊特殊卡後開始本輪。」；保留卡面、持有者、效果與繼續按鈕。
- `scripts/purchase_flow.gd`：分數不足改成小型對照窗，分開顯示團隊剩餘分數、購買所需 2 分、尚差幾分與 5 秒倒數。仍可立即開始或查看持有特殊卡；第一輪略過不足提示的邏輯不變。
- `scripts/main.gd`、`scripts/animated_toggle.gd`：桌邊選單改成「遊戲與視角／聲音與畫面／我的紀錄／本局操作」四類直列。音樂、減少動態改為標示開／關的滑動開關。底部固定繼續遊戲，內容可捲動。
- `scripts/music.gd`：新增 0–100% 背景音樂滑桿（拖曳、滑鼠滾輪、鍵盤），與靜音一起存入既有 `user://music_preferences.cfg`。只調整 Music bus，不改 Master、語音或其他音效；不會因調音量而重新播放歌曲。
- `scripts/main.gd`：事件解說使用右側事件欄，閱讀時暫藏卡面、收合時還原；獨立捲動，不改回合倒數。修正視窗縮小後殘留舊寬度的問題。
- `data/room.json`：第一人稱手部握持點向後移 4.5 cm，牌面相對手部向前移同等距離，維持原有牌面位置與大小，讓指尖位於牌後。六位角色原始 GLB 與權重未改動。

## 已執行

Godot 4.7.2 Compatibility 實際視窗測試：

```sh
/Applications/Godot.app/Contents/MacOS/Godot --path . --disable-vsync --script tests/usability_qa.gd
/Applications/Godot.app/Contents/MacOS/Godot --headless --path . --script tests/reading_guide_qa.gd
```

- 新增可用性測試 21 項通過：真實滑鼠點按、滾輪、開關狀態、Music bus 音量、Master 不受影響、音量與靜音設定重載、零音量、兩模式不足分數與 5 秒開局。
- 事件介紹／遊戲說明既有測試 51 項通過；最後一次 headless 執行無腳本錯誤或功能檢查失敗。
- 793×678 桌面視窗，以及 844×390、667×375 橫向尺寸：選單與事件解說均留在視窗內。
- 已逐一檢視六位角色持牌截圖，正常持牌時牌面沒有指尖穿出。截圖位於 `qa/usability_20261029/`。
- Chrome 實際 hover 建房按鈕並讀取計算後顏色，截圖 `output/playwright/room-hover-20261029.png`。
- Web 匯出更新至 `build/web/`；現有房間與聊天服務架構維持不變。

## 啟動

```sh
sh tools/export_web.sh
CHAT_PORT=8061 python3 tools/serve_web.py
```

瀏覽器開啟 http://127.0.0.1:8061/index.html 。服務已啟動時只需重新整理。桌邊選單 → 聲音與畫面 → 背景音樂滑桿。

手機尺寸是桌面視窗模擬，尚未實機觸控驗證；未以實體喇叭量測音量。語音媒體仍沿用專案既有「尚未接通」狀態。本次不宣稱已驗證真實多人遊戲或正式戰績。
