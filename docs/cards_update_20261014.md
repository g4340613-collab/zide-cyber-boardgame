# 2026-10-14 · 70 × 120 mm 新版卡面與卡背

本次將使用者提供的六份 PDF 更新到原生與 Web 遊戲。所有卡面與卡背依 PDF 實際頁面渲染為 **840 × 1440**，保持 70：120；只將與圖片外緣相連的框外白色設為透明，保留框內文字與白底。沒有重畫、OCR 重製或把內嵌圖片原先的 3：4 比例誤當成新版卡片比例。

## 來源與數量

| PDF | PDF 頁數 | 第一頁 | 不重複正面 |
|---|---:|---|---:|
| 事件卡_70x120mm.pdf | 47 | 事件卡背 | 45 |
| 技術卡_攻擊_70x120mm.pdf | 13 | 技術卡背 | 12 |
| 技術卡_防守_70x120mm.pdf | 14 | 技術卡背 | 12 |
| 特殊卡_70x120mm.pdf | 16 | 特殊卡背 | 15 |
| 萬能卡_70x120mm.pdf | 2 | 技術卡背 | 1 |
| 角色卡_70x120mm.pdf | 4 | 角色卡背 | 3 |

共 **88 張不同正面、六份來源對應的卡背**。攻擊、防守、ROOT 三份 PDF 的卡背相同。事件第 9／11 頁重複 NotPetya；防守第 11／12 頁重複網段隔離。重複頁有完整對照，但不因此變更抽牌比例。實體牌數仍未確認。

PDF 位於下載項目的「資得其樂桌遊附件」及其「特殊卡」子資料夾。原始 PDF 複本與前版資料／貼圖保存於 `source_archive/cards_20261014/`，以 `.gdignore` 排除遊戲匯入。下載項目原檔沒有改動。

## 對照與遊戲呈現

- `data/pdf_card_pages.json`：核對過的完整 PDF 頁次 → 固定素材 ID。新版順序不同，依卡面內容配對，不能依頁次重設 ID。
- `data/assets.json`：新貼圖、來源 PDF／頁碼／SHA256、卡背索引、重複頁與前版來源。
- `data/card_rules.json`：69 筆已核對的事件／技術資料維持相同需求、分數與區域；來源雜湊更新為本次核對過的新貼圖，保留舊雜湊。仍有載入時雜湊防護。
- `data/card_frames.json`：新版 PDF 已按完整比例處理透明外緣，不再套用舊版 DOCX 裁切。
- 手牌與桌上公開卡有獨立正反面網格。事件、攻擊、防守、特殊牌堆各顯示對應卡背。
- Game 1 出牌區在揭曉前顯示技術卡背；隱藏卡的底面也只建立卡背。對手手牌只建立卡背，不透過翻到背面偷看內容。
- Game 1 抽身分改用五張實際角色卡：先顯示一致卡背，抽選後只揭露自己及公開的資安長；其他內鬼／工程師維持蓋住。Game 2 仍使用既有陣營標記抽籤。
- 70：120 卡片較修長，桌面碰撞範圍及出牌區排列同步調整。卡片放大與事件面板沿用等比顯示。
- ROOT 在 Game 1 的配牌與替代規則、Game 2 的排除規則保持不變；特殊卡效果沒有因更新美術而啟用。

## 重建

需 Python（Pillow、numpy、pypdf）及 Poppler `pdftoppm`：

```sh
python3 tools/update_pdf_cards.py --source '/Users/wei/Downloads/資得其樂桌遊附件'
python3 tools/verify_pdf_cards.py
'/Applications/Godot.app/Contents/MacOS/Godot' --headless --path . --editor --import --quit
'/Applications/Godot.app/Contents/MacOS/Godot' --path . -- --card-art-qa
'/Applications/Godot.app/Contents/MacOS/Godot' --path . -- --ui-qa --card-style --party-style
./tools/export_web.sh
```

轉檔工具驗證來源 PDF 雜湊，若內容再變更會停止，避免沿用錯誤頁次。舊 `prepare_assets.py` 與 `analyze_card_edges.py` 已加版本保護，不能誤覆寫本次新版。

## 驗證

Godot **4.7.2 stable / Compatibility** 實際執行與 Web 匯出完成：

| 驗證 | 結果 |
|---|---|
| 所有素材尺寸、雜湊、透明外緣、頁次、ID 與規則資料 | 527 項通過 |
| 實際引擎卡背、角色私密揭露、手牌、出牌區及原有攻防回歸 | 4,366 項通過 |
| 1280 × 720、844 × 390、667 × 375，兩模式、事件／手牌放大與輸入回歸 | 250 項通過 |
| 重新匯出後於本機 HTTP 瀏覽器點選 | 通過角色抽選、卡片放大、出牌、計時代出、翻牌與下一輪 |
| Web 844 × 390 橫向版面 | 已實測；不是實機觸控測試 |
| Web console | 本次觀察沒有 error／warn |

證據於 `qa/cards_20261014/`：`asset_results.json`、`runtime/results.json`、`ui_regression/ui_results.json`、`browser_results.json`。來源全頁縮圖與 `page_inventory.json` 對照 96 頁；原生實拍在 `runtime/`，橫向版面在 `ui_regression/`，Web 實拍以 `browser_` 開頭。

測試結束時 Godot 仍會回報 MP3 播放資源的退出清理警告；入口單獨啟動／退出也可重現，記錄於 `shutdown_diagnostic.log`。本次未處理音訊清理問題。沒有腳本解析或卡牌資源載入錯誤。

![Web 角色卡背](../qa/cards_20261014/browser_role_backs.png)
![Web 卡片放大與事件對照](../qa/cards_20261014/browser_card_inspector_844.png)
![Game 2 四事件與牌堆](../qa/cards_20261014/runtime/07_game2_four_events.png)

本次更新不涉及真實 OAuth、雲端正式戰績或特殊卡效果；實機觸控仍未驗證。
