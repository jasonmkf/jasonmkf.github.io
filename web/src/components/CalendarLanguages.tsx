import Link from 'next/link';
import { localizedHolidayPaths, type LocalizedHoliday } from '@/data/localized-holidays';

// English and every translation of one holiday page. `current` is the page shown: one of
// `pages`, or left out on the English page.
export default function CalendarLanguages({
  pages,
  current,
}: {
  pages: LocalizedHoliday[];
  current?: LocalizedHoliday;
}) {
  if (pages.length === 0) return null;
  const options = [
    { key: 'en', label: 'English', lang: 'en', href: localizedHolidayPaths(pages[0]).english, active: !current },
    ...pages.map((page) => ({
      key: page.copy.slug,
      label: page.copy.languageLabel,
      lang: page.copy.language,
      href: localizedHolidayPaths(page).localized,
      active: page === current,
    })),
  ];
  const label = current ? current.copy.languageControl : 'Calendar language';

  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-purple-100">
      <span className="inline-flex items-center gap-2 font-medium">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
          <path d="M3 12h18" />
        </svg>
        {label}
      </span>
      <ul className="flex flex-wrap gap-1 rounded-xl border border-white/25 bg-black/20 p-1">
        {options.map(({ key, label, lang, href, active }) => (
          <li key={key}>
            {active ? (
              <span lang={lang} aria-current="page" className="inline-flex min-h-11 items-center rounded-lg bg-white px-3 font-semibold text-purple-950">
                {label}
              </span>
            ) : (
              <Link href={href} hrefLang={lang} lang={lang} className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white">
                {label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
