// Đổi ảnh người dùng chọn thành ảnh đại diện nhỏ, làm hoàn toàn trên trình duyệt. Ảnh gốc không gửi đi đâu.
const SIZE = 256 // cạnh của ảnh vuông sau khi thu nhỏ
const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20 MB
const MAX_LENGTH = 100000 // giống giới hạn trong database

// Trả về { photo } là chuỗi data:image/jpeg;base64,... hoặc { error } là câu báo lỗi.
export async function makeAvatarPhoto(file) {
  if (!file.type.startsWith('image/')) return { error: 'File này không phải ảnh. Hãy chọn một file ảnh.' }
  if (file.size > MAX_FILE_SIZE) return { error: 'Ảnh lớn hơn 20 MB. Hãy chọn ảnh nhỏ hơn.' }

  const address = URL.createObjectURL(file) // địa chỉ tạm để trình duyệt đọc file ngay trên máy
  try {
    const image = new Image()
    image.src = address
    await image.decode() // ảnh hỏng hoặc loại ảnh lạ thì báo lỗi ở đây
    return { photo: drawSquare(image) }
  } catch {
    return { error: 'Không đọc được ảnh này. Hãy thử ảnh khác, loại JPG hoặc PNG.' }
  } finally {
    URL.revokeObjectURL(address)
  }
}

function drawSquare(image) {
  // Trình duyệt tự xoay ảnh chụp dọc cho đúng chiều, naturalWidth và naturalHeight là cỡ sau khi xoay.
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  const left = (image.naturalWidth - side) / 2
  const top = (image.naturalHeight - side) / 2

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff' // JPEG không có nền trong suốt, nên lót nền trắng
  context.fillRect(0, 0, SIZE, SIZE)
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, left, top, side, side, 0, 0, SIZE, SIZE)

  // Ảnh nhiều chi tiết mà vẫn quá dài thì nén mạnh hơn.
  for (const quality of [0.85, 0.6, 0.3]) {
    const photo = canvas.toDataURL('image/jpeg', quality)
    if (photo.length <= MAX_LENGTH) return photo
  }
  throw new Error('Ảnh sau khi nén vẫn quá lớn')
}
