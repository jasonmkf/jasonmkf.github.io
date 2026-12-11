// The public holidays of one state in one year: /malaysia-calendar/selangor-public-holidays-2027/.
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  AppPromo,
  HolidayHero,
  LongWeekendList,
  PublicHolidayTable,
  viewLabel,
} from '@/components/HolidayParts';
import { findApp } from '@/data/apps';
import {
  holidayPath,
  isNational,
  longWeekends,
  PROVISIONAL_FROM,
  regionsOf,
  YEARS_BY_RELEVANCE,
  type Term,
} from '@/data/holidays';
import { localizedHolidays } from '@/data/localized-holidays';
import { ABBREVIATIONS, hasStatePage, stateHolidays, statePath, type StatePage } from '@/data/state-pages';
import { pageMetadata } from '@/lib/seo';

// The state's name in Chinese, from the Malaysian Chinese pages.
function chineseName(page: StatePage) {
  const zh = localizedHolidays.find((p) => p.country === page.country && p.copy.language.startsWith('zh-Hans'));
  return zh?.copy.regionNames?.[page.region];
}

function title({ country, region, year }: StatePage) {
  const abbr = ABBREVIATIONS[region];
  if (abbr) return `${region} Public Holidays ${year} (${abbr})`;
  if (country.code === 'my') return `${region} Public Holidays ${year} (Cuti Umum ${region} ${year})`;
  return `${region} Public Holidays ${year}`;
}

function terms(page: StatePage): Term[] {
  const { country, region, year } = page;
  const abbr = ABBREVIATIONS[region];
  if (abbr) return [{ lang: 'en', text: `${abbr} public holidays ${year}` }];
  if (country.code !== 'my') return [];
  const zh = chineseName(page);
  return [
    { lang: 'ms', text: `Cuti Umum ${region} ${year}` },
    ...(zh ? [{ lang: 'zh-Hans', text: `${year}年${zh}公共假期` }] : []),
  ];
}

function counts(page: StatePage) {
  const holidays = stateHolidays(page);
  const national = holidays.filter(isNational).length;
  const alone = holidays.filter((h) => h.states?.length === 1).length;
  return { holidays, national, own: holidays.length - national, alone };
}

export function stateMetadata(page: StatePage): Metadata {
  const { country, region, year } = page;
  const app = findApp(country.appId)!;
  const { holidays } = counts(page);
  const weekends = longWeekends(country, year, region).length;
  return {
    ...pageMetadata({
      title: title(page),
      description:
        `All ${holidays.length} public holidays in ${region} in ${year}, with the date and day of ` +
        `each, replacement days${weekends > 0 ? ` and the ${weekends} long weekends` : ''}.` +
        (year >= PROVISIONAL_FROM ? ' Some dates are provisional.' : ''),
      path: statePath(country, region, year),
      image: `/og/${app.id}.jpg`,
      absoluteTitle: true,
    }),
    keywords: [`${region} public holidays ${year}`, `${region} holidays ${year}`, ...terms(page).map((t) => t.text)],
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

const chip =
  'inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-medium text-purple-800 ring-1 ring-purple-200 hover:bg-purple-50';

export function StateHolidays({ page }: { page: StatePage }) {
  const { country: c, region, year } = page;
  const app = findApp(c.appId)!;
  const path = statePath(c, region, year);
  const h1 = `${region} Public Holidays ${year}`;
  const { holidays, national, own, alone } = counts(page);
  const weekends = longWeekends(c, year, region);
  const fridaySaturday = c.fridaySaturday?.includes(region);
  const regionHolidays = `${c.regionNoun.split(' ')[0]} holidays`;
  const otherYears = YEARS_BY_RELEVANCE.filter((y) => y !== year && hasStatePage(c, region, y));
  const otherRegions = regionsOf(c, year).filter((r) => r !== region);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <HolidayHero
          crumbs={[
            { name: 'Holidays', path: '/holidays/' },
            { name: app.name, path: `/${app.id}/` },
            { name: viewLabel(c, 'public', year), path: holidayPath(c, 'public', year) },
            { name: h1, path },
          ]}
          h1={h1}
          terms={terms(page)}
          stats={[
            { value: holidays.length, label: 'Public holidays' },
            { value: national, label: 'Nationwide' },
            { value: own, label: regionHolidays.charAt(0).toUpperCase() + regionHolidays.slice(1) },
            { value: weekends.length, label: 'Long weekends' },
          ]}
          promo={<AppPromo country={c} />}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-lg text-gray-700 leading-relaxed">
            {region} has {holidays.length} public holidays in {year}: the {national} that all of{' '}
            {c.name} has, and {own} more that only some {c.regionNounPlural} have
            {alone > 0 && `, ${alone} of them for ${region} alone`}. Replacement days for holidays that fall
            on a weekend are listed as their own rows.
          </p>
          {fridaySaturday && (
            <p className="mt-3 text-gray-600">
              The weekend in {region} is Friday and Saturday, so its replacement days and long weekends
              fall differently from most of {c.name}.
            </p>
          )}
          {year >= PROVISIONAL_FROM && (
            <p className="mt-6 rounded-2xl bg-amber-50 ring-1 ring-amber-200 px-5 py-4 text-amber-900">
              Not every {year} date has been officially announced yet, so some of these are the
              expected dates and could still change. The page is updated as they are confirmed.
            </p>
          )}

          <Section title={`List of ${region} public holidays in ${year}`}>
            <PublicHolidayTable holidays={holidays} country={c} />
          </Section>

          {weekends.length > 0 && (
            <Section id="long-weekends" title={`${region} long weekends in ${year}`}>
              <p className="mb-4 text-gray-600">
                {weekends.length} breaks of three days or more, with the {fridaySaturday ? 'Friday and Saturday' : 'Saturday and Sunday'}{' '}
                weekend and the public holidays in {region}.
              </p>
              <LongWeekendList weekends={weekends} />
            </Section>
          )}

          <Section title={`More ${region} holidays`}>
            <ul className="flex flex-wrap gap-2">
              {otherYears.map((y) => (
                <li key={y}>
                  <Link href={statePath(c, region, y)} className={chip}>
                    {region} Public Holidays {y}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={holidayPath(c, 'public', year)} className={chip}>
                  {viewLabel(c, 'public', year)}
                </Link>
              </li>
            </ul>
          </Section>

          <Section title={`${year} public holidays in other ${c.regionNounPlural}`}>
            <ul className="flex flex-wrap gap-2">
              {otherRegions.map((r) => (
                <li key={r}>
                  <Link href={statePath(c, r, year)} className={chip}>
                    {r}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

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
