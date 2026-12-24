/**
 * OAK TREE: progress keeper (Google Apps Script, bound to the private Sheet "OAK TREE Progress").
 * Keeps one row per child so any device picks up where she left off. The app is public, so nothing secret is here:
 * the family code is made by setup() and kept in Script Properties.
 *
 * Setup (one time): new Google Sheet → Extensions → Apps Script → paste this → run setup() → approve →
 * Deploy as a web app (Execute as: Me, Access: Anyone). Run showCode() any time to see the family code again.
 *
 * @OnlyCurrentDoc
 */
const UNITS = ['cady', 'ada', 'soren', 'agatha', 'family'];
const CHUNK = 45000, MAX = 900000, KEEP = 40;      // a cell holds 50,000 characters; KEEP = older copies per child

function setup() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('CODE')) {
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid());
    p.setProperty('CODE', bytes.slice(0, 12).map(b => abc[(b & 255) % abc.length]).join(''));
  }
  tab_('Saved'); tab_('Older copies'); tab_('At a glance');
  showCode();
}
function showCode() {
  SpreadsheetApp.getUi().alert('Family code', PropertiesService.getScriptProperties().getProperty('CODE').match(/.{4}/g).join('-'), SpreadsheetApp.getUi().ButtonSet.OK);
}
function onOpen() { SpreadsheetApp.getUi().createMenu('OAK TREE').addItem('Show family code', 'showCode').addToUi(); }

function tab_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let t = ss.getSheetByName(name);
  if (!t) {
    t = ss.insertSheet(name);
    t.appendRow({ 'Saved': ['Who', 'Version', 'Saved at', 'Device', 'Receipts', 'Data (do not edit)'],
      'Older copies': ['Who', 'Version', 'Saved at', 'Device', 'Data'],
      'At a glance': ['Who', 'Acorns', 'Last school day', 'Science lesson', 'History lesson', 'Worldview lesson', 'Math lessons done', 'Saved at'] }[name]);
    t.setFrozenRows(1);
  }
  return t;
}
/* '~' in front keeps Sheets from ever reading a piece as a formula or a number */
function split_(s) { const a = []; for (let i = 0; i < s.length; i += CHUNK) a.push('~' + s.slice(i, i + CHUNK)); return a; }
function join_(cells) { return cells.filter(c => c !== '').map(c => String(c).slice(1)).join(''); }

function rows_(t) {
  const v = t.getDataRange().getValues(), out = {};
  for (let i = 1; i < v.length; i++) if (v[i][0]) out[v[i][0]] = { row: i + 1, rev: Number(v[i][1]), at: v[i][2], dev: v[i][3], ids: String(v[i][4]).slice(1).split(' ').filter(Boolean), data: join_(v[i].slice(5)) };
  return out;
}
function write_(t, row, cells) {
  const w = Math.max(cells.length, t.getLastColumn());
  if (t.getMaxColumns() < w) t.insertColumnsAfter(t.getMaxColumns(), w - t.getMaxColumns());
  if (t.getMaxRows() < row) t.insertRowsAfter(t.getMaxRows(), row - t.getMaxRows());
  t.getRange(row, 1, 1, w).setValues([cells.concat(Array(w - cells.length).fill(''))]);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > MAX * 2) return out_({ error: 'big' });
    const b = JSON.parse(raw), code = PropertiesService.getScriptProperties().getProperty('CODE');
    if (!code || String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '') !== code) return out_({ error: 'code' });
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { return out_(sync_(b)); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
  } catch (err) { return out_({ error: 'server' }); }
}
/* b = {code, device, have:{unit:version}, put:{unit:{base, id, data}}}
   A save only lands on the version it was made from; otherwise the newer copy goes back and the device combines them.
   id is a receipt: a save whose answer got lost can be sent again and never counts twice. */
function sync_(b) {
  const t = tab_('Saved'), all = rows_(t), res = { ok: {}, newer: {} };
  UNITS.forEach(u => {
    let r = all[u]; const p = b.put && b.put[u];
    if (p) {
      const id = String(p.id).replace(/[^\w.-]/g, '').slice(0, 60);
      if (r && r.ids.indexOf(id) >= 0) { res.ok[u] = r.rev; if (r.rev !== p.base + 1) res.newer[u] = { rev: r.rev, data: JSON.parse(r.data) }; return; }
      if ((r ? r.rev : 0) === p.base && p.data && typeof p.data === 'object') {
        const s = JSON.stringify(p.data); if (s.length > MAX) { res.error = 'big'; return; }
        if (r) older_(u, r);
        const n = { row: r ? r.row : Object.keys(all).length + 2, rev: p.base + 1, at: new Date(), dev: '~' + String(b.device || '').slice(0, 40), ids: (r ? r.ids : []).filter(x => x.split('.')[0] !== id.split('.')[0]).concat(id).slice(-60), data: s };
        write_(t, n.row, [u, n.rev, n.at, n.dev, '~' + n.ids.join(' ')].concat(split_(s)));
        all[u] = n; res.ok[u] = n.rev;
        try { glance_(u, p.data); } catch (x) {}
        return;
      }
    }
    const have = Number(b.have && b.have[u]) || 0;
    if (r && (p || r.rev !== have)) res.newer[u] = { rev: r.rev, data: JSON.parse(r.data) };
  });
  return res;
}
/* keep one older copy an hour at most, KEEP per child */
function older_(u, r) {
  const t = tab_('Older copies'), n = t.getLastRow(), heads = n > 1 ? t.getRange(2, 1, n - 1, 3).getValues() : [];
  const mine = heads.map((h, i) => ({ row: i + 2, u: h[0], at: h[2] })).filter(h => h.u === u);
  const last = mine[mine.length - 1];
  if (last && new Date(r.at) - new Date(last.at) < 3600e3) return;
  write_(t, n + 1, [u, r.rev, r.at, r.dev].concat(split_(r.data)));
  if (mine.length >= KEEP) t.deleteRow(mine[0].row);
}
function glance_(u, d) {
  if (u === 'family') return;
  const t = tab_('At a glance'), v = t.getDataRange().getValues(); let row = v.findIndex(x => x[0] === u) + 1; if (!row) row = v.length + 1;
  const o = d.oak || {}, p = o.prog || {}, l = (d.math && d.math.lessons) || {};
  write_(t, row, [u, (o.acorns || 0) + (o.got || 0) - (o.spent || 0) + (o.bought || []).reduce((n, b) => n + (b.back && !b.used ? b.cost : 0), 0), "'" + (Object.keys(o.days || {}).map(x => x.slice(0, 10)).sort().pop() || ''), (p.science || 0) + 1, (p.history || 0) + 1, (p.worldview || 0) + 1, Object.keys(l).length, new Date()]);
}
function doGet() { return out_({ ok: true }); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
