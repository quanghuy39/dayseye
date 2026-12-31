// Mục lục nhẹ của 50 số báo "Vườn tâm trí" và bộ nạp động nội dung chi tiết 15 phút đọc theo từng phân loại.
// Cố định 1 màu duy nhất cho mỗi phân loại; nội dung toàn văn được tách 4 file để gói web ban đầu luôn nhẹ.
import { getDayOfYear } from './dates.js'

export const GAZETTE_CAT_META = {
  'cam-xuc': { label: 'Cảm xúc', color: '#FFE09A' },
  'tam-ly': { label: 'Tâm lý học', color: '#C9DDF5' },
  'noi-tam': { label: 'Nội tâm', color: '#F3D3CC' },
  'nghi-ngoi': { label: 'Nghỉ ngơi & Thói quen', color: '#DDE3B5' },
}

export const GAZETTE_CATS = [
  { id: 'all', label: 'Trang nhất', color: null },
  { id: 'cam-xuc', label: GAZETTE_CAT_META['cam-xuc'].label, color: GAZETTE_CAT_META['cam-xuc'].color },
  { id: 'tam-ly', label: GAZETTE_CAT_META['tam-ly'].label, color: GAZETTE_CAT_META['tam-ly'].color },
  { id: 'noi-tam', label: GAZETTE_CAT_META['noi-tam'].label, color: GAZETTE_CAT_META['noi-tam'].color },
  { id: 'nghi-ngoi', label: GAZETTE_CAT_META['nghi-ngoi'].label, color: GAZETTE_CAT_META['nghi-ngoi'].color },
]

function enrichMeta(item) {
  const meta = GAZETTE_CAT_META[item.cat] ?? { label: 'Vườn tâm trí', color: '#FFE09A' }
  return { ...item, catLabel: meta.label, bg: meta.color }
}

const RAW_INDEX = [
  {
    "id": "mixed-emotions",
    "issue": 1,
    "cat": "cam-xuc",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Vì sao cảm xúc hỗn hợp là dấu hiệu của sự trưởng thành?",
    "excerpt": "Có những buổi chiều tốt nghiệp hay những lần dọn khỏi căn phòng cũ, ta vừa mỉm cười nhẹ nhõm lại vừa thấy sống mũi cay cay. Khoa học cảm xúc cho thấy trạng thái tưởng chừng mâu thuẫn ấy không phải sự rối loạn, mà là bằng chứng cho một tâm trí đủ rộng để chứa nhiều tầng sự thật cùng lúc.",
    "original": {
      "title": "Further Evidence for Mixed Emotions",
      "authors": "Jeff T. Larsen & A. Peter McGraw",
      "year": "2011",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "zeigarnik-effect",
    "issue": 2,
    "cat": "tam-ly",
    "art": "clock",
    "time": "15 phút đọc",
    "title": "Hiệu ứng Zeigarnik & cách “tắt tab nền” trước giờ ngủ",
    "excerpt": "Bạn tắt đèn, kéo chăn lên ngang vai, nhưng trong đầu bỗng sáng trưng danh sách những email chưa trả lời và cuộc gọi còn dang dở. Đó không phải vì bạn lo xa quá mức, mà là cách bộ não giữ hộ những việc chưa có điểm kết.",
    "original": {
      "title": "Consider It Done! Plan Making Can Eliminate the Cognitive Effects of Unfulfilled Goals",
      "authors": "E. J. Masicampo & Roy F. Baumeister",
      "year": "2011",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "future-self-letter",
    "issue": 3,
    "cat": "noi-tam",
    "art": "letter",
    "time": "15 phút đọc",
    "title": "Viết thư cho mình của tương lai giúp ta tử tế với bản thân hơn",
    "excerpt": "Có bao giờ bạn tự hỏi vì sao ta lại dễ dàng đẩy việc khó, nợ ngủ hay những lo âu sang cho phiên bản của mình ở ngày mai? Khoa học thần kinh cho thấy não bộ đôi khi đối xử với chính mình trong tương lai không khác gì một người xa lạ.",
    "original": {
      "title": "Saving for the Future Self: Neural Measures of Future Self-Continuity Predict Temporal Discounting",
      "authors": "Hal E. Ersner-Hershfield, G. Elliott Wimmer & Brian Knutson",
      "year": "2009",
      "journal": "Social Cognitive and Affective Neuroscience"
    }
  },
  {
    "id": "nature-20-mins",
    "issue": 4,
    "cat": "nghi-ngoi",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "“Liều thuốc thiên nhiên” 20 phút: Điều gì xảy ra khi bạn nhìn cây xanh?",
    "excerpt": "Bạn không cần một chuyến đi rừng dài ngày mới có thể hạ nhiệt hệ thần kinh đang căng như dây đàn. Nghiên cứu đo dấu ấn sinh học trong nước bọt chỉ ra rằng chỉ cần hai mươi phút ngồi yên giữa một khoảng xanh đô thị, nồng độ hormone căng thẳng cortisol đã giảm đi rõ rệt.",
    "original": {
      "title": "Urban Nature Experiences Reduce Stress in the Context of Daily Life Based on Salivary Biomarkers",
      "authors": "MaryCarol R. Hunter, Brenda W. Gillespie & Sophie Yu-Pu Chen",
      "year": "2019",
      "journal": "Frontiers in Psychology"
    }
  },
  {
    "id": "emotional-granularity",
    "issue": 5,
    "cat": "cam-xuc",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Độ phân giải cảm xúc: Khi vốn từ phong phú giúp tâm trí vững vàng hơn",
    "excerpt": "Khi ai đó hỏi hôm nay thế nào, phần lớn chúng ta chỉ đáp gọn lỏn là “tệ”, “mệt” hoặc “ổn”. Nhưng các nhà khoa học thần kinh chỉ ra rằng khả năng phân biệt rạch ròi giữa hụt hẫng, chạnh lòng và kiệt sức chính là chiếc chìa khóa giúp não bộ tự xoa dịu hiệu quả hơn nhiều.",
    "original": {
      "title": "Knowing What You’re Feeling and Knowing What to Do About It: Mapping the Relation Between Emotion Differentiation and Emotion Regulation",
      "authors": "Lisa Feldman Barrett, James Gross, Tamlin Conner Christensen & Michael Benvenuto",
      "year": "2001",
      "journal": "Cognition & Emotion"
    }
  },
  {
    "id": "affect-labeling",
    "issue": 6,
    "cat": "tam-ly",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Đặt tên cho nỗi lo làm dịu vùng báo động của não như thế nào?",
    "excerpt": "Có những buổi chiều lòng nặng trĩu mà không rõ vì sao, mọi thứ chỉ là một đám mây xám đặc quánh trong ngực. Vậy mà chỉ cần ngồi xuống viết được đúng một câu “mình đang thấy tủi thân và hơi bất an”, đám mây ấy bỗng loãng ra thấy rõ.",
    "original": {
      "title": "Putting Feelings Into Words: Affect Labeling Disrupts Amygdala Activity in Response to Affective Stimuli",
      "authors": "Matthew D. Lieberman, Naomi I. Eisenberger, Molly J. Crockett, Sabrina M. Tom, Jennifer H. Pfeifer & Baldwin M. Way",
      "year": "2007",
      "journal": "Psychological Science"
    }
  },
  {
    "id": "small-gratitude",
    "issue": 7,
    "cat": "noi-tam",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Ghi điều nhỏ dễ chịu mỗi ngày: Bằng chứng khoa học về nhật ký biết ơn",
    "excerpt": "Giữa một ngày dài đầy những việc chưa trọn vẹn, việc viết xuống ba điều nhỏ bé dễ chịu có thật sự làm thay đổi tâm trạng, hay chỉ là một cách tự an ủi? Hai thập kỷ nghiên cứu thực nghiệm đã mang lại câu trả lời rõ ràng và thực tế hơn ta tưởng.",
    "original": {
      "title": "Counting Blessings Versus Burdens: An Experimental Investigation of Gratitude and Subjective Well-Being in Daily Life",
      "authors": "Robert A. Emmons & Michael E. McCullough",
      "year": "2003",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "breathing-sigh",
    "issue": 8,
    "cat": "nghi-ngoi",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "“Tiếng thở dài sinh lý”: Hai nhịp hít nhanh và một hơi thở ra thật dài",
    "excerpt": "Khi căng thẳng ập đến giữa ngày, khuyên bộ não “hãy bình tĩnh lại” thường chẳng mấy hiệu quả vì ý chí khó thắng nổi phản xạ sinh lý. Nhưng chỉ bằng một nhịp thở gồm hai lần hít vào qua mũi và một hơi thở ra thật chậm qua miệng, bạn có thể trực tiếp kéo phanh cho nhịp tim đang dồn dập.",
    "original": {
      "title": "Brief Structured Respiration Practices Enhance Mood and Reduce Physiological Arousal",
      "authors": "Melis Yilmaz Balban, Eric Neri, Manuela M. Kogon, Lara Weed, Bita Nouriani, Booil Jo, Gary Holl, Jamie M. Zeitzer, David Spiegel & Andrew D. Huberman",
      "year": "2023",
      "journal": "Cell Reports Medicine"
    }
  },
  {
    "id": "savoring-joy",
    "issue": 9,
    "cat": "cam-xuc",
    "art": "tea",
    "time": "15 phút đọc",
    "title": "Nghệ thuật “nhấm nháp” niềm vui để ký ức đẹp ở lại lâu hơn",
    "excerpt": "Ta thường dành rất nhiều công sức học cách vượt qua nỗi buồn, nhưng lại để những niềm vui đẹp đẽ trôi tuột qua kẽ tay chỉ trong vài giây vội vã. Tâm lý học tích cực gọi khả năng chủ động giữ lại và nếm trọn vị ngọt của khoảnh khắc đẹp là nghệ thuật nhấm nháp.",
    "original": {
      "title": "Savoring Beliefs Inventory (SBI): A Scale for Measuring Beliefs About Savouring",
      "authors": "Fred B. Bryant",
      "year": "2003",
      "journal": "Journal of Mental Health"
    }
  },
  {
    "id": "spotlight-effect",
    "issue": 10,
    "cat": "tam-ly",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Hiệu ứng ánh đèn sân khấu: Không ai để ý lỗi nhỏ của bạn nhiều như bạn tưởng",
    "excerpt": "Bạn lỡ vấp lời trong cuộc họp, mặc một chiếc áo hơi nhăn, hay đánh rơi chiếc muỗng giữa quán cà phê đông người và thấy mặt nóng bừng như cả khán phòng đang quay về phía mình. Nhưng sự thật là hầu hết mọi người đều đang quá bận với ánh đèn sân khấu của riêng họ.",
    "original": {
      "title": "The Spotlight Effect in Social Judgment: An Egocentric Bias in Estimates of the Salience of One’s Own Actions and Appearance",
      "authors": "Thomas Gilovich, Victoria H. Medvec & Kenneth Savitsky",
      "year": "2000",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "self-compassion",
    "issue": 11,
    "cat": "noi-tam",
    "art": "tea",
    "time": "15 phút đọc",
    "title": "Tự trắc ẩn khác gì với việc nuông chiều hay viện cớ cho bản thân?",
    "excerpt": "Nhiều người tin rằng nếu ngừng tự mắng mỏ mỗi khi mắc lỗi, ta sẽ trở nên lười biếng và dễ dãi. Nghiên cứu của Kristin Neff lại chứng minh điều ngược lại: sự tử tế với bản thân mới là nền móng bền vững nhất của tinh thần trách nhiệm.",
    "original": {
      "title": "Self-Compassion: An Alternative Conceptualization of a Healthy Attitude Toward Oneself",
      "authors": "Kristin D. Neff",
      "year": "2003",
      "journal": "Self and Identity"
    }
  },
  {
    "id": "sleep-rem-therapy",
    "issue": 12,
    "cat": "nghi-ngoi",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Giấc ngủ REM: “Phòng trị liệu ban đêm” của bộ não con người",
    "excerpt": "Câu nói “thời gian sẽ chữa lành mọi vết thương” hóa ra chỉ đúng một nửa: chính thời gian nằm trong giấc ngủ mơ mới là thứ âm thầm tháo gỡ lớp gai cảm xúc ra khỏi ký ức đau buồn. Trong pha ngủ REM, bộ não tái chiếu những trải nghiệm khó chịu trong một môi trường hóa học gần như không còn chất gây căng thẳng.",
    "original": {
      "title": "REM Sleep Depotentiates Amygdala Activity to Previous Emotional Experiences",
      "authors": "Els van der Helm, Justin Yao, Shubir Dutt, Vikram Rao, Jared M. Saletin & Matthew P. Walker",
      "year": "2011",
      "journal": "Current Biology"
    }
  },
  {
    "id": "nostalgia-warmth",
    "issue": 13,
    "cat": "cam-xuc",
    "art": "letter",
    "time": "15 phút đọc",
    "title": "Nỗi hoài niệm không chỉ là buồn — nó là “chiếc chăn ấm” của tâm trí",
    "excerpt": "Một mùi mưa trên đất khô, một khúc nhạc cũ vang lên ở quán quen bỗng kéo bạn về mùa hè năm mười tám tuổi. Từng bị xem là một chứng bệnh tâm lý suốt nhiều thế kỷ, hoài niệm ngày nay được khoa học chứng minh là nguồn tài nguyên quý giá giúp xua tan cô đơn và thắp lại ý nghĩa sống.",
    "original": {
      "title": "Nostalgia: Content, Triggers, Functions",
      "authors": "Tim Wildschut, Constantine Sedikides, Jamie Arndt & Clay Routledge",
      "year": "2006",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "third-person-self-talk",
    "issue": 14,
    "cat": "tam-ly",
    "art": "mirror",
    "time": "15 phút đọc",
    "title": "Tự gọi tên mình ở ngôi thứ ba: Mẹo tâm lý nhỏ giúp hạ nhiệt tức thì",
    "excerpt": "Khi bạn thân gặp chuyện rối bời, bạn luôn đưa ra được những lời khuyên bình tĩnh và sáng suốt đến lạ. Nhưng khi chính mình rơi vào đúng hoàn cảnh ấy, đầu óc bỗng rối như tơ vò — trừ phi bạn thử đổi đúng một đại từ xưng hô.",
    "original": {
      "title": "Self-Talk as a Regulatory Mechanism: How You Do It Matters",
      "authors": "Ethan Kross, Emma Bruehlman-Senecal, Jiyoung Park, Aleah Burson, Adrienne Dougherty, Holly Shablack, Ryan Bremner, Jason Moser & Ozlem Ayduk",
      "year": "2014",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "expressive-writing",
    "issue": 15,
    "cat": "noi-tam",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Phương pháp viết giải tỏa của James Pennebaker sau nhiều thập kỷ nghiên cứu",
    "excerpt": "Chuyện gì xảy ra với tâm trí và cả hệ miễn dịch khi bạn dành đúng mười lăm phút mỗi ngày để viết thật lòng về một điều chưa từng kể cùng ai? Hành trình hơn ba mươi năm nghiên cứu của James Pennebaker giải mã sức mạnh kỳ lạ của ngôn từ.",
    "original": {
      "title": "Writing About Emotional Experiences as a Therapeutic Process",
      "authors": "James W. Pennebaker",
      "year": "1997",
      "journal": "Psychological Science"
    }
  },
  {
    "id": "micro-breaks",
    "issue": 16,
    "cat": "nghi-ngoi",
    "art": "tea",
    "time": "15 phút đọc",
    "title": "Nghỉ ngắn vài phút giữa giờ: Nhỏ thôi nhưng cứu được cả buổi chiều",
    "excerpt": "Nhiều người chỉ cho phép mình đứng dậy khi đầu óc đã mụ mị và mắt cay xè sau ba tiếng ngồi lì trước màn hình. Phân tích tổng hợp từ hàng chục thí nghiệm cho thấy những khoảng nghỉ siêu ngắn dưới mười phút có thể nạp lại sinh lực và ngăn sự kiệt quệ âm thầm kéo sụp cả buổi chiều của bạn.",
    "original": {
      "title": "“Give Me a Break!” A Systematic Review and Meta-Analysis on the Efficacy of Micro-Breaks for Increasing Well-Being and Performance",
      "authors": "Patricia Albulescu, Irina Macsinga, Andrei Rusu, Coralia Sulea, Alexandra Bodnaru & Bogdan T. Tulbure",
      "year": "2022",
      "journal": "PLOS ONE"
    }
  },
  {
    "id": "awe-small-self",
    "issue": 17,
    "cat": "cam-xuc",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Cảm giác choáng ngợp trước cái đẹp (Awe): Khi cái tôi nhỏ lại và lòng rộng ra",
    "excerpt": "Có những khoảnh khắc ngước nhìn bầu trời đầy sao, đứng dưới tán cây cổ thụ cao vút hay nghe một bản giao hưởng dâng trào, ta bỗng thấy mọi lo toan thường ngày thu nhỏ lại chỉ bằng hạt cát. Tâm lý học gọi cảm xúc hiếm quý đó là Awe — sự choáng ngợp đầy kính ngưỡng.",
    "original": {
      "title": "Awe, the Small Self, and Prosocial Behavior",
      "authors": "Paul K. Piff, Pia Dietze, Matthew Feinberg, Daniel M. Stancato & Dacher Keltner",
      "year": "2015",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "peak-end-rule",
    "issue": 18,
    "cat": "tam-ly",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Quy tắc Đỉnh – Cuối: Bộ não chấm điểm cả một ngày như thế nào?",
    "excerpt": "Một chuyến du lịch năm ngày trời nắng đẹp có thể bị bạn nhớ như một kỷ niệm tệ chỉ vì hai tiếng trễ chuyến bay lúc về. Ngược lại, một ngày làm việc mệt nhoài bỗng trở nên ấm áp lạ thường nhờ mười phút cuối ngày thật êm.",
    "original": {
      "title": "When More Pain Is Preferred to Less: Adding a Better End",
      "authors": "Daniel Kahneman, Barbara L. Fredrickson, Charles A. Schreiber & Donald A. Redelmeier",
      "year": "1993",
      "journal": "Psychological Science"
    }
  },
  {
    "id": "solitude-positive",
    "issue": 19,
    "cat": "noi-tam",
    "art": "tea",
    "time": "15 phút đọc",
    "title": "Ở một mình mà không cô đơn: Khi tĩnh lặng trở thành nơi sạc pin nội tâm",
    "excerpt": "Trong một thế giới luôn kết nối từng giây, mười lăm phút ngồi yên không điện thoại đôi khi lại khiến ta bồn chồn hơn cả lúc bận rộn. Nghiên cứu của Thuy-vy Nguyen, Richard Ryan và Edward Deci cho thấy tĩnh lặng có khả năng làm dịu cảm xúc mạnh mẽ đến bất ngờ.",
    "original": {
      "title": "Solitude as an Approach to Affective Self-Regulation",
      "authors": "Thuy-vy T. Nguyen, Richard M. Ryan & Edward L. Deci",
      "year": "2018",
      "journal": "Personality and Social Psychology Bulletin"
    }
  },
  {
    "id": "bedtime-procrastination",
    "issue": 20,
    "cat": "nghi-ngoi",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Trì hoãn giờ ngủ: Vì sao mắt đã ríu lại mà ta vẫn chưa chịu tắt đèn?",
    "excerpt": "Đồng hồ đã điểm nửa đêm, mí mắt nặng trĩu và bạn thừa biết sáng mai mình sẽ hối hận, nhưng ngón tay vẫn cứ lướt thêm một video nữa. Hiện tượng tưởng như vô lý này có hẳn một tên gọi khoa học: trì hoãn giờ ngủ — khi đêm khuya trở thành khoảng không gian tự do duy nhất còn sót lại trong ngày.",
    "original": {
      "title": "Bedtime Procrastination: Introducing a New Area of Procrastination",
      "authors": "Floor M. Kroese, Denise T. D. De Ridder, Catharine Evers & Marieke A. Adriaanse",
      "year": "2014",
      "journal": "Frontiers in Psychology"
    }
  },
  {
    "id": "shame-vs-guilt",
    "issue": 21,
    "cat": "cam-xuc",
    "art": "mirror",
    "time": "15 phút đọc",
    "title": "Cảm giác có lỗi và cảm giác xấu hổ: Một bên giúp sửa sai, một bên làm ta thu mình",
    "excerpt": "Khi lỡ làm sai một việc hay lỡ lời làm tổn thương ai đó, lòng ta thường nặng trĩu. Nhưng trong tâm lý học đạo đức, ranh giới giữa câu “mình đã làm một việc sai” và câu “mình là một kẻ tệ hại” lại dẫn tới hai ngã rẽ hoàn toàn khác biệt cho sự trưởng thành.",
    "original": {
      "title": "Moral Emotions and Moral Behavior",
      "authors": "June Price Tangney, Jeff Stuewig & Debra J. Mashek",
      "year": "2007",
      "journal": "Annual Review of Psychology"
    }
  },
  {
    "id": "negativity-bias",
    "issue": 22,
    "cat": "tam-ly",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Vì sao một lời chê ở lại trong đầu lâu gấp nhiều lần lời khen?",
    "excerpt": "Bạn nhận được chín lời khen chân thành và một câu góp ý hơi sắc cạnh. Vậy mà đến nửa đêm, chín lời khen kia đã trôi đi đâu mất, chỉ còn duy nhất câu chê ấy cứ lặp đi lặp lại trong đầu như một chiếc đĩa xước.",
    "original": {
      "title": "Bad Is Stronger Than Good",
      "authors": "Roy F. Baumeister, Ellen Bratslavsky, Catrin Finkenauer & Kathleen D. Vohs",
      "year": "2001",
      "journal": "Review of General Psychology"
    }
  },
  {
    "id": "values-affirmation",
    "issue": 23,
    "cat": "noi-tam",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Tự khẳng định giá trị sống: Chiếc neo vững vàng trước áp lực và chỉ trích",
    "excerpt": "Một lời góp ý thẳng thắn hay một kỳ thi thất bại đôi khi làm ta lung lay cả tuần lễ. Nghiên cứu của Geoffrey Cohen và David Sherman chỉ ra một cách đơn giản để giữ tâm thế vững vàng mà không cần xù lông phòng vệ: quay về với những giá trị cốt lõi của chính mình.",
    "original": {
      "title": "The Psychology of Change: Self-Affirmation and Social Psychological Intervention",
      "authors": "Geoffrey L. Cohen & David K. Sherman",
      "year": "2014",
      "journal": "Annual Review of Psychology"
    }
  },
  {
    "id": "habit-formation-66",
    "issue": 24,
    "cat": "nghi-ngoi",
    "art": "clock",
    "time": "15 phút đọc",
    "title": "Mất bao lâu để hình thành một thói quen mới — và vì sao bỏ lỡ 1 ngày không sao cả?",
    "excerpt": "Con số “21 ngày tạo thành thói quen” từng khiến bao người thất vọng vì đến ngày thứ 22 họ vẫn phải đấu tranh tư tưởng để xỏ giày chạy bộ. Nghiên cứu theo dõi đời thực tại Đại học College London cho thấy hành trình này thực tế dài hơn nhiều — nhưng lại bao dung hơn ta tưởng rất nhiều.",
    "original": {
      "title": "How Are Habits Formed: Modelling Habit Formation in the Real World",
      "authors": "Phillippa Lally, Cornelia H. M. van Jaarsveld, Henry W. W. Potts & Jane Wardle",
      "year": "2010",
      "journal": "European Journal of Social Psychology"
    }
  },
  {
    "id": "emotional-contagion",
    "issue": 25,
    "cat": "cam-xuc",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Lây lan cảm xúc: Vì sao ở cạnh ai đó vài phút bạn bỗng thấy nặng lòng?",
    "excerpt": "Có những buổi sáng bạn đang rất bình yên, chỉ ngồi cạnh một đồng nghiệp đang bực dọc hay đọc vài dòng tin tức căng thẳng mà chưa đầy mười phút sau, vai bạn đã cứng đờ và lòng nặng trĩu. Bạn không hề nhạy cảm quá mức — đó là cơ chế lây lan cảm xúc có thật của bộ não.",
    "original": {
      "title": "Emotional Contagion",
      "authors": "Elaine Hatfield, John T. Cacioppo & Richard L. Rapson",
      "year": "1993",
      "journal": "Current Directions in Psychological Science"
    }
  },
  {
    "id": "impostor-phenomenon",
    "issue": 26,
    "cat": "tam-ly",
    "art": "mirror",
    "time": "15 phút đọc",
    "title": "Hội chứng kẻ mạo danh: Vì sao người làm tốt vẫn hay sợ mình “ăn may”?",
    "excerpt": "Bạn vừa hoàn thành dự án xuất sắc, nhận lời khen từ mọi người, nhưng thay vì nhẹ nhõm, một giọng nói nhỏ trong đầu lại thì thầm: “Lần này chỉ là gặp may thôi, sớm muộn gì họ cũng phát hiện ra mình không giỏi như họ tưởng.”",
    "original": {
      "title": "The Impostor Phenomenon in High Achieving Women: Dynamics and Therapeutic Intervention",
      "authors": "Pauline Rose Clance & Suzanne Ament Imes",
      "year": "1978",
      "journal": "Psychotherapy: Theory, Research & Practice"
    }
  },
  {
    "id": "narrative-identity",
    "issue": 27,
    "cat": "noi-tam",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Bản sắc tự sự: Nhật ký giúp bạn trở thành tác giả, không chỉ là nhân vật",
    "excerpt": "Cùng một biến cố đã đi qua, có người nhìn lại và thấy đời mình rẽ sang ngõ cụt, có người lại thấy đó là chương sách khiến họ trưởng thành sâu sắc hơn. Nghiên cứu về bản sắc tự sự của Dan McAdams và Kate McLean lý giải cách câu chuyện bạn tự kể định hình chính con người bạn.",
    "original": {
      "title": "Narrative Identity",
      "authors": "Dan P. McAdams & Kate C. McLean",
      "year": "2013",
      "journal": "Current Directions in Psychological Science"
    }
  },
  {
    "id": "attention-restoration",
    "issue": 28,
    "cat": "nghi-ngoi",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Thuyết phục hồi chú ý: Vì sao lướt điện thoại lúc nghỉ lại khiến đầu óc mệt thêm?",
    "excerpt": "Bạn rời bàn làm việc để giải lao mười lăm phút bằng cách lướt mạng xã hội, nhưng khi đặt điện thoại xuống, đầu óc lại càng nặng nề và khó quay về công việc hơn. Thuyết Phục hồi Chú ý của Stephen Kaplan giải thích vì sao một số hoạt động nghỉ ngơi lại âm thầm tiêu tốn đúng loại năng lượng mà bạn đang cần sạc lại.",
    "original": {
      "title": "The Restorative Benefits of Nature: Toward an Integrative Framework",
      "authors": "Stephen Kaplan",
      "year": "1995",
      "journal": "Journal of Environmental Psychology"
    }
  },
  {
    "id": "suppression-cost",
    "issue": 29,
    "cat": "cam-xuc",
    "art": "mirror",
    "time": "15 phút đọc",
    "title": "Cái giá thầm lặng của việc “nuốt ngược cảm xúc vào trong”",
    "excerpt": "Nhiều người tự hào vì mình giữ được vẻ mặt điềm tĩnh trong mọi tình huống, không bao giờ để lộ nỗi buồn hay cơn giận ra ngoài. Nhưng khoa học thần kinh và tim mạch cho thấy khi bạn cố đè nén biểu cảm, cơn bão bên trong chẳng hề tan biến — nó chỉ âm thầm dội ngược vào cơ thể và làm xa cách những người quanh bạn.",
    "original": {
      "title": "Individual Differences in Two Emotion Regulation Processes: Implications for Affect, Relationships, and Well-Being",
      "authors": "James J. Gross & Oliver P. John",
      "year": "2003",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "hedonic-adaptation",
    "issue": 30,
    "cat": "tam-ly",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Thích nghi khoái lạc: Vì sao niềm vui mua món đồ mơ ước chóng qua hơn trải nghiệm?",
    "excerpt": "Bạn mong ngóng suốt nhiều tháng để rước về chiếc điện thoại mới hay đôi giày yêu thích. Tuần đầu tiên, mỗi lần nhìn thấy nó lòng lại rộn ràng; nhưng chỉ một tháng sau, nó nằm yên trên bàn như mọi vật dụng bình thường khác.",
    "original": {
      "title": "To Do or to Have? That Is the Question",
      "authors": "Leaf Van Boven & Thomas Gilovich",
      "year": "2003",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "self-determination",
    "issue": 31,
    "cat": "noi-tam",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Ba nhu cầu tâm lý nền tảng để thấy một ngày thực sự có ý nghĩa",
    "excerpt": "Có những ngày ta làm xong đủ mọi đầu việc nhưng tối về vẫn thấy rỗng tuếch, lại có những ngày rất bình dị nhưng lòng đầy ắp sức sống. Lý thuyết Tự quyết của Richard Ryan và Edward Deci chỉ ra đúng ba dưỡng chất tâm lý quyết định sự khác biệt ấy.",
    "original": {
      "title": "Self-Determination Theory and the Facilitation of Intrinsic Motivation, Social Development, and Well-Being",
      "authors": "Richard M. Ryan & Edward L. Deci",
      "year": "2000",
      "journal": "American Psychologist"
    }
  },
  {
    "id": "implementation-intentions",
    "issue": 32,
    "cat": "nghi-ngoi",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Kế hoạch “Nếu… thì…”: Công cụ đơn giản giúp biến ý định thành hành động",
    "excerpt": "Rất nhiều dự định tốt đẹp như “tuần này mình sẽ tập thể dục” hay “tối nay mình sẽ viết nhật ký” rơi vào im lặng không phải vì ta thiếu động lực, mà vì chúng quá mơ hồ khi đối diện với đời thực bận rộn. Một câu kế hoạch ngắn theo cấu trúc “Nếu gặp tình huống X, thì tôi sẽ làm hành động Y” có thể giúp bộ não phản xạ tự động mà không cần tranh đấu bằng ý chí.",
    "original": {
      "title": "Implementation Intentions: Strong Effects of Simple Plans",
      "authors": "Peter M. Gollwitzer",
      "year": "1999",
      "journal": "American Psychologist"
    }
  },
  {
    "id": "broaden-and-build",
    "issue": 33,
    "cat": "cam-xuc",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Thuyết Mở rộng và Xây dựng: Niềm vui nhẹ nhàng giúp bộ não sáng tạo và bền bỉ ra sao?",
    "excerpt": "Ta thường nghĩ niềm vui, sự thanh thản hay lòng biết ơn chỉ là phần thưởng xa xỉ sau khi đã làm xong việc. Nhưng thuyết Mở rộng và Xây dựng chứng minh những cảm xúc tích cực dịu nhẹ chính là công cụ giúp mở toang tầm nhìn nhận thức và xây dựng nguồn nội lực bền bỉ cho tương lai.",
    "original": {
      "title": "The Role of Positive Emotions in Positive Psychology: The Broaden-and-Build Theory of Positive Emotions",
      "authors": "Barbara L. Fredrickson",
      "year": "2001",
      "journal": "American Psychologist"
    }
  },
  {
    "id": "rumination-trap",
    "issue": 34,
    "cat": "tam-ly",
    "art": "clock",
    "time": "15 phút đọc",
    "title": "Phân biệt “suy ngẫm” và “nhai đi nhai lại”: Khác nhau ở đúng một hướng đi",
    "excerpt": "Bạn ngồi hàng giờ nghĩ về một chuyện cũ không vui, tự nhủ mình đang cố phân tích để tìm ra bài học. Nhưng càng nghĩ, lòng lại càng nặng, năng lượng càng cạn, và mọi cánh cửa giải pháp dường như khép chặt hơn trước.",
    "original": {
      "title": "Rethinking Rumination",
      "authors": "Susan Nolen-Hoeksema, Blair E. Wisco & Sonja Lyubomirsky",
      "year": "2008",
      "journal": "Perspectives on Psychological Science"
    }
  },
  {
    "id": "meaning-vs-happiness",
    "issue": 35,
    "cat": "noi-tam",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Sống vui và sống có ý nghĩa: Hai mảnh ghép khác nhau nhưng nâng đỡ nhau",
    "excerpt": "Có những giai đoạn rất bận rộn, lo lắng và mệt mỏi — như nuôi một đứa con nhỏ hay theo đuổi một dự án tâm huyết — khiến ta không hẳn lúc nào cũng thấy vui, nhưng sâu bên trong lại ngập tràn ý nghĩa. Nghiên cứu của Roy Baumeister và cộng sự giải mã ranh giới tinh tế giữa hai trạng thái này.",
    "original": {
      "title": "Some Key Differences Between a Happy Life and a Meaningful Life",
      "authors": "Roy F. Baumeister, Kathleen D. Vohs, Jennifer L. Aaker & Emily N. Garbinsky",
      "year": "2013",
      "journal": "The Journal of Positive Psychology"
    }
  },
  {
    "id": "mind-wandering-boredom",
    "issue": 36,
    "cat": "nghi-ngoi",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Lợi ích bị lãng quên của việc “chẳng làm gì cả” và để tâm trí lang thang",
    "excerpt": "Ngày nay, chỉ cần chờ thang máy hai mươi giây hay xếp hàng mua cà phê hai phút, bàn tay ta lập tức rút điện thoại ra để lấp kín sự buồn chán. Nhưng chính những khoảng trống tẻ nhạt bị ta xóa sổ ấy lại là lúc bộ não kích hoạt mạng lưới mặc định, âm thầm kết nối những ý tưởng bất ngờ nhất.",
    "original": {
      "title": "Inspired by Distraction: Mind Wandering Facilitates Creative Incubation",
      "authors": "Benjamin Baird, Jonathan Smallwood, Michael D. Mrazek, Julia W. Y. Kam, Michael S. Franklin & Jonathan W. Schooler",
      "year": "2012",
      "journal": "Psychological Science"
    }
  },
  {
    "id": "tend-and-befriend",
    "issue": 37,
    "cat": "cam-xuc",
    "art": "letter",
    "time": "15 phút đọc",
    "title": "Khi căng thẳng, kết nối dịu dàng giúp hồi phục nhanh hơn gồng mình chịu đựng",
    "excerpt": "Suốt gần một thế kỷ, sách giáo khoa tâm lý chỉ nói về một phản ứng duy nhất trước áp lực: chiến đấu hoặc bỏ chạy. Nhưng nghiên cứu sinh học hành vi hiện đại đã phát hiện một bản năng thứ ba đầy nhân văn — chăm sóc và kết bạn — thứ giúp hệ thần kinh dịu lại nhanh hơn hẳn việc tự gồng mình một mình.",
    "original": {
      "title": "Biobehavioral Responses to Stress in Females: Tend-and-Befriend, Not Fight-or-Flight",
      "authors": "Shelley E. Taylor, Laura Cousino Klein, Brian P. Lewis, Tara L. Gruenewald, Regan A. R. Gurung & John A. Updegraff",
      "year": "2000",
      "journal": "Psychological Review"
    }
  },
  {
    "id": "ironic-process",
    "issue": 38,
    "cat": "tam-ly",
    "art": "stars",
    "time": "15 phút đọc",
    "title": "Nghịch lý “đừng nghĩ tới con gấu trắng”: Càng cố quên, não càng nhớ",
    "excerpt": "Hãy thử nhắm mắt lại trong mười giây và tuyệt đối đừng nghĩ đến một con gấu trắng lông xù. Gần như ngay lập tức, hình ảnh con gấu trắng ấy lại hiện lên rõ mồn một — và đó cũng chính là lý do những nỗi lo càng bị xua đuổi lại càng bám riết.",
    "original": {
      "title": "Paradoxical Effects of Thought Suppression",
      "authors": "Daniel M. Wegner, David J. Schneider, Samuel R. Carter & Teri L. White",
      "year": "1987",
      "journal": "Journal of Personality and Social Psychology"
    }
  },
  {
    "id": "psychological-flexibility",
    "issue": 39,
    "cat": "noi-tam",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Sự linh hoạt tâm lý: Chấp nhận điều khó chịu để tiếp tục đi về phía điều quan trọng",
    "excerpt": "Ta thường nghĩ người khỏe mạnh về tinh thần là người luôn giữ được tâm trạng bình ổn và ít lo âu. Công trình tổng quan của Todd Kashdan và Jonathan Rottenberg cho thấy dấu hiệu thật sự của sức khỏe tâm lý không phải là không có cảm xúc khó chịu, mà là độ linh hoạt khi bước đi cùng chúng.",
    "original": {
      "title": "Psychological Flexibility as a Fundamental Aspect of Health",
      "authors": "Todd B. Kashdan & Jonathan Rottenberg",
      "year": "2010",
      "journal": "Clinical Psychology Review"
    }
  },
  {
    "id": "walking-creativity",
    "issue": 40,
    "cat": "nghi-ngoi",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Đi bộ 10 phút giúp ý tưởng chảy tự nhiên hơn ngồi im trước bàn làm việc",
    "excerpt": "Mỗi khi gặp bài toán hóc búa, ta thường có thói quen ngồi ghì chặt xuống ghế và nhìn chằm chằm vào màn hình trống trơn suốt hàng giờ. Nhưng bốn thí nghiệm kinh điển tại Đại học Stanford chứng minh rằng chỉ cần đứng dậy bước đi thong thả — kể cả đi trong nhà — dòng chảy ý tưởng mới có thể tăng vọt tới 60%.",
    "original": {
      "title": "Give Your Ideas Some Legs: The Positive Effect of Walking on Creative Thinking",
      "authors": "Marily Oppezzo & Daniel L. Schwartz",
      "year": "2014",
      "journal": "Journal of Experimental Psychology: Learning, Memory, and Cognition"
    }
  },
  {
    "id": "envy-as-signal",
    "issue": 41,
    "cat": "cam-xuc",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Ghen tị lành mạnh và ghen tị bào mòn: Đọc đúng tín hiệu của sự chạnh lòng",
    "excerpt": "Thấy một người bạn cũ đạt được đúng điều mình hằng ao ước, lòng bạn bỗng nhói lên một cảm giác chạnh lòng khó gọi tên, rồi ngay lập tức bạn thấy xấu hổ vì nghĩ mình thật nhỏ nhen. Nhưng khoa học cảm xúc chỉ ra rằng ghen tị có hai khuôn mặt rất khác nhau — và nếu đọc đúng, nó là tấm bản đồ chỉ thẳng vào ước mơ thật sự của bạn.",
    "original": {
      "title": "Leveling Up and Down: The Experiences of Benign and Malicious Envy",
      "authors": "Niels van de Ven, Marcel Zeelenberg & Rik Pieters",
      "year": "2009",
      "journal": "Emotion"
    }
  },
  {
    "id": "growth-mindset",
    "issue": 42,
    "cat": "tam-ly",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Tư duy phát triển: Sức mạnh của một chữ “chưa” trong những ngày làm chưa tốt",
    "excerpt": "Có những ngày bạn thử làm một việc mới, vấp ngã vài lần rồi vội kết luận: “Chắc mình không có khiếu làm cái này đâu.” Chỉ thêm đúng một chữ “chưa” vào cuối câu ấy thôi, cả một cánh cửa đang khép bỗng mở ra một lối đi hoàn toàn khác.",
    "original": {
      "title": "A Social-Cognitive Approach to Motivation and Personality",
      "authors": "Carol S. Dweck & Ellen L. Leggett",
      "year": "1988",
      "journal": "Psychological Review"
    }
  },
  {
    "id": "best-possible-self",
    "issue": 43,
    "cat": "noi-tam",
    "art": "letter",
    "time": "15 phút đọc",
    "title": "Bài tập “Phiên bản tốt đẹp nhất của mình”: Viết về tương lai để nuôi hy vọng thực tế",
    "excerpt": "Nếu phương pháp viết giải tỏa chạm vào những vết thương cũ để chữa lành, thì bài tập viết về “phiên bản tốt đẹp nhất của mình” của Laura King lại mở một cánh cửa về phía trước — mang lại lợi ích sức khỏe tương đương mà không cần phải mở lại nỗi đau.",
    "original": {
      "title": "The Health Benefits of Writing About Life Goals",
      "authors": "Laura A. King",
      "year": "2001",
      "journal": "Personality and Social Psychology Bulletin"
    }
  },
  {
    "id": "flow-state",
    "issue": 44,
    "cat": "nghi-ngoi",
    "art": "orbs",
    "time": "15 phút đọc",
    "title": "Trạng thái dòng chảy (Flow): Khi ta tập trung sâu đến mức quên cả thời gian",
    "excerpt": "Có những lúc bạn mải mê nấu một bữa ăn, vẽ một bức tranh, sửa một đoạn code hay viết những dòng nhật ký đến mức ngẩng lên thì hai tiếng đã trôi qua như một cái chớp mắt — lòng không lo âu, không so sánh, chỉ còn sự trọn vẹn êm ái. Tâm lý học tích cực gọi đó là trạng thái Dòng chảy (Flow).",
    "original": {
      "title": "The Concept of Flow",
      "authors": "Jeanne Nakamura & Mihaly Csikszentmihalyi",
      "year": "2002",
      "journal": "Handbook of Positive Psychology (Oxford University Press)"
    }
  },
  {
    "id": "grief-dual-process",
    "issue": 45,
    "cat": "cam-xuc",
    "art": "leaf",
    "time": "15 phút đọc",
    "title": "Mô hình xử lý kép của nỗi mất mát: Vì sao ta vừa nhớ thương vừa tiếp tục sống?",
    "excerpt": "Nhiều người từng trải qua mất mát lớn mang trong lòng một nỗi áy náy thầm kín: khi đang đau buồn mà lỡ bật cười trước một câu chuyện vui, họ sợ mình đang quên người đã khuất; còn khi đột ngột khóc lại sau nhiều tháng tưởng đã ổn, họ sợ mình đang yếu đuối đi. Khoa học về nỗi đau thương mang đến một câu trả lời vô cùng dịu dàng.",
    "original": {
      "title": "The Dual Process Model of Coping with Bereavement: Rationale and Description",
      "authors": "Margaret Stroebe & Henk Schut",
      "year": "1999",
      "journal": "Death Studies"
    }
  },
  {
    "id": "social-comparison",
    "issue": 46,
    "cat": "tam-ly",
    "art": "mirror",
    "time": "15 phút đọc",
    "title": "Thuyết so sánh xã hội: Khi ta đem hậu trường của mình so với sân khấu người khác",
    "excerpt": "Buổi sáng của bạn vốn đang rất bình yên cho đến khi bạn lướt qua tin một người bạn cũ mua nhà mới, đồng nghiệp nhận giải thưởng, hay ai đó khoe kỳ nghỉ trong mơ. Chỉ trong ba mươi giây, cuộc sống đủ đầy của bạn bỗng có cảm giác như thiếu mất điều gì đó.",
    "original": {
      "title": "A Theory of Social Comparison Processes",
      "authors": "Leon Festinger",
      "year": "1954",
      "journal": "Human Relations"
    }
  },
  {
    "id": "self-distancing",
    "issue": 47,
    "cat": "noi-tam",
    "art": "mirror",
    "time": "15 phút đọc",
    "title": "Lùi lại một bước để nhìn nỗi đau cũ: Góc nhìn người quan sát giúp chữa lành ra sao?",
    "excerpt": "Tại sao có những lúc càng cố suy nghĩ kỹ về một chuyện buồn cũ, ta lại càng thấy tức ngực và đau lại như mới vừa xảy ra? Nghiên cứu của Ethan Kross và Ozlem Ayduk chỉ ra bí mật nằm ở chỗ bạn đang đứng ở góc nhìn nào khi hồi tưởng.",
    "original": {
      "title": "Making Meaning Out of Negative Experiences by Self-Distancing",
      "authors": "Ethan Kross & Ozlem Ayduk",
      "year": "2011",
      "journal": "Current Directions in Psychological Science"
    }
  },
  {
    "id": "sleep-writing-todo",
    "issue": 48,
    "cat": "nghi-ngoi",
    "art": "notes",
    "time": "15 phút đọc",
    "title": "Viết danh sách việc ngày mai trước khi ngủ giúp vào giấc nhanh hơn đáng kể",
    "excerpt": "Nằm xuống giường tắt đèn nhưng đầu óc cứ lặp đi lặp lại danh sách việc cần làm ngày mai như một chiếc băng cát-xét bị kẹt? Một nghiên cứu đo đa ký giấc ngủ tại Đại học Baylor chỉ ra rằng chỉ cần dành đúng năm phút viết danh sách việc cần làm ra giấy trước khi lên giường, bạn có thể chìm vào giấc ngủ nhanh hơn rõ rệt.",
    "original": {
      "title": "The Effects of Bedtime Writing on Difficulty Falling Asleep: A Polysomnographic Study Comparing To-Do Lists and Completed Activity Lists",
      "authors": "Michael K. Scullin, Madison L. Krueger, Hannah K. Ballard, Natalya Pruett & Donald L. Bliwise",
      "year": "2018",
      "journal": "Journal of Experimental Psychology: General"
    }
  },
  {
    "id": "emotional-reappraisal-anxiety",
    "issue": 49,
    "cat": "cam-xuc",
    "art": "clock",
    "time": "15 phút đọc",
    "title": "Biến “mình đang lo quá” thành “mình đang hào hứng”: Mẹo tái định khung cảm xúc",
    "excerpt": "Trước giờ thuyết trình, phỏng vấn hay một cuộc trò chuyện quan trọng, ai cũng khuyên ta “bình tĩnh lại đi”, nhưng càng nhủ mình phải bình tĩnh, tim lại càng đập thình thịch. Nghiên cứu từ Đại học Harvard chỉ ra một cú chuyển hướng bất ngờ: thay vì cố hạ nhịp tim xuống, hãy gọi tên đúng nguồn năng lượng đó là sự hào hứng.",
    "original": {
      "title": "Get Excited: Reappraising Pre-Performance Anxiety as Excitement",
      "authors": "Alison Wood Brooks",
      "year": "2014",
      "journal": "Journal of Experimental Psychology: General"
    }
  },
  {
    "id": "impact-bias",
    "issue": 50,
    "cat": "tam-ly",
    "art": "clock",
    "time": "15 phút đọc",
    "title": "Thiên kiến tác động: Vì sao ta thường đánh giá quá cao nỗi buồn tương lai?",
    "excerpt": "Trước một cuộc chia tay, một kỳ thi có nguy cơ trượt hay một thay đổi lớn, ta thường hình dung mình sẽ suy sụp suốt nhiều tháng trời không gượng dậy nổi. Thế nhưng khi biến cố thật sự đi qua, con người lại hồi phục nhanh hơn mình từng tưởng rất nhiều.",
    "original": {
      "title": "Affective Forecasting: Knowing What to Want",
      "authors": "Timothy D. Wilson & Daniel T. Gilbert",
      "year": "2005",
      "journal": "Current Directions in Psychological Science"
    }
  }
]

export const GAZETTE_INDEX = RAW_INDEX.map(enrichMeta)

// Chọn bài trang nhất xoay vòng theo ngày trong năm (giờ Hà Nội) để mỗi ngày 1 số báo mới.
export function getFeaturedArticle(today) {
  const dayOfYear = getDayOfYear(today)
  return GAZETTE_INDEX[(dayOfYear - 1) % GAZETTE_INDEX.length] ?? GAZETTE_INDEX[0]
}

const LOADERS = {
  'cam-xuc': () => import('./gazette/camXuc.js').then((m) => m.CAM_XUC_ARTICLES),
  'tam-ly': () => import('./gazette/tamLy.js').then((m) => m.TAM_LY_ARTICLES),
  'noi-tam': () => import('./gazette/noiTam.js').then((m) => m.NOI_TAM_ARTICLES),
  'nghi-ngoi': () => import('./gazette/nghiNgoi.js').then((m) => m.NGHI_NGOI_ARTICLES),
}

const categoryCache = new Map()
const inFlightLoads = new Map()

// Nạp 1 chuyên mục (chống tải trùng khi nhiều chỗ gọi cùng lúc).
export function prefetchCategory(cat) {
  if (!cat || categoryCache.has(cat)) return Promise.resolve(categoryCache.get(cat) ?? null)
  if (inFlightLoads.has(cat)) return inFlightLoads.get(cat)
  const loader = LOADERS[cat]
  if (!loader) return Promise.resolve(null)
  const promise = loader()
    .then((raw) => {
      const enriched = raw.map(enrichMeta)
      categoryCache.set(cat, enriched)
      return enriched
    })
    .finally(() => {
      inFlightLoads.delete(cat)
    })
  inFlightLoads.set(cat, promise)
  return promise
}

// Tải ngầm sẵn cả 4 chuyên mục ở lúc rảnh để bấm bìa nào cũng mở tức thì 0ms.
export function prefetchAllGazetteCategories(priorityCat) {
  const allCats = Object.keys(LOADERS)
  const ordered = priorityCat ? [priorityCat, ...allCats.filter((c) => c !== priorityCat)] : allCats
  const schedule =
    typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function'
      ? (fn) => window.requestIdleCallback(fn, { timeout: 1200 })
      : (fn) => setTimeout(fn, 120)

  // Ưu tiên nạp ngay chuyên mục trang nhất, 3 chuyên mục còn lại nạp nối tiếp lúc rảnh.
  const [first, ...rest] = ordered
  if (first) prefetchCategory(first).catch(() => {})
  schedule(() => {
    rest.forEach((cat) => {
      prefetchCategory(cat).catch(() => {})
    })
  })
}

// Lấy bài báo đồng bộ nếu chuyên mục đã nạp sẵn (tránh nháy trạng thái "Đang mở số báo...").
export function getCachedGazetteArticle(id) {
  if (!id) return null
  const meta = GAZETTE_INDEX.find((item) => item.id === id)
  if (!meta) return null
  const list = categoryCache.get(meta.cat)
  return list?.find((item) => item.id === id) ?? null
}

// Nạp động toàn văn 15 phút đọc của 1 bài báo theo id, có lưu tạm theo phân loại.
export async function loadGazetteArticle(id) {
  const meta = GAZETTE_INDEX.find((item) => item.id === id)
  if (!meta) return null
  const list = await prefetchCategory(meta.cat)
  return list?.find((item) => item.id === id) ?? null
}
