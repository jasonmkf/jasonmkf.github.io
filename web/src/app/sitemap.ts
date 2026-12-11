import type { MetadataRoute } from 'next';
import { allApps } from '@/data/apps';
import { countries, HOLIDAY_YEARS, holidayPath, viewsFor, type Country } from '@/data/holidays';
import { SITE } from '@/lib/seo';
import { lastModified } from '@/lib/last-modified';
import { systemPath } from '@/components/CalendarSystemPage';
import { localizedHolidayPaths, localizedHolidays } from '@/data/localized-holidays';
import { holidayPagePath, holidayPages } from '@/data/holiday-pages';
import { statePath, statePages } from '@/data/state-pages';

export const dynamic = 'force-static';

// The files each kind of page is built from, so lastmod changes only when its content does.
const HOLIDAY_FILES = ['src/data/holidays.ts', 'src/components/HolidayParts.tsx'];
const holidayData = (c: Country) => `src/data/holidays/${c.code}.json`;

const PAGES: [path: string, files: string[]][] = [
  ['/', ['src/app/page.tsx', 'src/components/Hero.tsx', 'src/data/apps.tsx']],
  ['/apps/', ['src/app/apps/page.tsx', 'src/data/apps.tsx']],
  ['/holidays/', ['src/app/holidays/page.tsx', 'src/data/holidays']],
  ['/about/', ['src/app/about/page.tsx']],
  ['/contact/', ['src/app/contact/page.tsx']],
];

const entry = (path: string, files: string[]): MetadataRoute.Sitemap[number] => {
  const date = lastModified(...files);
  return { url: `${SITE}${path}`, ...(date && { lastModified: date }) };
};

// The privacy policies are left out: they are for the app stores, not for search.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map(([path, files]) => entry(path, files)),
    ...allApps.map((app) =>
      entry(`/${app.id}/`, ['src/app/[slug]/page.tsx', 'src/data/apps.tsx', 'src/data/screenshots.json']),
    ),
    ...countries.flatMap((c) =>
      HOLIDAY_YEARS.flatMap((year) =>
        viewsFor(c, year).map((view) =>
          entry(holidayPath(c, view, year), [holidayData(c), 'src/app/[slug]/[view]/page.tsx', ...HOLIDAY_FILES]),
        ),
      ),
    ),
    ...holidayPages.map((page) =>
      entry(holidayPagePath(page), [
        holidayData(page.country),
        'src/data/holiday-pages.ts',
        'src/components/HolidayDetailPage.tsx',
        ...HOLIDAY_FILES,
      ]),
    ),
    ...statePages.map((p) =>
      entry(statePath(p.country, p.region, p.year), [
        holidayData(p.country),
        'src/data/state-pages.ts',
        'src/components/StateHolidayPage.tsx',
        ...HOLIDAY_FILES,
      ]),
    ),
    ...HOLIDAY_YEARS.flatMap((year) =>
      (['lunar', 'hijri'] as const).map((s) =>
        entry(systemPath(s, year), ['src/components/CalendarSystemPage.tsx', 'src/data/calendars.ts']),
      ),
    ),
    ...localizedHolidays.map((page) =>
      entry(localizedHolidayPaths(page).localized, [
        holidayData(page.country),
        'src/data/localized-holidays.ts',
        'src/app/[slug]/[view]/[language]/page.tsx',
        ...HOLIDAY_FILES,
      ]),
    ),
  ];
}
