# 飲食拍照捷徑

在 iPhone 桌面點一下、拍張照，照片就會自動存進自己的 Google Drive，再寄信請 Muse 估算這一餐的熱量。

```
iPhone 捷徑 ──照片──> Apps Script ──存檔──> Google Drive「飲食紀錄/2026-01-01/meal_123045.jpg」
                          └──寄信──> Muse ──> 看照片估熱量、記錄、通知你
```

不用架伺服器，程式跑在自己的 Google 帳號裡。不接 Muse 也可以用，就是單純把照片依日期存好。

## 需要準備

- iPhone，內建的「捷徑」App
- Google 帳號
- 電腦，裝好 [Node.js](https://nodejs.org/) 和 Git
- Muse 帳號（要自動估熱量才需要）

## 第一步：部署 Apps Script

1. 到 [Apps Script 設定頁](https://script.google.com/home/usersettings)，把「Google Apps Script API」打開。

2. 安裝 [clasp](https://github.com/google/clasp)（Google 官方的 Apps Script 指令工具）並登入：

   ```sh
   npm install -g @google/clasp
   clasp login
   ```

3. 下載這個 repo，建立自己的設定檔：

   ```sh
   git clone https://github.com/cades/meal-photo-apps-script.git
   cd meal-photo-apps-script
   cp config.example.js config.js
   ```

4. 打開 `config.js`，填入自己的值：

   | 名稱 | 要填什麼 |
   |---|---|
   | `TOKEN` | 一串長的隨機字串，當作上傳的暗號。可以用 `openssl rand -hex 16` 產生 |
   | `NOTIFY_EMAIL` | Muse 的信箱。還沒有的話先填空字串 `''`，就只存照片、不寄信 |
   | `NOTIFY_INSTRUCTIONS` | 信裡給 Muse 的指示，第三步會說明 |

   `config.js` 已經列在 `.gitignore`，不會被 commit。

5. 建立自己的 Apps Script 專案，把程式碼推上去：

   ```sh
   clasp create --title "飲食紀錄上傳"
   git checkout .
   clasp push --force
   ```

   `clasp create` 會用預設值蓋掉 `appsscript.json`，第二行是把它還原。

6. 授權。執行 `clasp open-script` 打開編輯器，選 `doPost`，按「執行」，依提示允許存取 Google Drive 和寄信。
   - 看到「Google 尚未驗證這個應用程式」是正常的，因為這是你自己的程式。按「進階」，再按「前往 飲食紀錄上傳（不安全）」。
   - 授權後不會存照片或寄信，因為這次執行沒有收到照片。

7. 部署，並查出部署 ID：

   ```sh
   clasp deploy -d "第一版"
   clasp deployments
   ```

   清單裡不是 `@HEAD` 的那一個就是部署 ID，網址是：

   ```
   https://script.google.com/macros/s/<部署 ID>/exec
   ```

8. 故意用錯的暗號測試：

   ```sh
   curl -L -H "Content-Type: application/json" -d '{"token":"wrong"}' "https://script.google.com/macros/s/<部署 ID>/exec"
   ```

   回傳 `{"ok":false,"error":"bad token"}` 就代表部署成功。如果回傳一整頁 HTML，通常是還沒授權，回到第 6 點再做一次。

## 第二步：建立 iPhone 捷徑

打開「捷徑」App，按右上角的「＋」，依序加入這六個動作：

1. **拍攝照片**
   - 打開「顯示相機預覽」，才能先對準再按快門。
2. **調整影像大小**
   - 寬度填 `1600`，高度留自動。上傳比較快，也夠清楚。
3. **轉換影像**
   - 格式選 JPEG。
4. **Base64 編碼**
   - 輸入選上一步「已轉換的影像」。
   - 「換行」選「無」。
5. **取得 URL 內容**
   - URL 貼上第一步的網址。
   - 展開「顯示更多」，方法選 **POST**，要求主體選 **JSON**。
   - 按「新增欄位」→「文字」，加三個欄位：

     | 鍵 | 值 |
     |---|---|
     | `token` | 跟 `config.js` 的 `TOKEN` 一樣 |
     | `mimeType` | `image/jpeg` |
     | `data` | 選變數「Base64 編碼」的輸出 |

6. **顯示通知**
   - 內容選上一步的「URL 內容」。

把捷徑命名為「拍飲食」，再從分享選單選「加入主畫面」，桌面上就有圖示可以按了。

網址和暗號都很長，建議在電腦上複製，用 Apple 的通用剪貼板貼到 iPhone。也可以直接在 Mac 的「捷徑」App 建立，再透過 iCloud 同步過去。

拍一張試試看。通知出現 `"ok":true`，而且 Google Drive 的「飲食紀錄」裡有今天的資料夾和照片，就完成了。

## 第三步：接上 Muse

做法是每存好一張照片，就從你的 Gmail 寄一封信給 Muse，信裡有照片的檔名、Drive file ID 和你寫的指示。

1. 在 Muse 設定好它的 `@muse.ai` 信箱。
2. 把部署 Apps Script 用的 Gmail 加到 Muse，並完成驗證。信是從這個 Gmail 寄出的，驗證過 Muse 才知道是你本人的要求。
3. 讓 Muse 連上同一個 Google 帳號的 Google Drive，它才讀得到照片。要記到試算表的話，也要讓它能編輯那份試算表。
4. 在 `config.js` 填好 `NOTIFY_EMAIL` 和 `NOTIFY_INSTRUCTIONS`。指示可以從範例開始改，建議寫清楚這幾件事：
   - 估算要給範圍，看不清楚就說看不清楚
   - 結果記在哪裡、有哪些欄位
   - 已經記過的 file ID 不要重複算
   - 算完要通知你什麼
5. 更新部署：

   ```sh
   clasp push
   clasp deploy -i <部署 ID> -d "接上 Muse"
   ```

   加上 `-i` 才會更新原本的部署，網址不變，捷徑也不用改。

再拍一張。通知出現 `"mailError":null`，就代表信寄出去了。

Muse 的畫面可能會改，設定位置請以 App 裡的為準，或參考 Meta 的 [Muse 信箱說明](https://www.meta.com/help/superintelligence/1149305437517250/)。

信寄到哪裡、寫什麼，都在 `config.js`，所以也可以換成其他能收信做事的 AI 助理。

## 遇到問題

| 狀況 | 原因和做法 |
|---|---|
| `"error":"bad token"` | 捷徑的 `token` 和 `config.js` 的 `TOKEN` 不一樣 |
| `mailError` 有內容 | 照片已經存好，只是信沒寄出去。不用重拍，不然同一餐會算兩次 |
| `mailError` 是 `null`，但 Muse 沒反應 | 檢查 Gmail 有沒有在 Muse 驗證過，以及 Muse 有沒有連上 Google Drive |
| 回傳一整頁 HTML | 還沒授權，回到第一步的第 6 點 |
| 改了程式碼卻沒生效 | 只做了 `clasp push`，還要執行 `clasp deploy -i <部署 ID>` |

## 安全提醒

- 網址和暗號加在一起，就能往你的 Google Drive 上傳檔案，不要分享出去。
- 分享捷徑前，先把裡面的網址和暗號刪掉。
- 暗號外流的話，換掉 `config.js` 的 `TOKEN`，重新 `clasp push` 和 `clasp deploy -i <部署 ID>`，再更新捷徑。

## 檔案

- `Code.js`：收照片、存到 Google Drive、寄信
- `config.example.js`：設定檔範例
- `appsscript.json`：Apps Script 專案設定，時區是 `Asia/Taipei`

## 授權

[MIT](LICENSE)
