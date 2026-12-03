import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MonthGrid } from '@/components/HolidayParts';
import { findApp } from '@/data/apps';
import { PROVISIONAL_FROM, longWeekends, toDate, yearData, type PublicHoliday, type SchoolPeriod } from '@/data/holidays';
import { localizedHolidayPaths, localizedHolidayTitle, localizedHolidays, type LocalizedHoliday } from '@/data/localized-holidays';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ slug: string; view: string; language: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return localizedHolidays.map((page) => {
    const [, slug, view, language] = localizedHolidayPaths(page).localized.split('/');
    return { slug, view, language };
  });
}

async function findPage(params: Props['params']) {
  const { slug, view, language } = await params;
  const path = `/${slug}/${view}/${language}/`;
  const page = localizedHolidays.find((entry) => localizedHolidayPaths(entry).localized === path);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await findPage(params);
  const { english, localized } = localizedHolidayPaths(page);
  const title = localizedHolidayTitle(page);
  const description = [`${title} · ${page.copy.download}`, page.year >= PROVISIONAL_FROM && page.copy.provisional]
    .filter(Boolean).join(' ');
  return {
    ...pageMetadata({ title, description, path: localized, image: `/og/${page.country.appId}.jpg`, locale: page.copy.openGraph }),
    alternates: { canonical: localized, languages: { en: english, [page.copy.language]: localized } },
  };
}

function holidayName(page: LocalizedHoliday, holiday: PublicHoliday) {
  if (page.country.code === 'sg') {
    if (holiday.name === 'Chinese New Year · Day 2') return '农历新年初二';
    return holiday.cn ?? holiday.local ?? holiday.name;
  }
  if (page.country.code === 'my' && holiday.name === 'Good Friday') return 'Jumaat Agung';
  if (page.country.code === 'hk' && holiday.name === 'The first weekday after Christmas Day') return '聖誕節後第一個平日';
  return holiday.local ?? holiday.name;
}

function periodName(page: LocalizedHoliday, period: SchoolPeriod) {
  if (page.country.code === 'my') {
    return page.country.breakName(period).match(/\(([^)]+)\)$/)?.[1] ?? page.copy.table[0];
  }
  if (page.country.code === 'sg') {
    const month = Number(period.start.slice(5, 7));
    const names: Record<number, string> = { 3: '三月学校假期', 5: '年中学校假期', 6: '年中学校假期', 9: '九月学校假期', 11: '年终学校假期' };
    return names[month] ?? page.copy.table[0];
  }
  return page.copy.periodNames?.[period.key ?? ''] ?? page.copy.table[0];
}

function DateLabel({ date, formatter }: { date: string; formatter: Intl.DateTimeFormat }) {
  return <time dateTime={date}>{formatter.format(toDate(date))}</time>;
}

function HolidayDates({ page }: { page: LocalizedHoliday }) {
  const { country, year, view, copy } = page;
  const { publicHolidays, school } = yearData(country, year);
  const formatter = new Intl.DateTimeFormat(copy.language, { dateStyle: 'long', timeZone: 'UTC' });
  const [holidayLabel, dateLabel, startLabel, endLabel, regionLabel] = copy.table;
  const isSchool = view === 'school';
  const hasRegions = isSchool ? school.some((period) => period.regions?.length) : publicHolidays.some((holiday) => holiday.states?.length || holiday.government);
  const periods = school.filter((period) => period.kind === 'break' && period.end >= `${year}-01-01` && period.start <= `${year}-12-31`);
  const firstTerm = country.code === 'kr'
    ? school.find((period) => period.kind === 'term' && period.key === 'semester_1' && period.start.startsWith(String(year)))
    : undefined;
  return (
    <>
      {isSchool && <p className="mb-4 text-gray-700">{copy.schoolNote}</p>}
      {isSchool && firstTerm && (
        <p className="mb-4 font-semibold text-gray-900">새 학년 시작일 · <DateLabel date={firstTerm.start} formatter={formatter} /></p>
      )}
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-purple-100 text-gray-900">
            <tr>
              <th className="px-4 py-3 text-start" scope="col">{holidayLabel}</th>
              <th className="px-4 py-3 text-start" scope="col">{isSchool ? startLabel : dateLabel}</th>
              {isSchool && <th className="px-4 py-3 text-start" scope="col">{endLabel}</th>}
              {hasRegions && <th className="px-4 py-3 text-start" scope="col">{regionLabel}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isSchool ? periods.map((period) => (
              <tr key={JSON.stringify(period)}>
                <th scope="row" className="px-4 py-3 text-start font-medium">{periodName(page, period)}</th>
                <td className="px-4 py-3"><DateLabel date={period.start} formatter={formatter} /></td>
                <td className="px-4 py-3"><DateLabel date={period.end} formatter={formatter} /></td>
                {hasRegions && <td className="px-4 py-3">{period.regions?.join(', ') ?? '—'}</td>}
              </tr>
            )) : publicHolidays.map((holiday, index) => (
              <tr key={`${holiday.date}-${index}`}>
                <th scope="row" className="px-4 py-3 text-start font-medium">{holidayName(page, holiday)}</th>
                <td className="px-4 py-3"><DateLabel date={holiday.date} formatter={formatter} /></td>
                {hasRegions && <td className="px-4 py-3">{[holiday.states?.join(', '), holiday.government && copy.governmentOnly].filter(Boolean).join(' · ') || '—'}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!isSchool && <LongWeekendDates page={page} formatter={formatter} />}
    </>
  );
}

function LongWeekendDates({ page, formatter }: { page: LocalizedHoliday; formatter: Intl.DateTimeFormat }) {
  const weekends = longWeekends(page.country, page.year);
  if (!weekends.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{page.copy.longWeekends}</h2>
      {page.copy.weekendNote && <p className="mt-2 text-gray-700">{page.copy.weekendNote}</p>}
      <ul className="mt-3 space-y-2">
        {weekends.map(({ start, end }) => (
          <li key={start}><DateLabel date={start} formatter={formatter} /> – <DateLabel date={end} formatter={formatter} /></li>
        ))}
      </ul>
    </section>
  );
}

export default async function LocalizedHolidayPage({ params }: Props) {
  const page = await findPage(params);
  const { country, year, view, copy } = page;
  const { english } = localizedHolidayPaths(page);
  const app = findApp(country.appId)!;
  const holidays = yearData(country, year).publicHolidays.map((holiday) => ({ ...holiday, name: holidayName(page, holiday) }));
  const related = localizedHolidays.filter((other) => other.country === country && other !== page);

  return (
    <div lang={copy.language} className="min-h-screen text-gray-900">
      <header className="bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" lang="en" className="font-bold text-purple-900">KF Production</Link>
          <Link href={english} hrefLang="en" lang="en" className="font-medium text-purple-800 underline underline-offset-4">English</Link>
        </div>
      </header>
      <main>
        <div className="bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <h1 className="max-w-4xl text-3xl font-extrabold leading-tight sm:text-5xl">{localizedHolidayTitle(page)}</h1>
            <p className="mt-5 text-lg font-semibold">{copy.download}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {app.url && <a href={app.url} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-purple-950">Google Play</a>}
              {app.appStoreUrl && <a href={app.appStoreUrl} className="rounded-full bg-purple-800 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-purple-400">App Store</a>}
            </div>
            {app.appStoreUrl && <p className="mt-3 max-w-xl text-sm text-purple-100">{copy.iphone}</p>}
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
          {year >= PROVISIONAL_FROM && <p className="mb-6 rounded-xl bg-amber-50 p-4 text-amber-950 ring-1 ring-amber-200">{copy.provisional}</p>}
          {view === 'calendar' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 12 }, (_, i) => (
                <MonthGrid key={i} year={year} month={i + 1} country={country} holidays={holidays} observances={[]} schoolDays={new Set()} locale={copy.language} />
              ))}
            </div>
          ) : (
            <HolidayDates page={page} />
          )}
          {country.code === 'hk' && view === 'school' && (
            <p className="mt-5"><a className="text-purple-800 underline" href="https://www.edb.gov.hk/tc/curriculum-development/resource-support/guidelines-sch-calendar/index.html">香港教育局：擬定校曆表指引</a></p>
          )}
          {country.code === 'hk' && view === 'public' && (
            <p className="mt-5"><a className="text-purple-800 underline" href="https://www.1823.gov.hk/tc/hong-kong-public-holidays-ical">香港政府1823：公眾假期公布資訊</a></p>
          )}
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-purple-100 pt-5">
            {related.map((other) => (
              <li key={localizedHolidayPaths(other).localized}>
                <Link className="text-purple-800 underline underline-offset-4" href={localizedHolidayPaths(other).localized}>
                  {localizedHolidayTitle(other)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
