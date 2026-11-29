// Fetches the programs that hackclub.com/programs lists and writes the ones
// that are currently running to src/events.json. Only "ongoing" programs with a
// Slack channel are kept, so ended or unlisted events never show up on the site.

const API_URL = 'https://hackclub.com/api/v1/events';
const OUT_PATH = new URL('../src/events.json', import.meta.url);

const res = await fetch(API_URL, { headers: { accept: 'application/json' } });
if (!res.ok) throw new Error(`Events API returned ${res.status}`);
const { data } = await res.json();

const events = data
    .filter((e) => e.status === 'ongoing' && e.slackChannel)
    .map((e) => ({
        slug: e.slug,
        name: e.name,
        channel: `#${e.slackChannel}`,
        link: e.slackUrl ?? e.url,
        url: e.url,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

const { writeFile } = await import('node:fs/promises');
await writeFile(OUT_PATH, JSON.stringify(events, null, 4) + '\n');
console.log(`Wrote ${events.length} running programs to src/events.json`);
