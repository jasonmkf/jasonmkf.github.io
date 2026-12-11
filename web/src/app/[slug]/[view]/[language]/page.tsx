import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CalendarLanguages from '@/components/CalendarLanguages';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import {
  HeroPromo,
  heroStats,
  HolidayHero,
  HolidayNav,
  Legend,
  LongWeekendList,
  MonthGrid,
  OtherCountries,
  regionalSchool,
} from '@/components/HolidayParts';
import { findApp } from '@/data/apps';
import { addDays, isNational, longWeekends, PROVISIONAL_FROM, toDate, yearData, type PublicHoliday, type SchoolPeriod } from '@/data/holidays';
import {
  fillYear,
  localizedHolidayPaths,
  localizedHolidayTitle,
  localizedHolidays,
  regionName,
  titleYear,
  translationsOf,
  type LocalizedHoliday,
} from '@/data/localized-holidays';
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
    alternates: {
      canonical: localized,
      languages: Object.fromEntries([
        ['en', english],
        ...translationsOf(page.country, page.view, page.year).map((t) => [t.copy.language, localizedHolidayPaths(t).localized]),
      ]),
    },
  };
}

function holidayName(page: LocalizedHoliday, holiday: PublicHoliday) {
  const own = page.copy.language.startsWith('zh-Hans') ? holiday.cn : holiday.local;
  return page.copy.holidayNames?.[holiday.name] ?? own ?? holiday.name;
}

function periodName(page: LocalizedHoliday, period: SchoolPeriod) {
  return page.copy.breakName?.(period) ?? page.copy.periodNames?.[period.key ?? ''] ?? page.copy.table[0];
}

function DateLabel({ date, formatter }: { date: string; formatter: Intl.DateTimeFormat }) {
  return <time dateTime={date}>{formatter.format(toDate(date))}</time>;
}

// The same section as the English page's, so the two pages line up part for part.
function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12">
      <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function HolidayDates({ page, formatter }: { page: LocalizedHoliday; formatter: Intl.DateTimeFormat }) {
  const { country, year, view, copy } = page;
  const { publicHolidays, school } = yearData(country, year);
  const [holidayLabel, dateLabel, startLabel, endLabel, regionLabel] = copy.table;
  const isSchool = view === 'school';
  const hasRegions = isSchool ? school.some((period) => period.regions?.length) : publicHolidays.some((holiday) => holiday.states?.length || holiday.government);
  const periods = school.filter((period) => period.kind === 'break' && period.end >= `${year}-01-01` && period.start <= `${year}-12-31`);
  const firstTerm = copy.schoolStart && country.code === 'kr'
    ? school.find((period) => period.kind === 'term' && period.key === 'semester_1' && period.start.startsWith(String(year)))
    : undefined;
  const th = 'px-4 py-3 font-semibold';
  return (
    <>
      {isSchool && <p className="text-lg text-gray-700 leading-relaxed">{copy.schoolNote}</p>}
      {isSchool && firstTerm && (
        <p className="mt-3 font-semibold text-gray-900">{copy.schoolStart} · <DateLabel date={firstTerm.start} formatter={formatter} /></p>
      )}
      <Section title={localizedHolidayTitle(page)}>
        <div className="overflow-x-auto rounded-2xl ring-1 ring-gray-200 bg-white">
          <table className="w-full text-left">
            <thead className="bg-purple-50 text-sm text-purple-900">
              <tr>
                <th className={`${th} whitespace-nowrap`} scope="col">{isSchool ? startLabel : dateLabel}</th>
                {isSchool && <th className={`${th} whitespace-nowrap`} scope="col">{endLabel}</th>}
                <th className={th} scope="col">{holidayLabel}</th>
                {hasRegions && <th className={th} scope="col">{regionLabel}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isSchool ? periods.map((period) => (
                <tr key={JSON.stringify(period)} className="bg-emerald-50/50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-800"><DateLabel date={period.start} formatter={formatter} /></td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-800"><DateLabel date={period.end} formatter={formatter} /></td>
                  <th scope="row" className="px-4 py-3 font-medium text-gray-900">{periodName(page, period)}</th>
                  {hasRegions && <td className="px-4 py-3 text-sm text-gray-600">{period.regions?.map((r) => regionName(page, r)).join(', ') ?? '—'}</td>}
                </tr>
              )) : publicHolidays.map((holiday, index) => (
                <tr key={`${holiday.date}-${index}`} className={isNational(holiday) ? '' : 'bg-amber-50/40'}>
                  <td className="px-4 py-3 align-top whitespace-nowrap text-gray-900"><DateLabel date={holiday.date} formatter={formatter} /></td>
                  <th scope="row" className="px-4 py-3 align-top font-medium text-gray-900">{holidayName(page, holiday)}</th>
                  {hasRegions && <td className="px-4 py-3 align-top text-sm text-gray-600">{[holiday.states?.map((r) => regionName(page, r)).join(', '), holiday.government && copy.governmentOnly].filter(Boolean).join(' · ') || '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      {!isSchool && <LongWeekends page={page} formatter={formatter} />}
    </>
  );
}

function LongWeekends({ page, formatter }: { page: LocalizedHoliday; formatter: Intl.DateTimeFormat }) {
  const weekends = longWeekends(page.country, page.year);
  if (!weekends.length) return null;
  // Long weekends name their holidays in English; the page shows them as its table does.
  const names = new Map(yearData(page.country, page.year).publicHolidays.map((h) => [h.name, holidayName(page, h)]));
  return (
    <Section id="long-weekends" title={page.copy.longWeekends}>
      {page.copy.weekendNote && <p className="mb-4 text-gray-600">{page.copy.weekendNote}</p>}
      <LongWeekendList
        weekends={weekends}
        words={{
          date: (date) => formatter.format(toDate(date)),
          days: (n) => page.copy.daysOff.replace('{n}', String(n)),
          holiday: (name) => names.get(name) ?? name,
        }}
      />
    </Section>
  );
}

function CalendarDates({ page, holidays }: { page: LocalizedHoliday; holidays: PublicHoliday[] }) {
  const { country, year, copy } = page;
  const schoolDays = new Set<string>();
  if (!regionalSchool(country, year)) {
    for (const p of yearData(country, year).school.filter((p) => p.kind === 'break')) {
      for (let d = p.start; d <= p.end; d = addDays(d, 1)) schoolDays.add(d);
    }
  }
  return (
    <>
      <Legend school={schoolDays.size > 0} labels={copy.legend} />
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 12 }, (_, i) => (
          <MonthGrid key={i} year={year} month={i + 1} country={country} holidays={holidays} observances={[]} schoolDays={schoolDays} locale={copy.language} />
        ))}
      </div>
    </>
  );
}

// The English page with its words translated: the same header, hero, sections and footer, so
// switching language changes the words and nothing else.
export default async function LocalizedHolidayPage({ params }: Props) {
  const page = await findPage(params);
  const { country, year, view, copy } = page;
  const { localized } = localizedHolidayPaths(page);
  const app = findApp(country.appId)!;
  const holidays = yearData(country, year).publicHolidays.map((holiday) => ({
    ...holiday,
    name: holidayName(page, holiday),
    states: holiday.states?.map((r) => regionName(page, r)),
  }));
  const formatter = new Intl.DateTimeFormat(copy.language, { dateStyle: 'long', timeZone: 'UTC' });
  const h1 = localizedHolidayTitle(page);
  const terms = { calendar: country.calendarTerms, public: country.publicTerms, school: country.schoolTerms }[view](year)
    .filter((t) => copy.language.startsWith(t.lang));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main lang={copy.language} className="flex-grow">
        <HolidayHero
          crumbs={[
            { name: 'Holidays', path: '/holidays/' },
            { name: app.name, path: `/${app.id}/` },
            { name: h1, path: localized },
          ]}
          h1={h1}
          accent={titleYear(page)}
          terms={terms}
          stats={heroStats(country, view, year, copy.stats)}
          promo={
            <HeroPromo app={app} heading={copy.promo[0]} note={app.appStoreUrl ? copy.iphone : undefined} downloads={copy.downloads} free={copy.free}>
              {copy.promo[1]}
            </HeroPromo>
          }
          languages={<CalendarLanguages pages={translationsOf(country, view, year)} current={page} />}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <HolidayNav country={country} current={localized} language={copy.slug} />
          {year >= PROVISIONAL_FROM && (
            <p className="mt-8 rounded-2xl bg-amber-50 ring-1 ring-amber-200 px-5 py-4 text-amber-900">{copy.provisional}</p>
          )}
          <div className="mt-10">
            {view === 'calendar' ? <CalendarDates page={page} holidays={holidays} /> : <HolidayDates page={page} formatter={formatter} />}
            {country.code === 'hk' && view === 'school' && (
              <p className="mt-5"><a className="text-purple-700 underline" href="https://www.edb.gov.hk/tc/curriculum-development/resource-support/guidelines-sch-calendar/index.html">香港教育局：擬定校曆表指引</a></p>
            )}
            {country.code === 'hk' && view === 'public' && (
              <p className="mt-5"><a className="text-purple-700 underline" href="https://www.1823.gov.hk/tc/hong-kong-public-holidays-ical">香港政府1823：公眾假期公布資訊</a></p>
            )}
          </div>

          <p className="mt-12 text-sm text-gray-500">{copy.disclaimer}</p>

          <Section title={fillYear(copy.others, year)}>
            <OtherCountries country={country} view={view} year={year} />
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
