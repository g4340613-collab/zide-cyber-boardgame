# Google 登入與雲端紀錄設定

## 交付狀態

已建立 Web OAuth／PKCE、玩家資料與暱稱確認、模式篩選／分頁歷史頁、登出、JavaScriptBridge、SQL migration、RLS 與受限保存 RPC。**2026-11-09 已接入使用者的 Supabase 公開設定，實際確認 Google provider 已啟用。雲端 profiles 與 ensure_profile 尚不存在，須先套用 migration。真實 Google 登入及跨次登入雲端持久化未驗證。**

隔離 PostgreSQL + 本機 HTTP 測試與真實 Supabase 必須區分。`qa/database_results.json` 只證明 migration、SQL 權限及 RPC 在 PGlite PostgreSQL 的行為，不證明 Google OAuth、Supabase 設定、PostgREST 部署或實際 token refresh。

## 設定清單

- 一個 Supabase 專案 URL 和可公開的 publishable key。
- Google Cloud OAuth 同意畫面及 **Web application** 類型 Client ID。
- Google Client Secret，僅填 Supabase Dashboard 的 Google provider，勿放在檔案、Godot、Git 或對話中。
- Supabase 的 Google provider 開啟；OAuth callback、Site URL、Additional Redirect URLs 正確。
- 將 migration 套用到該專案，準備兩個獨立測試帳號完成正式 API 驗證。

不需要 service-role key 來執行瀏覽器或本機測試房間。

本機連線設定已存於忽略版控的 `web/config.js` 與 `server/.env.local`。後者包含 SUPABASE_URL、SUPABASE_PUBLISHABLE_KEY、CHAT_PORT=8061 和 CHAT_PUBLIC_ORIGIN。`python3 tools/serve_web.py` 會透過 Node 的 `--env-file` 載入，需 Node 20.6 以上，目前實測 Node 24.22.1。前端匯出設定亦已同步。

本次實際探測記錄在 `qa/google_setup_20261109`。Google provider 回傳啟用，資料表與 RPC 回傳不存在，本機後端拒絕無效登入 token（401）。尚未執行真人 Google 授權或雙帳號雲端隔離測試。

## 設定順序

1. 在 Supabase SQL Editor 執行 `supabase/migrations/202610060001_prototype.sql`，或用已連結專案的 Supabase CLI migration 工作流套用。migration 在交易中建立表格、索引、觸發器及权限，不刪表、不清空資料。這是目前沒有既有資料庫的初始結構；若併入另一个已有同名表格的專案，先比較欄位差異並另建 additive migration。
2. Google Cloud 建立 OAuth 同意畫面：只申請 `openid email profile`。若應用仍在測試狀態，將測試帳號加進允許名單，不申請 Gmail 或通訊錄權限。
3. 建立 Web Client。Authorized JavaScript Origins：本機 `http://127.0.0.1:8061`；正式則使用你的 HTTPS 遊戲 origin（本次不部署）。
4. Google Authorized Redirect URI 填 **Supabase Dashboard 顯示的 Google callback**，通常格式為 `https://<你的專案>.supabase.co/auth/v1/callback`。這是 Google → Supabase 的回程，不是遊戲頁。
5. Supabase Auth → Providers → Google：啟用並填上述 Client ID／Client Secret。
6. Supabase Auth → URL Configuration：本機允許 `http://127.0.0.1:8061/index.html`；正式另允許 `https://<你的遊戲網域>/index.html`（若部署子路徑，填精確路徑）。這是 Supabase → 遊戲的回程。避免正式環境使用過寬的萬用 redirect。
7. 複製 `web/config.example.js` 為 `web/config.js`；填 `supabaseUrl` 和 `publishableKey`。`redirectUrl` 預設目前頁目錄下的 `index.html`。檔案只容許公開資訊，已列入忽略清單。
8. `tools/export_web.sh` 匯出並複製設定及 JavaScript 套件；以 README 的 HTTP 指令啟動，點「使用 Google 帳號登入」。第一次登入會由認證 UUID 建立 profile，再要求確認暱稱；重複登入不產生第二份 profile。

不把 Google 密碼填進遊戲自製表單。正式上線必須 HTTPS；本機 loopback HTTP 用於開發。

## 身分与資料邊界

- Supabase 官方 SDK 使用 redirect + PKCE、`detectSessionInUrl`、session 持續與自動 refresh。PKCE verifier／認證 session 的 SDK 儲存用途與對局紀錄分開；**紀錄只由 PostgreSQL RPC 保存**，localStorage 沒有作為雲端資料庫。
- Godot `JavaScriptBridge` 僅在 Web 使用。傳給 Godot 的只有暱稱、登入狀態與保存結果，不傳 token 或 Email。原生編輯器提供明確的「開發替身」，只用本次執行的記憶體，登出即清除。
- `profiles` 以 `auth.users.id` UUID 為主鍵；不保存 Email。用戶只能讀自己的資料，僅可更新 nickname／nickname_confirmed。時間、UUID 不允許客戶端修改。
- `matches`、`match_players`、`match_rounds` 開 RLS，只允許參與者讀取公开欄位；客戶端無直接 INSERT/UPDATE/DELETE 權限。展示席不會被冒充成其他 Google 帳號。
- Game 1 自己的未揭露身分放在未公開 schema 的 `private.prototype_self_roles`，只有 `my_history` 依 JWT 的 `auth.uid()` 讀取本人資料。公開的 `match_players.public_role` 對內鬼／工程師保持 NULL。其他座位的手牌、身分與匿名映射不送進雲端。
- `save_prototype_record` 是受限資料庫伺服器函式，擁有者来自驗證後 JWT，固定 `is_test=true`、`verification_status=unverified`、`status=prototype_incomplete`、winner/ended_at NULL。人數、模式、角色枚舉、公開事件 ID、秒數上限均驗證。玩家不能提供 owner／正式分數／勝負參數。
- 原型的起始公開事件保存為 `round_index=0`、`kind=prototype_setup`，不是聲稱已打完的回合。時間為用戶端回報的測試秒數，不是驗證過的正式遊玩時間。
- 每次示範第一次按保存即固定一份快照；網路失敗可用相同 request UUID 重試，交易＋唯一鍵避免重複。相同 UUID 卻不同 payload 會被拒絕。若要保存另一段新測試，先「重設示範」或重新開局。
- `my_verified_statistics` 只計入完成、非測試、已驗證對局。原型、未完成、未驗證都不進勝率。`finalize_match` 無客戶端執行權限，函式本身也固定拒絕，等待真正權威規則伺服器。
- 登出同步清空私人 UI、Godot 局面與待送快照，非同步回覆由 epoch/使用者檢查丟棄，避免帳號切換讀回舊資料。登出不刪除歷史。

## 本機與真實 API 測試

```sh
cd godot
pnpm install --frozen-lockfile
pnpm test:database
```

這會建立隔離記憶體 PostgreSQL，套用同一 migration 兩次，經本機 HTTP/JWT 測試介面真正發請求驗證 RLS 與欄位權限。測試不連雲端、不冒充 Google。

套用 migration 後，於安全的本機環境設定以下變數（不要把 token 貼进聊天、文件或 Git），再跑 `pnpm test:live`：

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `TEST_USER_A_ACCESS_TOKEN`
- `TEST_USER_B_ACCESS_TOKEN`

必須是兩個真實測試帳號各自完成登入後的短效 access token。腳本不輸出 token，會新增一筆明確標示為測試的紀錄並暫改／還原 A 的暱稱；建議在隔離測試專案執行。缺設定時退出代碼 2，印 `NOT VERIFIED`，不假裝通過。保存成功報告為 `qa/cloud_live_results.json`。

此外仍須手動驗證下列**真實 OAuth**流程：首次／再次登入、取消授權、重新整理恢复、過期 refresh、登出後重新登入讀回測試紀錄、A→B 帳號切換、網路中斷安全重試。沒有實測前請勿在報告標記完成。

## 官方參考

- [Google provider](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)
- [RLS 與欄位授權](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Godot 自訂 Web shell](https://docs.godotengine.org/en/stable/tutorials/platform/web/customizing_html5_shell.html)
