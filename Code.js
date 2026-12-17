const ROOT_FOLDER_NAME = '飲食紀錄';

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.token !== TOKEN) {
      return json({ ok: false, error: 'bad token' });
    }
    const tz = 'Asia/Taipei';
    const now = new Date();
    const dateStr = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
    const timeStr = Utilities.formatDate(now, tz, 'HHmmss');

    const root = getOrCreateFolder(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
    const dayFolder = getOrCreateFolder(root, dateStr);

    const bytes = Utilities.base64Decode(body.data);
    const blob = Utilities.newBlob(bytes, body.mimeType || 'image/jpeg',
                                   'meal_' + timeStr + '.jpg');
    const file = dayFolder.createFile(blob);

    let mailError = null;
    try {
      notifyMuse(file, dateStr);
    } catch (err) {
      mailError = String(err);
    }

    return json({ ok: true, folder: ROOT_FOLDER_NAME + '/' + dateStr,
                  file: file.getName(), id: file.getId(), mailError: mailError });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function notifyMuse(file, dateStr) {
  if (!NOTIFY_EMAIL) return;
  MailApp.sendEmail(
    NOTIFY_EMAIL,
    '新飲食照片 ' + file.getName(),
    '這是我的飲食拍照捷徑自動寄出的通知。\n' +
    '新照片已上傳到 Google Drive「' + ROOT_FOLDER_NAME + '/' + dateStr + '」，' +
    '檔名 ' + file.getName() + '，Drive file ID：' + file.getId() + '。\n' +
    NOTIFY_INSTRUCTIONS
  );
}

function getOrCreateFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
