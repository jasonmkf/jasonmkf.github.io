import { execFileSync } from 'node:child_process';

const today = () => new Date().toISOString().slice(0, 10);
const cache = new Map<string, string | undefined>();

// Literal pathspecs: the route folders' brackets ([slug]) are not globs.
const git = (...args: string[]) =>
  execFileSync('git', ['--literal-pathspecs', ...args], { encoding: 'utf8' }).trim();

// When the files a page is built from last changed, for the sitemap's lastmod: the date of the
// last commit that touched them, or today when they have changes not yet committed, as they do
// when a deploy builds before it commits. Paths are relative to web/, where the build runs.
export function lastModified(...files: string[]): string | undefined {
  const key = files.join('\n');
  if (!cache.has(key)) {
    let date: string | undefined;
    try {
      date = git('status', '--porcelain', '--', ...files)
        ? today()
        : git('log', '-1', '--format=%cs', '--', ...files) || undefined;
    } catch {
      date = undefined; // no git: leave lastmod out rather than guess
    }
    cache.set(key, date);
  }
  return cache.get(key);
}
