// Đọc chữ dạng CSV thành mảng các dòng. Hiểu ô nằm trong dấu nháy kép, có dấu phẩy hoặc xuống dòng.
export function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let inQuotes = false
  const source = text.replace(/^\uFEFF/, '') // bỏ BOM, ký tự ẩn ở đầu file

  for (let i = 0; i < source.length; i++) {
    const char = source[i]
    if (inQuotes) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"' // hai dấu nháy liền nhau là một dấu nháy thật
        i++
      } else if (char === '"') inQuotes = false
      else cell += char
    } else if (char === '"') inQuotes = true
    else if (char === ',') {
      row.push(cell)
      cell = ''
    } else if (char === '\n') {
      rows.push([...row, cell])
      row = []
      cell = ''
    } else if (char !== '\r') cell += char
  }
  if (cell || row.length) rows.push([...row, cell]) // dòng cuối không có dấu xuống dòng
  return rows
}
