// Dữ liệu bài báo ngắn và mẩu fun fact 10 giây cho "Bản tin Vườn Tâm Trí" (Mục 4).
// Lưu sẵn trong mã nguồn để tải tức thì, miễn phí và luôn đọc được mượt mà.

export const GAZETTE_CATS = [
  { id: 'all', label: 'Trang nhất' },
  { id: 'cam-xuc', label: 'Cảm xúc' },
  { id: 'tam-ly', label: 'Tâm lý học' },
  { id: 'noi-tam', label: 'Nội tâm' },
]

export const QUICK_FACTS = [
  'Thở ra dài hơn hít vào (hít 4 giây, thở 6 giây) gửi tín hiệu trực tiếp qua dây thần kinh phế vị để tim đập chậm lại.',
  'Cảm xúc mãnh liệt về mặt sinh học chỉ kéo dài khoảng 90 giây — phần kéo dài hơn thường do ta tự lặp lại suy nghĩ.',
  'Chỉ 20 phút đi bộ dưới tán cây xanh đã đủ làm giảm đáng kể nồng độ hormone căng thẳng cortisol.',
  'Viết nhật ký tự do 5 phút trước khi ngủ giúp rút ngắn thời gian trằn trọc trung bình gần một nửa.',
  'Mỉm cười nhẹ (kể cả khi chưa thấy vui) có thể gửi tín hiệu phản hồi cơ mặt làm dịu bớt căng thẳng trong vài phút.',
  'Não bộ tiêu tốn năng lượng cho việc lo lắng về một việc chưa xảy ra nhiều hơn cả khi ta thực sự đối mặt với nó.',
]

export const GAZETTE_ARTICLES = [
  {
    id: 'mixed-emotions',
    cat: 'cam-xuc',
    catLabel: 'Cảm xúc',
    bg: '#FFE09A',
    time: '1 phút đọc',
    art: 'orbs',
    title: 'Vì sao cảm xúc hỗn hợp là dấu hiệu của sự trưởng thành?',
    excerpt: 'Càng lớn, những ký ức đáng nhớ nhất lại hiếm khi chỉ mang một màu — ta thường vừa vui vừa hơi bùi ngùi.',
    quote: 'Gọi tên được cả cảm xúc chính lẫn cảm xúc đi kèm giúp bộ não bình tĩnh và hiểu mình sâu hơn.',
    body: [
      'Khi còn nhỏ, một ngày thường rạch ròi “vui” hoặc “buồn”. Nhưng khi trưởng thành, những khoảnh khắc đẹp nhất lại pha trộn nhiều sắc thái: tự hào xen chút lo âu, biết ơn xen chút tiếc nuối.',
      'Các nhà tâm lý gọi khả năng gọi tên rõ từng sắc thái là “độ phân giải cảm xúc” (emotional granularity). Người nhận ra mình đang vừa háo hức vừa hơi hồi hộp thường tự điều chỉnh tâm trạng tốt hơn rất nhiều.',
      'Đó cũng là lý do việc chọn một cảm xúc chủ đạo kèm vài cảm xúc đi nhẹ bên cạnh trong nhật ký giúp bạn nhìn lại chính mình chân thật hơn.',
    ],
    source: 'Tổng hợp từ nghiên cứu của GS. Lisa Feldman Barrett về Emotional Granularity.',
  },
  {
    id: 'affect-labeling',
    cat: 'tam-ly',
    catLabel: 'Tâm lý học',
    bg: '#DDE3B5',
    time: '1 phút đọc',
    art: 'notes',
    title: 'Đặt tên cho nỗi lo làm dịu vùng báo động của não',
    excerpt: 'Chỉ cần viết ra “mình đang thấy lo âu”, hoạt động ở hạch hạnh nhân giảm xuống rõ rệt.',
    quote: 'Bạn không cần giải quyết ngay chuyện đó — chỉ cần viết thật thà vài dòng là đầu óc đã nhẹ đi một phần.',
    body: [
      'Thí nghiệm chụp fMRI tại Đại học UCLA về kỹ thuật Affect Labeling (gọi tên cảm xúc) cho thấy khi bạn chuyển một cảm giác mơ hồ thành câu chữ cụ thể, vỏ não trước trán bật lên và làm dịu vùng báo động của não.',
      'Lần tới khi thấy lòng rối bời, thử viết đúng một câu: “Lúc này mình đang thấy lo vì…” rồi thở chậm một nhịp.',
    ],
    source: 'Lieberman et al., Putting Feelings Into Words (UCLA, Psychological Science).',
  },
  {
    id: 'zeigarnik-effect',
    cat: 'tam-ly',
    catLabel: 'Tâm lý học',
    bg: '#C9DDF5',
    time: '2 phút đọc',
    art: 'clock',
    title: 'Hiệu ứng Zeigarnik & cách “tắt tab nền” trước giờ ngủ',
    excerpt: 'Não nhớ việc dang dở dai gấp đôi việc đã xong — ghi ra 2 dòng kế hoạch sẽ giúp não yên tâm nghỉ.',
    quote: 'Chỉ cần viết ra 2 dòng kế hoạch cho ngày mai, não sẽ coi như đã cất gọn vào ngăn kéo.',
    body: [
      'Nhà tâm lý Bluma Zeigarnik nhận ra não bộ luôn giữ một “tab chạy nền” cho mọi việc dang dở. Đó là lý do trước khi ngủ ta hay nghĩ miên man về những việc chưa làm xong.',
      'Nghiên cứu của Masicampo & Baumeister chỉ ra bạn không cần làm hết ngay — chỉ cần viết ra việc đầu tiên sẽ làm vào sáng mai là tâm trí đã thôi nhắc đi nhắc lại.',
    ],
    source: 'Masicampo & Baumeister (2011), Consider It Done.',
  },
  {
    id: 'future-self-letter',
    cat: 'noi-tam',
    catLabel: 'Nội tâm',
    bg: '#F3D3CC',
    time: '1 phút đọc',
    art: 'letter',
    title: 'Viết thư cho mình của tương lai giúp ta tử tế hơn',
    excerpt: 'Não thường coi “bản thân 1 năm sau” như người lạ — một bức thư là sợi dây nối hai phiên bản của bạn.',
    quote: 'Khi thấy mình của tương lai gần gũi như một người bạn, ta tự nhiên biết chăm sóc bản thân tốt hơn.',
    body: [
      'Nghiên cứu của GS. Hal Hershfield cho thấy khi nghĩ về chính mình ở tương lai xa, vùng não kích hoạt lại giống lúc ta nghĩ về một người khác.',
      'Viết một bức thư gửi mình 6 tháng hay 1 năm sau giúp kéo gần khoảng cách đó, khiến bạn kiên nhẫn và dịu dàng với mình hơn trong những ngày khó.',
    ],
    source: 'Hal Hershfield, Your Future Self (UCLA Anderson).',
  },
  {
    id: 'spotlight-effect',
    cat: 'tam-ly',
    catLabel: 'Tâm lý học',
    bg: '#E3DAFF',
    time: '1 phút đọc',
    art: 'orbs',
    title: 'Hiệu ứng ánh đèn sân khấu: Không ai để ý lỗi nhỏ của bạn nhiều như bạn tưởng',
    excerpt: 'Ta hay thấy xấu hổ vì một câu nói hớ, nhưng thực tế phần lớn người xung quanh quên nó chỉ sau vài phút.',
    quote: 'Mỗi người đều đang bận làm nhân vật chính trong câu chuyện của riêng họ.',
    body: [
      'Nhà tâm lý Thomas Gilovich chứng minh chúng ta thường phóng đại gấp đôi mức độ người khác chú ý đến ngoại hình hay sơ suất nhỏ của mình.',
      'Hiểu điều này giúp cảm xúc “Xấu hổ” dịu lại nhanh hơn: một khoảnh khắc ngượng ngùng hôm nay chỉ là hạt cát rất nhỏ trong ký ức của người khác.',
    ],
    source: 'Gilovich, Medvec & Savitsky (2000), The Spotlight Effect in Social Judgment.',
  },
  {
    id: 'small-gratitude',
    cat: 'noi-tam',
    catLabel: 'Nội tâm',
    bg: '#FFE09A',
    time: '1 phút đọc',
    art: 'notes',
    title: 'Ghi 1 điều nhỏ dễ chịu mỗi ngày giúp não bớt “thiên kiến tiêu cực”',
    excerpt: 'Bộ não vốn tiến hóa để nhớ chuyện xấu lâu hơn chuyện tốt — viết nhật ký là cách chỉnh lại cán cân đó.',
    quote: 'Niềm vui không cần lớn lao, chỉ cần được bạn dừng lại nhìn thấy và ghi nhận.',
    body: [
      'Vì bản năng sinh tồn, não bộ tự động ưu tiên ghi nhớ nguy hiểm và lời chê (negativity bias). Nếu không chủ động để ý, ta dễ cảm thấy cả tuần chỉ toàn chuyện mệt.',
      'Chỉ cần ghi lại một chi tiết nhỏ dễ chịu — ly trà ấm, ánh nắng chiều hay một tin nhắn hỏi thăm — bạn đang tập cho bộ não nhận ra những điều lành quanh mình.',
    ],
    source: 'Tổng hợp từ nghiên cứu tâm lý tích cực của Rick Hanson & Martin Seligman.',
  },
]
