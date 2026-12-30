// Sao lưu nhật ký từ Supabase vào Google Drive mỗi đêm. File này chạy trên Google Apps Script,
// không chạy trong web. Cách cài: docs/huong-dan-sao-luu.md
//
// Cấu hình nằm ở Project Settings > Script Properties, không ghi vào file này:
//   SUPABASE_URL, SUPABASE_KEY (khóa công khai), BACKUP_TOKEN (mã bí mật), ALERT_EMAIL
// Script tự ghi thêm: FOLDER_ID, LAST_SUCCESS, LAST_ENTRY_COUNT, LAST_WEEKLY_EMAIL

var TABLES = ['profiles', 'user_keys', 'characters', 'seed_log', 'garden_items', 'categories', 'moods', 'entries', 'answers', 'letters', 'letter_contents', 'drafts', 'note_kinds', 'notes', 'achievements', 'app_settings']
var TIME_ZONE = 'Asia/Ho_Chi_Minh'
var FOLDER_NAME = 'dayseye-backup'
var MAX_TRIES = 3
var MIN_FREE_BYTES = 2 * 1024 * 1024 * 1024 // 2 GB

// Chạy hàm này một lần khi cài. Chạy lại cũng không tạo thêm lịch hay thư mục trùng.
function setup() {
  ;['SUPABASE_URL', 'SUPABASE_KEY', 'BACKUP_TOKEN', 'ALERT_EMAIL'].forEach(getSetting)
  getFolder()

  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'dailyBackup') ScriptApp.deleteTrigger(trigger)
  })
  ScriptApp.newTrigger('dailyBackup').timeBased().everyDays(1).atHour(3).inTimezone(TIME_ZONE).create()

  dailyBackup()
  console.log('Đã cài xong. Bản sao lưu đầu tiên nằm trong thư mục ' + FOLDER_NAME + '.')
}

// Google tự gọi hàm này mỗi đêm, trong khoảng 3 đến 4 giờ sáng giờ Hà Nội.
function dailyBackup() {
  var failure = null
  try {
    backUp()
  } catch (error) {
    failure = error
    sendEmail('Sao lưu nhật ký bị lỗi', 'Đêm nay chưa sao lưu được.\nLý do: ' + error.message +
      '\nLần gần nhất thành công: ' + (getProperty('LAST_SUCCESS') || 'chưa có') +
      '\nXem mục "Khi nhận được email báo lỗi" trong docs/huong-dan-sao-luu.md.')
  }
  // Vẫn gửi email thứ Hai kể cả khi đêm nay lỗi. Không thấy email này nghĩa là lịch chạy đã ngừng.
  sendWeeklyEmail()
  if (failure) throw failure // để trang Executions của Google cũng ghi là lỗi
}

function backUp() {
  var data = downloadWithRetry()
  saveToDrive(data)

  var entryCount = data.counts.entries
  var lastCount = Number(getProperty('LAST_ENTRY_COUNT') || 0)
  setProperty('LAST_ENTRY_COUNT', String(entryCount))
  setProperty('LAST_SUCCESS', formatNow('dd/MM/yyyy HH:mm'))

  if (entryCount < lastCount * 0.8) {
    sendEmail('Số bài nhật ký giảm mạnh', 'Lần trước có ' + lastCount + ' bài, lần này còn ' + entryCount +
      ' bài.\nCác file cũ trong thư mục ' + FOLDER_NAME + ' vẫn còn nguyên. Nếu không phải do bạn xóa bài, hãy kiểm tra ngay.')
  }
  var freeBytes = DriveApp.getStorageLimit() - DriveApp.getStorageUsed()
  if (freeBytes < MIN_FREE_BYTES) {
    sendEmail('Google Drive sắp đầy', 'Drive chỉ còn ' + (freeBytes / 1024 / 1024 / 1024).toFixed(1) +
      ' GB. Hãy dọn bớt để việc sao lưu không bị ngừng.')
  }
}

// ---------- TẢI DỮ LIỆU TỪ SUPABASE ----------

// Có người đang viết đúng lúc tải thì số dòng bị lệch, nên đợi một lúc rồi tải lại từ đầu.
function downloadWithRetry() {
  for (var attempt = 1; ; attempt++) {
    try {
      return downloadAll()
    } catch (error) {
      if (attempt === MAX_TRIES) throw error
      Utilities.sleep(20000)
    }
  }
}

function downloadAll() {
  var tables = {}
  var counts = null
  TABLES.forEach(function (table) {
    var key = table === 'letter_contents' ? 'letter_id' : 'id'
    var rows = []
    var page
    do {
      var after = rows.length > 0 ? String(rows[rows.length - 1][key]) : null
      page = fetchPage(table, after)
      // Mỗi lần gọi, database báo số dòng của mọi bảng. Số này đổi giữa chừng nghĩa là có người đang viết.
      if (counts && JSON.stringify(counts) !== JSON.stringify(page.counts)) {
        throw new Error('Dữ liệu thay đổi trong lúc tải')
      }
      counts = page.counts
      rows = rows.concat(page.rows)
    } while (page.rows.length > 0 && rows.length < counts[table])

    if (rows.length !== counts[table]) {
      throw new Error('Bảng ' + table + ' tải được ' + rows.length + ' dòng, database báo ' + counts[table])
    }
    tables[table] = rows
  })
  return { app: 'dayseye', format: 1, created_at: new Date().toISOString(), counts: counts, tables: tables }
}

function fetchPage(table, after) {
  var response = UrlFetchApp.fetch(getSetting('SUPABASE_URL') + '/rest/v1/rpc/backup_rows', {
    method: 'post',
    contentType: 'application/json',
    headers: { apikey: getSetting('SUPABASE_KEY') },
    payload: JSON.stringify({ p_token: getSetting('BACKUP_TOKEN'), p_table: table, p_after: after }),
    muteHttpExceptions: true, // tự xem mã lỗi bên dưới, để email báo lỗi không kèm mã bí mật
  })
  var code = response.getResponseCode()
  if (code === 401 || code === 403) throw new Error('Supabase từ chối: sai SUPABASE_KEY hoặc BACKUP_TOKEN')
  if (code !== 200) throw new Error('Supabase trả về mã lỗi ' + code + ' khi tải bảng ' + table)
  return JSON.parse(response.getContentText())
}

// ---------- GHI VÀO DRIVE ----------

// Mỗi lần tạo một file mới, không ghi đè và không xóa file cũ.
function saveToDrive(data) {
  var text = JSON.stringify(data)
  var name = 'dayseye-' + formatNow('yyyy-MM-dd_HHmmss') + '.json'
  var zipped = Utilities.gzip(Utilities.newBlob(text, 'application/json', name), name + '.gz')
  var file = getFolder().createFile(zipped)

  // Đọc lại từ Drive và so với bản vừa tải. Khớp thì mới coi là thành công.
  var saved = DriveApp.getFileById(file.getId()).getBlob().setContentType('application/x-gzip')
  if (Utilities.ungzip(saved).getDataAsString('UTF-8') !== text) {
    throw new Error('File ' + name + '.gz trên Drive đọc lại không khớp')
  }
}

function getFolder() {
  var id = getProperty('FOLDER_ID')
  if (id) {
    var saved = DriveApp.getFolderById(id)
    if (!saved.isTrashed()) return saved
  }
  var folder = DriveApp.createFolder(FOLDER_NAME)
  setProperty('FOLDER_ID', folder.getId())
  return folder
}

// ---------- EMAIL ----------

// Sáng thứ Hai gửi một email ngắn. Không bao giờ gửi nội dung nhật ký qua email.
function sendWeeklyEmail() {
  var today = formatNow('yyyy-MM-dd')
  if (formatNow('u') !== '1' || getProperty('LAST_WEEKLY_EMAIL') === today) return // 'u' là thứ, 1 là thứ Hai

  var files = getFolder().getFiles()
  var fileCount = 0
  while (files.hasNext()) {
    files.next()
    fileCount++
  }
  sendEmail('Sao lưu nhật ký vẫn chạy', 'Số file sao lưu: ' + fileCount +
    '\nSố bài nhật ký: ' + (getProperty('LAST_ENTRY_COUNT') || 0) + ' (cả bản nháp và bài đã xóa gần đây)' +
    '\nLần gần nhất thành công: ' + (getProperty('LAST_SUCCESS') || 'chưa có') +
    '\n\nEmail này gửi vào sáng thứ Hai hằng tuần. Tuần nào không thấy thì sao lưu đã ngừng.')
  setProperty('LAST_WEEKLY_EMAIL', today)
}

function sendEmail(subject, body) {
  MailApp.sendEmail(getSetting('ALERT_EMAIL'), '[dayseye] ' + subject, body)
}

// ---------- HÀM NHỎ ----------

function formatNow(pattern) {
  return Utilities.formatDate(new Date(), TIME_ZONE, pattern)
}

function getProperty(name) {
  return PropertiesService.getScriptProperties().getProperty(name)
}

function setProperty(name, value) {
  PropertiesService.getScriptProperties().setProperty(name, value)
}

function getSetting(name) {
  var value = (getProperty(name) || '').trim()
  if (!value) throw new Error('Chưa điền ' + name + ' trong Script Properties')
  return value.replace(/\/+$/, '') // bỏ dấu / thừa ở cuối địa chỉ
}
