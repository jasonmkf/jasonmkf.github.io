import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Breadcrumbs from '@/components/Breadcrumbs';
import { viewLabel } from '@/components/HolidayParts';
import { findApp } from '@/data/apps';
import {
  countries, easterHolidays, FEATURED_YEAR, HOLIDAY_YEARS, holidayPath, PLANNING_YEARS_LABEL, PROVISIONAL_FROM,
  shortDate, viewsFor, YEARS_BY_RELEVANCE,
} from '@/data/holidays';
import { pageMetadata } from '@/lib/seo';
import { systemLabel, systemPath } from '@/components/CalendarSystemPage';
import { localizedHolidayPaths, localizedHolidayTitle, translationsOf } from '@/data/localized-holidays';

const years = `${HOLIDAY_YEARS[0]}–${HOLIDAY_YEARS[HOLIDAY_YEARS.length - 1]}`;

export const metadata = {
  ...pageMetadata({
    title: `${PLANNING_YEARS_LABEL} Holiday Calendars for Asia and Australia`,
    description:
      `Browse ${PLANNING_YEARS_LABEL} calendars and regional calendar apps for Malaysia, Singapore, ` +
      'Indonesia, Thailand, Vietnam, Hong Kong, Taiwan, South Korea and Australia.',
    path: '/holidays/',
  }),
};

export default function HolidaysPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <div className="relative overflow-hidden bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-900 py-16 sm:py-20">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Breadcrumbs items={[{ name: 'Holidays', path: '/holidays/' }]} />
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl text-center sm:text-left">
              {PLANNING_YEARS_LABEL} Holiday Calendars
            </h1>
            <p className="mt-4 max-w-3xl text-lg text-purple-200 text-center sm:text-left">
              Find public holidays, school breaks where available, and calendar apps for nine
              countries and regions in Asia and Australia. Browse dates for {years}.
            </p>
          </div>
        </div>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-5">
          {countries.map((c) => {
            const app = findApp(c.appId)!;
            return (
              <div key={c.code} className="rounded-2xl bg-white ring-1 ring-gray-200 p-6">
                <div className="flex items-center gap-4">
                  <Image src={app.icon} alt="" width={48} height={48} className="rounded-xl ring-1 ring-gray-200" />
                  <h2 className="text-xl font-bold text-gray-900">{c.name}</h2>
                </div>
                {YEARS_BY_RELEVANCE.map((year) => {
                  const translations = translationsOf(c, 'calendar', year);
                  return (
                    <div key={year} className="mt-4 border-t border-gray-200 pt-3">
                      <h3 className="text-sm font-semibold text-gray-900">{year}</h3>
                      <ul className="mt-1.5 space-y-1.5">
                        {viewsFor(c, year).map((view) => (
                          <li key={view} className="flex flex-wrap items-center gap-x-3">
                            <Link href={holidayPath(c, view, year)} className="inline-flex min-h-10 items-center text-purple-800 font-medium hover:underline">
                              {viewLabel(c, view, year)}
                            </Link>
                            {view === 'calendar' &&
                              translations.map((localized) => (
                                <Link
                                  key={localized.copy.slug}
                                  href={localizedHolidayPaths(localized).localized}
                                  hrefLang={localized.copy.language}
                                  lang={localized.copy.language}
                                  aria-label={`${localized.copy.languageLabel} · ${localizedHolidayTitle(localized)}`}
                                  className="inline-flex min-h-11 items-center rounded-full border border-purple-200 bg-purple-50 px-3 text-sm font-semibold text-purple-900 hover:bg-purple-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-700"
                                >
                                  {localized.copy.languageLabel}
                                </Link>
                              ))}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
                <Link href={`/${app.id}/`} className="mt-4 inline-block text-sm text-gray-500 hover:text-purple-800">
                  {app.name} app for Android and iPhone →
                </Link>
              </div>
            );
          })}
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Easter Holidays {PLANNING_YEARS_LABEL}</h2>
          <p className="mt-2 text-gray-600">Public holidays around Easter vary by country and region.</p>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {YEARS_BY_RELEVANCE.filter((year) => year >= FEATURED_YEAR).map((year) => (
              <div key={year} className="rounded-2xl bg-white ring-1 ring-gray-200 p-6">
                <h3 className="text-xl font-bold text-gray-900">Easter holidays {year}</h3>
                {year >= PROVISIONAL_FROM && <p className="mt-2 text-sm text-gray-600">Some public holiday dates are provisional.</p>}
                <ul className="mt-4 space-y-4">
                  {countries.map((country) => {
                    const holidays = easterHolidays(country, year);
                    if (!holidays.length) return null;
                    return (
                      <li key={country.code}>
                        <Link href={holidayPath(country, 'public', year)} className="font-semibold text-purple-800 hover:underline">
                          {country.name} public holidays {year}
                        </Link>
                        <ul className="mt-1 text-sm text-gray-600">
                          {holidays.map((holiday) => (
                            <li key={`${holiday.date}-${holiday.name}`}>
                              {holiday.name} · <time dateTime={holiday.date}>{shortDate(holiday.date)}</time>
                              {holiday.states && ` (${holiday.states.join(', ')})`}
                              {holiday.government && ' (government offices)'}
                            </li>
                          ))}
                        </ul>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Lunar and Hijri calendars</h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {(['lunar', 'hijri'] as const).map((s) => (
              <ul key={s} className="rounded-2xl bg-white ring-1 ring-gray-200 p-6 space-y-1.5">
                {YEARS_BY_RELEVANCE.map((y) => (
                  <li key={y}>
                    <Link href={systemPath(s, y)} className="text-purple-800 font-medium hover:underline">
                      {systemLabel(s, y)}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
