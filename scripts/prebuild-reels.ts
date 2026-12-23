/**
 * Render upcoming reels into public/reels so they ship with the site.
 *
 *   npm run reels:prebuild -- 2026-12-24 10
 *
 * Existing files are kept (same puzzle, same video); files for days
 * before today are removed so the repo does not grow without bound.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { POP_EPOCH, planForSlot, utcDayIndex } from '../lib/social/ig-content';
import { buildPopReel, popCoverJpeg } from '../lib/social/pop/build';

const DIR = 'public/reels';
const LIST = 'lib/social/pop/prebuilt.json';

async function main() {
  const [from, count] = process.argv.slice(2);
  const start = from ? Math.floor(Date.parse(`${from}T00:00:00Z`) / 86_400_000) : utcDayIndex();
  const days = Number(count ?? 10);
  if (!Number.isFinite(start) || !(days > 0 && days <= 31)) {
    throw new Error('usage: reels:prebuild -- YYYY-MM-DD <1-31 days>');
  }
  mkdirSync(DIR, { recursive: true });

  const past = new Set<string>();
  for (let d = POP_EPOCH; d < utcDayIndex(); d++) {
    const id = planForSlot(d, 0)?.pop?.id;
    if (id) past.add(id);
  }
  const keep = (JSON.parse(readFileSync(LIST, 'utf8')) as string[]).filter((id) => {
    if (!past.has(id)) return true;
    rmSync(`${DIR}/${id}.mp4`, { force: true });
    rmSync(`${DIR}/${id}.jpg`, { force: true });
    return false;
  });

  const ids = new Set(keep);
  for (let d = start; d < start + days; d++) {
    const spec = planForSlot(d, 0)?.pop;
    if (!spec) throw new Error(`day ${d} has no pop puzzle`);
    const date = new Date(d * 86_400_000).toISOString().slice(0, 10);
    if (!existsSync(`${DIR}/${spec.id}.mp4`)) {
      const reel = await buildPopReel({ spec });
      if (!reel.ok) throw new Error(`${spec.id}: ${reel.reason}`);
      writeFileSync(`${DIR}/${spec.id}.mp4`, reel.buffer);
    }
    writeFileSync(`${DIR}/${spec.id}.jpg`, await popCoverJpeg(spec));
    ids.add(spec.id);
    console.log(date, spec.id, spec.headline.join(' '));
  }
  writeFileSync(LIST, `${JSON.stringify([...ids], null, 2)}\n`);
}

void main().catch((err) => {
  console.error(err);
  process.exit(1);
});
