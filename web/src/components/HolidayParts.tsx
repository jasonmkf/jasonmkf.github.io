import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import StoreBadges from '@/components/StoreBadges';
import { findApp, type App } from '@/data/apps';
import {
  addDays,
  countries,
  dayMonth,
  daysBetween,
  hasSchoolIn,
  holidayPath,
  isNational,
  longWeekends,
  regionsOf,
  schoolBreaks,
  shortDate,
  toDate,
  viewsFor,
  yearData,
  YEARS_BY_RELEVANCE,
  type Country,
  type HolidayView,
  type LongWeekend,
  type Observance,
  type PublicHoliday,
  type SchoolPeriod,
  type Term,
} from '@/data/holidays';
import { localizedHolidayPaths, localizedHolidays } from '@/data/localized-holidays';
import { holidayPageFor, holidayPagePath } from '@/data/holiday-pages';
import { hasStatePage, statePath } from '@/data/state-pages';

export type View = HolidayView;

export const viewLabel = (c: Country, view: View, year: number) =>
  view === 'calendar'
    ? `${c.name} Calendar ${year}`
    : view === 'public'
      ? `${c.name} Public Holidays ${year}`
      : `${c.name} School Holidays ${year}`;

export function Terms({ terms }: { terms: Term[] }) {
  if (terms.length === 0) return null;
  return (
    <ul className="mt-5 flex flex-wrap justify-center sm:justify-start gap-2">
      {terms.map((t) => (
        <li
          key={t.text}
          lang={t.lang}
          className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-purple-100 ring-1 ring-inset ring-white/15 sm:px-3 sm:text-sm"
        >
          {t.text}
        </li>
      ))}
    </ul>
  );
}

export interface HeroStat {
  value: string | number | undefined; // left out when empty or 0
  label: string;
}

export interface StatLabels {
  publicHolidays: string;
  longWeekends: string;
  festivals: string;
  nationwide: string;
  regional: string;
  schoolBreaks: string;
  daysOffSchool: string;
  regions?: string; // the country's own word for its states or provinces if left out
}

const STATS: StatLabels = {
  publicHolidays: 'Public holidays',
  longWeekends: 'Long weekends',
  festivals: 'Festivals',
  nationwide: 'Nationwide',
  regional: 'Regional',
  schoolBreaks: 'School breaks',
  daysOffSchool: 'Days off school',
};

// Regional school data (Australia, Indonesia) names the state on every period.
export const regionalSchool = (c: Country, year: number) => yearData(c, year).school.some((p) => p.regions);

// The numbers the hero leads with, the same ones the page's intro gives.
export function heroStats(c: Country, view: View, year: number, labels: StatLabels = STATS): HeroStat[] {
  const { publicHolidays, observances } = yearData(c, year);
  const weekends = { value: longWeekends(c, year).length, label: labels.longWeekends };
  if (view === 'public') {
    const national = publicHolidays.filter(isNational).length;
    return [
      { value: national, label: labels.nationwide },
      ...(regionsOf(c, year).length > 0 ? [{ value: publicHolidays.length - national, label: labels.regional }] : []),
      weekends,
    ];
  }
  if (view === 'school') {
    const breaks = schoolBreaks(c, year);
    if (regionalSchool(c, year)) {
      return [{ value: new Set(breaks.flatMap((p) => p.regions ?? [])).size, label: labels.regions ?? c.regionNounPlural }];
    }
    return [
      { value: breaks.length, label: labels.schoolBreaks },
      { value: breaks.reduce((n, p) => n + daysBetween(p.start, p.end), 0), label: labels.daysOffSchool },
    ];
  }
  return [
    { value: publicHolidays.length, label: labels.publicHolidays },
    weekends,
    { value: observances.length, label: labels.festivals },
  ];
}

// The top of the holiday and calendar pages: the title, its search terms and a few numbers, beside
// the app download, which the pages exist to bring in.
export function HolidayHero({
  crumbs,
  h1,
  terms,
  stats,
  promo,
  languages,
  accent,
}: {
  crumbs: { name: string; path: string }[];
  h1: string;
  terms: Term[];
  stats: HeroStat[];
  promo: React.ReactNode;
  languages?: React.ReactNode;
  accent?: string; // the part of the title that gets the accent; the last word if left out
}) {
  // The year gets the accent: the last word of the English titles, anywhere in the translated ones.
  const at = accent ? h1.indexOf(accent) : -1;
  const [before, accented, after] =
    at >= 0
      ? [h1.slice(0, at), accent!, h1.slice(at + accent!.length)]
      : [h1.slice(0, h1.lastIndexOf(' ') + 1), h1.slice(h1.lastIndexOf(' ') + 1), ''];
  const shown = stats.filter((s) => s.value);
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-900">
      <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <Breadcrumbs items={crumbs} />
          {languages}
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] items-center gap-10 lg:gap-14">
          <div className="text-center sm:text-left">
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
              {before}
              <span className="bg-gradient-to-r from-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
                {accented}
              </span>
              {after}
            </h1>
            <Terms terms={terms} />
            {shown.length > 0 && (
              <dl className="mt-8 flex flex-wrap justify-center sm:justify-start gap-x-6 gap-y-5 sm:gap-x-10">
                {shown.map((s) => (
                  <div key={s.label}>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-purple-300 sm:text-xs sm:tracking-widest">
                      {s.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {promo}
        </div>
      </div>
    </div>
  );
}

// Every holiday page of one country, by year: the links that tie them together.
// `language`: a translation's slug, to link that language's pages instead of the English ones.
export function HolidayNav({ country, current, language }: { country: Country; current?: string; language?: string }) {
  const groups = YEARS_BY_RELEVANCE.map((year) => ({
    year,
    links: language
      ? localizedHolidays.filter((page) => page.country === country && page.year === year && page.copy.slug === language).map((page) => ({
          path: localizedHolidayPaths(page).localized,
          label: `${page.copy.navigation[page.view]} ${year}`,
        }))
      : viewsFor(country, year).map((view) => ({
          path: holidayPath(country, view, year),
          label: viewLabel(country, view, year),
        })),
  })).filter(({ links }) => links.length > 0);

  return (
    <div className="space-y-3">
      {groups.map(({ year, links }) => (
        <ul key={year} className="flex flex-wrap gap-2">
          {links.map(({ path, label }) => {
            const active = path === current;
            return (
              <li key={path}>
                <Link
                  href={path}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors ${
                    active
                      ? 'bg-purple-700 text-white ring-purple-700'
                      : 'bg-white text-purple-800 ring-purple-200 hover:bg-purple-50'
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}

function Where({ h, country }: { h: PublicHoliday; country: Country }) {
  if (h.government) return <>Government offices only</>;
  if (!h.states) return <>Nationwide</>;
  return (
    <>
      {h.states.join(', ')}
      <span className="sr-only"> ({h.states.length === 1 ? country.regionNoun : country.regionNounPlural})</span>
    </>
  );
}

// The holiday's name, linked to its own page when it has one and that is not this page.
function HolidayName({ h, country, current }: { h: PublicHoliday; country: Country; current?: string }) {
  const showCn = (country.code === 'my' || country.code === 'sg') && h.cn;
  const page = holidayPageFor(country, h);
  const path = page && holidayPagePath(page);
  return (
    <>
      {path && path !== current ? (
        <Link href={path} className="font-medium text-purple-800 hover:underline">
          {h.name}
        </Link>
      ) : (
        <span className="font-medium text-gray-900">{h.name}</span>
      )}
      {h.local && (
        <span className="block text-sm text-gray-500" lang={localLang(country)}>
          {h.local}
        </span>
      )}
      {showCn && (
        <span className="block text-sm text-gray-500" lang="zh-Hans">
          {h.cn}
        </span>
      )}
    </>
  );
}

export const localLang = (c: Country) =>
  ({ my: 'ms', sg: 'en', id: 'id', th: 'th', vn: 'vi', hk: 'zh-Hant-HK', tw: 'zh-Hant-TW', kr: 'ko', au: 'en' })[
    c.code
  ] ?? 'en';

export function PublicHolidayTable({
  holidays,
  country,
  current,
}: {
  holidays: PublicHoliday[];
  country: Country;
  current?: string; // the page the table is on, which its names do not link to
}) {
  return (
    <div className="overflow-x-auto rounded-2xl ring-1 ring-gray-200 bg-white">
      <table className="w-full text-left">
        <thead className="bg-purple-50 text-sm text-purple-900">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Date</th>
            <th scope="col" className="px-4 py-3 font-semibold">Holiday</th>
            <th scope="col" className="px-4 py-3 font-semibold">Where</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {holidays.map((h, i) => (
            <tr key={`${h.date}-${i}`} className={isNational(h) ? '' : 'bg-amber-50/40'}>
              <td className="px-4 py-3 align-top whitespace-nowrap text-gray-900">
                <time dateTime={h.date}>{shortDate(h.date)}</time>
              </td>
              <td className="px-4 py-3 align-top">
                <HolidayName h={h} country={country} current={current} />
              </td>
              <td className="px-4 py-3 align-top text-sm text-gray-600">
                <Where h={h} country={country} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// The words a translated page swaps in for the English ones.
export interface WeekendWords {
  date: (date: string) => string;
  days: (n: number) => string;
  holiday: (name: string) => string; // the English holiday name, translated
}

export function LongWeekendList({ weekends, words }: { weekends: LongWeekend[]; words?: WeekendWords }) {
  const date = words?.date ?? shortDate;
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {weekends.map((w) => (
        <li key={w.start} className="rounded-2xl bg-white ring-1 ring-gray-200 p-4">
          <p className="font-semibold text-gray-900">
            <time dateTime={w.start}>{date(w.start)}</time> –{' '}
            <time dateTime={w.end}>{date(w.end)}</time>
          </p>
          <p className="mt-1 text-sm text-purple-700 font-medium">{words ? words.days(w.days) : `${w.days} days off`}</p>
          <p className="mt-1 text-sm text-gray-600">{w.holidays.map(words?.holiday ?? ((h) => h)).join(', ')}</p>
        </li>
      ))}
    </ul>
  );
}

// For each state, the holidays only some states have: what "Selangor public holidays" asks.
export function HolidaysByRegion({
  holidays,
  regions,
  year,
  country,
}: {
  holidays: PublicHoliday[];
  regions: string[];
  year: number;
  country?: Country; // to link each state to its own page, where it has one
}) {
  const national = holidays.filter(isNational).length;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {regions.map((region) => {
        const own = holidays.filter((h) => h.states?.includes(region));
        return (
          <div key={region} className="rounded-2xl bg-white ring-1 ring-gray-200 p-5">
            <h3 className="font-bold text-gray-900">
              {country && hasStatePage(country, region, year) ? (
                <Link href={statePath(country, region, year)} className="text-purple-800 hover:underline">
                  {region} public holidays {year}
                </Link>
              ) : (
                <>{region} public holidays {year}</>
              )}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {national + own.length} public holidays: {national} nationwide and {own.length} for{' '}
              {region}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {own.map((h, i) => (
                <li key={`${h.date}-${i}`} className="flex gap-3">
                  <time dateTime={h.date} className="w-14 flex-shrink-0 text-gray-500">
                    {dayMonth(h.date)}
                  </time>
                  <span className="text-gray-800">{h.name}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function SchoolTable({ periods, country }: { periods: SchoolPeriod[]; country: Country }) {
  return (
    <div className="overflow-x-auto rounded-2xl ring-1 ring-gray-200 bg-white">
      <table className="w-full text-left">
        <thead className="bg-purple-50 text-sm text-purple-900">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">{country.code === 'au' ? 'Term or holiday' : 'School holiday'}</th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">From</th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">To</th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Days</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {periods.map((p) => (
            <tr key={`${p.key}-${p.start}`} className={p.kind === 'break' ? 'bg-emerald-50/50' : ''}>
              <td className={`px-4 py-3 ${p.kind === 'break' ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                {country.breakName(p)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-gray-800">
                <time dateTime={p.start}>{shortDate(p.start)}{p.start.slice(0, 4) !== p.end.slice(0, 4) && ` ${p.start.slice(0, 4)}`}</time>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-gray-800">
                <time dateTime={p.end}>{shortDate(p.end)}{p.start.slice(0, 4) !== p.end.slice(0, 4) && ` ${p.end.slice(0, 4)}`}</time>
              </td>
              <td className="px-4 py-3 text-gray-600">{daysBetween(p.start, p.end)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const WEEKDAYS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// One month as a grid, with holidays and school breaks marked, and what falls in it listed below.
export function MonthGrid({
  year,
  month,
  country,
  holidays,
  observances,
  schoolDays,
  locale,
}: {
  year: number;
  month: number; // 1-12
  country: Country;
  holidays: PublicHoliday[];
  observances: Observance[];
  schoolDays: Set<string>;
  locale?: string;
}) {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const heading = toDate(first).toLocaleDateString(locale ?? 'en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const offset = (toDate(first).getUTCDay() + (country.weekStartsMonday ? 6 : 0)) % 7;
  const sundayFirst = locale
    ? WEEKDAYS_SUN.map((_, i) => toDate(`2027-01-0${3 + i}`).toLocaleDateString(locale, { timeZone: 'UTC', weekday: 'short' }))
    : WEEKDAYS_SUN;
  const weekdays = country.weekStartsMonday ? [...sundayFirst.slice(1), sundayFirst[0]] : sundayFirst;

  const cells: (string | null)[] = Array(offset).fill(null);
  for (let d = first; d.slice(5, 7) === first.slice(5, 7); d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const inMonth = (date: string) => date.slice(0, 7) === first.slice(0, 7);
  const monthHolidays = holidays.filter((h) => inMonth(h.date));
  const monthObservances = observances.filter((o) => inMonth(o.date));

  return (
    <section className="rounded-2xl bg-white ring-1 ring-gray-200 p-4" aria-labelledby={`m${month}`}>
      <h2 id={`m${month}`} className="text-lg font-bold text-gray-900">
        {heading}
      </h2>
      <table className="mt-3 w-full table-fixed text-center text-sm">
        <thead>
          <tr className="text-xs text-gray-500">
            {weekdays.map((w) => (
              <th key={w} scope="col" className="pb-1 font-medium">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((date, j) => {
                if (!date) return <td key={j} />;
                const hs = holidays.filter((h) => h.date === date);
                const national = hs.some(isNational);
                const regional = !national && hs.length > 0;
                const school = schoolDays.has(date);
                const weekend = [0, 6].includes(toDate(date).getUTCDay());
                const label = [
                  ...hs.map((h) => h.name + (h.states ? ` (${h.states.join(', ')})` : '')),
                  school ? 'School holiday' : '',
                ].filter(Boolean).join('; ');
                return (
                  <td key={j} className="p-0.5">
                    <span
                      title={label || undefined}
                      className={`flex h-8 items-center justify-center rounded-lg ${
                        national
                          ? 'bg-red-600 font-bold text-white'
                          : regional
                            ? 'bg-amber-200 font-semibold text-amber-950'
                            : school
                              ? 'bg-emerald-100 text-emerald-900'
                              : weekend
                                ? 'text-gray-400'
                                : 'text-gray-800'
                      }`}
                    >
                      {Number(date.slice(8))}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {(monthHolidays.length > 0 || monthObservances.length > 0) && (
        <ul className="mt-3 space-y-1 text-sm">
          {monthHolidays.map((h, i) => (
            <li key={`h${i}`} className="flex gap-2">
              <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${isNational(h) ? 'bg-red-600' : 'bg-amber-400'}`} />
              <span className="w-6 flex-shrink-0 text-gray-500">{Number(h.date.slice(8))}</span>
              <span className="text-gray-900">
                {h.name}
                {h.states && <span className="text-gray-500"> · {h.states.length > 3 ? `${h.states.length} ${country.regionNounPlural}` : h.states.join(', ')}</span>}
              </span>
            </li>
          ))}
          {monthObservances.map((o, i) => (
            <li key={`o${i}`} className="flex gap-2">
              <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-gray-300" />
              <span className="w-6 flex-shrink-0 text-gray-400">{Number(o.date.slice(8))}</span>
              <span className="text-gray-500">{o.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const LEGEND: LegendLabels = [
  'Public holiday, nationwide',
  'Public holiday in some states or provinces',
  'School holiday',
  'Festival or observance, not a day off',
];
export type LegendLabels = [national: string, regional: string, school: string, observance: string];

export function Legend({ school, labels = LEGEND }: { school: boolean; labels?: LegendLabels }) {
  const items = [
    ['bg-red-600', labels[0]],
    ['bg-amber-200', labels[1]],
    ...(school ? [['bg-emerald-100', labels[2]]] : []),
    ['bg-gray-300', labels[3]],
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
      {items.map(([color, label]) => (
        <li key={label} className="flex items-center gap-2">
          <span className={`h-3.5 w-3.5 rounded ${color}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}

// The app download in the hero of the holiday and calendar pages, which exist to bring in installs,
// so the store badges are seen before the dates.
export function HeroPromo({
  app,
  heading,
  note,
  children,
  downloads = '{n} downloads',
  free = 'Free',
}: {
  app: App;
  heading: string;
  note?: string;
  children: React.ReactNode;
  downloads?: string; // {n} is the count
  free?: string;
}) {
  const meta = [
    app.rating !== '-' && `${app.rating}★`,
    app.downloads !== '-' && downloads.replace('{n}', app.downloads),
    free,
  ].filter(Boolean);
  return (
    <div className="rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/15 shadow-2xl shadow-purple-950/50 backdrop-blur-sm sm:p-7">
      <div className="flex items-center gap-4">
        <Image
          src={app.icon}
          alt={`${app.name} icon`}
          width={60}
          height={60}
          className="rounded-2xl ring-1 ring-white/20 shadow-lg flex-shrink-0"
          priority
        />
        <div className="min-w-0">
          <Link href={`/${app.id}/`} className="block text-lg font-bold leading-snug text-white hover:underline">
            {app.name}
          </Link>
          <p className="mt-0.5 text-sm text-purple-300">{meta.join(' · ')}</p>
        </div>
      </div>
      <p className="mt-5 text-lg font-semibold leading-snug text-balance text-white">{heading}</p>
      <p className="mt-2 text-sm leading-relaxed text-pretty text-purple-200">{children}</p>
      <StoreBadges
        name={app.name}
        url={app.url}
        appStoreUrl={app.appStoreUrl}
        className="mt-5 flex flex-wrap items-center gap-2"
        badgeClassName="w-[140px] h-auto"
      />
      {note && <p className="mt-3 text-xs text-pretty text-purple-300">{note}</p>}
    </div>
  );
}

export function AppPromo({ country }: { country: Country }) {
  const app = findApp(country.appId)!;
  return (
    <HeroPromo
      app={app}
      heading={`Every ${country.name} holiday on your phone`}
      note={`On iPhone, get Lunar Calendar & Holidays and choose ${country.name}.`}
    >
      Public holidays, school holidays and long weekends, with the lunar calendar and a home screen
      widget. It works offline and needs no <span className="whitespace-nowrap">sign-up</span>.
    </HeroPromo>
  );
}

// The same page for the other countries, so each page links to all of its siblings.
export function OtherCountries({ country, view, year }: { country: Country; view: View; year: number }) {
  const others = countries.filter((c) => c.code !== country.code);
  return (
    <ul className="flex flex-wrap gap-2">
      {others.map((c) => {
        const v = view === 'school' && !hasSchoolIn(c, year) ? 'public' : view;
        return (
          <li key={c.code}>
            <Link
              href={holidayPath(c, v, year)}
              className="inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-gray-200 hover:ring-purple-300 hover:text-purple-800"
            >
              {viewLabel(c, v, year)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
