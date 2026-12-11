// Downloads each app's phone screenshots from its Google Play and App Store listings into
// public/screenshots/<app>/, and lists them in src/data/screenshots.json for the app pages.
// Apps not in the stores yet read their store screenshots from a local folder instead, as do
// the calendars, from their latest set in App Material (see SET). The country calendars, whose
// iPhone version is Lunar Calendar & Holidays, take its iPhone set for their country.
// Needs ImageMagick (`magick`). Run it again after a listing's screenshots change:
//
//   node scripts/fetch-screenshots.mjs [app-id ...]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = join(dirname(fileURLToPath(import.meta.url)), '..');
const material = join(web, '../../App Material');
const MAX = 8; // per platform
const WIDTH = 480; // shown at about 240px wide, so sharp on 2x screens

// Catnapped's store screenshots carry a headline and a phone already, so the page takes the
// unframed captures they were made from, in the listing's order.
const CATNAPPED = ['catnap', 'push', 'hazards', 'clear', 'levels', 'skins', 'skills', 'title'];
function catnapped(device, names) {
  return names.map((n) => join(material, 'Catnapped/raw', device, `${n}.png`));
}

// Furtress's are made the same way, from its own raw captures.
const FURTRESS = ['shoo', 'cats', 'worlds', 'clear', 'casefiles', 'champions', 'more', 'title'];
function furtress(device, names) {
  return names.map((n) => join(material, 'Furtress/raw', device, `${n}.png`));
}

// The calendars' latest store screenshots: each app's folder in App Material has them in a
// dated folder (`MY Calendar/20261128`), and Lunar Calendar's has one folder per locale under it
// (`Lunar Calendar/20261128/en/iphone`). Change this when a newer set is made.
const SET = '20261128';
// `material`: the app's folder in App Material, whose dated set is its Android screenshots.
// `lunar`: the locale folder in Lunar Calendar with the App Store set for the country.
// Singapore and Hong Kong have no set of their own yet, so they borrow the closest: the
// English (Malaysia) set and the Traditional Chinese (Taiwan) set.
const APPS = [
  { id: 'malaysia-calendar', play: 'org.jm.malaysiahorsecalendar', material: 'MY Calendar', lunar: 'en' },
  { id: 'singapore-calendar', play: 'org.kf.singaporehorsecalendar', material: 'SG Calendar', lunar: 'en' },
  { id: 'kalendar-hijrah', play: 'org.jm.kalendarhijrahmalaysia', material: 'MY Hijrah Calendar', lunar: 'ms' },
  {
    id: 'housing-loan-calculator',
    play: 'com.houseloancalculator',
    appStore: 'https://apps.apple.com/my/app/housing-loan-calculator-my/id6806969416',
  },
  { id: 'thailand-calendar', play: 'org.kf.thaicalendar', material: 'TH Calendar', lunar: 'th' },
  { id: 'vietnamese-calendar', play: 'org.kf.vietnamesecalendar', material: 'VN Calendar', lunar: 'vn' },
  { id: 'hong-kong-calendar', play: 'org.kf.hongkongcalendar', material: 'HK Calendar', lunar: 'cn-traditional' },
  { id: 'taiwan-calendar', play: 'org.kf.taiwancalendar', material: 'TW Calendar', lunar: 'cn-traditional' },
  { id: 'south-korea-calendar', play: 'org.kf.southkoreacalendar', material: 'KR Calendar', lunar: 'kr' },
  { id: 'indonesia-calendar', play: 'org.kf.indonesiacalendar', material: 'ID Calendar', lunar: 'id' },
  { id: 'australia-calendar', play: 'org.kf.australiacalendar', material: 'AU Calendar', lunar: 'en-au' },
  {
    id: 'car-loan-calculator',
    play: 'org.kf.carloancalculatormalaysia',
    appStore: 'https://apps.apple.com/my/app/car-loan-calculator-my/id6806989718',
  },
  { id: 'lunar-calendar', lunar: 'en' },
  {
    id: 'shelfbell',
    local: { android: join(material, 'Shelfbell/android'), ios: join(material, 'Shelfbell/ios') },
    // Its Play phone set is 9:16; make it as tall as the iPhone set so the two match.
    heightenAndroid: true,
  },
  {
    id: 'catnapped',
    local: {
      android: catnapped('pixel-10-pro', CATNAPPED),
      // The title screen first, so the page's hero shows a game and the title side by side.
      ios: catnapped('iphone-16-pro-max', ['title', ...CATNAPPED.filter((n) => n !== 'title')]),
    },
  },
  {
    id: 'furtress',
    local: {
      android: furtress('pixel-9-pro-xl', FURTRESS),
      ios: furtress('iphone-16-pro-max', ['title', ...FURTRESS.filter((n) => n !== 'title')]),
    },
  },
];

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) ' +
  'Chrome/130 Safari/537.36';

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

// Screenshot URLs in listing order, at a size big enough to scale down from.
async function playShots(pkg) {
  const html = await (await get(`https://play.google.com/store/apps/details?id=${pkg}&hl=en`)).text();
  return [...html.matchAll(/<img[^>]*alt="Screenshot image"[^>]*>/g)]
    .map((m) => /src="([^"=]+)/.exec(m[0])?.[1])
    .filter(Boolean)
    .map((u) => `${u}=w${WIDTH * 2}`);
}

async function appStoreShots(url) {
  const html = await (await get(url)).text();
  const bases = html.match(/https:\/\/is\d-ssl\.mzstatic\.com\/image\/thumb\/PurpleSource[^\s"/]*\/v4\/[^\s"]+?\.(?:png|jpg|jpeg)(?=\/)/g) ?? [];
  return [...new Set(bases)].map((b) => `${b}/${WIDTH * 2}x${WIDTH * 5}bb.png`);
}

// A folder's numbered PNGs, or a list of files as it is.
function localShots(dir) {
  if (Array.isArray(dir)) return dir.filter((f) => existsSync(f));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /^\d+.*\.png$/.test(f))
    .sort()
    .map((f) => join(dir, f));
}

// A country's Lunar Calendar set with the home screen first, as the app page's hero shows the
// first one, and the country picker, the set's first, after it.
function lunarShots(locale) {
  const shots = localShots(join(material, 'Lunar Calendar', SET, locale, 'iphone'));
  const picker = shots.filter((f) => f.includes('settings-countries'));
  const rest = shots.filter((f) => !picker.includes(f));
  return [...rest.slice(0, 1), ...picker, ...rest.slice(1)];
}

// Some listings upload screenshots already drawn in a phone. Their edges read: a light metal
// rim, then a run of near-black bezel, on both sides and at several heights. A plain
// screenshot, even a dark-mode one, has no light rim before its dark pixels.
function framed(file, height) {
  const row = (y, fromRight) => {
    const crop = fromRight ? `40x1+${WIDTH - 40}+${y}` : `40x1+0+${y}`;
    const px = execFileSync('magick', [file, '-crop', crop, '+repage', '-depth', '8', 'txt:-'])
      .toString()
      .split('\n')
      .slice(1)
      .map((l) => /#([0-9A-F]{6})/i.exec(l)?.[1])
      .filter(Boolean)
      .map((hex) => Math.max(...[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))));
    return fromRight ? px.reverse() : px;
  };
  const bezel = (px) => {
    const start = px.findIndex((v, i) => px.slice(i, i + 5).length === 5 && px.slice(i, i + 5).every((p) => p < 0x28));
    return start > 0 && px.slice(0, start).some((v) => v > 0x60);
  };
  return [0.3, 0.5, 0.7].every((f) => {
    const y = Math.round(height * f);
    return bezel(row(y, false)) && bezel(row(y, true));
  });
}

// Makes a short screenshot taller without cropping or squashing it: the extra height goes in
// just above the gesture bar, filled by repeating the row there, so a list simply ends with
// more room and a photo or wallpaper runs on to the bottom.
function heighten(file, targetHeight) {
  const magick = (...args) => execFileSync('magick', args).toString().trim();
  const [w, h] = magick('identify', '-format', '%w %h', file).split(' ').map(Number);
  if (h >= targetHeight) return h;
  const spread = (y) =>
    Number(magick(file, '-crop', `${w}x1+0+${y}`, '+repage', '-format', '%[fx:standard_deviation]', 'info:'));
  const flat = (y) => spread(y) < 0.01;
  // Up from the bottom: the plain strip under the bar, the bar itself, then the screen.
  let y = h - 1;
  while (y > h - 40 && flat(y)) y--;
  while (y > h - 40 && !flat(y)) y--;
  // Repeat the lowest truly plain row, so not even a button's shadow is drawn out, while
  // staying below the content.
  for (let up = y; up > y - 60; up--) {
    if (spread(up) < 0.002) {
      y = up;
      break;
    }
  }
  // A plain row becomes one solid colour; a photo or wallpaper row is drawn out as it is.
  const row = ['(', file, '-crop', `${w}x1+0+${y}`, '+repage'];
  const fill = flat(y)
    ? [...row, '-scale', '1x1!', '-scale', `${w}x${targetHeight - h}!`, ')']
    : [...row, '-scale', `${w}x${targetHeight - h}!`, ')'];
  execFileSync('magick', [
    '(', file, '-crop', `${w}x${y}+0+0`, '+repage', ')',
    ...fill,
    '(', file, '-crop', `${w}x${h - y}+0+${y}`, '+repage', ')',
    '-append', '-quality', '82', file,
  ]);
  return targetHeight;
}

const tmp = join(tmpdir(), 'kf-screenshots');
mkdirSync(tmp, { recursive: true });

// Saves one screenshot as WebP, or returns null if it is not a phone screenshot (tablets
// and feature graphics are wider than 9:16).
async function save(source, out) {
  let input = source;
  if (source.startsWith('https://')) {
    input = join(tmp, 'in');
    writeFileSync(input, Buffer.from(await (await get(source)).arrayBuffer()));
  }
  const [w, h] = execFileSync('magick', ['identify', '-format', '%w %h', `${input}[0]`])
    .toString()
    .split(' ')
    .map(Number);
  if (h / w < 1.7) return null;
  execFileSync('magick', [input, '-resize', `${WIDTH}x`, '-quality', '82', out]);
  const height = Math.round((h * WIDTH) / w);
  return { width: WIDTH, height, ...(framed(out, height) && { framed: true }) };
}

const manifestPath = join(web, 'src/data/screenshots.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
const only = process.argv.slice(2);

for (const app of APPS.filter((a) => only.length === 0 || only.includes(a.id))) {
  const dir = join(web, 'public/screenshots', app.id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const sources = {
    android: app.material
      ? localShots(join(material, app.material, SET))
      : app.play
        ? await playShots(app.play)
        : localShots(app.local?.android ?? ''),
    ios: app.appStore
      ? await appStoreShots(app.appStore)
      : app.lunar
        ? lunarShots(app.lunar)
        : localShots(app.local?.ios ?? ''),
  };
  manifest[app.id] = {};
  for (const [platform, urls] of Object.entries(sources)) {
    const shots = [];
    for (const url of urls) {
      if (shots.length === MAX) break;
      const name = `${platform}-${shots.length + 1}.webp`;
      const size = await save(url, join(dir, name));
      if (size) shots.push({ src: `/screenshots/${app.id}/${name}`, ...size });
    }
    if (shots.length) manifest[app.id][platform] = shots;
  }
  const iosHeight = manifest[app.id].ios?.[0]?.height;
  if (app.heightenAndroid && iosHeight) {
    for (const shot of manifest[app.id].android ?? []) {
      shot.height = heighten(join(web, 'public', shot.src), iosHeight);
    }
  }
  console.log(app.id, Object.fromEntries(Object.entries(manifest[app.id]).map(([k, v]) => [k, v.length])));
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 1)}\n`);
