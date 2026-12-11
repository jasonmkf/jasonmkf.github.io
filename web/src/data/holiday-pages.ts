// One page per major holiday of each country, with its dates in every HOLIDAY_YEARS year: what
// people search for ("hari raya haji 2027", "songkran 2027"), which the year pages only list.
// The dates come from the holiday data; only what each holiday is, is written here.
import {
  countries,
  FEATURED_YEAR,
  yearData,
  type Country,
  type PublicHoliday,
  type Term,
} from './holidays';

export interface HolidayPageDef {
  slug: string;
  name: string; // as the page names it
  names: string[]; // the holiday data's names for its own days ("· Day 2" days included); its " Holiday" and " Substitute" days off match too
  about: string;
  calendar?: 'lunar' | 'hijri'; // the calendar its date follows, for the note and the link to that calendar
  term?: (year: number) => Term; // a search term in the country's language, for the title and the hero
}

export interface HolidayPage extends HolidayPageDef {
  country: Country;
}

const t = (lang: string, text: (year: number) => string) => (year: number): Term => ({ lang, text: text(year) });
const ms = (text: string) => t('ms', (y) => `${text} ${y}`);
const id = (text: string) => t('id', (y) => `${text} ${y}`);
const th = (text: string) => t('th', (y) => `${text} ${y + 543}`);
const vi = (text: string) => t('vi', (y) => `${text} ${y}`);
const ko = (text: string) => t('ko', (y) => `${y} ${text}`);
const zhTW = (text: string) => t('zh-Hant-TW', (y) => `${y} ${text}`);

const DEFS: Record<string, HolidayPageDef[]> = {
  my: [
    {
      slug: 'chinese-new-year',
      name: 'Chinese New Year',
      names: ['Chinese New Year', 'Chinese New Year · Day 2'],
      calendar: 'lunar',
      term: ms('Tahun Baru Cina'),
      about:
        'Chinese New Year begins the lunar new year and is the most important festival for Malaysian ' +
        'Chinese families. Families gather for a reunion dinner on the eve, visit relatives over the ' +
        'first days of the year and give ang pow, red packets of money, and open houses welcome ' +
        'friends of every background.',
    },
    {
      slug: 'hari-raya-aidilfitri',
      name: 'Hari Raya Aidilfitri',
      names: ['Hari Raya Aidilfitri', 'Hari Raya Aidilfitri · Day 2'],
      calendar: 'hijri',
      term: ms('Cuti Hari Raya'),
      about:
        'Hari Raya Aidilfitri, also called Hari Raya Puasa, marks the end of Ramadan, the month of ' +
        'fasting, on 1 Syawal. It is the biggest celebration of the year in Malaysia: many people ' +
        'balik kampung to their home towns, the day starts with prayers at the mosque and asking ' +
        'forgiveness of family, and open houses carry on through Syawal.',
    },
    {
      slug: 'hari-raya-haji',
      name: 'Hari Raya Haji',
      names: ['Hari Raya Haji'],
      calendar: 'hijri',
      term: ms('Hari Raya Aidiladha'),
      about:
        'Hari Raya Haji, or Hari Raya Aidiladha, falls on 10 Zulhijjah, during the Hajj pilgrimage ' +
        'to Mecca. Muslims attend morning prayers, and many take part in korban, the sacrifice of ' +
        'cattle or goats, whose meat is shared among family, neighbours and the poor.',
    },
    {
      slug: 'deepavali',
      name: 'Deepavali',
      names: ['Deepavali'],
      about:
        'Deepavali, the festival of lights, celebrates the victory of light over darkness and is the ' +
        'biggest festival for Malaysian Hindus. Homes are lit with oil lamps and decorated with ' +
        'kolam, families wear new clothes and share sweets and murukku, and open houses welcome ' +
        'visitors. Its date follows the Hindu calendar, so it moves between October and November.',
    },
    {
      slug: 'thaipusam',
      name: 'Thaipusam',
      names: ['Thaipusam'],
      about:
        'Thaipusam is a Hindu festival in honour of Lord Murugan, held on the full moon of the Tamil ' +
        'month of Thai. Devotees fulfil vows by carrying kavadi and milk pots in procession, most ' +
        'famously up the steps to the temple at Batu Caves near Kuala Lumpur.',
    },
    {
      slug: 'wesak-day',
      name: 'Wesak Day',
      names: ['Wesak Day'],
      about:
        'Wesak Day marks the birth, enlightenment and passing of the Buddha, and falls on a full ' +
        'moon, usually in May. Buddhists go to temples to pray, make offerings and meditate, and ' +
        'many temples hold processions of floats and candles in the evening.',
    },
    {
      slug: 'agongs-birthday',
      name: "Agong's Birthday",
      names: ["Agong's Birthday"],
      term: ms('Hari Keputeraan Agong'),
      about:
        "The official birthday of the Yang di-Pertuan Agong, Malaysia's king, is a nationwide " +
        'public holiday on the first Monday of June. It is marked with a ceremony at Istana ' +
        "Negara, and the year's federal honours and awards are announced.",
    },
    {
      slug: 'awal-muharram',
      name: 'Awal Muharram',
      names: ['Awal Muharram'],
      calendar: 'hijri',
      term: ms('Maal Hijrah'),
      about:
        'Awal Muharram, or Maal Hijrah, is the Islamic New Year, the first day of Muharram. It ' +
        "recalls the hijrah, the Prophet Muhammad's migration from Mecca to Medina, and is marked " +
        'with prayers, religious talks and the national Tokoh Maal Hijrah award rather than ' +
        'festivities.',
    },
    {
      slug: 'maulidur-rasul',
      name: 'Maulidur Rasul',
      names: ["Prophet Muhammad's Birthday"],
      calendar: 'hijri',
      term: t('en', (y) => `Prophet Muhammad's Birthday ${y}`),
      about:
        'Maulidur Rasul celebrates the birthday of the Prophet Muhammad on 12 Rabiulawal. Mosques ' +
        'hold prayers and religious talks, and communities join processions singing selawat, ' +
        'verses in praise of the Prophet.',
    },
    {
      slug: 'nuzul-al-quran',
      name: 'Nuzul Al-Quran',
      names: ['Nuzul Al-Quran'],
      calendar: 'hijri',
      about:
        'Nuzul Al-Quran, on 17 Ramadan, commemorates the night the first verses of the Quran were ' +
        'revealed to the Prophet Muhammad. Mosques hold Quran recitals and religious talks, and ' +
        'the states that observe it give the day off in the middle of the fasting month.',
    },
    {
      slug: 'merdeka-day',
      name: 'Merdeka Day',
      names: ['Merdeka Day'],
      term: ms('Hari Kebangsaan'),
      about:
        'Merdeka Day, Hari Kebangsaan, celebrates the independence of Malaya from Britain on 31 ' +
        'August 1957. The day begins with a national parade, and through August the Jalur ' +
        'Gemilang flies from homes, offices and cars.',
    },
    {
      slug: 'malaysia-day',
      name: 'Malaysia Day',
      names: ['Malaysia Day'],
      term: ms('Hari Malaysia'),
      about:
        'Malaysia Day marks the formation of Malaysia on 16 September 1963, when Malaya, Sabah, ' +
        'Sarawak and Singapore came together; Singapore left in 1965. It has been a nationwide ' +
        'public holiday since 2010, and is celebrated most of all in Sabah and Sarawak.',
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['Labour Day'],
      term: ms('Hari Pekerja'),
      about:
        'Labour Day, Hari Pekerja, on 1 May honours the contribution of workers, as in many ' +
        'countries around the world.',
    },
    {
      slug: 'christmas',
      name: 'Christmas Day',
      names: ['Christmas Day'],
      about:
        'Christmas Day on 25 December celebrates the birth of Jesus Christ. Christians attend ' +
        'church services on the eve and the day, and open houses are popular, especially in Sabah ' +
        'and Sarawak, where many Christians live. Shopping malls across the country put up ' +
        'decorations from November.',
    },
    {
      slug: 'hari-gawai',
      name: 'Hari Gawai',
      names: ['Hari Gawai', 'Gawai Dayak Festival'],
      about:
        'Hari Gawai, or Gawai Dayak, is the harvest festival of the Dayak peoples of Sarawak, ' +
        'celebrated on 1 and 2 June. Longhouses hold gatherings with traditional food, music and ' +
        'dance, and tuak, rice wine, to give thanks for the rice harvest and welcome the new ' +
        'planting season.',
    },
    {
      slug: 'pesta-kaamatan',
      name: 'Pesta Kaamatan',
      names: ['Harvest Festival'],
      about:
        'Pesta Kaamatan is the harvest festival of the Kadazandusun and Murut peoples of Sabah, ' +
        'celebrated through May to give thanks for the rice harvest. It ends with two public ' +
        'holidays on 30 and 31 May in Sabah and Labuan, and the Unduk Ngadau pageant.',
    },
    {
      slug: 'israk-mikraj',
      name: 'Israk and Mikraj',
      names: ['Israk and Mikraj'],
      calendar: 'hijri',
      about:
        "Israk and Mikraj, on 27 Rejab, remembers the Prophet Muhammad's night journey from Mecca " +
        'to Jerusalem and his ascent to the heavens, when the five daily prayers were made ' +
        'obligatory. Mosques mark it with prayers and religious talks.',
    },
    {
      slug: 'awal-ramadan',
      name: 'Awal Ramadan',
      names: ['Awal Ramadan'],
      calendar: 'hijri',
      about:
        'Awal Ramadan is the first day of the fasting month. Through the month, Muslims fast from ' +
        'dawn to sunset and break the fast together at iftar, and Ramadan bazaars open across the ' +
        'country in the late afternoon.',
    },
    {
      slug: 'good-friday',
      name: 'Good Friday',
      names: ['Good Friday'],
      about:
        'Good Friday remembers the crucifixion of Jesus Christ, two days before Easter Sunday. In ' +
        'Malaysia it is a public holiday only in Sabah and Sarawak, where Christians are a large ' +
        'part of the population. Its date follows Easter, so it moves between March and April.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      about:
        "New Year's Day on 1 January begins the Gregorian year, and countdowns with fireworks are " +
        'held in Kuala Lumpur and other cities on the eve. Unlike most holidays in Malaysia, it is ' +
        'not a holiday in every state.',
    },
  ],
  sg: [
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      about:
        "New Year's Day on 1 January is Singapore's first public holiday of the year. On the eve, " +
        'crowds gather at Marina Bay for the countdown and fireworks over the water.',
    },
    {
      slug: 'chinese-new-year',
      name: 'Chinese New Year',
      names: ['Chinese New Year', 'Chinese New Year · Day 2'],
      calendar: 'lunar',
      about:
        "Chinese New Year begins the lunar new year and is Singapore's biggest festival, with two " +
        'days of public holidays. Families gather for a reunion dinner on the eve and visit ' +
        'relatives with mandarin oranges, children receive hongbao, and Chinatown is lit up for ' +
        'weeks before.',
    },
    {
      slug: 'good-friday',
      name: 'Good Friday',
      names: ['Good Friday'],
      about:
        'Good Friday remembers the crucifixion of Jesus Christ, two days before Easter Sunday. ' +
        'Churches hold services, and as its date follows Easter, it moves between March and April.',
    },
    {
      slug: 'hari-raya-puasa',
      name: 'Hari Raya Puasa',
      names: ['Hari Raya Aidilfitri'],
      calendar: 'hijri',
      about:
        'Hari Raya Puasa, or Hari Raya Aidilfitri, marks the end of Ramadan, the month of fasting. ' +
        'Muslims start the day with prayers at the mosque, ask forgiveness of their elders and ' +
        'visit family and friends, and the Geylang Serai bazaar and light-up run through the ' +
        'weeks before.',
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['Labour Day'],
      about:
        'Labour Day on 1 May honours workers, and in Singapore it is marked by the May Day Rally ' +
        'of the labour movement.',
    },
    {
      slug: 'vesak-day',
      name: 'Vesak Day',
      names: ['Vesak Day'],
      about:
        'Vesak Day marks the birth, enlightenment and passing of the Buddha, and falls on a full ' +
        'moon, usually in May. Buddhists visit temples to pray and make offerings, and some ' +
        'temples hold candlelit processions in the evening.',
    },
    {
      slug: 'hari-raya-haji',
      name: 'Hari Raya Haji',
      names: ['Hari Raya Haji'],
      calendar: 'hijri',
      about:
        'Hari Raya Haji, the Festival of Sacrifice, falls on 10 Zulhijjah, during the Hajj ' +
        'pilgrimage to Mecca. Muslims attend morning prayers, and mosques carry out the korban, ' +
        'the sacrifice of livestock, whose meat is given to families and the needy.',
    },
    {
      slug: 'national-day',
      name: 'National Day',
      names: ['National Day'],
      about:
        "National Day on 9 August celebrates Singapore's independence in 1965. The National Day " +
        'Parade, with its fly-past and fireworks, is the centre of the celebrations, and flags ' +
        'hang from HDB blocks across the island through August.',
    },
    {
      slug: 'deepavali',
      name: 'Deepavali',
      names: ['Deepavali'],
      about:
        'Deepavali, the festival of lights, celebrates the victory of light over darkness. Little ' +
        'India is lit up for weeks before, and Hindu families light oil lamps, decorate their ' +
        'homes with kolam, wear new clothes and visit relatives and friends.',
    },
    {
      slug: 'christmas',
      name: 'Christmas Day',
      names: ['Christmas Day'],
      about:
        'Christmas Day on 25 December celebrates the birth of Jesus Christ. Churches hold services ' +
        'on the eve and the day, and the Christmas light-up along Orchard Road runs from November.',
    },
  ],
  id: [
    {
      slug: 'eid-al-fitr',
      name: 'Eid al-Fitr',
      names: ['Eid al-Fitr'],
      calendar: 'hijri',
      term: id('Libur Lebaran'),
      about:
        'Eid al-Fitr, Idul Fitri or Lebaran, ends the fasting month of Ramadan and is the biggest ' +
        'holiday of the year in Indonesia. Millions travel home for mudik, families ask each ' +
        "other's forgiveness, and the government adds cuti bersama, shared leave days, around the " +
        'holiday so that the break lasts about a week.',
    },
    {
      slug: 'eid-al-adha',
      name: 'Eid al-Adha',
      names: ['Eid al-Adha'],
      calendar: 'hijri',
      term: id('Idul Adha'),
      about:
        'Eid al-Adha, Idul Adha, falls on 10 Dzulhijjah, during the Hajj pilgrimage to Mecca. After ' +
        'morning prayers, mosques and neighbourhoods hold the qurban, the sacrifice of goats and ' +
        'cattle, and share the meat with those in need.',
    },
    {
      slug: 'chinese-new-year',
      name: 'Chinese New Year',
      names: ['Chinese New Year'],
      calendar: 'lunar',
      term: id('Imlek'),
      about:
        'Chinese New Year, Imlek, begins the lunar new year. It has been a national holiday in ' +
        'Indonesia since 2003, and Chinese Indonesians celebrate it with family reunions, angpao ' +
        'red packets, temple visits and barongsai lion dances.',
    },
    {
      slug: 'nyepi',
      name: 'Nyepi',
      names: ['Nyepi · Saka New Year'],
      term: id('Hari Raya Nyepi'),
      about:
        'Nyepi, the Day of Silence, is the Balinese Hindu new year of the Saka calendar. For 24 ' +
        'hours Bali shuts down, with no lights, no work and no travel, and even the airport ' +
        'closes, after ogoh-ogoh effigies are paraded through the streets the night before.',
    },
    {
      slug: 'isra-miraj',
      name: "Isra Mi'raj",
      names: ["Isra and Mi'raj"],
      calendar: 'hijri',
      term: id('Isra Mikraj'),
      about:
        "Isra Mi'raj, on 27 Rajab, remembers the Prophet Muhammad's night journey from Mecca to " +
        'Jerusalem and his ascent to the heavens, when the five daily prayers were commanded. ' +
        'Mosques mark it with prayers and religious talks.',
    },
    {
      slug: 'good-friday-and-easter',
      name: 'Good Friday and Easter',
      names: ['Good Friday', 'Easter Sunday'],
      term: id('Libur Paskah'),
      about:
        'Good Friday, Wafat Isa Almasih, remembers the crucifixion of Jesus Christ, and Easter ' +
        'Sunday, Paskah, his resurrection two days later. Both are national holidays in Indonesia, ' +
        'and their dates follow Easter, which moves between March and April.',
    },
    {
      slug: 'ascension-day',
      name: 'Ascension Day',
      names: ['Ascension of Jesus Christ'],
      term: id('Kenaikan Isa Almasih'),
      about:
        "Ascension Day, Kenaikan Isa Almasih, is 40 days after Easter and marks Jesus Christ's " +
        'ascension into heaven. It always falls on a Thursday, so a cuti bersama day is ' +
        'sometimes added on the Friday to make a long weekend.',
    },
    {
      slug: 'vesak',
      name: 'Vesak',
      names: ['Vesak Day'],
      term: id('Hari Raya Waisak'),
      about:
        'Vesak, Hari Raya Waisak, marks the birth, enlightenment and passing of the Buddha on the ' +
        'full moon. Monks and pilgrims walk in procession from Mendut to the Borobudur temple, ' +
        'where lanterns are released into the night sky.',
    },
    {
      slug: 'pancasila-day',
      name: 'Pancasila Day',
      names: ['Pancasila Day'],
      term: id('Hari Lahir Pancasila'),
      about:
        'Pancasila Day, 1 June, marks the speech by Sukarno on 1 June 1945 that set out Pancasila, ' +
        'the five principles of the Indonesian state. It has been a national holiday since 2017.',
    },
    {
      slug: 'islamic-new-year',
      name: 'Islamic New Year',
      names: ['Islamic New Year'],
      calendar: 'hijri',
      term: id('Tahun Baru Islam'),
      about:
        "The Islamic New Year, 1 Muharram, begins the Hijri year and recalls the Prophet Muhammad's " +
        'migration from Mecca to Medina. In Java the same night is 1 Suro, marked with quiet ' +
        'processions and rituals, especially in Yogyakarta and Solo.',
    },
    {
      slug: 'independence-day',
      name: 'Independence Day',
      names: ['Independence Day'],
      term: id('Hari Kemerdekaan'),
      about:
        "Independence Day, 17 August, marks the proclamation of Indonesia's independence by " +
        'Sukarno and Hatta in 1945. The flag ceremony at the Merdeka Palace is broadcast across ' +
        'the country, and neighbourhoods hold lomba 17-an, games such as panjat pinang and sack ' +
        'races.',
    },
    {
      slug: 'maulid-nabi',
      name: 'Maulid Nabi',
      names: ['Birthday of Prophet Muhammad'],
      calendar: 'hijri',
      term: id('Maulid Nabi Muhammad'),
      about:
        'Maulid Nabi celebrates the birthday of the Prophet Muhammad on 12 Rabiul Awal. Mosques ' +
        'hold prayers and religious talks, and some regions keep their own traditions, such as ' +
        'Sekaten and Grebeg Maulud in Yogyakarta and Solo.',
    },
    {
      slug: 'christmas',
      name: 'Christmas',
      names: ['Christmas Day'],
      term: id('Libur Natal'),
      about:
        'Christmas, Hari Raya Natal, celebrates the birth of Jesus Christ on 25 December. Churches ' +
        'hold services on the eve and the day, and the government usually adds a cuti bersama ' +
        'day next to it.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      about:
        "New Year's Day, Tahun Baru Masehi, on 1 January begins the Gregorian year, with " +
        'fireworks and celebrations in cities across Indonesia on the eve.',
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['International Labour Day'],
      term: id('Hari Buruh'),
      about:
        'International Labour Day, Hari Buruh, on 1 May honours workers. It has been a national ' +
        'holiday in Indonesia since 2014, and trade unions often hold rallies in Jakarta and ' +
        'other cities.',
    },
  ],
  th: [
    {
      slug: 'songkran',
      name: 'Songkran',
      names: ['Songkran Festival'],
      term: th('สงกรานต์'),
      about:
        'Songkran is the Thai New Year, celebrated from 13 to 15 April. People make merit at ' +
        'temples, pour scented water over the hands of elders to ask for their blessing, and the ' +
        'streets turn into a nationwide water fight. Many people travel home, so it is the ' +
        'busiest travel time of the year.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      term: th('วันขึ้นปีใหม่'),
      about:
        "New Year's Day on 1 January begins the international year, and many people make merit " +
        "at temples or travel home. New Year's Eve, 31 December, is a public holiday too, so the " +
        'two make a break of at least two days.',
    },
    {
      slug: 'makha-bucha',
      name: 'Makha Bucha Day',
      names: ['Makha Bucha Day'],
      term: th('วันมาฆบูชา'),
      about:
        'Makha Bucha Day, on the full moon of the third lunar month, remembers the day 1,250 monks ' +
        'gathered, unannounced, to hear the Buddha teach the core principles of Buddhism. ' +
        'Buddhists make merit at temples and in the evening walk three times around the ' +
        'ordination hall with candles (wian tian).',
    },
    {
      slug: 'chakri-day',
      name: 'Chakri Day',
      names: ['Chakri Day'],
      term: th('วันจักรี'),
      about:
        'Chakri Day, 6 April, commemorates the founding of the Chakri dynasty in 1782, when King ' +
        'Rama I came to the throne and made Bangkok the capital. The present King is the tenth of ' +
        'the dynasty.',
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['Labour Day'],
      term: th('วันแรงงาน'),
      about: 'National Labour Day on 1 May honours workers, as in many countries around the world.',
    },
    {
      slug: 'coronation-day',
      name: 'Coronation Day',
      names: ['Coronation Day'],
      term: th('วันฉัตรมงคล'),
      about: 'Coronation Day, 4 May, marks the coronation of King Maha Vajiralongkorn (Rama X) in 2019.',
    },
    {
      slug: 'visakha-bucha',
      name: 'Visakha Bucha Day',
      names: ['Visakha Bucha Day'],
      term: th('วันวิสาขบูชา'),
      about:
        'Visakha Bucha Day, on the full moon of the sixth lunar month, marks the birth, ' +
        'enlightenment and passing of the Buddha, which tradition says all fell on the same day. ' +
        'Buddhists make merit, listen to sermons and in the evening walk around the temple with ' +
        'candles (wian tian).',
    },
    {
      slug: 'queen-suthidas-birthday',
      name: "Queen Suthida's Birthday",
      names: ["Queen Suthida's Birthday"],
      about:
        "Queen Suthida's Birthday, 3 June, celebrates the birthday of the Queen, who married King " +
        'Maha Vajiralongkorn in 2019.',
    },
    {
      slug: 'asalha-bucha',
      name: 'Asalha Bucha Day',
      names: ['Asalha Bucha Day'],
      term: th('วันอาสาฬหบูชา'),
      about:
        "Asalha Bucha Day, on the full moon of the eighth lunar month, marks the Buddha's first " +
        'sermon, to his first five disciples. It is the day before Khao Phansa, the start of ' +
        'Buddhist Lent.',
    },
    {
      slug: 'khao-phansa',
      name: 'Khao Phansa',
      names: ['Khao Phansa Day'],
      term: th('วันเข้าพรรษา'),
      about:
        'Khao Phansa is the start of Buddhist Lent, the three-month rains retreat when monks stay ' +
        'in their temples. People give candles and robes to the temples, and Ubon Ratchathani is ' +
        'known for its candle festival.',
    },
    {
      slug: 'kings-birthday',
      name: "King's Birthday",
      names: ["King Maha Vajiralongkorn's Birthday"],
      about:
        "The King's Birthday, 28 July, celebrates the birthday of King Maha Vajiralongkorn " +
        '(Rama X). Government buildings and streets are decorated with his portrait and yellow ' +
        'flags, and people make merit in his honour.',
    },
    {
      slug: 'mothers-day',
      name: "Mother's Day",
      names: ["Her Majesty the Queen Mother's Birthday"],
      term: th('วันแม่'),
      about:
        '12 August, the birthday of Queen Sirikit, the Queen Mother, is celebrated as Mother’s Day ' +
        "in Thailand. Children give their mothers jasmine garlands, the symbol of a mother's love.",
    },
    {
      slug: 'king-bhumibol-memorial-day',
      name: 'King Bhumibol Memorial Day',
      names: ['Anniversary for the death of King Bhumibol Adulyadej'],
      about:
        '13 October marks the death of King Bhumibol Adulyadej (Rama IX) in 2016, after 70 years ' +
        'on the throne. People make merit and lay flowers in his memory.',
    },
    {
      slug: 'chulalongkorn-day',
      name: 'Chulalongkorn Day',
      names: ['Chulalongkorn Day'],
      term: th('วันปิยมหาราช'),
      about:
        'Chulalongkorn Day, 23 October, remembers King Chulalongkorn (Rama V), who died on this ' +
        'day in 1910. He abolished slavery and modernised the country, and people lay flowers and ' +
        'incense at his equestrian statue in Bangkok.',
    },
    {
      slug: 'fathers-day',
      name: "Father's Day",
      names: ["National Father's Day"],
      term: th('วันพ่อ'),
      about:
        "5 December, the birthday of the late King Bhumibol Adulyadej (Rama IX), is Thailand's " +
        "National Day and Father's Day. People wear yellow, light candles in his memory and give " +
        'their fathers canna flowers.',
    },
    {
      slug: 'constitution-day',
      name: 'Constitution Day',
      names: ['Constitution Day'],
      term: th('วันรัฐธรรมนูญ'),
      about:
        "Constitution Day, 10 December, marks the granting of Thailand's first permanent " +
        'constitution in 1932, after the end of absolute monarchy.',
    },
  ],
  vn: [
    {
      slug: 'tet',
      name: 'Tết',
      names: ["Lunar New Year's Eve", 'Lunar New Year · Tet', 'Tet Holiday', 'Tet Holiday Start'],
      calendar: 'lunar',
      term: vi('Lịch nghỉ Tết'),
      about:
        "Tết Nguyên Đán, the Lunar New Year, is Vietnam's biggest festival and longest holiday. " +
        'Families clean and decorate their homes with peach blossom and kumquat trees, gather on ' +
        'the eve (Giao thừa) and visit relatives, giving lì xì, lucky money in red envelopes. ' +
        'Many businesses close for the week.',
    },
    {
      slug: 'hung-kings-day',
      name: "Hung Kings' Commemoration Day",
      names: ["Hung Kings' Commemoration Day"],
      calendar: 'lunar',
      term: vi('Giỗ Tổ Hùng Vương'),
      about:
        "Hung Kings' Commemoration Day, on the 10th day of the third lunar month, honours the Hùng " +
        'Kings, the legendary founders of Vietnam. The main ceremony and festival are held at the ' +
        'Hùng Temple in Phú Thọ.',
    },
    {
      slug: 'reunification-day',
      name: 'Reunification Day and Labour Day',
      names: ['Reunification Day', 'Labor Day'],
      term: vi('Lịch nghỉ 30/4 1/5'),
      about:
        'Reunification Day on 30 April marks the reunification of Vietnam in 1975, and ' +
        'International Labour Day follows on 1 May. Together they make one of the longest breaks ' +
        'of the year and a busy time for travel.',
    },
    {
      slug: 'national-day',
      name: 'National Day',
      names: ['National Day', 'National Day Holiday', 'National Day Holiday Start'],
      term: vi('Lịch nghỉ Quốc khánh'),
      about:
        "National Day, Quốc khánh, on 2 September marks Hồ Chí Minh's declaration of independence " +
        "in Hanoi's Ba Đình Square in 1945. Streets are hung with red flags, and the holiday is " +
        'two days, 2 September and a day next to it.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      term: vi('Tết Dương lịch'),
      about:
        "New Year's Day, Tết Dương lịch, on 1 January begins the international year. It is a " +
        'one-day holiday, sometimes joined to a weekend by swapping a working day.',
    },
  ],
  hk: [
    {
      slug: 'lunar-new-year',
      name: 'Lunar New Year',
      names: [
        'Lunar New Year',
        'Second day of Lunar New Year',
        'Third day of Lunar New Year',
        'Fourth day of Lunar New Year',
      ],
      calendar: 'lunar',
      about:
        "Lunar New Year is Hong Kong's biggest festival, with three public holidays from the first " +
        'day of the lunar year, or four when one of them falls on a Sunday. Families gather for a ' +
        'reunion dinner on the eve, visit relatives and give lai see, red packets, and there is a ' +
        'night parade and fireworks over Victoria Harbour.',
    },
    {
      slug: 'ching-ming-festival',
      name: 'Ching Ming Festival',
      names: ['Ching Ming Festival'],
      about:
        'Ching Ming Festival, the grave-sweeping day, falls in early April. Families visit the ' +
        'graves of their ancestors to clean them and offer food, flowers and incense.',
    },
    {
      slug: 'easter',
      name: 'Easter',
      names: ['Good Friday', 'Easter Monday'],
      about:
        'Hong Kong has three Easter holidays: Good Friday, the day after Good Friday, and Easter ' +
        'Monday. With the Sunday, they make a four-day break, and schools usually have their ' +
        'Easter holidays around them. Easter moves between March and April.',
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['Labour Day'],
      about: 'Labour Day on 1 May honours workers, as in many places around the world.',
    },
    {
      slug: 'buddhas-birthday',
      name: "Buddha's Birthday",
      names: ["Buddha's Birthday"],
      calendar: 'lunar',
      about:
        "Buddha's Birthday, on the eighth day of the fourth lunar month, celebrates the birth of " +
        'the Buddha. At temples people bathe statues of the infant Buddha, and the Cheung Chau Bun ' +
        'Festival is held on the same day.',
    },
    {
      slug: 'tuen-ng-festival',
      name: 'Tuen Ng Festival',
      names: ['Dragon Boat Festival'],
      calendar: 'lunar',
      about:
        'Tuen Ng, the Dragon Boat Festival, falls on the fifth day of the fifth lunar month and ' +
        'remembers the poet Qu Yuan. Dragon boat races are held around Hong Kong, at Stanley, ' +
        'Aberdeen and Tai O among others, and people eat zongzi, sticky rice dumplings.',
    },
    {
      slug: 'hksar-establishment-day',
      name: 'HKSAR Establishment Day',
      names: ['Hong Kong SAR Establishment Day'],
      about:
        'Hong Kong Special Administrative Region Establishment Day, 1 July, marks the transfer of ' +
        'sovereignty over Hong Kong from Britain to China in 1997. It begins with a flag-raising ' +
        'ceremony at Golden Bauhinia Square.',
    },
    {
      slug: 'mid-autumn-festival',
      name: 'Mid-Autumn Festival',
      names: ['Mid-Autumn Festival'],
      calendar: 'lunar',
      about:
        'The Mid-Autumn Festival falls on the 15th day of the eighth lunar month. Families gather ' +
        'to eat mooncakes and admire the full moon, and parks hold lantern displays. The public ' +
        'holiday is the day after the festival, since people stay out late the night before.',
    },
    {
      slug: 'national-day',
      name: 'National Day',
      names: ['National Day'],
      about:
        "National Day, 1 October, marks the founding of the People's Republic of China in 1949, " +
        'with a flag-raising ceremony at Golden Bauhinia Square in the morning.',
    },
    {
      slug: 'chung-yeung-festival',
      name: 'Chung Yeung Festival',
      names: ['Chung Yeung Festival'],
      calendar: 'lunar',
      about:
        "Chung Yeung Festival, on the ninth day of the ninth lunar month, is the second of the " +
        "year's two grave-sweeping days, when families visit and clean their ancestors' graves. " +
        'Many people also climb hills, a custom said to ward off misfortune.',
    },
    {
      slug: 'christmas',
      name: 'Christmas',
      names: ['Christmas Day', 'The first weekday after Christmas Day'],
      about:
        'Hong Kong has two Christmas holidays: Christmas Day and the first weekday after it. The ' +
        'harbourfront buildings are lit up through December, and churches hold services on the ' +
        'eve and the day.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      about:
        "New Year's Day, 1 January, starts the year after a countdown with fireworks over " +
        'Victoria Harbour on the eve.',
    },
  ],
  tw: [
    {
      slug: 'lunar-new-year',
      name: 'Lunar New Year',
      names: ["Little Lunar New Year's Eve", "Lunar New Year's Eve", 'Lunar New Year'],
      calendar: 'lunar',
      term: zhTW('春節連假'),
      about:
        "Lunar New Year is Taiwan's longest holiday. Families gather for a reunion dinner on the " +
        "eve, give hongbao, red envelopes, and visit the wife's family on the second day. The " +
        "break starts on Little New Year's Eve, the day before the eve, and lasts about a week.",
    },
    {
      slug: 'peace-memorial-day',
      name: 'Peace Memorial Day',
      names: ['Peace Memorial Day'],
      term: zhTW('228連假'),
      about:
        'Peace Memorial Day, 28 February, remembers the victims of the 228 Incident of 1947 and ' +
        'the years of martial law that followed. Memorial ceremonies are held at the 228 Peace ' +
        'Memorial Park in Taipei and around the island.',
    },
    {
      slug: 'tomb-sweeping-day',
      name: "Children's Day and Tomb Sweeping Day",
      names: ["Children's Day", 'Qing Ming Festival'],
      term: zhTW('清明連假'),
      about:
        "Children's Day on 4 April and the Qing Ming Festival, Tomb Sweeping Day, around 5 April " +
        'fall together, so Taiwan has a spring break of four or five days. Families visit their ' +
        "ancestors' graves to clean them and make offerings.",
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['Labour Day'],
      about: 'Labour Day on 1 May honours workers, as in many places around the world.',
    },
    {
      slug: 'dragon-boat-festival',
      name: 'Dragon Boat Festival',
      names: ['Dragon Boat Festival'],
      calendar: 'lunar',
      term: zhTW('端午節'),
      about:
        'The Dragon Boat Festival, on the fifth day of the fifth lunar month, remembers the poet ' +
        'Qu Yuan. Dragon boat races are held on rivers across Taiwan, and people eat zongzi, rice ' +
        'dumplings wrapped in bamboo leaves.',
    },
    {
      slug: 'mid-autumn-festival',
      name: 'Mid-Autumn Festival',
      names: ['Mid-Autumn Festival'],
      calendar: 'lunar',
      term: zhTW('中秋節'),
      about:
        'The Mid-Autumn Festival, on the 15th day of the eighth lunar month, is a time for families ' +
        'to eat mooncakes and pomelos and admire the full moon. In Taiwan it is also the night for ' +
        'barbecues with family and neighbours.',
    },
    {
      slug: 'teachers-day',
      name: "Teachers' Day",
      names: ["Teacher's Day · Confucius' Birthday"],
      about:
        "Teachers' Day, 28 September, is the birthday of Confucius. Ceremonies are held at " +
        'Confucius temples, especially in Taipei and Tainan.',
    },
    {
      slug: 'national-day',
      name: 'National Day',
      names: ['National Day'],
      term: zhTW('雙十國慶'),
      about:
        'National Day, Double Tenth Day, on 10 October marks the Wuchang Uprising of 1911, which ' +
        'led to the founding of the Republic of China. A ceremony is held in front of the ' +
        'Presidential Office in Taipei, with fireworks in the evening.',
    },
    {
      slug: 'retrocession-day',
      name: 'Retrocession Day',
      names: ['Retrocession Day'],
      about: 'Retrocession Day, 25 October, marks the end of Japanese rule over Taiwan in 1945.',
    },
    {
      slug: 'constitution-day',
      name: 'Constitution Day',
      names: ['Constitution Day'],
      about:
        'Constitution Day, 25 December, marks the day the Constitution of the Republic of China ' +
        'came into force in 1947.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day", 'Republic Day'],
      about:
        '1 January is New Year’s Day and the Founding Day of the Republic of China, established in ' +
        '1912. Crowds watch the Taipei 101 fireworks at midnight, and a flag-raising ceremony is ' +
        'held at the Presidential Office in the morning.',
    },
  ],
  kr: [
    {
      slug: 'seollal',
      name: 'Seollal',
      names: ["Seollal Holiday · Lunar New Year's Eve", 'Seollal · Korean Lunar New Year', 'Seollal Holiday · Day After'],
      calendar: 'lunar',
      term: ko('설날 연휴'),
      about:
        'Seollal, the Korean Lunar New Year, is a three-day holiday: the day before, the day itself ' +
        'and the day after. Families gather in their home towns, hold ancestral rites (charye), ' +
        'bow to their elders (sebae) and eat tteokguk, rice cake soup. A substitute holiday is ' +
        'given when one of the days falls on a Sunday or another holiday.',
    },
    {
      slug: 'independence-movement-day',
      name: 'Independence Movement Day',
      names: ['Independence Movement Day'],
      term: ko('삼일절'),
      about:
        'Independence Movement Day, Samiljeol, 1 March, remembers the March 1st Movement of 1919, ' +
        'when Koreans declared independence from Japanese rule. Ceremonies are held across the ' +
        'country, and the national flag is flown from homes.',
    },
    {
      slug: 'childrens-day',
      name: "Children's Day",
      names: ["Children's Day"],
      term: ko('어린이날'),
      about:
        "Children's Day, 5 May, is a day for families, with outings to parks and amusement parks " +
        'and presents for children.',
    },
    {
      slug: 'buddhas-birthday',
      name: "Buddha's Birthday",
      names: ["Buddha's Birthday"],
      calendar: 'lunar',
      term: ko('부처님오신날'),
      about:
        "Buddha's Birthday, on the eighth day of the fourth lunar month, is celebrated with " +
        'lanterns. Temples hang lotus lanterns and offer meals to visitors, and Seoul holds the ' +
        'Lotus Lantern Festival (Yeondeunghoe) parade before it.',
    },
    {
      slug: 'memorial-day',
      name: 'Memorial Day',
      names: ['Memorial Day'],
      term: ko('현충일'),
      about:
        'Memorial Day, Hyeonchungil, 6 June, honours those who died for the country. At 10 a.m. a ' +
        'siren sounds for a minute of silence, and the main ceremony is held at Seoul National ' +
        'Cemetery.',
    },
    {
      slug: 'liberation-day',
      name: 'National Liberation Day',
      names: ['National Liberation Day'],
      term: ko('광복절'),
      about:
        "National Liberation Day, Gwangbokjeol, 15 August, marks Korea's liberation from Japanese " +
        'rule in 1945, and the founding of the government of the Republic of Korea three years ' +
        'later.',
    },
    {
      slug: 'chuseok',
      name: 'Chuseok',
      names: ['Chuseok Holiday · Eve', 'Chuseok · Korean Thanksgiving', 'Chuseok Holiday · Day After'],
      calendar: 'lunar',
      term: ko('추석 연휴'),
      about:
        'Chuseok, the Korean harvest festival, falls on the 15th day of the eighth lunar month and ' +
        'is a three-day holiday with the days before and after. Families travel to their home ' +
        'towns, hold ancestral rites, visit family graves and eat songpyeon, half-moon rice cakes.',
    },
    {
      slug: 'national-foundation-day',
      name: 'National Foundation Day',
      names: ['National Foundation Day'],
      term: ko('개천절'),
      about:
        'National Foundation Day, Gaecheonjeol, 3 October, celebrates the legendary founding of ' +
        'Gojoseon, the first Korean kingdom, by Dangun in 2333 BC.',
    },
    {
      slug: 'hangeul-day',
      name: 'Hangeul Day',
      names: ['Hangeul Day'],
      term: ko('한글날'),
      about:
        'Hangeul Day, 9 October, celebrates the Korean alphabet, created under King Sejong the ' +
        'Great and proclaimed in 1446.',
    },
    {
      slug: 'christmas',
      name: 'Christmas',
      names: ['Christmas Day'],
      term: ko('성탄절'),
      about:
        'Christmas Day, 25 December, is a public holiday in Korea, where more than a quarter of ' +
        'people are Christian. It is a popular day for couples, and cities put up lights through ' +
        'December.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      term: ko('신정'),
      about:
        "New Year's Day, Sinjeong, on 1 January begins the solar year. Many people go to the east " +
        'coast or a hilltop to watch the first sunrise of the year, though the bigger family ' +
        'celebration is Seollal.',
    },
  ],
  au: [
    {
      slug: 'australia-day',
      name: 'Australia Day',
      names: ['Australia Day'],
      about:
        'Australia Day, 26 January, marks the arrival of the First Fleet at Sydney Cove in 1788. ' +
        'It is celebrated with citizenship ceremonies, community events and fireworks, and for ' +
        'many First Nations people it is a day of mourning.',
    },
    {
      slug: 'easter',
      name: 'Easter',
      names: ['Good Friday', 'Easter Saturday', 'Easter Sunday', 'Easter Monday'],
      about:
        'Easter gives Australia its longest public holiday weekend. Good Friday and Easter Monday ' +
        'are holidays everywhere, and most states and territories add Easter Saturday, Easter ' +
        "Sunday or both. Easter's date moves between March and April.",
    },
    {
      slug: 'anzac-day',
      name: 'Anzac Day',
      names: ['Anzac Day'],
      about:
        'Anzac Day, 25 April, remembers the Australians and New Zealanders who served and died in ' +
        'war, starting with the landing at Gallipoli in 1915. Dawn services are held at war ' +
        'memorials across the country, followed by marches.',
    },
    {
      slug: 'kings-birthday',
      name: "King's Birthday",
      names: ["King's Birthday"],
      about:
        "The King's Birthday holiday celebrates the King's official birthday, not his real one. " +
        'Most states and territories hold it on the second Monday of June, while Queensland and ' +
        'Western Australia hold it later in the year.',
    },
    {
      slug: 'labour-day',
      name: 'Labour Day',
      names: ['Labour Day', 'May Day', 'Eight Hours Day'],
      about:
        'Labour Day marks the eight-hour working day won by Australian workers in the 1850s. Each ' +
        'state and territory holds it at its own time of year: in March in Western Australia, ' +
        'Victoria and Tasmania, where it is Eight Hours Day, in May in Queensland and the Northern ' +
        'Territory, where it is May Day, and in October in New South Wales, the ACT and South ' +
        'Australia.',
    },
    {
      slug: 'melbourne-cup-day',
      name: 'Melbourne Cup Day',
      names: ['Melbourne Cup Day'],
      about:
        "Melbourne Cup Day, the first Tuesday of November, is the day of Australia's best-known " +
        'horse race, run at Flemington. It is a public holiday in Victoria, and offices across the ' +
        'country stop to watch the race.',
    },
    {
      slug: 'christmas',
      name: 'Christmas Day',
      names: ['Christmas Day'],
      about:
        'Christmas Day, 25 December, falls in summer in Australia, so many families celebrate with ' +
        'a barbecue, seafood or a day at the beach.',
    },
    {
      slug: 'boxing-day',
      name: 'Boxing Day',
      names: ['Boxing Day', 'Proclamation Day'],
      about:
        'Boxing Day, 26 December, is known for the post-Christmas sales, the start of the Sydney ' +
        'to Hobart yacht race and the Boxing Day Test at the Melbourne Cricket Ground. In South ' +
        'Australia the holiday is Proclamation Day.',
    },
    {
      slug: 'new-years-day',
      name: "New Year's Day",
      names: ["New Year's Day"],
      about:
        "New Year's Day, 1 January, starts the year after fireworks the night before, most " +
        'famously over Sydney Harbour.',
    },
  ],
};

const withoutDay = (name: string) => name.replace(/ · Day \d+$/, '');

// A name and what it shortens to: "Hari Raya Aidilfitri · Day 2 Holiday", "Hari Raya Aidilfitri · Day 2",
// "Hari Raya Aidilfitri".
function forms(name: string) {
  const out = [name];
  for (;;) {
    const last = out.at(-1)!;
    const next = withoutDay(last.replace(/ (Holiday|Substitute)$/, ''));
    if (next === last) return out;
    out.push(next);
  }
}

// "Eid al-Fitr · Day 1 Holiday" → "Eid al-Fitr"
export const baseName = (name: string) => forms(name).at(-1)!;

export const matches = (page: HolidayPageDef, holiday: PublicHoliday) =>
  forms(holiday.name).some((name) => page.names.includes(name));

// One of the holiday's own days, not a replacement or extra day off that comes with it.
export const isOwnDay = (page: HolidayPageDef, holiday: PublicHoliday) =>
  page.names.includes(withoutDay(holiday.name));

// A page exists only for a holiday the featured year has: that is the year its title gives.
export const holidayPages: HolidayPage[] = countries.flatMap((country) =>
  (DEFS[country.code] ?? [])
    .filter((def) => yearData(country, FEATURED_YEAR).publicHolidays.some((h) => matches(def, h)))
    .map((def) => ({ ...def, country })),
);

export const holidayPagePath = (page: HolidayPage) => `/${page.country.appId}/${page.slug}/`;

export const holidayPagesOf = (country: Country) => holidayPages.filter((page) => page.country === country);

export const findHolidayPage = (appId: string, slug: string) =>
  holidayPages.find((page) => page.country.appId === appId && page.slug === slug);

// The page for a row of the holiday tables, if that holiday has one.
export const holidayPageFor = (country: Country, holiday: PublicHoliday) =>
  holidayPages.find((page) => page.country === country && matches(page, holiday));

export const holidayDays = (page: HolidayPage, year: number) =>
  yearData(page.country, year).publicHolidays.filter((h) => matches(page, h));
