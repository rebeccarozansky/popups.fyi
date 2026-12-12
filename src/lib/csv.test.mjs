import assert from 'node:assert/strict';
import test from 'node:test';
import { parseCsv } from './csv.js';

// Laid out like muse_sheet: no id column.
const HEADER = 'name,location_name,start_datetime,end_datetime,timezone,lat,lng,city';
const ROWS = {
  seaglass: 'Seaglass Coffee & Bakeshop,Driftwood,2026-10-03 9:00,2026-10-03 13:00,America/Los_Angeles,47.57907,-122.41029,Seattle',
  yoks: 'Yoks Cafe,Sip House,2026-10-03 10:00,2026-10-03 15:00,America/Los_Angeles,47.66508,-122.3145,Seattle',
  // A cell with a line break is still one row of the sheet.
  howdy: 'Howdy Wowie Cookies,"Friend Museum\nPioneer Square",2026-10-03 11:00,2026-10-03 16:00,America/Los_Angeles,47.59806,-122.33475,Seattle',
  noCoords: 'Matcha Kitten Cafe,,2026-10-03 14:00,2026-10-03 17:00,America/Los_Angeles,,,Seattle',
};
const sheet = (...rows) => [HEADER, ...rows].join('\n');

test("a sheet without an id column uses each row's number in the sheet as its id", (t) => {
  t.mock.method(console, 'warn', () => {});
  const popups = parseCsv(sheet(ROWS.howdy, ROWS.noCoords, ROWS.seaglass, ROWS.yoks));
  // Row 1 is the header, and the skipped row 3 still counts.
  assert.deepEqual(
    popups.map((p) => [p.id, p.name]),
    [
      ['2', 'Howdy Wowie Cookies'],
      ['4', 'Seaglass Coffee & Bakeshop'],
      ['5', 'Yoks Cafe'],
    ],
  );
});
