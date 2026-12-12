import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCsv } from './csv.js';

// Laid out like muse_sheet: no id column.
const HEADER = 'name,location_name,start_datetime,end_datetime,timezone,lat,lng,city';
const ROWS = {
  seaglass: 'Seaglass Coffee & Bakeshop,Driftwood,2026-10-03 9:00,2026-10-03 13:00,America/Los_Angeles,47.57907,-122.41029,Seattle',
  yoks: 'Yoks Cafe,Sip House,2026-10-03 10:00,2026-10-03 15:00,America/Los_Angeles,47.66508,-122.3145,Seattle',
  howdy: 'Howdy Wowie Cookies,Friend Museum,2026-10-03 11:00,2026-10-03 16:00,America/Los_Angeles,47.59806,-122.33475,Seattle',
  noCoords: 'Matcha Kitten Cafe,,2026-10-03 14:00,2026-10-03 17:00,America/Los_Angeles,,,Seattle',
};
const sheet = (...rows) => [HEADER, ...rows].join('\n');
const idsByName = (popups) => Object.fromEntries(popups.map((p) => [p.name, p.id]));

test('a sheet without an id column gets ids that survive re-sorting and new rows', (t) => {
  t.mock.method(console, 'warn', () => {});
  const before = idsByName(parseCsv(sheet(ROWS.seaglass, ROWS.noCoords, ROWS.yoks)));
  assert.deepEqual(Object.keys(before), ['Seaglass Coffee & Bakeshop', 'Yoks Cafe']);
  assert.match(before['Yoks Cafe'], /^auto-[0-9a-f]{8}$/);
  assert.notEqual(before['Yoks Cafe'], before['Seaglass Coffee & Bakeshop']);

  const after = idsByName(parseCsv(sheet(ROWS.howdy, ROWS.yoks, ROWS.seaglass)));
  assert.equal(after['Yoks Cafe'], before['Yoks Cafe']);
  assert.equal(after['Seaglass Coffee & Bakeshop'], before['Seaglass Coffee & Bakeshop']);
});

test('repeated rows in a sheet without an id column still get distinct ids', () => {
  const [first, second] = parseCsv(sheet(ROWS.yoks, ROWS.yoks));
  assert.equal(second.id, `${first.id}-2`);
});
