import type { Metadata } from 'next';
import CalendarLanguages from '@/components/CalendarLanguages';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  AppPromo,
  HolidayHero,
  HolidayNav,
  HolidaysByRegion,
  Legend,
  LongWeekendList,
  MonthGrid,
  OtherCountries,
  PublicHolidayTable,
  SchoolTable,
  heroStats,
  regionalSchool,
  type View,
} from '@/components/HolidayParts';
import { SYSTEM_APPS, SystemPage, systemMetadata, systemPath } from '@/components/CalendarSystemPage';
import { HolidayDetail, holidayMetadata } from '@/components/HolidayDetailPage';
import { findHolidayPage, holidayPages } from '@/data/holiday-pages';
import { StateHolidays, stateMetadata } from '@/components/StateHolidayPage';
import { findStatePage, stateSlug, statePages } from '@/data/state-pages';
import { findApp } from '@/data/apps';
import {
  addDays,
  carriedOverBreak,
  countries,
  daysBetween,
  countryForApp,
  easterHolidays,
  hasSchoolIn,
  HOLIDAY_YEARS,
  holidayPath,
  isNational,
  longDate,
  longWeekends,
  PROVISIONAL_FROM,
  regionsOf,
  schoolBreaks,
  yearData,
  type Country,
  type SchoolPeriod,
} from '@/data/holidays';
import { pageMetadata } from '@/lib/seo';
import { localizedHolidayPaths, translationsOf } from '@/data/localized-holidays';

type Props = { params: Promise<{ slug: string; view: string }> };

export const dynamicParams = false;

const VIEW_PATTERN = /^(?:(public|school)-holidays-)?(\d{4})$/;

export function generateStaticParams() {
  const systems = Object.keys(SYSTEM_APPS).flatMap((slug) =>
    HOLIDAY_YEARS.map((year) => ({ slug, view: `${year}` })),
  );
  return systems.concat(
    countries.flatMap((c) =>
      HOLIDAY_YEARS.flatMap((year) => {
        const views = [`${year}`, `public-holidays-${year}`];
        if (hasSchoolIn(c, year)) views.push(`school-holidays-${year}`);
        return views.map((view) => ({ slug: c.appId, view }));
      }),
    ),
    holidayPages.map((page) => ({ slug: page.country.appId, view: page.slug })),
    statePages.map((p) => ({ slug: p.country.appId, view: `${stateSlug(p.region)}-public-holidays-${p.year}` })),
  );
}

// The Chinese lunar and Hijri year pages, the page of each holiday (/malaysia-calendar/deepavali/)
// and of each state (/malaysia-calendar/selangor-public-holidays-2027/) share this route with the
// country holiday pages.
function resolveSystem(slug: string, segment: string) {
  const system = SYSTEM_APPS[slug];
  const year = Number(segment);
  return system && /^\d{4}$/.test(segment) && HOLIDAY_YEARS.includes(year) ? { system, year } : null;
}

function resolve(slug: string, segment: string) {
  const country = countryForApp(slug);
  const match = VIEW_PATTERN.exec(segment);
  if (!country || !match) return null;
  const year = Number(match[2]);
  const view = (match[1] ?? 'calendar') as View;
  if (!HOLIDAY_YEARS.includes(year) || (view === 'school' && !hasSchoolIn(country, year))) return null;
  return { country, year, view };
}

const regional = regionalSchool;

function describe(c: Country, view: View, year: number) {
  const data = yearData(c, year);
  if (view === 'public') {
    const n = data.publicHolidays.length;
    const where = regionsOf(c, year).length > 0 ? ` and which ${c.regionNounPlural} observe them` : '';
    return (
      `All ${n} ${c.name} public holidays in ${year} with dates${where}, and the long ` +
      `weekends. Free calendar app for Android and iPhone.`
    );
  }
  if (view === 'school') {
    const by = regional(c, year) ? ` for every ${c.regionNoun}` : '';
    return (
      `${c.name} school holidays ${year}: every school break${by}, with start and end dates. ` +
      `Free calendar app for Android and iPhone.`
    );
  }
  const school = hasSchoolIn(c, year) ? ' and school holidays' : '';
  return (
    `View the ${year} ${c.name} calendar month by month with public holidays${school} and festivals. ` +
    `Get the free ${c.name} calendar on Android or iPhone.`
  );
}

function title(c: Country, view: View, year: number) {
  if (view === 'public') return c.publicTitle(year);
  if (view === 'school') return c.schoolTitle(year);
  return `${c.name} Calendar ${year} with Public${hasSchoolIn(c, year) ? ' & School' : ''} Holidays`;
}

function terms(c: Country, view: View, year: number) {
  if (view === 'public') return c.publicTerms(year);
  if (view === 'school') return c.schoolTerms(year);
  return c.calendarTerms(year);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, view: segment } = await params;
  const system = resolveSystem(slug, segment);
  if (system) return systemMetadata(system.system, system.year);
  const holiday = findHolidayPage(slug, segment);
  if (holiday) return holidayMetadata(holiday);
  const state = findStatePage(slug, segment);
  if (state) return stateMetadata(state);
  const { country: c, view, year } = resolve(slug, segment)!;
  const app = findApp(c.appId)!;
  const base = view === 'calendar' ? `${c.name} calendar ${year}` : `${c.name} ${view} holidays ${year}`;
  const path = holidayPath(c, view, year);
  const translations = translationsOf(c, view, year);
  return {
    ...pageMetadata({
      title: title(c, view, year),
      description: describe(c, view, year) + (year >= PROVISIONAL_FROM ? ' Some dates are provisional.' : ''),
      path,
      image: `/og/${app.id}.jpg`,
      absoluteTitle: true,
    }),
    ...(translations.length > 0 && {
      alternates: {
        canonical: path,
        languages: Object.fromEntries([
          ['en', path],
          ...translations.map((t) => [t.copy.language, localizedHolidayPaths(t).localized]),
        ]),
      },
    }),
    keywords: [...new Set([
      base,
      `${c.name} holiday ${year}`,
      `${c.name} holidays ${year}`,
      `${c.name} public holidays ${year}`,
      ...(hasSchoolIn(c, year) ? [`${c.name} school holidays ${year}`] : []),
      `${c.name} long weekends ${year}`,
      `${c.name} calendar ${year}`,
      ...terms(c, view, year).map((t) => t.text),
    ])],
    icons: { icon: app.icon },
  };
}

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12">
      <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function PublicView({ c, year }: { c: Country; year: number }) {
  const { publicHolidays } = yearData(c, year);
  const national = publicHolidays.filter(isNational).length;
  const regions = regionsOf(c, year);
  const weekends = longWeekends(c, year);
  const tet = c.code === 'vn' ? publicHolidays.find((holiday) => holiday.name.startsWith('Lunar New Year')) : undefined;
  const easter = easterHolidays(c, year);
  return (
    <>
      <p className="text-lg text-gray-700 leading-relaxed">
        {c.name} has {national} nationwide public holidays in {year}
        {regions.length > 0 &&
          `, and ${publicHolidays.length - national} more observed only in some ${c.regionNounPlural}`}
        . Replacement days for holidays that fall on a weekend are listed as their own rows.
      </p>
      {tet && (
        <Section title={`Tết ${year} in Vietnam (Lịch nghỉ Tết)`}>
          <p className="text-gray-600">
            Lunar New Year’s Day falls on {longDate(tet.date)}. The holiday table below lists the Tết
            break dates in the calendar. Check the government announcement for the official days off.
          </p>
        </Section>
      )}
      {easter.length > 0 && (
        <Section id="easter-holidays" title={`${c.name} Easter holidays ${year}`}>
          <PublicHolidayTable holidays={easter} country={c} />
        </Section>
      )}
      <Section title={`List of ${c.name} public holidays in ${year}`}>
        <PublicHolidayTable holidays={publicHolidays} country={c} />
      </Section>
      {weekends.length > 0 && (
        <Section id="long-weekends" title={`${c.name} long weekends in ${year}`}>
          <p className="mb-4 text-gray-600">
            {weekends.length} breaks of three days or more, from nationwide holidays next to a
            weekend.{c.weekendNote && ` ${c.weekendNote}`}
          </p>
          <LongWeekendList weekends={weekends} />
        </Section>
      )}
      {regions.length > 0 && (
        <Section
          id="by-state"
          title={`${c.name} public holidays ${year} by ${c.regionNoun}`}
        >
          <p className="mb-4 text-gray-600">
            Each {c.regionNoun} has the {national} nationwide holidays, plus its own:
          </p>
          <HolidaysByRegion holidays={publicHolidays} regions={regions} year={year} country={c} />
        </Section>
      )}
    </>
  );
}

function regionHeading(c: Country, regions: string[] | undefined, all: string[]) {
  if (!regions) return `All ${c.regionNounPlural}`;
  if (regions.length <= 3) return regions.join(', ');
  const missing = all.filter((r) => !regions.includes(r));
  return missing.length <= 4
    ? `All ${c.regionNounPlural} except ${missing.join(', ')}`
    : `${regions.length} ${c.regionNounPlural}`;
}

function SchoolView({ c, year }: { c: Country; year: number }) {
  const isRegional = regional(c, year);
  const carried = carriedOverBreak(c, year);
  const school = yearData(c, year).school;
  const periods = school.filter(
    (p) => p.start.startsWith(String(year)) && (p.kind === 'break' || c.code === 'au'),
  );
  const breaks = schoolBreaks(c, year);
  const totalDays = breaks.reduce((n, p) => n + daysBetween(p.start, p.end), 0);
  const longest = breaks.length > 1
    ? breaks.reduce((a, b) => (daysBetween(b.start, b.end) > daysBetween(a.start, a.end) ? b : a))
    : undefined;
  const firstSemester = c.code === 'kr'
    ? school.find((period) => period.kind === 'term' && period.key === 'semester_1' && period.start.startsWith(String(year)))
    : undefined;
  const springBreak = breaks.find((period) =>
    (c.code === 'hk' && period.key === 'easter_break') ||
    (c.code === 'sg' && period.start.startsWith(`${year}-03-`)),
  );

  const groups = new Map<string, SchoolPeriod[]>();
  for (const p of periods) {
    const k = JSON.stringify(p.regions ?? null);
    groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  const all = [...new Set(periods.flatMap((p) => p.regions ?? []))].sort();
  const ordered = [...groups.entries()].sort(([a], [b]) =>
    a === 'null' ? -1 : b === 'null' ? 1 : a.localeCompare(b),
  );

  return (
    <>
      <p className="text-lg text-gray-700 leading-relaxed">
        {isRegional
          ? `School holidays in ${c.name} differ by ${c.regionNoun}. Find yours below.`
          : `${c.name} has ${breaks.length} school breaks starting in ${year}.`}
        {carried && !isRegional && (
          <>
            {' '}
            The break that began in {year - 1} ends on {longDate(carried.end)}, and school
            reopens on {longDate(addDays(carried.end, 1))}.
          </>
        )}
      </p>
      {!isRegional && longest && (
        <p className="mt-3 text-gray-600">
          In all, the {breaks.length} breaks add up to {totalDays} days off school. The longest
          is {c.breakName(longest)}: {daysBetween(longest.start, longest.end)} days, from{' '}
          {longDate(longest.start)} to {longDate(longest.end)}.
        </p>
      )}
      {c.schoolNote && <p className="mt-3 text-gray-600">{c.schoolNote}</p>}
      {firstSemester && (
        <Section title={`When does school start in South Korea in ${year}?`}>
          <p className="text-gray-600">
            The school year usually starts in early March. In this calendar, the first semester
            starts on {longDate(firstSemester.start)}. Check the start date with your school.
          </p>
        </Section>
      )}
      {springBreak && (
        <Section title={`${c.name} ${c.code === 'sg' ? 'March school holidays' : 'Easter school holidays'} ${year}`}>
          <p className="text-gray-600">
            The calendar lists the break from {longDate(springBreak.start)} to {longDate(springBreak.end)}.
          </p>
        </Section>
      )}
      {isRegional ? (
        ordered.map(([k, ps]) => (
          <Section key={k} title={regionHeading(c, JSON.parse(k) ?? undefined, all)}>
            <SchoolTable periods={ps} country={c} />
          </Section>
        ))
      ) : (
        <Section title={`${c.name} school holidays ${year}`}>
          <SchoolTable periods={periods} country={c} />
        </Section>
      )}
    </>
  );
}

function CalendarView({ c, year }: { c: Country; year: number }) {
  const { publicHolidays, observances, school } = yearData(c, year);
  const isRegional = regional(c, year);
  const schoolDays = new Set<string>();
  if (!isRegional) {
    for (const p of school.filter((p) => p.kind === 'break')) {
      for (let d = p.start; d <= p.end; d = addDays(d, 1)) schoolDays.add(d);
    }
  }
  return (
    <>
      <p className="text-lg text-gray-700 leading-relaxed">
        The {year} calendar for {c.name}, with all {publicHolidays.length} public holidays
        {hasSchoolIn(c, year) && !isRegional && ' and the school holidays'} marked, and the festivals and
        observances of each month listed below it.
        {isRegional && hasSchoolIn(c, year) && (
          <>
            {' '}
            School holidays differ by {c.regionNoun}; see{' '}
            <Link href={holidayPath(c, 'school', year)} className="text-purple-700 underline">
              {c.name} school holidays {year}
            </Link>
            .
          </>
        )}
      </p>
      <p className="mt-3 text-gray-600">
        Lunar dates for every day are in the{' '}
        <Link href={systemPath('lunar', year)} className="text-purple-700 underline">
          Chinese lunar calendar {year}
        </Link>
        {c.code === 'my' && (
          <>
            , and Hijri dates in the{' '}
            <Link href={systemPath('hijri', year)} className="text-purple-700 underline">
              Kalendar Hijrah {year}
            </Link>
          </>
        )}
        .
      </p>
      <div className="mt-6">
        <Legend school={schoolDays.size > 0} />
      </div>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 12 }, (_, i) => (
          <MonthGrid
            key={i}
            year={year}
            month={i + 1}
            country={c}
            holidays={publicHolidays}
            observances={observances}
            schoolDays={schoolDays}
          />
        ))}
      </div>
    </>
  );
}

export default async function HolidayPage({ params }: Props) {
  const { slug, view: segment } = await params;
  const system = resolveSystem(slug, segment);
  if (system) return <SystemPage system={system.system} year={system.year} />;
  const holiday = findHolidayPage(slug, segment);
  if (holiday) return <HolidayDetail page={holiday} />;
  const state = findStatePage(slug, segment);
  if (state) return <StateHolidays page={state} />;
  const resolved = resolve(slug, segment);
  if (!resolved) notFound();
  const { country: c, view, year } = resolved;
  const app = findApp(c.appId)!;
  const path = holidayPath(c, view, year);
  const h1 =
    view === 'calendar'
      ? `${c.name} Calendar ${year}`
      : view === 'public'
        ? `${c.name} Public Holidays ${year}`
        : `${c.name} School Holidays ${year}`;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <HolidayHero
          crumbs={[
            { name: 'Holidays', path: '/holidays/' },
            { name: app.name, path: `/${app.id}/` },
            { name: h1, path },
          ]}
          h1={h1}
          terms={terms(c, view, year)}
          stats={heroStats(c, view, year)}
          promo={<AppPromo country={c} />}
          languages={<CalendarLanguages pages={translationsOf(c, view, year)} />}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <HolidayNav country={c} current={path} />
          {year >= PROVISIONAL_FROM && (
            <p className="mt-8 rounded-2xl bg-amber-50 ring-1 ring-amber-200 px-5 py-4 text-amber-900">
              Not every {year} date has been officially announced yet, so some of these are the
              expected dates and could still change. The page is updated as they are confirmed.
            </p>
          )}
          <div className="mt-10">
            {view === 'public' && <PublicView c={c} year={year} />}
            {view === 'school' && <SchoolView c={c} year={year} />}
            {view === 'calendar' && <CalendarView c={c} year={year} />}
          </div>

          <p className="mt-12 text-sm text-gray-500">
            Not a government website. Dates follow official announcements where they have been
            made; authorities can still add or move holidays, so check official sources for anything
            important.
          </p>

          <Section title={`${year} holidays in other countries`}>
            <OtherCountries country={c} view={view} year={year} />
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
