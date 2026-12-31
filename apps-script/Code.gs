/**
 * Two-way sync between the spreadsheet and the vacasearch web page.
 * Setup: Extensions > Apps Script > paste this file > replace TOKEN with your own long random string
 * > Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > copy the /exec URL.
 */
const TOKEN = 'CHANGE_ME_TO_A_LONG_RANDOM_STRING';
const SH = {bal: '\u05d9\u05ea\u05e8\u05d5\u05ea', tr: '\u05d4\u05e2\u05d1\u05e8\u05d5\u05ea', opt: '\u05d0\u05e4\u05e9\u05e8\u05d5\u05d9\u05d5\u05ea', hot: '\u05de\u05dc\u05d5\u05e0\u05d5\u05ea'};

const ss_ = () => SpreadsheetApp.getActive();
const ver_ = () => PropertiesService.getScriptProperties().getProperty('ver') || '0';
function bump_() { const v = String(Date.now()); PropertiesService.getScriptProperties().setProperty('ver', v); return v; }
function onEdit() { bump_(); } // a manual edit in the sheet bumps the version
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const str_ = v => (v === null || v === undefined) ? '' : String(v);
const num_ = v => (v === '' || v === null || isNaN(+v)) ? 0 : +v;

function doGet(e) {
  if (e.parameter.token !== TOKEN) return out_({error: 'auth'});
  if (e.parameter.action === 'ver') return out_({ver: ver_()});
  return out_(read_());
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (x) { return out_({error: 'bad json'}); }
  if (body.token !== TOKEN) return out_({error: 'auth'});
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (body.baseVer && body.baseVer !== ver_()) return out_({conflict: true, ver: ver_()});
    const skipped = write_(body.data);
    SpreadsheetApp.flush();
    return out_({ok: true, ver: bump_(), skipped: skipped});
  } finally { lock.releaseLock(); }
}

function read_() {
  const s = ss_();
  const b = s.getSheetByName(SH.bal).getRange('A1:H10').getValues();
  const cur = b.slice(1).filter(r => r[0] !== '').map(r => ({c: r[0], p1: num_(r[1]), p2: num_(r[2]), v: num_(r[7])}));
  const trS = s.getSheetByName(SH.tr);
  const t = trS.getRange(2, 1, Math.max(trS.getLastRow() - 1, 1), 4).getValues()
    .filter(r => r[0] !== '' && r[1] !== '').map(r => ({f: r[0], p: r[1], r: num_(r[2]) || 1, bn: num_(r[3])}));
  const x = s.getSheetByName(SH.opt).getRange('A2:F21').getValues()
    .filter(r => r[0] !== '' || r[2] !== '' || r[4] !== '')
    .map(r => ({r: str_(r[0]), a: str_(r[1]), p: str_(r[2]), src: str_(r[3]), m: num_(r[4]), t: num_(r[5])}));
  const h = s.getSheetByName(SH.hot).getRange('A2:G11').getValues()
    .filter(r => r[1] !== '' || r[0] !== '')
    .map(r => ({n: str_(r[0]), p: str_(r[1]), src: str_(r[2]), ppn: num_(r[3]), nights: num_(r[4]) || 1, rooms: num_(r[5]) || 1, cash: num_(r[6])}));
  return {ver: ver_(), names: [str_(b[0][1]), str_(b[0][2])], pax: num_(b[1][6]) || 1, cpp: num_(b[2][6]), cur: cur, t: t, x: x, h: h};
}

function write_(d) {
  const s = ss_(), skipped = [];
  // balances, matched by currency name
  const bs = s.getSheetByName(SH.bal);
  const names = bs.getRange('A2:A10').getValues().map(r => r[0]);
  const given = {};
  d.cur.forEach(c => given[c.c] = c);
  Object.keys(given).forEach(k => { if (names.indexOf(k) < 0 && (given[k].p1 || given[k].p2)) skipped.push(k); });
  names.forEach((name, i) => {
    if (name === '') return;
    const row = i + 2, c = given[name];
    bs.getRange(row, 2, 1, 2).setValues([[c ? num_(c.p1) : 0, c ? num_(c.p2) : 0]]);
    if (c && c.v !== null && c.v !== undefined && c.v !== '') bs.getRange(row, 8).setValue(num_(c.v));
  });
  bs.getRange('G2').setValue(num_(d.pax) || 1);
  if (num_(d.cpp)) bs.getRange('G3').setValue(num_(d.cpp));
  // transfers: full replace
  const ts = s.getSheetByName(SH.tr);
  ts.getRange('A2:D300').clearContent();
  if (d.t.length) ts.getRange(2, 1, d.t.length, 4).setValues(d.t.map(t => [t.f, t.p, num_(t.r), num_(t.bn)]));
  // options (input columns only)
  const os = s.getSheetByName(SH.opt);
  const pad = (arr, n, w) => { const o = arr.slice(0, n); while (o.length < n) o.push(new Array(w).fill('')); return o; };
  const xs = d.x.slice(0, 20);
  os.getRange('A2:D21').setValues(pad(xs.map(x => [x.r, x.a, x.p, x.src || '']), 20, 4));
  os.getRange('E2:F21').setValues(pad(xs.map(x => [x.m || '', x.t || '']), 20, 2));
  // hotels (input columns A:G)
  const hs = s.getSheetByName(SH.hot);
  hs.getRange('A2:G11').setValues(pad(d.h.slice(0, 10).map(h => [h.n, h.p, h.src, h.ppn || '', h.nights || '', h.rooms || '', h.cash || '']), 10, 7));
  return skipped;
}
