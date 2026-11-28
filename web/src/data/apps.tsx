import type { ReactNode } from 'react';

export type Policy =
  | { kind: 'calendar'; settings: string }
  | { kind: 'lunar' }
  | { kind: 'loan'; stored: string; exportFiles: boolean }
  | { kind: 'shelfbell' }
  | { kind: 'catnapped' }
  | { kind: 'furtress' };

export interface App {
  id: string; // URL slug: /<id>/ is the app page, /<id>/privacy.html its policy
  name: string;
  description: string;
  icon: string;
  url?: string; // Google Play listing, when the app is published on Android
  appStoreUrl?: string; // App Store listing, when the app is published on iOS
  comingSoon?: string; // shown instead of store badges before release
  iphoneApp?: string; // id of the app that is this app's iPhone version, when it is a different app
  unlisted?: boolean; // has a page (store listings link to it) but is left out of the app lists
  rating: string;
  downloads: string;
  reviews: string;
  countries: string[]; // ISO 3166-1 alpha-2 codes of the markets the app serves
  category: string;
  subCategory?: string; // schema.org applicationSubCategory, e.g. the genre of a game
  seo: { title: string; description: string; keywords?: string[] }; // <title>, meta description
  tagline: string;
  platforms: string;
  intro: ReactNode;
  features: ReactNode[];
  sections?: { heading: string; body: ReactNode }[];
  languages: string;
  privacy: string;
  note?: string;
  policy: Policy;
  updated: string; // privacy policy date
}

const L = (lang: string, text: string) => <span lang={lang}>{text}</span>;

const EVENTS = 'Your own calendar events on the matching days, if you allow it';
const WIDGET = 'A home screen widget showing today';
const CAL_PRIVACY =
  'No account and no sign-up. The holiday data is built into the app, and your settings stay on ' +
  'your phone. Calendar access is optional. The app shows ads from Google AdMob.';
const CAL_NOTE =
  'Not a government app. Holiday dates can be changed by the authorities after the app is ' +
  'updated, so check official announcements for anything important.';
const LOAN_PRIVACY =
  'No account and no sign-up. Your calculations stay on your phone; the only request the app ' +
  'makes by itself is for the policy rate Bank Negara Malaysia publishes. The app shows ads from ' +
  'Google AdMob.';
const LOAN_NOTE = "Figures are estimates. Your bank's offer is final.";
const UPDATED = '30 September 2026';

const play = (id: string) => `https://play.google.com/store/apps/details?id=${id}`;
// On iPhone every country calendar is one app, Lunar Calendar & Holidays, set to that country.
const LUNAR = 'lunar-calendar';
const LUNAR_APP_STORE = 'https://apps.apple.com/us/app/lunar-calendar-holidays/id6806542405';

// Every app with a page, including unlisted ones; `apps` is what the lists show.
export const allApps: App[] = [
  {
    id: 'malaysia-calendar',
    seo: {
      title: 'Malaysia Calendar: Public & School Holidays, Cuti Sekolah',
      description:
        'Malaysian public and school holidays by state (cuti umum, cuti sekolah), long weekends, jadual gaji, and Chinese lunar, Hijri and Tamil calendars. Free on Android and iPhone.',
    },
    name: 'Malaysia Calendar',
    description:
      'Plan your year with the Malaysia Calendar app, featuring public holidays, zodiac insights, and cultural events.',
    icon: '/app-icons/malaysia-calendar.webp',
    url: play('org.jm.malaysiahorsecalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '4.4',
    downloads: '500K+',
    reviews: '1.5K',
    countries: ['my'],
    category: 'Calendar',
    tagline: 'Malaysian holidays, school holidays and lunar calendar.',
    platforms: 'Android and iPhone',
    intro:
      'Malaysia Calendar shows public and school holidays for your state, long weekends, and the ' +
      'Chinese lunar, Hijri and Tamil calendars side by side. The holiday data is built into the ' +
      'app, so it works offline.',
    features: [
      'Public and school holidays (cuti umum, cuti sekolah), filtered by state',
      'Long weekend planner, including states with a Friday and Saturday weekend',
      'Salary and pension payment dates (jadual gaji)',
      'Horse racing days',
      'Chinese lunar calendar and Tong Shing almanac',
      'Hijri dates, Takwim and Islamic dates; Tamil calendar',
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'English, Bahasa Melayu and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language, state and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'singapore-calendar',
    seo: {
      title: 'Singapore Calendar: Public & School Holidays, Lunar Dates',
      description:
        'Singapore public holidays, MOE school holidays and long weekends, with Chinese lunar dates, a Tong Shing almanac, and Hijri and Tamil calendars. Free on Android and iPhone.',
    },
    name: 'Singapore Calendar',
    description:
      "Navigate Singapore's holidays and zodiac traditions with the Singapore Calendar app.",
    icon: '/app-icons/singapore-calendar.webp',
    url: play('org.kf.singaporehorsecalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '4.5',
    downloads: '50k+',
    reviews: '243',
    countries: ['sg'],
    category: 'Calendar',
    tagline: 'Singapore holidays, school holidays and lunar calendar.',
    platforms: 'Android and iPhone',
    intro:
      'Singapore Calendar shows public and school holidays, long weekends, and lunar dates with a ' +
      'Tong Shing almanac. The holiday data is built into the app, so it works offline.',
    features: [
      'Singapore public holidays',
      'MOE school holidays',
      'Long weekend planner',
      'Chinese lunar calendar and Tong Shing almanac',
      'Hijri dates and Tamil calendar',
      'Horse racing days',
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'English, Bahasa Melayu and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'kalendar-hijrah',
    seo: {
      title: 'Kalendar Hijrah Malaysia: Takwim Hijrah, Tarikh Islam & Cuti Umum',
      description:
        'Kalendar Hijrah with the Hijri date every day, the Takwim by state and Islamic dates, plus Malaysian public and school holidays and jadual gaji. Free on Android and iPhone.',
      keywords: [
        'Kalendar Hijrah', 'Kalendar Hijrah Malaysia', 'Takwim Hijrah', 'Kalendar Islam',
        'Tarikh Hijrah hari ini', 'Hijri calendar Malaysia', 'Islamic calendar Malaysia',
        'Takwim Malaysia', 'Waktu cuti umum', 'Jadual gaji',
      ],
    },
    name: 'Kalendar Hijrah Malaysia',
    description:
      'Kalendar Hijrah Malaysia offers precise Hijrah dates, the Takwim, and Islamic events for Malaysian Muslims.',
    icon: '/app-icons/kalendar-hijrah.webp',
    url: play('org.jm.kalendarhijrahmalaysia'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '4.3',
    downloads: '50K+',
    reviews: '164',
    countries: ['my'],
    category: 'Calendar',
    tagline: 'Hijri calendar, Takwim and Malaysian holidays.',
    platforms: 'Android and iPhone',
    intro:
      'Kalendar Hijrah Malaysia puts the Hijri date on every day, with the Takwim for your state, ' +
      'important Islamic dates, and Malaysian public and school holidays.',
    features: [
      'Hijri date on every day, with Malay month names',
      'Takwim table by state',
      'Important Islamic dates',
      'Public and school holidays, filtered by state',
      'Salary and pension payment dates (jadual gaji)',
      'Long weekend planner',
      'Chinese lunar and Tamil calendars, and an almanac',
      EVENTS,
      WIDGET,
    ],
    languages: 'English, Bahasa Melayu and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language, state and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'housing-loan-calculator',
    seo: {
      title: 'Housing Loan Calculator Malaysia: Instalment & Stamp Duty',
      description:
        'Malaysian home loan instalment, SPA and loan stamp duty, legal fees and the full payment schedule, with the rate from Bank Negara\'s OPR. Free on Android and iPhone.',
    },
    name: 'Housing Loan Calculator',
    description:
      'Simplify home financing with the Housing Loan Calculator app, estimating payments and interest rates.',
    icon: '/app-icons/housing-loan-calculator.webp',
    url: play('com.houseloancalculator'),
    appStoreUrl: 'https://apps.apple.com/my/app/housing-loan-calculator-my/id6806969416',
    rating: '4.4',
    downloads: '10K+',
    reviews: '47',
    countries: ['my'],
    category: 'Calculator',
    tagline: 'Home loan instalments, stamp duty and legal fees for Malaysia.',
    platforms: 'Android and iPhone',
    intro:
      'Housing Loan Calculator works out the monthly instalment on a Malaysian home loan, with ' +
      'stamp duty, legal fees and the full payment schedule, before you sign.',
    features: [
      'Monthly instalment on a standard home loan',
      'Stamp duty and legal fees for the sale and purchase agreement and the loan, and the total cash needed upfront',
      "Interest rate pre-filled from Bank Negara Malaysia's Overnight Policy Rate",
      'Payment schedule by year or by month, with charts',
      'Extra repayments: a monthly top-up or a one-off lump sum',
      'Affordability by debt service ratio',
      'Every calculation saved to history, with favourites',
    ],
    languages: 'English, Bahasa Melayu and Simplified Chinese.',
    privacy: LOAN_PRIVACY,
    note: LOAN_NOTE,
    policy: {
      kind: 'loan',
      stored: 'property price, down payment, loan term, interest rate, fees and results',
      exportFiles: false,
    },
    updated: UPDATED,
  },
  {
    id: 'thailand-calendar',
    seo: {
      title: 'Thailand Calendar (ปฏิทินประเทศไทย): Thai Holidays & Lunar Dates',
      description:
        'Thai public holidays and long weekends, the Thai lunar calendar with the Buddhist Era year, a Thai almanac, and Chinese lunar and Hijri dates. Free on Android and iPhone.',
    },
    name: 'Thailand Calendar',
    description:
      'Plan your year with the Thailand Calendar app, featuring public holidays, zodiac insights, and cultural events.',
    icon: '/app-icons/thailand-calendar.webp',
    url: play('org.kf.thaicalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '1K+',
    reviews: '-',
    countries: ['th'],
    category: 'Calendar',
    tagline: 'Thai holidays and the Thai lunar calendar.',
    platforms: 'Android and iPhone',
    intro: (
      <>
        Thailand Calendar ({L('th', 'ปฏิทินประเทศไทย')}) shows Thai public holidays, long weekends,
        and the Thai lunar calendar with the Buddhist Era year, alongside Chinese lunar and Hijri
        dates.
      </>
    ),
    features: [
      'Thai public holidays',
      'Long weekend planner',
      <>
        Thai lunar calendar with the Buddhist Era year, and a Thai almanac ({L('th', 'โหร')}) page
      </>,
      'Chinese lunar dates and a Tong Shing almanac',
      'Hijri date in the month view',
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'Thai, English, Bahasa Melayu, Burmese and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'vietnamese-calendar',
    seo: {
      title: 'Vietnamese Calendar (Lịch Vạn Niên): Holidays, Tết & Âm Lịch',
      description:
        'Vietnamese public holidays and the Tết break, long weekends, and the lunar calendar (âm lịch) with can chi and a traditional almanac. Free on Android and iPhone.',
    },
    name: 'Vietnamese Calendar',
    description:
      'Stay ahead with Vietnamese Calendar - the most comprehensive and feature-rich calendar designed specifically for Vietnamese!',
    icon: '/app-icons/vietnamese-calendar.webp',
    url: play('org.kf.vietnamesecalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '100+',
    reviews: '-',
    countries: ['vn'],
    category: 'Calendar',
    tagline: 'Vietnamese holidays, Tết and the lunar calendar.',
    platforms: 'Android and iPhone',
    intro: (
      <>
        Vietnamese Calendar ({L('vi', 'Lịch Vạn Niên - Âm Lịch')}) shows public holidays and the
        Tết break, long weekends, and the Vietnamese lunar calendar with can chi and a traditional
        almanac.
      </>
    ),
    features: [
      'Public holidays and the Tết break',
      'Long weekend planner',
      'Vietnamese lunar calendar, with the Chinese lunar date alongside',
      'Can chi year and zodiac, with the Cat as the fourth sign',
      'Vietnamese and Chinese almanac pages',
      'Hijri date on every day',
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'Vietnamese, English, Bahasa Melayu and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'hong-kong-calendar',
    seo: {
      title: 'Hong Kong Calendar (香港月曆): Holidays & Lunar Calendar',
      description:
        'Hong Kong general holidays, school holidays and long weekends, with lunar dates (農曆), the 24 solar terms and a Tong Shing almanac (通勝). Free on Android and iPhone.',
    },
    name: 'Hong Kong Calendar',
    description:
      'Hong Kong public holidays, lunar dates (農曆), school terms, and local festivals — fully offline in English, Traditional, and Simplified Chinese, with no sign-up needed.',
    icon: '/app-icons/hong-kong-calendar.webp',
    url: play('org.kf.hongkongcalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '1K+',
    reviews: '-',
    countries: ['hk'],
    category: 'Calendar',
    tagline: 'Hong Kong holidays, school holidays and lunar calendar.',
    platforms: 'Android and iPhone',
    intro: (
      <>
        Hong Kong Calendar ({L('zh-Hant-HK', '香港月曆')}) shows general holidays, school holidays,
        long weekends and lunar dates ({L('zh-Hant-HK', '農曆')}) with the solar terms and a Tong
        Shing almanac.
      </>
    ),
    features: [
      'General holidays',
      'School holidays',
      'Long weekend planner',
      'Lunar calendar in Traditional Chinese, with the 24 solar terms',
      <>Tong Shing almanac ({L('zh-Hant-HK', '通勝')})</>,
      'Hijri date',
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'Traditional Chinese, Simplified Chinese and English.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'taiwan-calendar',
    seo: {
      title: 'Taiwan Calendar (台灣月曆): Holidays, Make-up Days & Lunar',
      description:
        'Taiwan national holidays and make-up workdays, long weekends and school breaks, with the lunar calendar, ROC (民國) year and farmer\'s almanac (農民曆). Free on Android and iPhone.',
    },
    name: 'Taiwan Calendar',
    description:
      "Taiwan's official public holidays, make-up workdays, and long weekends at a glance — with the lunar calendar, 24 solar terms, school breaks, and your own calendar events, in English and Traditional Chinese.",
    icon: '/app-icons/taiwan-calendar.webp',
    url: play('org.kf.taiwancalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '100+',
    reviews: '-',
    countries: ['tw'],
    category: 'Calendar',
    tagline: 'Taiwan holidays, make-up workdays and lunar calendar.',
    platforms: 'Android and iPhone',
    intro: (
      <>
        Taiwan Calendar ({L('zh-Hant-TW', '台灣月曆')}) shows national holidays with make-up
        workdays, long weekends and school breaks, with the lunar calendar and the ROC (
        {L('zh-Hant-TW', '民國')}) year.
      </>
    ),
    features: [
      'National holidays and make-up workdays',
      'Long weekend planner',
      'School breaks',
      <>ROC ({L('zh-Hant-TW', '民國')}) year next to the Western year</>,
      'Lunar calendar in Traditional Chinese',
      <>Farmer&apos;s almanac ({L('zh-Hant-TW', '農民曆')})</>,
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'Traditional Chinese, Simplified Chinese and English.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'south-korea-calendar',
    seo: {
      title: 'South Korea Calendar (한국 달력): Holidays & Lunar Dates',
      description:
        'Korean public and substitute holidays (대체공휴일), long weekends and school holidays, with Korean and Chinese lunar dates and a 만세력 almanac. Free on Android and iPhone.',
    },
    name: 'South Korea Calendar',
    description:
      "South Korea's public and substitute holidays with solar and lunar dates side by side — spot long weekends, follow school breaks, and keep Seollal, Chuseok, and more on a home-screen widget.",
    icon: '/app-icons/south-korea-calendar.webp',
    url: play('org.kf.southkoreacalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '100+',
    reviews: '-',
    countries: ['kr'],
    category: 'Calendar',
    tagline: 'Korean holidays, substitute holidays and lunar calendar.',
    platforms: 'Android and iPhone',
    intro: (
      <>
        South Korea Calendar ({L('ko', '한국 달력')}) shows public holidays and substitute
        holidays, long weekends and school holidays, with Korean and Chinese lunar dates on every
        day.
      </>
    ),
    features: [
      <>Public holidays and substitute holidays ({L('ko', '대체공휴일')})</>,
      'Long weekend planner',
      'School holiday dates',
      'Korean and Chinese lunar dates on every day, with ganzhi and zodiac',
      <>Korean almanac ({L('ko', '만세력')}) and Chinese almanac pages</>,
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'Korean, English and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'indonesia-calendar',
    seo: {
      title: 'Indonesia Calendar (Kalender Indonesia): Holidays & Cuti Bersama',
      description:
        'Indonesian national holidays and cuti bersama, school holidays by province, long weekends, the Javanese pasaran, and Hijri and Chinese lunar dates. Free on Android and iPhone.',
    },
    name: 'Indonesia Calendar',
    description:
      "Indonesia's national holidays and cuti bersama, plus school breaks and regional holidays for all 38 provinces — with Hijri dates, a zoomable yearly almanac, and a long-weekend finder.",
    icon: '/app-icons/indonesia-calendar.webp',
    url: play('org.kf.indonesiacalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '100+',
    reviews: '-',
    countries: ['id'],
    category: 'Calendar',
    tagline: 'Indonesian holidays, cuti bersama and Javanese calendar.',
    platforms: 'Android and iPhone',
    intro: (
      <>
        Indonesia Calendar ({L('id', 'Kalender Indonesia')}) shows national holidays and cuti
        bersama, school holidays by province, long weekends, and the Javanese, Hijri and Chinese
        lunar calendars.
      </>
    ),
    features: [
      'National holidays, cuti bersama and provincial anniversaries',
      'School holidays, filtered by province',
      'Long weekend planner',
      'Javanese date and pasaran',
      'Hijri date, a yearly Takwim table and Islamic dates',
      'Chinese lunar calendar, almanac and zodiac outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'Bahasa Indonesia, English and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language, province and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'australia-calendar',
    seo: {
      title: 'Australia Calendar: Public Holidays & School Terms by State',
      description:
        'Australian public holidays and government school terms for every state and territory, long weekends, and the Chinese lunar calendar with an almanac. Free on Android and iPhone.',
    },
    name: 'Australia Calendar',
    description:
      'Public holidays and government school terms for every state and territory, long weekends, and the Chinese lunar calendar with an almanac.',
    icon: '/app-icons/australia-calendar.webp',
    url: play('org.kf.australiacalendar'),
    appStoreUrl: LUNAR_APP_STORE,
    iphoneApp: LUNAR,
    rating: '-',
    downloads: '10+',
    reviews: '-',
    countries: ['au'],
    category: 'Calendar',
    tagline: 'Australian public holidays and school terms by state.',
    platforms: 'Android and iPhone',
    intro:
      'Australia Calendar shows public holidays and government school terms for your state or ' +
      'territory, long weekends, and the Chinese lunar calendar.',
    features: [
      'Public holidays by state or territory, including substitute days',
      'Government school terms for each state',
      'Long weekend planner',
      'Chinese lunar calendar, with ganzhi, zodiac and solar terms',
      'Chinese almanac page, in English or Chinese',
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages: 'English and Simplified Chinese.',
    privacy: CAL_PRIVACY,
    note: CAL_NOTE,
    policy: { kind: 'calendar', settings: 'language, state or territory and weekend days' },
    updated: UPDATED,
  },
  {
    id: 'car-loan-calculator',
    seo: {
      title: 'Car Loan Calculator Malaysia: Instalment, Road Tax & Insurance',
      description:
        'Malaysian car loan instalment, JPJ road tax, motor insurance and affordability after EPF, SOCSO and PCB, with loans compared side by side. Free on Android and iPhone.',
    },
    name: 'Car Loan Calculator MY',
    description:
      'Malaysia car loan, HP, road tax, insurance & affordability calculator for ICE & EV Vehicles. Calculate monthly payments, interest rates, and total costs for your car financing needs.',
    icon: '/app-icons/car-loan-calculator.webp',
    url: play('org.kf.carloancalculatormalaysia'),
    appStoreUrl: 'https://apps.apple.com/my/app/car-loan-calculator-my/id6806989718',
    rating: '-',
    downloads: '10+',
    reviews: '-',
    countries: ['my'],
    category: 'Calculator',
    tagline: 'Car loan, road tax and insurance for Malaysia.',
    platforms: 'Android and iPhone',
    intro:
      'Car Loan Calculator MY works out the monthly payment on a Malaysian car loan, with road ' +
      'tax, insurance and how much you can afford. No sign-up, and it works offline.',
    features: [
      'Monthly instalment for a flat-rate or variable-rate loan of 12 to 108 months, with the full payment schedule',
      "Variable rate based on Bank Negara Malaysia's Overnight Policy Rate",
      'Compare up to three loans side by side, and export the comparison as a PDF or image',
      'Affordability: take-home pay after EPF, SOCSO, EIS and PCB, then the largest instalment, loan and car price you can manage',
      'JPJ road tax for petrol, diesel and electric cars, for Peninsular Malaysia or Sabah, Sarawak and Labuan',
      'Motor insurance estimate with no-claim discount, add-ons and a takaful option',
      'Every calculation saved to history, with favourites',
    ],
    languages: 'English, Bahasa Melayu and Simplified Chinese.',
    privacy: LOAN_PRIVACY,
    note: LOAN_NOTE,
    policy: {
      kind: 'loan',
      stored: 'car price, down payment, loan term, interest rate, vehicle details and results',
      exportFiles: true,
    },
    updated: UPDATED,
  },
  {
    id: 'lunar-calendar',
    seo: {
      title: 'Lunar Calendar & Holidays: Chinese Lunar Calendar (农历) for iPhone',
      description:
        'Chinese lunar calendar (农历) with the lunar date every day, Tong Shing almanac, and public and school holidays for nine countries in Asia and Australia. Free on iPhone.',
      keywords: [
        'Chinese lunar calendar', 'lunar calendar app', 'Chinese calendar', '农历', '阴历',
        '万年历', '通胜', '黄历', 'lunar calendar iPhone', 'Tong Shing', 'Chinese almanac',
      ],
    },
    name: 'Lunar Calendar & Holidays',
    description:
      'One calendar for nine countries — pick yours and get every public holiday, school break, and long weekend worth booking leave for, with the lunar date daily and a Chinese almanac. No sign-up.',
    icon: '/app-icons/lunar-calendar.webp',
    appStoreUrl: LUNAR_APP_STORE,
    unlisted: true,
    rating: '5.0',
    downloads: '-',
    reviews: '1',
    countries: ['my', 'sg', 'id', 'th', 'vn', 'hk', 'tw', 'kr', 'au'],
    category: 'Calendar',
    tagline: 'Holidays and lunar dates for nine countries.',
    platforms: 'iPhone',
    intro:
      'Lunar Calendar & Holidays is one calendar for nine countries: Malaysia, Singapore, ' +
      'Indonesia, Thailand, Vietnam, Hong Kong, Taiwan, South Korea and Australia. Pick your ' +
      'country to see its public holidays, school breaks and long weekends, with the lunar date on ' +
      'every day.',
    features: [
      'Nine countries in one app, chosen in Settings',
      'Public holidays, with a state or province filter for Malaysia, Indonesia and Australia',
      'School holidays and a long weekend planner',
      'The Chinese lunar date every day, plus Hijri, Tamil, Javanese, Thai, Vietnamese and Korean dates where they apply',
      <>
        Chinese almanac ({L('zh-Hant', '通勝')}), and Korean, Vietnamese and Thai almanac pages
      </>,
      'Zodiac year outlook',
      EVENTS,
      WIDGET,
    ],
    languages:
      'English, Bahasa Indonesia, Bahasa Melayu, Burmese, Korean, Thai, Vietnamese, Simplified Chinese and Traditional Chinese.',
    privacy:
      'No account and no sign-up. Location is asked for once, only to choose your country, and ' +
      'calendar access is optional. The app shows ads from Google AdMob and never asks to track you.',
    note: CAL_NOTE,
    policy: { kind: 'lunar' },
    updated: UPDATED,
  },
  {
    id: 'shelfbell',
    seo: {
      title: 'Shelfbell: Expiry Date Reminder for Food & Medicine',
      description:
        'Track the expiry dates of food, medicine and more. Scan the barcode or the label and get one reminder a day before things expire. No sign-up. For Android and iPhone.',
    },
    name: 'Shelfbell',
    description:
      'Expiry date reminders for food, medicine and anything else on your shelf. Scan the barcode or the label, and get one reminder a day before things run out.',
    icon: '/app-icons/shelfbell.png',
    url: play('org.kf.expirydatereminder'),
    appStoreUrl: 'https://apps.apple.com/my/app/shelfbell-expiry-reminder/id6819032882',
    rating: '-',
    downloads: '5+',
    reviews: '-',
    countries: [],
    category: 'Reminder',
    tagline: 'Expiry date reminders for food, medicine and more.',
    platforms: 'Android and iPhone',
    intro:
      'Shelfbell keeps track of expiry dates for food, medicine and anything else on your shelf, ' +
      'and reminds you before they run out. Add items by hand, by scanning a barcode, or by ' +
      'photographing the label; the label is read on your phone.',
    features: [
      'Scan the barcode: items you added before fill themselves in',
      'Scan the label: the expiry and manufacture dates are read on the phone, and you check them first',
      'Expiry worked out from the manufacture date and shelf life',
      'One reminder a day at the time you choose, 7, 3 or 1 days before, or any days you like',
      'Opened items too: "use within 12 months after opening"',
      'Search, filter by category and sort by expiry date',
      'Back up everything, photos included, to one file, with an optional password',
      'Optional sync between your phones through your own Google Drive',
    ],
    sections: [
      {
        heading: 'Google Drive (optional)',
        body:
          'If you connect Google Drive, Shelfbell keeps a copy of your items, photos and settings ' +
          'in a hidden folder in your own Drive, so they stay in step across your phones and can be ' +
          'restored. The app asks only for access to that folder (drive.appdata). It cannot see ' +
          'your other files, and we run no server of our own.',
      },
    ],
    languages: 'English, Bahasa Melayu and Simplified Chinese.',
    privacy:
      'No account and no sign-up. Your items stay on your phone; Google Drive is optional and uses ' +
      'only a hidden folder in your own Drive. The app shows ads from Google AdMob.',
    policy: { kind: 'shelfbell' },
    updated: '4 October 2026',
  },
  {
    id: 'catnapped',
    seo: {
      title: 'Catnapped: Box the Cats, a Cat and Mouse Puzzle Game',
      description:
        'Push rows of crates, pen the cats in until they nap and grab the cheese: 120 levels in ten worlds, with skills and costumes. Free on Android, iPhone and iPad.',
      keywords: [
        'Catnapped', 'Catnapped game', 'cat and mouse game', 'cat and mouse puzzle', 'puzzle game',
        'crate pushing puzzle', 'block pushing game', 'cat game', 'mouse game', 'offline puzzle game',
        'free puzzle game', 'casual puzzle game',
      ],
    },
    name: 'Catnapped',
    description:
      'A cosy cat-and-mouse puzzle game: push rows of crates, pen the cats in until they nap, and grab the cheese. 120 levels across ten worlds.',
    icon: '/app-icons/catnapped.webp',
    url: play('org.kf.catnapped'),
    appStoreUrl: 'https://apps.apple.com/my/app/catnapped-cat-mouse-puzzle/id6824985859',
    rating: '-',
    downloads: '10+',
    reviews: '-',
    countries: [],
    category: 'Game',
    subCategory: 'Puzzle',
    tagline: 'Box in the cats. Grab the cheese.',
    platforms: 'Android, iPhone and iPad',
    intro:
      'Catnapped is a puzzle game for a small mouse in a big house full of cats. Push rows of ' +
      'crates to shut each cat into a tiny space until it gives up and naps. Get every cat napping ' +
      'at once and they all turn into cheese.',
    features: [
      '120 levels across ten worlds, from the Kitchen and the Garden up to the Museum and the Snowfield',
      'Push a whole row of crates at once, in straight lines; the mouse itself can step diagonally',
      'Five kinds of cat: orange tabbies, grey hunters, zoomies, bruisers and shadow cats, and masked cats that slip between corners',
      'A skill to learn in every world, such as Hop, Squeak and Catnip; carry two into each level',
      'A mouse costume for every world you clear: chef, pirate, hero and more',
      'Mousetraps to spring with a crate, sticky honey, robot vacuums, and waves of cats that grow if you take too long',
      'Up to three stars a level: clear it, dodge the cats, beat the par time',
      'An on-screen pad with eight directions, or touch and hold where you want to go, on phones and tablets',
    ],
    sections: [
      {
        heading: 'How to play',
        body:
          'Walk into a crate to push it up, down, left or right; a whole row slides along if there ' +
          'is room at the end. Shut a cat into a small space away from you and it gives up and naps. ' +
          'When every cat is napping at once, they all turn into cheese. Eat the cheese for points, ' +
          'and save it up for extra lives, level tips and costumes.',
      },
      {
        heading: 'Free, with ads',
        body:
          'Catnapped is free and has no purchases. A full-screen ad comes now and then between ' +
          'games, never a banner, and you can choose to watch a short video for a reward such as an ' +
          'extra life; every reward can be paid for with cheese instead. The game plays offline.',
      },
    ],
    languages:
      'English, Bahasa Indonesia, Bahasa Melayu, Thai, Vietnamese, Simplified Chinese and Traditional Chinese.',
    privacy:
      'No account and no sign-up. Your progress stays on your device, and the game plays offline. ' +
      'It shows ads from Google AdMob and never asks to track you on iPhone and iPad.',
    policy: { kind: 'catnapped' },
    updated: '9 November 2026',
  },
  {
    id: 'furtress',
    seo: {
      title: 'Furtress: Cat Tower Defense, Guard the Cheese from Mice',
      description:
        'Seat cats beside the path, grow their cat trees and shoo every mouse before it reaches the cheese: 144 levels in twelve worlds. Free on Android, iPhone and iPad.',
      keywords: [
        'Furtress', 'Furtress game', 'cat tower defense', 'tower defense game', 'cat and mouse game',
        'cat game', 'mouse game', 'strategy game', 'offline tower defense', 'free tower defense',
        'casual strategy game', 'tower defence',
      ],
    },
    name: 'Furtress',
    description:
      'A cat tower defense game: seat cats beside the path, grow their cat trees and shoo every mouse before it reaches the cheese. 144 levels across twelve worlds.',
    icon: '/app-icons/furtress.webp',
    url: play('org.kf.furtress'),
    appStoreUrl: 'https://apps.apple.com/my/app/furtress-cat-tower-defense/id6827188919',
    rating: '-',
    downloads: '5+',
    reviews: '-',
    countries: [],
    category: 'Game',
    subCategory: 'Strategy',
    tagline: 'Guard the cheese. Shoo the mice.',
    platforms: 'Android, iPhone and iPad',
    intro:
      'Furtress is a tower defense game about cats guarding the pantry. The mice are after the ' +
      'cheese, and only your cats stand in their way. A cat never hurts a mouse: it scares it off, ' +
      'and every mouse sent running home drops fish to spend on more cats and taller trees.',
    features: [
      '144 levels across twelve worlds, from the Kitchen and the Garden up to the Bathroom and the Bedroom, each with a twist such as swing gates, trapdoors, toy trains or ice',
      'Thirteen kinds of cat: tabbies that swat, hunters that throw, a basket of kittens, a singing Siamese, a Sphynx with a laser and more; each cat tree grows taller with every upgrade',
      'Eighteen kinds of mouse, from lid knights behind their shields to hamster balls, gliders and diggers, with a mini boss and a boss in every world',
      'Five champions who take to the board beside your cats, each with a power of their own',
      'Twelve powers to learn, one in every world, such as mousetraps, honey and a robot vacuum; carry two into each level',
      'An outfit for your champions from every world you clear, and a gold one for every star in it',
      'The Cat Tree: spend your stars on upgrades for the house and for each cat',
      'A daily board, endless waves in every world you clear and three challenges on every cleared level',
      'Up to three stars a level: keep every wedge of cheese',
      'On phones and tablets, with the board beside its panel when a tablet is on its side',
    ],
    sections: [
      {
        heading: 'How to play',
        body:
          'Seat your cats on cat trees beside the path, anywhere there is free floor. Swing the ' +
          'gates to send the mice the long way round, move your cats between waves and keep your ' +
          'powers for the wave that needs them. A mouse that reaches the pantry runs off with a ' +
          'wedge of cheese, but catch it on its way home and the wedge is saved.',
      },
      {
        heading: 'Free, with ads',
        body:
          'Furtress is free and has no purchases. An ad break comes now and then between games, ' +
          'never a banner, and you can choose to watch a short video to keep playing, skip a level ' +
          'or unlock tips; treats you save pay for the same. The game plays offline.',
      },
    ],
    languages:
      'English, Bahasa Indonesia, Bahasa Melayu, Thai, Vietnamese, Simplified Chinese and Traditional Chinese.',
    privacy:
      'No account and no sign-up. Your progress stays on your device, and the game plays offline. ' +
      'It shows ads from Google AdMob and never asks to track you on iPhone and iPad.',
    policy: { kind: 'furtress' },
    updated: '9 November 2026',
  },
];

export const apps = allApps.filter((a) => !a.unlisted);

export const findApp = (id: string) => allApps.find((a) => a.id === id);
