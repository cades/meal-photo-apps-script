// 自己想的長隨機字串，iPhone 捷徑要填一樣的值
const TOKEN = 'CHANGE_ME_TO_A_LONG_RANDOM_STRING';

// Muse 的信箱；留空字串就只存照片、不寄信
const NOTIFY_EMAIL = 'your-muse@muse.ai';

// 信裡給 Muse 的指示，可以照自己的需求改
const NOTIFY_INSTRUCTIONS =
  '請幫我估算這一餐的熱量：下載這張照片看圖估算，給範圍與中間值，看不清楚就如實說。' +
  '把結果記到我的 Google 試算表（試算表 ID：YOUR_SPREADSHEET_ID），' +
  '已經記錄過的 file ID 不要重複算。' +
  '然後通知我這一餐約多少大卡、今天累計約多少大卡。';
