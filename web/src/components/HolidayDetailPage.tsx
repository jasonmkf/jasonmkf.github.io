// One holiday of one country, with its dates in every year: /malaysia-calendar/hari-raya-haji/.
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  AppPromo,
  HolidayHero,
  HolidayNav,
  localLang,
  PublicHolidayTable,
  type HeroStat,
} from '@/components/HolidayParts';
import { systemLabel, systemPath } from '@/components/CalendarSystemPage';
import { findApp } from '@/data/apps';
import {
  daysBetween,
  FEATURED_YEAR,
  HOLIDAY_YEARS,
  isNational,
  longWeekends,
  PROVISIONAL_FROM,
  regionsOf,
  toDate,
  yearData,
  YEARS_BY_RELEVANCE,
  type PublicHoliday,
  type Term,
} from '@/data/holidays';
import { baseName, holidayDays, holidayPagePath, holidayPagesOf, isOwnDay, type HolidayPage } from '@/data/holiday-pages';
import { pageMetadata } from '@/lib/seo';

// "Monday 17 May", with the year only when it is not the year being described.
function day(iso: string, year: number) {
  return toDate(iso).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(iso.startsWith(String(year)) ? {} : { year: 'numeric' }),
  });
}

const shortDay = (iso: string) =>
  toDate(iso).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });

const list = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

// "state or territory" → "State or Territory"
const titleCase = (s: string) => s.replace(/\b(?!or\b|and\b)\w/g, (ch) => ch.toUpperCase());

const datesOf = (days: PublicHoliday[]) => [...new Set(days.map((h) => h.date))].sort();

// The holiday's own days, and the replacement or extra days off that come with it.
function split(page: HolidayPage, year: number) {
  const days = holidayDays(page, year);
  const own = days.filter((h) => isOwnDay(page, h));
  const main = own.length > 0 ? own : days;
  const mainDates = datesOf(main);
  const extra = days.filter((h) => !mainDates.includes(h.date));
  return { days, main, mainDates, extra };
}

// Days a few days apart are one break (Tết, Seollal, Easter); further apart, they are separate
// days: different ones by state, or an Islamic holiday that comes twice in a year.
const isBreak = (dates: string[]) => dates.length > 1 && daysBetween(dates[0], dates.at(-1)!) <= 10;

function when(page: HolidayPage, year: number) {
  const { main, mainDates } = split(page, year);
  const plural = page.name.includes(' and '); // "Good Friday and Easter run"
  const falls = plural ? 'fall' : 'falls';
  if (mainDates.length === 1) return `In ${year}, ${page.name} ${falls} on ${day(mainDates[0], year)}.`;
  if (isBreak(mainDates)) {
    const runs = plural ? 'run' : 'runs';
    return `In ${year}, ${page.name} ${runs} from ${day(mainDates[0], year)} to ${day(mainDates.at(-1)!, year)}.`;
  }
  const byRegion = new Set(main.map((h) => (h.states ?? []).join())).size > 1;
  const on = mainDates.length <= 5 ? `on ${list(mainDates.map((d) => day(d, year)))}` : `on ${mainDates.length} different dates`;
  return `In ${year}, ${page.name} ${falls} ${on}${byRegion ? `, depending on the ${page.country.regionNoun}` : ''}.`;
}

const regionsIn = (days: PublicHoliday[]) => [...new Set(days.flatMap((h) => h.states ?? []))].sort();

// Where the holiday's own days are observed. `short` counts the places instead of naming them.
function where(page: HolidayPage, year: number, short = false) {
  const { main } = split(page, year);
  const c = page.country;
  if (main.every(isNational)) return `It is a public holiday across ${c.name}.`;
  if (main.every((h) => h.government)) return 'It is a holiday for government offices only.';
  if (main.some(isNational)) {
    return `Some of the days are only for some ${c.regionNounPlural}; the table shows which.`;
  }
  const states = regionsIn(main);
  const missing = regionsOf(c, year).filter((r) => !states.includes(r));
  if (missing.length === 0) return `It is a public holiday in every ${c.regionNoun}.`;
  if (missing.length <= 3 && states.length > missing.length) {
    return `It is a public holiday in every ${c.regionNoun} except ${list(missing)}.`;
  }
  if (short && states.length > 4) return `It is a public holiday in ${states.length} ${c.regionNounPlural}.`;
  return `It is a public holiday in ${list(states)}.`;
}

// Replacement days and extra days off, such as a second day in some states.
function extraDays(page: HolidayPage, year: number) {
  const { extra } = split(page, year);
  if (extra.length === 0) return undefined;
  const dates = datesOf(extra);
  const states = regionsIn(extra);
  const c = page.country;
  const where = extra.every(isNational)
    ? ''
    : extra.every((h) => h.government)
      ? ' for government offices'
      : states.length <= 4
        ? ` in ${list(states)}`
        : ` in some ${c.regionNounPlural}`;
  const verb = dates.length === 1 ? 'is also a day off' : 'are also days off';
  return `${capitalize(list(dates.map((d) => day(d, year))))} ${verb}${where}.`;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// The long weekend the holiday is part of, when the weekend adds days to it: not a Tuesday to
// Thursday Songkran, or a Lunar New Year that is all holidays.
function longWeekend(page: HolidayPage, year: number) {
  const days = holidayDays(page, year);
  const names = new Set(days.map((h) => h.name));
  const w = longWeekends(page.country, year).find((lw) => lw.holidays.some((n) => names.has(n)));
  if (!w) return undefined;
  const holidaysIn = new Set(
    yearData(page.country, year).publicHolidays
      .filter((h) => isNational(h) && h.date >= w.start && h.date <= w.end)
      .map((h) => h.date),
  );
  if (holidaysIn.size >= w.days) return undefined;
  const others = [...new Set(w.holidays.filter((n) => !names.has(n)).map(baseName))];
  const with_ = others.length > 0 ? `the weekend and ${list(others)}` : 'the weekend';
  return `With ${with_}, it makes a ${w.days}-day break, from ${day(w.start, year)} to ${day(w.end, year)}.`;
}

const summary = (page: HolidayPage, year: number) =>
  [when(page, year), where(page, year), extraDays(page, year), longWeekend(page, year)].filter(Boolean).join(' ');

function title(page: HolidayPage, year: number) {
  const c = page.country;
  const term = page.term?.(year).text;
  if (term) return `${page.name} ${year} in ${c.name}: ${term}`;
  const { main, mainDates } = split(page, year);
  const s = mainDates.length > 1 ? 's' : '';
  const regional = !main.every(isNational);
  return `${page.name} ${year} in ${c.name}: ${regional ? `Date${s} by ${titleCase(c.regionNoun)}` : s ? 'Holiday Dates' : 'Date'}`;
}

// The search terms under the title: the holiday's name in the country's language, and Chinese
// in Malaysia and Singapore, as the holiday tables show them.
function terms(page: HolidayPage, year: number): Term[] {
  const c = page.country;
  const first = split(page, year).main[0];
  const out: Term[] = [];
  const term = page.term?.(year);
  if (term) out.push(term);
  if (first?.local && first.local !== page.name) out.push({ lang: localLang(c), text: first.local });
  if ((c.code === 'my' || c.code === 'sg') && first?.cn) out.push({ lang: 'zh-Hans', text: first.cn });
  return out.filter((t, i) => out.findIndex((o) => o.text === t.text) === i);
}

function stats(page: HolidayPage, year: number): HeroStat[] {
  const { main, mainDates } = split(page, year);
  const where: HeroStat = main.every(isNational)
    ? { value: 'Nationwide', label: 'Where' }
    : { value: regionsIn(main).length, label: page.country.regionNounPlural };
  if (mainDates.length === 1) {
    return [
      { value: shortDay(mainDates[0]), label: 'Date' },
      { value: day(mainDates[0], year).split(' ')[0], label: 'Day' },
      where,
    ];
  }
  if (isBreak(mainDates)) {
    return [
      { value: `${shortDay(mainDates[0])} – ${shortDay(mainDates.at(-1)!)}`, label: 'Dates' },
      { value: mainDates.length, label: 'Days' },
      where,
    ];
  }
  return [{ value: mainDates.length, label: 'Dates' }, where];
}

export function holidayMetadata(page: HolidayPage): Metadata {
  const year = FEATURED_YEAR;
  const c = page.country;
  const app = findApp(c.appId)!;
  const span = list(HOLIDAY_YEARS.map(String));
  return {
    ...pageMetadata({
      title: title(page, year),
      description: `${when(page, year)} ${where(page, year, true)} Dates for ${span}.`,
      path: holidayPagePath(page),
      image: `/og/${app.id}.jpg`,
      absoluteTitle: true,
    }),
    keywords: [...new Set([
      `${page.name} ${year}`,
      `${page.name} ${year} ${c.name}`,
      `${page.name} ${c.name}`,
      ...HOLIDAY_YEARS.filter((y) => y !== year).map((y) => `${page.name} ${y}`),
      ...terms(page, year).map((t) => t.text),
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

function CalendarNote({ page, year }: { page: HolidayPage; year: number }) {
  if (!page.calendar) return null;
  const link = (
    <Link href={systemPath(page.calendar, year)} className="text-purple-700 underline">
      {systemLabel(page.calendar, year)}
    </Link>
  );
  return page.calendar === 'lunar' ? (
    <p className="mt-3 text-gray-600">
      {page.name} follows the Chinese lunar calendar, so its date moves from year to year. See the
      lunar date of every day in the {link}.
    </p>
  ) : (
    <p className="mt-3 text-gray-600">
      {page.name} follows the Islamic (Hijri) calendar, which is about 11 days shorter than the
      Gregorian year, so it comes earlier every year. The exact day depends on the sighting of the
      new moon and can still move by a day. See the Hijri dates in the {link}.
    </p>
  );
}

export function HolidayDetail({ page }: { page: HolidayPage }) {
  const year = FEATURED_YEAR;
  const c = page.country;
  const app = findApp(c.appId)!;
  const path = holidayPagePath(page);
  const h1 = `${page.name} ${year} in ${c.name}`;
  const others = holidayPagesOf(c).filter((p) => p !== page);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <HolidayHero
          crumbs={[
            { name: 'Holidays', path: '/holidays/' },
            { name: app.name, path: `/${app.id}/` },
            { name: `${page.name} ${year}`, path },
          ]}
          h1={h1}
          accent={String(year)}
          terms={terms(page, year)}
          stats={stats(page, year)}
          promo={<AppPromo country={c} />}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-lg text-gray-700 leading-relaxed">
            {summary(page, year)}
          </p>
          <CalendarNote page={page} year={year} />

          {YEARS_BY_RELEVANCE.map((y) => (
            <Section key={y} id={String(y)} title={`${page.name} ${y}`}>
              {y !== year && (
                <p className="mb-4 text-gray-600">
                  {summary(page, y)}
                </p>
              )}
              {y >= PROVISIONAL_FROM && (
                <p className="mb-4 text-sm text-amber-800">
                  Not every {y} date has been announced yet, so these are the expected dates and
                  could still change.
                </p>
              )}
              <PublicHolidayTable holidays={holidayDays(page, y)} country={c} current={path} />
            </Section>
          ))}

          <Section title={`About ${page.name}`}>
            <p className="text-gray-700 leading-relaxed max-w-3xl">{page.about}</p>
          </Section>

          {others.length > 0 && (
            <Section title={`More ${c.name} holidays`}>
              <ul className="flex flex-wrap gap-2">
                {others.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={holidayPagePath(p)}
                      className="inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-medium text-purple-800 ring-1 ring-purple-200 hover:bg-purple-50"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <HolidayNav country={c} />
              </div>
            </Section>
          )}

          <p className="mt-12 text-sm text-gray-500">
            Not a government website. Dates follow official announcements where they have been
            made; authorities can still add or move holidays, so check official sources for anything
            important.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
