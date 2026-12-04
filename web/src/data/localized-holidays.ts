import { countries, HOLIDAY_YEARS, holidayPath, viewsFor, type Country, type HolidayView } from '@/data/holidays';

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
  periodNames?: Record<string, string>;
};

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
  },
};

export type LocalizedHoliday = { country: Country; view: HolidayView; year: number; copy: LocaleCopy };

export const localizedHolidays: LocalizedHoliday[] = countries.flatMap((country) => {
  const copy = locales[country.code];
  if (!copy) return [];
  // Keep published language URLs when the featured year changes.
  return HOLIDAY_YEARS.filter((year) => year >= 2027).flatMap((year) =>
    viewsFor(country, year).map((view) => ({ country, view, year, copy })),
  );
});

export function localizedHolidayPaths(page: LocalizedHoliday) {
  const english = holidayPath(page.country, page.view, page.year);
  return { english, localized: `${english}${page.copy.slug}/` };
}

export function localizedHolidayTitle({ copy, view, year }: LocalizedHoliday) {
  return copy[view]
    .replace('{year}', String(year))
    .replace('{buddhist}', String(year + 543))
    .replace('{roc}', String(year - 1911));
}
