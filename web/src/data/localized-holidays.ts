import type { LegendLabels, StatLabels } from '@/components/HolidayParts';
import { countries, HOLIDAY_YEARS, holidayPath, viewsFor, type Country, type HolidayView, type SchoolPeriod } from '@/data/holidays';

type LocaleCopy = {
  slug: string;
  language: string;
  openGraph: string;
  languageLabel: string;
  languageControl: string;
  navigation: Record<HolidayView, string>;
  calendar: string;
  public: string;
  school: string;
  download: string;
  iphone: string;
  provisional: string;
  schoolNote: string;
  longWeekends: string;
  weekendNote?: string;
  governmentOnly: string;
  table: [holiday: string, date: string, start: string, end: string, region: string];
  periodNames?: Record<string, string>; // school periods by key
  breakName?: (period: SchoolPeriod) => string | undefined; // for data whose breaks have no key
  holidayNames?: Record<string, string>; // by English name, where the data's own name won't do
  schoolStart?: string; // South Korea: the first day of the school year
  // The rest is the English page's own wording, so a translated page matches it part for part.
  stats: StatLabels;
  legend: LegendLabels;
  promo: [heading: string, body: string];
  downloads: string; // {n} is the count
  free: string;
  daysOff: string; // {n} is the number of days
  disclaimer: string;
  others: string; // {year} or {buddhist}, as in the titles
  regionNames?: Record<string, string>; // states or provinces in this language
};

const month = (p: SchoolPeriod) => Number(p.start.slice(5, 7));

// The app's own Simplified Chinese names (its values-zh-rCN strings) for the school periods.
const ZH_BREAKS: Record<string, string> = {
  easter_break: '复活节假期', lunar_new_year_break: '农历新年假期', summer_break: '暑假', winter_break: '寒假',
  autumn_break: '秋假', spring_break: '春假', libur_akhir_tahun: '年终假期', libur_idul_fitri: '开斋节假期',
  libur_semester_ganjil: '上学期假期', semester_1: '第一学期开学',
};
// The app data calls both days of Chinese New Year 农历新年, so the second one gets its own name.
const ZH_HOLIDAYS = { 'Chinese New Year · Day 2': '农历新年初二' };

const locales: Partial<Record<string, LocaleCopy>> = {
  my: {
    slug: 'ms', language: 'ms-MY', openGraph: 'ms_MY', languageLabel: 'Bahasa Melayu',
    languageControl: 'Bahasa kalendar', navigation: { calendar: 'Kalendar', public: 'Cuti umum', school: 'Cuti sekolah' },
    calendar: 'Kalendar Malaysia {year} dengan Cuti Umum',
    public: 'Cuti Umum Malaysia {year} Mengikut Negeri',
    school: 'Cuti Sekolah Malaysia {year} dan Kalendar Akademik',
    download: 'Muat turun Kalendar Malaysia percuma',
    iphone: 'Pada iPhone, muat turun Lunar Calendar & Holidays dan pilih Malaysia.',
    provisional: 'Sesetengah tarikh masih anggaran dan tertakluk pada pengumuman rasmi.',
    schoolNote: 'Tarikh dalam jadual adalah untuk Kumpulan B. Semak kalendar KPM dan sekolah anda untuk jadual Kumpulan A dan cuti perayaan.',
    longWeekends: 'Hujung minggu panjang', governmentOnly: 'Pejabat kerajaan sahaja',
    weekendNote: 'Senarai ini berdasarkan hujung minggu Sabtu dan Ahad. Tarikh mungkin berbeza di negeri yang bercuti pada Jumaat dan Sabtu.',
    table: ['Cuti', 'Tarikh', 'Mula', 'Tamat', 'Negeri'],
    holidayNames: { 'Good Friday': 'Jumaat Agung' },
    // The Malay name in the English one: 'Term 1 break (Cuti Penggal 1)'.
    breakName: (p) => countries.find((c) => c.code === 'my')!.breakName(p).match(/\(([^)]+)\)$/)?.[1],
    stats: { publicHolidays: 'Cuti umum', longWeekends: 'Hujung minggu panjang', festivals: 'Perayaan', nationwide: 'Seluruh negara', regional: 'Negeri tertentu', schoolBreaks: 'Cuti sekolah', daysOffSchool: 'Hari cuti sekolah', regions: 'Negeri' },
    legend: ['Cuti umum seluruh negara', 'Cuti umum di negeri tertentu', 'Cuti sekolah', 'Perayaan, bukan hari cuti'],
    promo: ['Semua cuti Malaysia dalam telefon anda', 'Cuti umum, cuti sekolah dan hujung minggu panjang, dengan kalendar lunar dan widget skrin utama. Boleh digunakan tanpa internet dan tanpa pendaftaran.'],
    downloads: '{n} muat turun', free: 'Percuma', daysOff: 'Cuti {n} hari',
    disclaimer: 'Ini bukan laman web kerajaan. Tarikh mengikut pengumuman rasmi yang telah dibuat; pihak berkuasa masih boleh menambah atau mengubah cuti, jadi semak sumber rasmi untuk urusan penting.',
    others: 'Cuti {year} di wilayah lain',
  },
  sg: {
    slug: 'zh-sg', language: 'zh-Hans-SG', openGraph: 'zh_SG', languageLabel: '简体中文',
    languageControl: '日历语言', navigation: { calendar: '日历', public: '公共假期', school: '学校假期' },
    calendar: '{year}年新加坡日历与公共假期',
    public: '{year}年新加坡公共假期与长周末',
    school: '{year}年新加坡学校假期（教育部校历）',
    download: '免费下载新加坡日历',
    iphone: 'iPhone 用户请下载 Lunar Calendar & Holidays，然后选择新加坡。',
    provisional: '部分日期暂定，请以政府或学校公布的日期为准。',
    schoolNote: '以下为中小学学校假期。个别学校活动及额外假期请以学校通知为准。',
    longWeekends: '长周末', governmentOnly: '仅限政府部门',
    table: ['假期', '日期', '开始日期', '结束日期', '地区'],
    holidayNames: ZH_HOLIDAYS,
    breakName: (p) => ({ 3: '三月学校假期', 5: '年中学校假期', 6: '年中学校假期', 9: '九月学校假期', 11: '年终学校假期' } as Record<number, string>)[month(p)],
    stats: { publicHolidays: '公共假期', longWeekends: '长周末', festivals: '节日', nationwide: '全国', regional: '地区', schoolBreaks: '学校假期', daysOffSchool: '学校放假天数', regions: '地区' },
    legend: ['全国公共假期', '部分地区的公共假期', '学校假期', '节日（非假日）'],
    promo: ['新加坡所有假期，尽在手机', '公共假期、学校假期和长周末，还有农历和主屏幕小部件。无需联网，无需注册。'],
    downloads: '{n} 次下载', free: '免费', daysOff: '连休 {n} 天',
    disclaimer: '本网站并非政府网站。日期以已公布的官方信息为准；政府仍可能增加或调整假期，重要事项请查阅官方来源。',
    others: '{year}年其他地区的假期',
  },
  id: {
    slug: 'id', language: 'id-ID', openGraph: 'id_ID', languageLabel: 'Bahasa Indonesia',
    languageControl: 'Bahasa kalender', navigation: { calendar: 'Kalender', public: 'Libur nasional', school: 'Libur sekolah' },
    calendar: 'Kalender Indonesia {year} dan Tanggal Merah',
    public: 'Libur Nasional dan Cuti Bersama Indonesia {year}',
    school: 'Libur Sekolah {year} dan Kalender Pendidikan per Provinsi',
    download: 'Unduh Kalender Indonesia gratis',
    iphone: 'Di iPhone, unduh Lunar Calendar & Holidays lalu pilih Indonesia.',
    provisional: 'Sebagian tanggal masih perkiraan dan dapat berubah setelah pengumuman resmi.',
    schoolNote: 'Jadwal dalam kalender pendidikan dapat berbeda menurut provinsi dan sekolah. Periksa pengumuman dinas pendidikan setempat.',
    longWeekends: 'Libur akhir pekan panjang', governmentOnly: 'Khusus instansi pemerintah',
    table: ['Libur', 'Tanggal', 'Mulai', 'Selesai', 'Provinsi'],
    periodNames: { libur_semester_ganjil: 'Libur semester ganjil', libur_idul_fitri: 'Libur Idulfitri', libur_akhir_tahun: 'Libur akhir tahun pelajaran' },
    stats: { publicHolidays: 'Libur nasional', longWeekends: 'Akhir pekan panjang', festivals: 'Perayaan', nationwide: 'Nasional', regional: 'Daerah', schoolBreaks: 'Libur sekolah', daysOffSchool: 'Hari libur sekolah', regions: 'Provinsi' },
    legend: ['Libur nasional', 'Libur di daerah tertentu', 'Libur sekolah', 'Perayaan, bukan hari libur'],
    promo: ['Semua hari libur Indonesia di ponsel Anda', 'Libur nasional, libur sekolah, dan akhir pekan panjang, lengkap dengan kalender Imlek dan widget layar utama. Bisa dipakai offline, tanpa daftar akun.'],
    downloads: '{n} unduhan', free: 'Gratis', daysOff: 'Libur {n} hari',
    disclaimer: 'Ini bukan situs web pemerintah. Tanggal mengikuti pengumuman resmi yang sudah ada; pemerintah masih dapat menambah atau menggeser hari libur, jadi periksa sumber resmi untuk hal penting.',
    others: 'Hari libur {year} di wilayah lain',
  },
  th: {
    slug: 'th', language: 'th-TH', openGraph: 'th_TH', languageLabel: 'ภาษาไทย',
    languageControl: 'ภาษาปฏิทิน', navigation: { calendar: 'ปฏิทิน', public: 'วันหยุดราชการ', school: 'วันปิดเทอม' },
    calendar: 'ปฏิทินไทย {buddhist} ({year}) พร้อมวันหยุด',
    public: 'วันหยุดราชการไทย {buddhist} ({year}) และวันหยุดชดเชย',
    school: 'วันปิดเทอม {buddhist} ({year})',
    download: 'ดาวน์โหลดแอปปฏิทินไทยฟรี',
    iphone: 'บน iPhone ให้ดาวน์โหลด Lunar Calendar & Holidays แล้วเลือกประเทศไทย',
    provisional: 'บางวันเป็นวันที่คาดการณ์และอาจเปลี่ยนแปลงตามประกาศทางการ',
    schoolNote: 'วันปิดเทอมอาจแตกต่างกันตามโรงเรียน',
    longWeekends: 'วันหยุดยาว', governmentOnly: 'เฉพาะหน่วยงานราชการ',
    table: ['วันหยุด', 'วันที่', 'เริ่ม', 'สิ้นสุด', 'จังหวัด'],
    regionNames: { Narathiwat: 'นราธิวาส', Pattani: 'ปัตตานี', Satun: 'สตูล', Yala: 'ยะลา' },
    stats: { publicHolidays: 'วันหยุดราชการ', longWeekends: 'วันหยุดยาว', festivals: 'เทศกาล', nationwide: 'ทั่วประเทศ', regional: 'บางพื้นที่', schoolBreaks: 'ช่วงปิดเทอม', daysOffSchool: 'จำนวนวันปิดเทอม', regions: 'จังหวัด' },
    legend: ['วันหยุดราชการทั่วประเทศ', 'วันหยุดเฉพาะบางพื้นที่', 'ปิดเทอม', 'เทศกาล ไม่ใช่วันหยุด'],
    promo: ['วันหยุดทุกวันของไทยในมือถือคุณ', 'วันหยุดราชการ วันปิดเทอม และวันหยุดยาว พร้อมปฏิทินจันทรคติและวิดเจ็ตหน้าจอหลัก ใช้งานแบบออฟไลน์ได้ ไม่ต้องสมัครสมาชิก'],
    downloads: 'ดาวน์โหลด {n} ครั้ง', free: 'ฟรี', daysOff: 'หยุด {n} วัน',
    disclaimer: 'เว็บไซต์นี้ไม่ใช่เว็บไซต์ของรัฐบาล วันที่อ้างอิงตามประกาศทางการที่มีอยู่ หน่วยงานรัฐอาจเพิ่มหรือเลื่อนวันหยุดได้ โปรดตรวจสอบจากแหล่งทางการสำหรับเรื่องสำคัญ',
    others: 'วันหยุดปี {buddhist} ในภูมิภาคอื่น',
  },
  vn: {
    slug: 'vi', language: 'vi-VN', openGraph: 'vi_VN', languageLabel: 'Tiếng Việt',
    languageControl: 'Ngôn ngữ lịch', navigation: { calendar: 'Lịch', public: 'Ngày nghỉ lễ', school: 'Lịch nghỉ học' },
    calendar: 'Lịch Việt Nam {year}: Ngày nghỉ lễ và lịch nghỉ Tết',
    public: 'Lịch nghỉ lễ Việt Nam {year} và lịch nghỉ Tết',
    school: 'Lịch nghỉ học Việt Nam {year}',
    download: 'Tải ứng dụng Lịch Việt Nam miễn phí',
    iphone: 'Trên iPhone, tải Lunar Calendar & Holidays rồi chọn Việt Nam.',
    provisional: 'Một số ngày còn dự kiến và có thể thay đổi theo thông báo chính thức.',
    schoolNote: 'Lịch nghỉ có thể khác nhau tùy trường.',
    longWeekends: 'Các kỳ nghỉ cuối tuần kéo dài', governmentOnly: 'Chỉ áp dụng cho cơ quan nhà nước',
    table: ['Ngày nghỉ', 'Ngày', 'Bắt đầu', 'Kết thúc', 'Khu vực'],
    stats: { publicHolidays: 'Ngày nghỉ lễ', longWeekends: 'Kỳ nghỉ dài', festivals: 'Ngày lễ hội', nationwide: 'Toàn quốc', regional: 'Địa phương', schoolBreaks: 'Kỳ nghỉ học', daysOffSchool: 'Số ngày nghỉ học', regions: 'Khu vực' },
    legend: ['Ngày nghỉ lễ toàn quốc', 'Ngày nghỉ ở một số địa phương', 'Nghỉ học', 'Ngày lễ hội, không được nghỉ'],
    promo: ['Mọi ngày nghỉ của Việt Nam trên điện thoại', 'Ngày nghỉ lễ, lịch nghỉ học và các kỳ nghỉ dài, cùng lịch âm và tiện ích màn hình chính. Dùng được khi không có mạng, không cần đăng ký.'],
    downloads: '{n} lượt tải', free: 'Miễn phí', daysOff: 'Nghỉ {n} ngày',
    disclaimer: 'Đây không phải trang web của nhà nước. Ngày tháng theo các thông báo chính thức đã có; cơ quan chức năng vẫn có thể thêm hoặc dời ngày nghỉ, vì vậy hãy kiểm tra nguồn chính thức cho việc quan trọng.',
    others: 'Ngày nghỉ năm {year} ở các nước khác',
  },
  hk: {
    slug: 'zh-hk', language: 'zh-Hant-HK', openGraph: 'zh_HK', languageLabel: '繁體中文',
    languageControl: '月曆語言', navigation: { calendar: '月曆', public: '公眾假期', school: '學校假期' },
    calendar: '{year}年香港月曆與公眾假期',
    public: '{year}年香港公眾假期：農曆新年、復活節及聖誕節',
    school: '{year}年香港學校假期：農曆新年、復活節及暑假',
    download: '免費下載香港月曆',
    iphone: 'iPhone 用戶請下載 Lunar Calendar & Holidays，然後選擇香港。',
    provisional: '部分公眾假期及補假日期仍屬預計，請以香港政府憲報或學校公布的校曆為準。',
    schoolNote: '以下日期參考香港教育局的全日制學校校曆示例。各校可自行編排假期，請以學校公布的校曆為準。',
    longWeekends: '長週末', governmentOnly: '只適用於政府部門',
    table: ['假期', '日期', '開始日期', '結束日期', '地區'],
    periodNames: { winter_break: '聖誕及新年假期', lunar_new_year_break: '農曆新年假期', easter_break: '復活節假期', summer_break: '暑假' },
    holidayNames: { 'The first weekday after Christmas Day': '聖誕節後第一個平日' },
    stats: { publicHolidays: '公眾假期', longWeekends: '長週末', festivals: '節日', nationwide: '全港', regional: '部分地區', schoolBreaks: '學校假期', daysOffSchool: '學校假期日數', regions: '地區' },
    legend: ['全港公眾假期', '部分地區的假期', '學校假期', '節日（非假期）'],
    promo: ['香港所有假期，盡在手機', '公眾假期、學校假期及長週末，另有農曆及主畫面小工具。無需上網，無需註冊。'],
    downloads: '{n} 次下載', free: '免費', daysOff: '連續 {n} 天假期',
    disclaimer: '本網站並非政府網站。日期以已公布的官方資料為準；政府仍可增加或更改假期，重要事項請查閱官方資料。',
    others: '{year}年其他地區的假期',
  },
  tw: {
    slug: 'zh-tw', language: 'zh-Hant-TW', openGraph: 'zh_TW', languageLabel: '繁體中文',
    languageControl: '行事曆語言', navigation: { calendar: '行事曆', public: '國定假日', school: '學校行事曆' },
    calendar: '{year}年台灣行事曆（民國{roc}年）：國定假日與連假',
    public: '民國{roc}年（{year}年）台灣國定假日與連假',
    school: '{year}年台灣學校行事曆：寒假與暑假',
    download: '免費下載台灣日曆',
    iphone: 'iPhone 使用者請下載 Lunar Calendar & Holidays，然後選擇台灣。',
    provisional: '部分日期為預估，請以主管機關或學校公告為準。',
    schoolNote: '以下以臺北市國中小學校行事曆為參考，各縣市與學校的日期可能不同。',
    longWeekends: '連假', governmentOnly: '僅適用於政府機關',
    table: ['假日', '日期', '開始日期', '結束日期', '地區'],
    periodNames: { winter_break: '寒假', summer_break: '暑假' },
    stats: { publicHolidays: '國定假日', longWeekends: '連假', festivals: '節日', nationwide: '全國', regional: '部分地區', schoolBreaks: '寒暑假', daysOffSchool: '放假天數', regions: '縣市' },
    legend: ['全國國定假日', '部分地區的假日', '學校放假', '節日（不放假）'],
    promo: ['台灣所有假日，都在你的手機', '國定假日、學校寒暑假與連假，還有農曆與主畫面小工具。離線可用，不必註冊。'],
    downloads: '{n} 次下載', free: '免費', daysOff: '連假 {n} 天',
    disclaimer: '本網站並非政府網站。日期依已公布的官方資訊；主管機關仍可能增加或調整假日，重要事項請查閱官方來源。',
    others: '{year}年其他地區的假日',
  },
  kr: {
    slug: 'ko', language: 'ko', openGraph: 'ko_KR', languageLabel: '한국어',
    languageControl: '달력 언어', navigation: { calendar: '달력', public: '공휴일', school: '학교 방학' },
    calendar: '{year}년 한국 달력: 공휴일과 대체공휴일',
    public: '{year}년 한국 공휴일과 대체공휴일',
    school: '{year}년 한국 학교 방학 일정: 겨울방학·여름방학·개학일',
    download: '무료 한국 달력 앱 다운로드',
    iphone: 'iPhone에서는 Lunar Calendar & Holidays를 다운로드한 뒤 한국을 선택하세요.',
    provisional: '일부 날짜는 예정일이며 공식 발표에 따라 변경될 수 있습니다.',
    schoolNote: '초·중·고등학교의 일반적인 학사 일정을 기준으로 한 참고용 달력입니다. 실제 방학과 개학 날짜는 학교별 학사 일정을 확인하세요.',
    longWeekends: '연휴', governmentOnly: '관공서만 해당',
    table: ['휴일', '날짜', '시작일', '종료일', '지역'],
    periodNames: { winter_break: '겨울방학', summer_break: '여름방학', semester_1: '1학기 시작' },
    schoolStart: '새 학년 시작일',
    stats: { publicHolidays: '공휴일', longWeekends: '연휴', festivals: '기념일', nationwide: '전국', regional: '일부 지역', schoolBreaks: '방학', daysOffSchool: '방학 일수', regions: '지역' },
    legend: ['전국 공휴일', '일부 지역 휴일', '학교 방학', '기념일 (휴일 아님)'],
    promo: ['한국의 모든 휴일을 휴대폰에서', '공휴일, 학교 방학, 연휴를 음력 달력, 홈 화면 위젯과 함께 확인하세요. 오프라인에서도 쓸 수 있고 가입이 필요 없습니다.'],
    downloads: '다운로드 {n}회', free: '무료', daysOff: '{n}일 연휴',
    disclaimer: '정부 웹사이트가 아닙니다. 날짜는 발표된 공식 정보를 따르지만 휴일이 추가되거나 변경될 수 있으니 중요한 일정은 공식 자료를 확인하세요.',
    others: '{year}년 다른 지역의 공휴일',
  },
};

// Malaysia has a second language: most Malaysian Chinese search in Simplified Chinese.
const malaysiaChinese: LocaleCopy = {
  slug: 'zh-my', language: 'zh-Hans-MY', openGraph: 'zh_MY', languageLabel: '简体中文',
  languageControl: '日历语言', navigation: { calendar: '日历', public: '公共假期', school: '学校假期' },
  calendar: '{year}年马来西亚日历与公共假期',
  public: '{year}年马来西亚公共假期（各州）',
  school: '{year}年马来西亚学校假期与学年历',
  download: '免费下载马来西亚日历',
  iphone: 'iPhone 用户请下载 Lunar Calendar & Holidays，然后选择马来西亚。',
  provisional: '部分日期暂定，请以政府或教育部公布的日期为准。',
  schoolNote: '以下日期适用于B组州属（周六、周日休息的州属）。A组州属（吉打、吉兰丹和登嘉楼）的每个假期提早一天开始和结束。教育部另行宣布的节日假期（cuti perayaan）未包括在内。',
  longWeekends: '长周末', governmentOnly: '仅限政府部门',
  weekendNote: '长周末按周六和周日的周末计算。吉打、吉兰丹和登嘉楼的周末是周五和周六，所以长周末的日期不同。',
  table: ['假期', '日期', '开始日期', '结束日期', '州属'],
  holidayNames: ZH_HOLIDAYS,
  // The same four breaks as the English page's, by the month they start in.
  breakName: (p) => (month(p) >= 11 || month(p) === 1 ? '年终学校假期' : month(p) <= 3 ? '第一学期假期' : month(p) <= 6 ? '第二学期假期' : '第三学期假期'),
  stats: { publicHolidays: '公共假期', longWeekends: '长周末', festivals: '节日', nationwide: '全国', regional: '部分州属', schoolBreaks: '学校假期', daysOffSchool: '学校放假天数', regions: '州属' },
  legend: ['全国公共假期', '部分州属的公共假期', '学校假期', '节日（非假日）'],
  promo: ['马来西亚所有假期，尽在手机', '公共假期、学校假期和长周末，还有农历和主屏幕小部件。无需联网，无需注册。'],
  downloads: '{n} 次下载', free: '免费', daysOff: '连休 {n} 天',
  disclaimer: '本网站并非政府网站。日期以已公布的官方信息为准；政府仍可能增加或调整假期，重要事项请查阅官方来源。',
  others: '{year}年其他地区的假期',
  regionNames: {
    Johor: '柔佛', Kedah: '吉打', Kelantan: '吉兰丹', 'Kuala Lumpur': '吉隆坡', Labuan: '纳闽', Melaka: '马六甲',
    'Negeri Sembilan': '森美兰', Pahang: '彭亨', Penang: '槟城', Perak: '霹雳', Perlis: '玻璃市', Putrajaya: '布城',
    Sabah: '沙巴', Sarawak: '砂拉越', Selangor: '雪兰莪', Terengganu: '登嘉楼',
  },
};

// Simplified Chinese for a country whose app has it: the parts that differ by country, and
// the rest shared.
function simplifiedChinese(c: {
  slug: string;
  language: string;
  name: string; // the country, as the titles and the promo say it
  titles: Record<HolidayView, string>;
  schoolNote: string;
  region?: string; // the word for its states or provinces
  nationwide?: string;
  regionNames?: Record<string, string>;
  weekendNote?: string;
}): LocaleCopy {
  const region = c.region ?? '地区';
  const nationwide = c.nationwide ?? '全国';
  return {
    slug: c.slug, language: c.language, openGraph: c.language.replace('zh-Hans-', 'zh_'), languageLabel: '简体中文',
    languageControl: '日历语言', navigation: { calendar: '日历', public: '公共假期', school: '学校假期' },
    ...c.titles,
    download: `免费下载${c.name}日历`,
    iphone: `iPhone 用户请下载 Lunar Calendar & Holidays，然后选择${c.name}。`,
    provisional: '部分日期暂定，请以官方公布的日期为准。',
    schoolNote: c.schoolNote,
    longWeekends: '长周末', governmentOnly: '仅限政府部门',
    weekendNote: c.weekendNote,
    table: ['假期', '日期', '开始日期', '结束日期', region],
    periodNames: ZH_BREAKS,
    holidayNames: ZH_HOLIDAYS,
    schoolStart: '新学年开学日',
    stats: { publicHolidays: '公共假期', longWeekends: '长周末', festivals: '节日', nationwide, regional: `部分${region}`, schoolBreaks: '学校假期', daysOffSchool: '学校放假天数', regions: region },
    legend: [`${nationwide}公共假期`, `部分${region}的公共假期`, '学校假期', '节日（非假日）'],
    promo: [`${c.name}所有假期，尽在手机`, '公共假期、学校假期和长周末，还有农历和主屏幕小部件。无需联网，无需注册。'],
    downloads: '{n} 次下载', free: '免费', daysOff: '连休 {n} 天',
    disclaimer: '本网站并非政府网站。日期以已公布的官方信息为准；政府仍可能增加或调整假期，重要事项请查阅官方来源。',
    others: '{year}年其他地区的假期',
    regionNames: c.regionNames,
  };
}

// Every app for these countries has Simplified Chinese, and Singapore's has Malay too.
const moreLocales: Partial<Record<string, LocaleCopy[]>> = {
  my: [malaysiaChinese],
  sg: [{
    slug: 'ms', language: 'ms-SG', openGraph: 'ms_SG', languageLabel: 'Bahasa Melayu',
    languageControl: 'Bahasa kalendar', navigation: { calendar: 'Kalendar', public: 'Cuti umum', school: 'Cuti sekolah' },
    calendar: 'Kalendar Singapura {year} dengan Cuti Umum',
    public: 'Cuti Umum Singapura {year} dan Hujung Minggu Panjang',
    school: 'Cuti Sekolah Singapura {year} (MOE)',
    download: 'Muat turun Kalendar Singapura percuma',
    iphone: 'Pada iPhone, muat turun Lunar Calendar & Holidays dan pilih Singapura.',
    provisional: 'Sesetengah tarikh masih anggaran dan tertakluk pada pengumuman rasmi.',
    schoolNote: 'Tarikh di bawah ialah cuti sekolah rendah dan menengah. Cuti tambahan dan aktiviti sekolah tertentu mengikut makluman sekolah.',
    longWeekends: 'Hujung minggu panjang', governmentOnly: 'Pejabat kerajaan sahaja',
    table: ['Cuti', 'Tarikh', 'Mula', 'Tamat', 'Kawasan'],
    breakName: (p) => ({ 3: 'Cuti sekolah Mac', 5: 'Cuti sekolah pertengahan tahun', 6: 'Cuti sekolah pertengahan tahun', 9: 'Cuti sekolah September', 11: 'Cuti sekolah akhir tahun' } as Record<number, string>)[month(p)],
    holidayNames: {
      "New Year's Day": 'Hari Tahun Baru', 'Chinese New Year': 'Tahun Baru Cina', 'Chinese New Year · Day 2': 'Tahun Baru Cina (hari kedua)',
      'Chinese New Year Holiday': 'Cuti Tahun Baru Cina', 'Good Friday': 'Jumaat Agung', 'Hari Raya Aidilfitri': 'Hari Raya Aidilfitri',
      'Hari Raya Aidilfitri Holiday': 'Cuti Hari Raya Aidilfitri', 'Labour Day': 'Hari Pekerja', 'Vesak Day': 'Hari Wesak',
      'Vesak Day Holiday': 'Cuti Hari Wesak', 'Hari Raya Haji': 'Hari Raya Haji', 'National Day': 'Hari Kebangsaan',
      'National Day Holiday': 'Cuti Hari Kebangsaan', Deepavali: 'Deepavali', 'Deepavali Holiday': 'Cuti Deepavali', 'Christmas Day': 'Hari Krismas',
    },
    stats: { publicHolidays: 'Cuti umum', longWeekends: 'Hujung minggu panjang', festivals: 'Perayaan', nationwide: 'Seluruh negara', regional: 'Kawasan tertentu', schoolBreaks: 'Cuti sekolah', daysOffSchool: 'Hari cuti sekolah' },
    legend: ['Cuti umum seluruh negara', 'Cuti umum di kawasan tertentu', 'Cuti sekolah', 'Perayaan, bukan hari cuti'],
    promo: ['Semua cuti Singapura dalam telefon anda', 'Cuti umum, cuti sekolah dan hujung minggu panjang, dengan kalendar lunar dan widget skrin utama. Boleh digunakan tanpa internet dan tanpa pendaftaran.'],
    downloads: '{n} muat turun', free: 'Percuma', daysOff: 'Cuti {n} hari',
    disclaimer: 'Ini bukan laman web kerajaan. Tarikh mengikut pengumuman rasmi yang telah dibuat; pihak berkuasa masih boleh menambah atau mengubah cuti, jadi semak sumber rasmi untuk urusan penting.',
    others: 'Cuti {year} di wilayah lain',
  }],
  id: [simplifiedChinese({
    slug: 'zh-id', language: 'zh-Hans-ID', name: '印尼', region: '省份',
    titles: { calendar: '{year}年印尼日历与公共假期', public: '{year}年印尼公共假期与集体休假', school: '{year}年印尼学校假期（各省）' },
    schoolNote: '学校假期因省份和学校而异，请以当地教育局的公告为准。',
  })],
  th: [simplifiedChinese({
    slug: 'zh-th', language: 'zh-Hans-TH', name: '泰国', region: '府',
    titles: { calendar: '{year}年泰国日历与公共假期', public: '{year}年泰国公共假期与补假', school: '{year}年泰国学校假期' },
    schoolNote: '学校假期因学校而异。',
    regionNames: { Narathiwat: '陶公府', Pattani: '北大年府', Satun: '沙敦府', Yala: '也拉府' },
  })],
  vn: [simplifiedChinese({
    slug: 'zh-vn', language: 'zh-Hans-VN', name: '越南',
    titles: { calendar: '{year}年越南日历与公共假期', public: '{year}年越南公共假期与春节假期', school: '{year}年越南学校假期' },
    schoolNote: '学校假期因学校而异。',
  })],
  hk: [simplifiedChinese({
    slug: 'zh-hans', language: 'zh-Hans-HK', name: '香港', nationwide: '全港',
    titles: { calendar: '{year}年香港日历与公众假期', public: '{year}年香港公众假期：农历新年、复活节及圣诞节', school: '{year}年香港学校假期：农历新年、复活节及暑假' },
    schoolNote: '以下日期参考香港教育局的全日制学校校历示例。各校可自行安排假期，请以学校公布的校历为准。',
  })],
  tw: [simplifiedChinese({
    slug: 'zh-hans', language: 'zh-Hans-TW', name: '台湾', region: '县市',
    titles: { calendar: '{year}年台湾日历（民国{roc}年）：国定假日与连假', public: '民国{roc}年（{year}年）台湾国定假日与连假', school: '{year}年台湾学校行事历：寒假与暑假' },
    schoolNote: '以下以台北市国中小学校行事历为参考，各县市与学校的日期可能不同。',
  })],
  kr: [simplifiedChinese({
    slug: 'zh-kr', language: 'zh-Hans-KR', name: '韩国',
    titles: { calendar: '{year}年韩国日历：公共假期与补休日', public: '{year}年韩国公共假期与补休日', school: '{year}年韩国学校假期：寒假、暑假与开学日' },
    schoolNote: '以下为韩国中小学一般学年安排，仅供参考。实际放假和开学日期请以各校公布的学年历为准。',
  })],
  au: [simplifiedChinese({
    slug: 'zh-au', language: 'zh-Hans-AU', name: '澳大利亚', region: '州',
    titles: { calendar: '{year}年澳大利亚日历与公共假期', public: '{year}年澳大利亚公共假期（各州）', school: '{year}年澳大利亚学校假期（各州）' },
    schoolNote: '澳大利亚各州的学校假期不同，请查看您所在的州。',
    regionNames: {
      'Australian Capital Territory': '首都领地', 'New South Wales': '新南威尔士州', 'Northern Territory': '北领地', Queensland: '昆士兰州',
      'South Australia': '南澳大利亚州', Tasmania: '塔斯马尼亚州', Victoria: '维多利亚州', 'Western Australia': '西澳大利亚州',
    },
  })],
};

// Every language a country's pages come in besides English, in the order the switch lists them.
const languagesOf = (code: string) => [locales[code], ...(moreLocales[code] ?? [])].filter((c) => c !== undefined);

export type LocalizedHoliday = { country: Country; view: HolidayView; year: number; copy: LocaleCopy };

export const localizedHolidays: LocalizedHoliday[] = countries.flatMap((country) => {
  return HOLIDAY_YEARS.flatMap((year) =>
    viewsFor(country, year).flatMap((view) => languagesOf(country.code).map((copy) => ({ country, view, year, copy }))),
  );
});

// The translations of one English page, in the switch's order.
export const translationsOf = (country: Country, view: HolidayView, year: number) =>
  localizedHolidays.filter((page) => page.country.code === country.code && page.view === view && page.year === year);

// A state or province as the page's language writes it.
export const regionName = (page: LocalizedHoliday, region: string) => page.copy.regionNames?.[region] ?? region;

export function localizedHolidayPaths(page: LocalizedHoliday) {
  const english = holidayPath(page.country, page.view, page.year);
  return { english, localized: `${english}${page.copy.slug}/` };
}

// Fills in a template's year: {year}, the Thai Buddhist {buddhist} or Taiwan's Minguo {roc}.
export function fillYear(template: string, year: number) {
  return template
    .replace('{year}', String(year))
    .replace('{buddhist}', String(year + 543))
    .replace('{roc}', String(year - 1911));
}

// The year as the country's title writes it, which the page's hero gives the accent.
export const titleYear = ({ copy, year }: LocalizedHoliday) =>
  String(copy.public.includes('{buddhist}') ? year + 543 : year);

export function localizedHolidayTitle({ copy, view, year }: LocalizedHoliday) {
  return fillYear(copy[view], year);
}
