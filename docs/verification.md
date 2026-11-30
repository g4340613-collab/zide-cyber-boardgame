# 原型驗收紀錄

> 歷史驗收文件。本機攻防與勝負已於後續實作；目前功能與限制請見 [最新規則更新](rules_gameplay_update.md)。

> 這是 2026-10-07 的基線紀錄。新版角色持牌、去白邊、抽選入口、限時出牌及玩家可用的俯視模式，請讀 [2026-10-09 修改與驗收](revision_20261009.md)。下列舊版手牌／占位手部描述及截圖僅保留作歷史證據。

最新追加驗證：[完整板圖、事件對照與保留手牌](board_event_draw_update.md)。

驗收日期：2026-10-07。房間原型已在 Godot 原生視窗與 Chrome 的真正 Godot Web 匯出版執行；不是只做無畫面檢查。Google／Supabase 真實服務尚未設定，不能宣稱登入與雲端持久化已驗收。

## 執行環境與結果

| 項目 | 結果與證據 |
|---|---|
| Godot | 4.7.2 stable，Compatibility，OpenGL，Apple A18 Pro |
| 資源匯入、脚本、原生執行 | 通過；最後 `qa/runtime.log` 無腳本或資源錯誤 |
| 原生自動化 | `tests/runtime_qa.gd`，16,688 個斷言，0 失敗；`qa/runtime_results.json` |
| 模式隨機配置 | 5 種配置各 100 個種子，共 500 局配置；不是已完成 500 場遊戲 |
| 隔離資料庫 API | 22 項通過；`qa/database_results.json`、`qa/database.log` |
| 真實 Supabase API | 未驗證；`tests/cloud_live.mjs` 實際執行回報缺少 URL／publishable key／兩名真實測試使用者 token，見 `qa/cloud_live.log` |
| Web 匯出 | 官方 4.7.2 範本，單執行緒；透過 `http://127.0.0.1:8060/index.html` 在 Chrome 啟動成功 |
| Web 最終操作 | 卡片放回、出牌、重設、測試紀錄提示、替身登出清除快取複測後，瀏覽器應用錯誤日誌為空 |
| 橫向小尺寸 | 原生 844 × 390 與 Chrome viewport 844 × 390 均已檢視；不是實機觸控驗證 |

## 模式與座位

| 模式 | 驗證內容 | 視角截圖前綴 |
|---|---|---|
| Game 1／5 席 | 資安長 1、內鬼 2、工程師 2；每人 5 防守；資安長 1 特殊；1 公開事件 | `mode_0_` |
| Game 2／4 席 | 資安 2、駭客 2；每人 6 技術；每隊 1 共用特殊；4 公開事件 | `mode_1_` |
| Game 2／5 席 A | 資安 2、駭客 3；資安每人 6 防守，駭客每人 4 攻擊 | `mode_2_` |
| Game 2／5 席 B | 資安 3、駭客 2；資安每人 4 防守，駭客每人 6 攻擊 | `mode_3_` |
| Game 2／6 席 | 資安 3、駭客 3；每人 4 技術；每隊 1 共用特殊 | `mode_4_` |

每局角色外觀不重複，分隊標記洗混後同標記同隊，技術牌來源依陣營分開，特殊卡不計入技術張數。四人／五人配置使用六掛點中的固定子集，未啟用的椅子仍留在房間。

逐席產生 5 + 4 + 5 + 5 + 6 = **25 張實際視角截圖**，已檢視[接觸表](../qa/seat_contact_sheet.jpg)與主要原尺寸畫面。每席桌板位於鏡頭前方；眼高由各角色播放坐姿的 head 骨取得。這些姿態未見角色頭部擋住本機鏡頭或桌板被角色遮滿；模型與座椅接觸依坐姿調整。這是展示姿態檢視，不代表所有動畫時間、所有未來 Blender 替換資產的穿插保證。

六位模型實際讀到 64 骨骼及 `seated_idle`、`seated_hold_cards`。來源與工作複本雜湊記錄在 `data/characters.json`，原件未改權重、網格或外觀。第一人稱自己的角色隱藏，改用兩個中性手部占位；正式手臂尚缺。

## 互動實測

原生測試透過 `Input.parse_input_event` 注入滑鼠／觸控事件，經真正 viewport、Control 輸入與按鈕事件處理；這種觸控注入不等於手指在實機上操作。

- 空白區滑鼠與觸控拖曳可轉頭，角度受設定限制；看回桌面平滑恢復。
- 手牌滑鼠／觸控滑動不帶動鏡頭，點卡片開浮層，浮層期間鏡頭鎖住。
- 真正點按「放回」保留鏡頭位置、角度；點按「出牌」只移除一張手牌並產生一張桌面實例，同 UID 不可再出牌。
- 重設恢復起始手牌、清除示範出牌；資訊浮層關閉後恢復輸入。
- Chrome 額外實際拖動視角與手牌、點卡放大、放回、出牌、重設；Game 1 手牌 5 → 4，Game 2 六席 4 → 3 → 重設為 4。
- Chrome 開發替身保存後顯示「僅保存在開發替身記憶體；未同步雲端」，歷史顯示 1 筆測試，無正式勝負。登出後重新進入替身顯示 0 筆，確認記憶體快取已清除。
- Chrome 844 × 390 下入口可捲動、操作按鈕可點、完整卡面保持比例；卡片檢視使用左右配置，沒有把卡面拉伸。中文以 Noto 靜態字型顯示。

修正過的實際問題包括：Web Retina 的 UI 尺寸過小、手機入口超高無法操作、浮層按鈕仍發送訊號時立即刪除造成錯誤。最終版使用邏輯尺寸、捲動入口與延後釋放，並重新實際點按驗證。

## 資料庫與登入驗證邊界

22 項測試使用隔離 PGlite PostgreSQL、同一 migration、實際本機 HTTP 請求與測試 JWT 驗證層。它驗證 PostgreSQL RLS／函式／欄位權限，**不是 Supabase PostgREST 部署或 Google OAuth 實測**。兩個身分是隔離測試資料，不是假造已登入的 Google 使用者。

已驗證：重複 profile 初始化使用相同 UUID、只能讀自己 profile、僅可修改自己暱稱、不能更改 UUID／時間；非參與者讀不到 matches／players／rounds；不能自行加入對局、直接新增正式對局／回合、修改分數或勝負或驗證／測試標記；正式結算 RPC 不可執行。私密自我角色不出現在公開 participants，其他帳號讀不到；測試不進正式統計；分頁／空頁有效；非法配置整筆拒絕；重複保存冪等、相同鍵換 payload 拒絕；新 HTTP 請求可讀到既存測試；在已有紀錄時重套 migration 不刪紀錄。

以下仍全部 **未驗證**：真實 Google 首次／再次登入、取消授權、重新整理還原、過期 refresh、真實登出、跨次登入雲端紀錄、兩個真實帳號隔離、真實 Supabase 非參與者拒絕／正式結果拒絕／重送冪等。已提供程式與真實 API 測試腳本，所缺設定及步驟見 [cloud_setup.md](cloud_setup.md)。缺少設定時的錯誤訊息與開發替身，均不當成登入驗收。

## 效能與限制

六位人物同時可見時，原模型大量獨立 mesh 曾約 2,084 draw calls；執行時同材質／同 skin 合批後約 **440 draw calls、174,281 primitives**，來源 GLB 不變。單獨執行的調校取樣約 43～47 FPS；最終同時開啟瀏覽器等負載下的報告為 **15 FPS**。這不是穩定 60 FPS，後續仍需 LOD／低階裝置調校和真實裝置量測。動態陰影已關閉，優先保持卡面、板材與人物可讀。

Web 資源約 50 MB PCK + 38 MB WASM，首次載入可能較慢。桌面測試不保證 iOS Safari、Android 或平板的效能／記憶體。未有手機／平板實機，因此實機觸控、瀏覽器手勢差異、裝置 GPU 相容性尚未驗證。

84 張內嵌卡面素材不是實體牌數；文字／效果及重複份數待核對。已核對來源、抽取順序、比例與素材 ID，但未把 OCR 或未定條款編成規則。完整勝負、特殊效果、正式多人、機器人、可信正式結算都未實作。

## 實際截圖

下列皆為程式真正執行的畫面，沒有重畫。

| 畫面 | 檔案 |
|---|---|
| 房間全景（驗收全景鏡頭） | [01_room_panorama.png](../qa/screenshots/01_room_panorama.png) |
| 入座視角 | [02_seated_hand.png](../qa/screenshots/02_seated_hand.png) |
| 扇形手牌 | [08_fan_hand.png](../qa/screenshots/08_fan_hand.png) |
| 卡片放大 | [04_card_enlarged.png](../qa/screenshots/04_card_enlarged.png) |
| Game 2 四事件（驗收俯視鏡頭） | [03_game2_four_events.png](../qa/screenshots/03_game2_four_events.png) |
| 桌面示範出牌 | [05_played_on_table.png](../qa/screenshots/05_played_on_table.png) |
| 原生橫向 844 × 390 | [06_mobile_landscape_844x390.png](../qa/screenshots/06_mobile_landscape_844x390.png) |
| Chrome 入口 | [web_01_entry.jpg](../qa/screenshots/web_01_entry.jpg) |
| Chrome 放大卡片 | [web_02_card.jpg](../qa/screenshots/web_02_card.jpg) |
| Chrome 替身測試紀錄提示 | [web_03_test_record.jpg](../qa/screenshots/web_03_test_record.jpg) |
| Chrome 橫向 844 × 390 | [web_04_mobile.jpg](../qa/screenshots/web_04_mobile.jpg) |
| Chrome 橫向卡片放大 | [web_05_mobile_card.jpg](../qa/screenshots/web_05_mobile_card.jpg) |

全景與俯視鏡頭只由驗收腳本使用；一般遊玩固定於開局席位，沒有離座／自由走動功能。
