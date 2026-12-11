// A public holiday page for each state of the countries whose holidays differ most by state,
// Malaysia and Australia: /malaysia-calendar/selangor-public-holidays-2027/. People search for
// their own state ("cuti umum Selangor 2027", "NSW public holidays 2027").
import { countries, HOLIDAY_YEARS, isNational, regionsOf, yearData, type Country } from './holidays';

export interface StatePage {
  country: Country;
  region: string;
  year: number;
}

// How Australians write their states in searches.
export const ABBREVIATIONS: Record<string, string> = {
  'Australian Capital Territory': 'ACT',
  'New South Wales': 'NSW',
  'Northern Territory': 'NT',
  Queensland: 'QLD',
  'South Australia': 'SA',
  Tasmania: 'TAS',
  Victoria: 'VIC',
  'Western Australia': 'WA',
};

export const stateSlug = (region: string) => region.toLowerCase().replace(/[^a-z]+/g, '-');

export const statePath = (country: Country, region: string, year: number) =>
  `/${country.appId}/${stateSlug(region)}-public-holidays-${year}/`;

export const statePages: StatePage[] = countries
  .filter((country) => country.statePages)
  .flatMap((country) =>
    HOLIDAY_YEARS.flatMap((year) => regionsOf(country, year).map((region) => ({ country, region, year }))),
  );

export const hasStatePage = (country: Country, region: string, year: number) =>
  statePages.some((p) => p.country === country && p.region === region && p.year === year);

const SEGMENT = /^([a-z-]+)-public-holidays-(\d{4})$/;

export function findStatePage(appId: string, segment: string) {
  const match = SEGMENT.exec(segment);
  if (!match) return undefined;
  return statePages.find(
    (p) => p.country.appId === appId && stateSlug(p.region) === match[1] && p.year === Number(match[2]),
  );
}

// The state's holidays: the nationwide ones and its own.
export const stateHolidays = ({ country, region, year }: StatePage) =>
  yearData(country, year).publicHolidays.filter((h) => isNational(h) || h.states?.includes(region));
