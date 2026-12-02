// PLACEHOLDER calendar layout (D-043, D-044, D-076, D-080, D-083). Structure only: generic labels, no real month names, no country, no real holidays (D-043).
// From the owner (D-076, D-080): month 1 settling in (no world); worlds in months 2-3 (block A, 2 worlds) and 5-8 (block B, 4 worlds);
// a summer festival month between; the winter finale (D-044). The player picks the order of worlds inside each block.
// PLACEHOLDER numbers (D-083, approved by the owner as placeholders): 4 weeks per month (Bible section 11: opportunities = weeks), the warm/cold season cut
// (D-080: the week the season turns is UNCONFIRMED), and the term for each month. What fills relationship and consequence beats is UNCONFIRMED.
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.calendar = {
  weeksPerMonth: 4,
  terms: { t1: 'First term', summer: 'Summer break', t2: 'Second term', t3: 'Third term' },
  slotLabels: { settling: 'Settling in', world: 'Hobby world', festival: 'Festival month', finale: 'Finale' },
  months: [
    { n: 1, term: 't1', slot: 'settling', season: 'warm' },
    { n: 2, term: 't1', slot: 'world', block: 'A', season: 'warm' },
    { n: 3, term: 't1', slot: 'world', block: 'A', season: 'warm' },
    { n: 4, term: 'summer', slot: 'festival', season: 'warm' },
    { n: 5, term: 't2', slot: 'world', block: 'B', season: 'warm' },
    { n: 6, term: 't2', slot: 'world', block: 'B', season: 'warm' },
    { n: 7, term: 't2', slot: 'world', block: 'B', season: 'cold' },
    { n: 8, term: 't2', slot: 'world', block: 'B', season: 'cold' },
    { n: 9, term: 't3', slot: 'finale', season: 'cold' },
    { n: 10, term: 't3', slot: 'finale', season: 'cold' }
  ],
  blocks: { A: ['language-culture', 'cooking'], B: ['music', 'athletics', 'art', 'drama'] }
};
