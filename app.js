'use strict';

/* ============ وضعیت و ذخیره‌سازی ============ */
const DB_KEY = 'estakhyar_db_v1';
const THEME_KEY = 'estakhyar_theme';

let db = null;

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function todayKey(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function faNum(n) { return Number(n || 0).toLocaleString('fa-IR'); }
function faMoney(n) { return faNum(Math.round(n)) + ' تومان'; }
function faTime(ts) {
  return new Date(ts).toLocaleString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function seed() {
  const now = Date.now();
  return {
    settings: { poolName: 'استخر آبی‌تاب', theme: 'azure' },
    sessions: [
      { id: uid(), name: 'صبح بانوان', start: '08:00', end: '12:00', adult: 120000, child: 80000, capacity: 60 },
      { id: uid(), name: 'ظهر عمومی', start: '12:00', end: '17:00', adult: 150000, child: 100000, capacity: 80 },
      { id: uid(), name: 'شب آقایان', start: '17:00', end: '22:00', adult: 180000, child: 120000, capacity: 80 }
    ],
    cards: [
      { id: uid(), code: 'C-1001', owner: 'علی رضایی', type: 'sessions', sessions: 8, balance: 0, wallet: 250000, expires: '2026-12-29', blocked: false, created: now },
      { id: uid(), code: 'C-1002', owner: 'مریم احمدی', type: 'sub', sessions: null, balance: 0, wallet: 90, expires: '2026-10-01', blocked: false, created: now },
      { id: uid(), code: 'C-1003', owner: 'سازمان فرهنگی (کد مالی ۲۲)', type: 'sessions', sessions: 30, balance: 0, wallet: 0, expires: '2027-03-20', blocked: false, created: now }
    ],
    lockers: Array.from({ length: 20 }, (_, i) => ({
      id: uid(), num: String(i + 1), status: 'free', vip: i >= 18, holder: null
    })),
    services: [
      { id: uid(), name: 'چای', unit: 'بوفه', price: 25000 },
      { id: uid(), name: 'ماساژ ریکاوری', unit: 'ماساژ', price: 600000 },
      { id: uid(), name: 'حمام سنتی', unit: 'حمام سنتی', price: 350000 },
      { id: uid(), name: 'نان و پنیر', unit: 'بوفه', price: 40000 }
    ],
    staff: [
      { id: uid(), name: 'رضا کریمی', role: 'ناجی ارشد', present: false },
      { id: uid(), name: 'حسین موسوی', role: 'ناجی', present: false },
      { id: uid(), name: 'سارا نادری', role: 'مربی شنای کودکان', present: true },
      { id: uid(), name: 'جواد عبدی', role: 'پذیرش', present: true }
    ],
    admissions: [], tx: [], serviceSales: []
  };
}

function load() {
  let ok = false;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) { db = JSON.parse(raw); ok = true; }
  } catch (e) { ok = false; }
  if (!ok) db = seed();
  save();
}
function save() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }

/* ============ ابزار UI ============ */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add('hidden'), 2600);
}

function openModal(html) {
  $('#modalBox').innerHTML = html;
  $('#modal').classList.remove('hidden');
}
function closeModal() { $('#modal').classList.add('hidden'); }

function confirmModal(text, onYes) {
  openModal(`<h3>تأیید</h3><p>${text}</p>
    <div class="modal-actions">
      <button class="btn danger" id="mYes">بله</button>
      <button class="btn" id="mNo">انصراف</button>
    </div>`);
  $('#mYes').onclick = () => { closeModal(); onYes(); };
  $('#mNo').onclick = closeModal;
}

function setMsg(el, text, ok) {
  el.textContent = text;
  el.className = 'msg ' + (ok ? 'ok' : 'err');
}

const THEMES = [
  { id: 'azure', name: 'آبی استخری (پیش‌فرض)', c: '#0e7490' },
  { id: 'turquoise', name: 'فیروزه‌ای', c: '#0d9488' },
  { id: 'ocean', name: 'اقیانوس (تیره)', c: '#122433' },
  { id: 'emerald', name: 'زمردی', c: '#2f855a' }
];

function applyTheme(id) {
  document.documentElement.dataset.theme = id;
  localStorage.setItem(THEME_KEY, id);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = id === 'ocean' ? '#122433' : (THEMES.find(t => t.id === id) || THEMES[0]).c;
  renderThemePicker();
}
function renderThemePicker() {
  const cur = document.documentElement.dataset.theme;
  $('#themePicker').innerHTML = THEMES.map(t => `
    <div class="theme-swatch ${t.id === cur ? 'active' : ''}" data-theme-id="${t.id}">
      <div class="dot" style="background:${t.c}"></div>${t.name}
    </div>`).join('');
  $$('#themePicker .theme-swatch').forEach(el => el.onclick = () => {
    applyTheme(el.dataset.themeId);
    db.settings.theme = el.dataset.themeId; save();
    toast('تم تغییر کرد');
  });
}

/* ============ ناوبری ============ */
function showView(name) {
  $$('.view').forEach(v => v.classList.add('hidden'));
  $('#view-' + name).classList.remove('hidden');
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  $('#sidebar').classList.remove('open');
  $('#overlay').classList.remove('show');
  renders[name] && renders[name]();
}

/* ============ داشبورد ============ */
function currentSession() {
  const now = new Date();
  const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  return db.sessions.find(s => s.start <= hm && hm < s.end) || null;
}

function renderDashboard() {
  const t0 = todayKey(Date.now());
  const todayAdms = db.admissions.filter(a => todayKey(a.ts) === t0);
  const todayIncome = todayAdms.reduce((s, a) => s + a.fee, 0)
    + db.serviceSales.filter(x => todayKey(x.ts) === t0).reduce((s, x) => s + x.amount, 0);
  const activeCards = db.cards.filter(c => !c.blocked && (c.type === 'sub' || (c.sessions || 0) > 0)).length;
  const cs = currentSession();

  $('#statCards').innerHTML = `
    <div class="stat"><div class="stat-label">پذیرش امروز</div><div class="stat-value">${faNum(todayAdms.length)}</div>
      <div class="stat-hint">${cs ? 'سانس جاری: ' + cs.name : 'خارج از سانس'}</div></div>
    <div class="stat"><div class="stat-label">درآمد امروز</div><div class="stat-value">${faMoney(todayIncome)}</div></div>
    <div class="stat"><div class="stat-label">کارت‌های فعال</div><div class="stat-value">${faNum(activeCards)}</div>
      <div class="stat-hint">از ${faNum(db.cards.length)} کارت</div></div>
    <div class="stat"><div class="stat-label">ظرفیت سانس جاری</div>
      <div class="stat-value">${cs ? faNum(todayAdms.filter(a => a.sessionId === cs.id).reduce((s, a) => s + a.adult + a.child, 0)) + ' / ' + faNum(cs.capacity) : '—'}</div></div>`;

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    days.push({
      label: d.toLocaleDateString('fa-IR', { weekday: 'short' }),
      n: db.admissions.filter(a => todayKey(a.ts) === todayKey(d.getTime())).reduce((s, a) => s + a.adult + a.child, 0)
    });
  }
  const max = Math.max(1, ...days.map(d => d.n));
  $('#chart7').innerHTML = days.map(d => `
    <div class="bar"><div class="fill" style="height:${Math.round(d.n / max * 100)}%"></div>
      <div class="lbl">${d.label}<br>${faNum(d.n)}</div></div>`).join('');

  const rows = db.admissions.slice(-6).reverse();
  $('#recentAdmissions').innerHTML = rows.length ? admissionTable(rows) : '<p>هنوز پذیرشی ثبت نشده است.</p>';
}

function admissionTable(list) {
  return `<table><thead><tr><th>زمان</th><th>سانس</th><th>مشتری</th><th>بزرگسال/کودک</th><th>کمد</th><th>مبلغ</th></tr></thead><tbody>
    ${list.map(a => {
      const s = db.sessions.find(x => x.id === a.sessionId);
      const c = a.cardId ? db.cards.find(x => x.id === a.cardId) : null;
      return `<tr><td>${faTime(a.ts)}</td><td>${s ? s.name : '—'}</td>
      <td>${c ? c.owner : 'مشتری آزاد'}</td><td>${faNum(a.adult)} / ${faNum(a.child)}</td>
      <td>${a.locker || '—'}</td><td>${faMoney(a.fee)}</td></tr>`;
    }).join('')}</tbody></table>`;
}

/* ============ پذیرش ============ */
function fillCardSelect(sel, filterOk) {
  const opts = db.cards.filter(c => filterOk ? (!c.blocked && (c.type === 'sub' || (c.sessions || 0) > 0)) : true)
    .map(c => `<option value="${c.id}">${c.code} — ${c.owner} (${c.type === 'sub' ? 'اشتراکی' : faNum(c.sessions) + ' جلسه'})</option>`);
  sel.innerHTML = opts.join('') || '<option value="">کارتی موجود نیست</option>';
}

function renderAdmission() {
  $('#admSession').innerHTML = db.sessions.map(s => {
    const cs = currentSession();
    return `<option value="${s.id}" ${cs && cs.id === s.id ? 'selected' : ''}>${s.name} (${s.start}–${s.end})</option>`;
  }).join('');
  fillCardSelect($('#admCard'), true);
  const auto = '<option value="auto">تخصیص خودکار</option>';
  $('#admLocker').innerHTML = auto + db.lockers.filter(l => l.status === 'free').map(l => `<option value="${l.num}">کمد ${l.num}${l.vip ? ' (VIP)' : ''}</option>`).join('');
  updateAdmFee();
  const t0 = todayKey(Date.now());
  const list = db.admissions.filter(a => todayKey(a.ts) === t0).reverse();
  $('#todayAdmissions').innerHTML = list.length ? admissionTable(list) : '<p>امروز پذیرشی ثبت نشده است.</p>';
}

function admFree() {
  const s = db.sessions.find(x => x.id === $('#admSession').value);
  if (!s) return 0;
  return $('#admAdult').value * s.adult + $('#admChild').value * s.child;
}
function updateAdmFee() { $('#admFee').textContent = 'مبلغ قابل پرداخت: ' + faMoney(admFree()); }

function submitAdmission() {
  const msg = $('#admMsg');
  const s = db.sessions.find(x => x.id === $('#admSession').value);
  const adult = +$('#admAdult').value || 0, child = +$('#admChild').value || 0;
  if (!s) return setMsg(msg, 'سانس را انتخاب کنید.', false);
  if (adult + child <= 0) return setMsg(msg, 'حداقل یک نفر را وارد کنید.', false);

  const kind = $('#admKind').value;
  let card = null;
  if (kind === 'card') {
    card = db.cards.find(c => c.id === $('#admCard').value);
    if (!card) return setMsg(msg, 'کارت معتبری انتخاب نشده است.', false);
    if (card.blocked) return setMsg(msg, 'این کارت مسدود است.', false);
    if (card.type === 'sessions' && (card.sessions || 0) < adult + child)
      return setMsg(msg, 'تعداد جلسات کارت کافی نیست. ابتدا شارژ/تمدید کنید.', false);
    if (card.expires && new Date(card.expires) < new Date())
      return setMsg(msg, 'تاریخ اعتبار کارت منقضی شده است.', false);
  }

  const fee = adult * s.adult + child * s.child;
  if (card && card.type === 'sessions') {
    card.sessions -= (adult + child);
    if (card.wallet >= fee) { card.wallet -= fee; db.tx.push({ id: uid(), ts: Date.now(), kind: 'admission', cardId: card.id, amount: -fee, note: 'پرداخت پذیرش از کیف پول' }); }
    else { card.wallet = Math.max(0, card.wallet); db.tx.push({ id: uid(), ts: Date.now(), kind: 'admission', cardId: card.id, amount: 0, note: 'پذیرش جلسه‌ای (مبلغ هنگام شارژ دریافت شده)' }); }
  } else if (!card) {
    db.tx.push({ id: uid(), ts: Date.now(), kind: 'admission', cardId: null, amount: fee, note: 'پذیرش مشتری آزاد (' + s.name + ')' });
  } else {
    db.tx.push({ id: uid(), ts: Date.now(), kind: 'admission', cardId: card.id, amount: 0, note: 'پذیرش اشتراکی (' + s.name + ')' });
  }

  let locker = null;
  const sel = $('#admLocker').value;
  if (sel === 'auto') {
    const free = db.lockers.find(l => l.status === 'free' && !l.vip) || db.lockers.find(l => l.status === 'free');
    if (free) { free.status = 'used'; free.holder = card ? card.code : 'آزاد'; locker = free.num; }
  } else {
    const l = db.lockers.find(x => x.num === sel && x.status === 'free');
    if (l) { l.status = 'used'; l.holder = card ? card.code : 'آزاد'; locker = l.num; }
  }

  db.admissions.push({ id: uid(), ts: Date.now(), sessionId: s.id, cardId: card ? card.id : null, adult, child, fee, locker });
  save();
  setMsg(msg, 'پذیرش ثبت شد ✔' + (locker ? ' — کمد ' + locker : ''), true);
  renderAdmission();
  toast('پذیرش ثبت شد');
}

/* ============ کارت اشتراک ============ */
const TYPE_LABEL = { sessions: 'جلسه‌ای', sub: 'اشتراکی', time: 'زمانی' };

function renderCards() {
  $('#cardsTable').innerHTML = `<table><thead><tr>
    <th>کد</th><th>مالک</th><th>نوع</th><th>جلسات</th><th>کیف پول</th><th>اعتبار</th><th>وضعیت</th><th>عملیات</th>
    </tr></thead><tbody>
    ${db.cards.map(c => `<tr>
      <td>${c.code}</td><td>${c.owner}</td><td><span class="badge g">${TYPE_LABEL[c.type]}</span></td>
      <td>${c.sessions == null ? '∞' : faNum(c.sessions)}</td><td>${faMoney(c.wallet)}</td><td>${c.expires || '—'}</td>
      <td>${c.blocked ? '<span class="badge bad">مسدود</span>' : '<span class="badge ok">فعال</span>'}</td>
      <td>
        <button class="btn sm" data-charge="${c.id}">شارژ</button>
        <button class="btn sm" data-block="${c.id}">${c.blocked ? 'رفع مسدودی' : 'مسدود'}</button>
        <button class="btn sm" data-del-card="${c.id}">حذف</button>
      </td></tr>`).join('')}</tbody></table>`;

  $$('#cardsTable [data-charge]').forEach(b => b.onclick = () => chargeCardModal(b.dataset.charge));
  $$('#cardsTable [data-block]').forEach(b => b.onclick = () => {
    const c = db.cards.find(x => x.id === b.dataset.block);
    c.blocked = !c.blocked; save(); renderCards();
    toast(c.blocked ? 'کارت مسدود شد' : 'مسدودی رفع شد');
  });
  $$('#cardsTable [data-del-card]').forEach(b => b.onclick = () => confirmModal('کارت حذف شود؟', () => {
    db.cards = db.cards.filter(x => x.id !== b.dataset.delCard); save(); renderCards();
  }));
}

function newCardModal() {
  openModal(`<h3>صدور کارت اشتراک</h3>
    <div class="form-grid">
      <label>نام مالک<input id="ncOwner"></label>
      <label>نوع کارت<select id="ncType">
        <option value="sessions">جلسه‌ای</option><option value="sub">اشتراکی</option><option value="time">زمانی</option>
      </select></label>
      <label>تعداد جلسه<input type="number" id="ncSessions" value="10" min="0"></label>
      <label>تاریخ انقضا<input type="date" id="ncExp" value="2027-01-01"></label>
      <label>شارژ اولیه کیف پول (تومان)<input type="number" id="ncWallet" value="0" min="0" step="10000"></label>
    </div>
    <div class="modal-actions"><button class="btn primary" id="ncSave">صدور</button><button class="btn" id="ncCancel">انصراف</button></div>`);
  $('#ncCancel').onclick = closeModal;
  $('#ncSave').onclick = () => {
    const owner = $('#ncOwner').value.trim();
    if (!owner) return toast('نام مالک را وارد کنید');
    const type = $('#ncType').value;
    db.cards.push({
      id: uid(), code: 'C-' + (1000 + db.cards.length + 1), owner, type,
      sessions: type === 'sub' ? null : (+$('#ncSessions').value || 0),
      balance: 0, wallet: +$('#ncWallet').value || 0,
      expires: $('#ncExp').value || null, blocked: false, created: Date.now()
    });
    if (+$('#ncWallet').value > 0) db.tx.push({ id: uid(), ts: Date.now(), kind: 'charge', cardId: null, amount: +$('#ncWallet').value, note: 'شارژ اولیه کارت ' + owner });
    save(); closeModal(); renderCards(); toast('کارت صادر شد ✔');
  };
}

function chargeCardModal(cardId) {
  const c = db.cards.find(x => x.id === cardId);
  openModal(`<h3>شارژ کارت ${c.code}</h3>
    <div class="form-grid">
      <label>نوع شارژ<select id="ccKind">
        <option value="sessions">افزودن جلسه</option><option value="wallet">افزایش کیف پول</option>
      </select></label>
      <label id="ccQtyWrap">تعداد جلسه<input type="number" id="ccQty" value="10" min="1"></label>
      <label id="ccAmtWrap">مبلغ (تومان)<input type="number" id="ccAmt" value="100000" min="0" step="10000"></label>
    </div>
    <div class="modal-actions"><button class="btn primary" id="ccSave">ثبت</button><button class="btn" id="ccCancel">انصراف</button></div>`);
  const sync = () => {
    $('#ccQtyWrap').classList.toggle('hidden', $('#ccKind').value !== 'sessions');
    $('#ccAmtWrap').classList.toggle('hidden', $('#ccKind').value !== 'wallet');
  };
  $('#ccKind').onchange = sync; sync();
  $('#ccCancel').onclick = closeModal;
  $('#ccSave').onclick = () => {
    if ($('#ccKind').value === 'sessions') {
      c.sessions = (c.sessions || 0) + (+$('#ccQty').value || 0);
    } else {
      const amt = +$('#ccAmt').value || 0;
      c.wallet += amt;
      db.tx.push({ id: uid(), ts: Date.now(), kind: 'charge', cardId: c.id, amount: amt, note: 'شارژ کیف پول ' + c.owner });
    }
    save(); closeModal(); renderCards(); toast('شارژ ثبت شد ✔');
  };
}

/* ============ سانس‌ها ============ */
function renderSessions() {
  $('#sessionsTable').innerHTML = `<table><thead><tr>
    <th>نام</th><th>از</th><th>تا</th><th>بزرگسال</th><th>کودک</th><th>ظرفیت</th><th>عملیات</th>
    </tr></thead><tbody>
    ${db.sessions.map(s => `<tr>
      <td>${s.name}</td><td>${s.start}</td><td>${s.end}</td>
      <td>${faMoney(s.adult)}</td><td>${faMoney(s.child)}</td><td>${faNum(s.capacity)}</td>
      <td><button class="btn sm" data-edit-sess="${s.id}">ویرایش</button>
          <button class="btn sm" data-del-sess="${s.id}">حذف</button></td>
      </tr>`).join('')}</tbody></table>`;
  $$('#sessionsTable [data-edit-sess]').forEach(b => b.onclick = () => sessionModal(b.dataset.editSess));
  $$('#sessionsTable [data-del-sess]').forEach(b => b.onclick = () => confirmModal('سانس حذف شود؟', () => {
    db.sessions = db.sessions.filter(x => x.id !== b.dataset.delSess); save(); renderSessions();
  }));
}

function sessionModal(id) {
  const s = id ? db.sessions.find(x => x.id === id) : { name: '', start: '08:00', end: '12:00', adult: 100000, child: 60000, capacity: 50 };
  openModal(`<h3>${id ? 'ویرایش سانس' : 'تعریف سانس'}</h3>
    <div class="form-grid">
      <label>نام سانس<input id="ssName" value="${s.name}"></label>
      <label>شروع<input type="time" id="ssStart" value="${s.start}"></label>
      <label>پایان<input type="time" id="ssEnd" value="${s.end}"></label>
      <label>تعرفه بزرگسال<input type="number" id="ssAdult" value="${s.adult}" step="10000"></label>
      <label>تعرفه کودک<input type="number" id="ssChild" value="${s.child}" step="10000"></label>
      <label>ظرفیت<input type="number" id="ssCap" value="${s.capacity}" min="1"></label>
    </div>
    <div class="modal-actions"><button class="btn primary" id="ssSave">ذخیره</button><button class="btn" id="ssCancel">انصراف</button></div>`);
  $('#ssCancel').onclick = closeModal;
  $('#ssSave').onclick = () => {
    const name = $('#ssName').value.trim();
    if (!name) return toast('نام سانس لازم است');
    const data = {
      name, start: $('#ssStart').value, end: $('#ssEnd').value,
      adult: +$('#ssAdult').value || 0, child: +$('#ssChild').value || 0,
      capacity: +$('#ssCap').value || 1
    };
    if (id) Object.assign(s, data); else db.sessions.push({ id: uid(), ...data });
    save(); closeModal(); renderSessions(); toast('سانس ذخیره شد ✔');
  };
}

/* ============ کمد ============ */
function renderLockers() {
  $('#lockerGrid').innerHTML = db.lockers.map(l => `
    <div class="locker ${l.status === 'free' ? 'free' : l.status === 'used' ? 'used' : 'off'} ${l.vip ? 'vip' : ''}" data-locker="${l.id}">
      <div class="n">${l.num}</div>
      <div class="s">${l.status === 'free' ? (l.vip ? 'خالی VIP' : 'خالی') : l.status === 'used' ? l.holder : 'غیرفعال'}</div>
    </div>`).join('');
  $$('#lockerGrid [data-locker]').forEach(el => el.onclick = () => lockerModal(el.dataset.locker));
}

function lockerModal(id) {
  const l = db.lockers.find(x => x.id === id);
  openModal(`<h3>کمد ${l.num}</h3>
    <p style="margin-bottom:.8rem">وضعیت: ${l.status === 'free' ? 'خالی' : l.status === 'used' ? 'اشغال توسط ' + l.holder : 'غیرفعال'} ${l.vip ? '— VIP' : ''}</p>
    <div class="modal-actions">
      ${l.status === 'used' ? '<button class="btn primary" id="lkFree">آزادسازی</button>' : ''}
      ${l.status === 'off' ? '<button class="btn primary" id="lkOn">فعال‌سازی</button>' : ''}
      ${l.status === 'free' ? '<button class="btn primary" id="lkOccupy">اشغال دستی</button>' : ''}
      <button class="btn" id="lkVip">${l.vip ? 'حذف VIP' : 'تبدیل به VIP'}</button>
      <button class="btn" id="lkOff">${l.status === 'off' ? 'فعال' : 'غیرفعال'}</button>
      <button class="btn danger" id="lkDel">حذف</button>
      <button class="btn" id="lkCancel">بستن</button>
    </div>`);
  $('#lkCancel').onclick = closeModal;
  if ($('#lkFree')) $('#lkFree').onclick = () => { l.status = 'free'; l.holder = null; save(); closeModal(); renderLockers(); };
  if ($('#lkOn')) $('#lkOn').onclick = () => { l.status = 'free'; save(); closeModal(); renderLockers(); };
  if ($('#lkOccupy')) $('#lkOccupy').onclick = () => { l.status = 'used'; l.holder = 'دستی'; save(); closeModal(); renderLockers(); };
  $('#lkVip').onclick = () => { l.vip = !l.vip; save(); closeModal(); renderLockers(); };
  $('#lkOff').onclick = () => { l.status = 'off'; l.holder = null; save(); closeModal(); renderLockers(); };
  $('#lkDel').onclick = () => confirmModal('کمد حذف شود؟', () => {
    db.lockers = db.lockers.filter(x => x.id !== id); save(); closeModal(); renderLockers();
  });
}

/* ============ کیف پول ============ */
function renderWallet() {
  fillCardSelect($('#walCard'), false);
  const tx = db.tx.slice(-10).reverse();
  $('#walletTx').innerHTML = tx.length ? `<table><thead><tr><th>زمان</th><th>مشتری</th><th>نوع</th><th>مبلغ</th><th>توضیح</th></tr></thead><tbody>
    ${tx.map(t => {
      const c = t.cardId ? db.cards.find(x => x.id === t.cardId) : null;
      return `<tr><td>${faTime(t.ts)}</td><td>${c ? c.owner : '—'}</td>
      <td><span class="badge ${t.amount >= 0 ? 'ok' : 'warn'}">${t.amount >= 0 ? 'دریافتی' : 'پرداختی'}</span></td>
      <td>${faMoney(Math.abs(t.amount))}</td><td>${t.note}</td></tr>`;
    }).join('')}</tbody></table>` : '<p>تراکنشی ثبت نشده است.</p>';
}

function submitWallet() {
  const c = db.cards.find(x => x.id === $('#walCard').value);
  const amt = +$('#walAmount').value || 0;
  const msg = $('#walMsg');
  if (!c) return setMsg(msg, 'کارت را انتخاب کنید.', false);
  if (amt <= 0) return setMsg(msg, 'مبلغ نامعتبر است.', false);
  const op = $('#walOp').value;
  if (op === 'charge') { c.wallet += amt; db.tx.push({ id: uid(), ts: Date.now(), kind: 'charge', cardId: c.id, amount: amt, note: 'شارژ کیف پول' }); }
  else {
    if (c.wallet < amt) return setMsg(msg, 'موجودی کافی نیست.', false);
    c.wallet -= amt; db.tx.push({ id: uid(), ts: Date.now(), kind: 'refund', cardId: c.id, amount: -amt, note: 'عودت وجه کیف پول' });
  }
  save();
  setMsg(msg, `انجام شد ✔ موجودی جدید ${faMoney(c.wallet)}`, true);
  renderWallet();
}

/* ============ واحدهای خدماتی ============ */
function renderServices() {
  $('#svcGrid').innerHTML = `<table><thead><tr>
    <th>قلم</th><th>واحد</th><th>قیمت</th><th>عملیات</th></tr></thead><tbody>
    ${db.services.map(s => `<tr><td>${s.name}</td><td>${s.unit}</td><td>${faMoney(s.price)}</td>
      <td><button class="btn sm primary" data-sell="${s.id}">فروش</button>
      <button class="btn sm" data-del-svc="${s.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
  $$('#svcGrid [data-sell]').forEach(b => b.onclick = () => sellModal(b.dataset.sell));
  $$('#svcGrid [data-del-svc]').forEach(b => b.onclick = () => confirmModal('حذف شود؟', () => {
    db.services = db.services.filter(x => x.id !== b.dataset.delSvc); save(); renderServices();
  }));
}

function sellModal(svcId) {
  const s = db.services.find(x => x.id === svcId);
  openModal(`<h3>فروش: ${s.name} (${faMoney(s.price)})</h3>
    <div class="form-grid">
      <label>تعداد<input type="number" id="slQty" value="1" min="1"></label>
      <label>پرداخت<select id="slPay">
        <option value="cash">نقدی</option><option value="wallet">از کیف پول کارت</option>
      </select></label>
      <label id="slCardWrap" class="hidden">کارت<select id="slCard">${db.cards.map(c => `<option value="${c.id}">${c.code} — ${c.owner} (${faMoney(c.wallet)})</option>`).join('')}</select></label>
    </div>
    <div class="modal-actions"><button class="btn primary" id="slSave">ثبت فروش</button><button class="btn" id="slCancel">انصراف</button></div>`);
  $('#slPay').onchange = () => $('#slCardWrap').classList.toggle('hidden', $('#slPay').value !== 'wallet');
  $('#slCancel').onclick = closeModal;
  $('#slSave').onclick = () => {
    const qty = +$('#slQty').value || 1;
    const amount = qty * s.price;
    if ($('#slPay').value === 'wallet') {
      const c = db.cards.find(x => x.id === $('#slCard').value);
      if (!c) return toast('کارت انتخاب نشده');
      if (c.wallet < amount) return toast('موجودی کیف پول کافی نیست');
      c.wallet -= amount;
      db.tx.push({ id: uid(), ts: Date.now(), kind: 'service', cardId: c.id, amount: -amount, note: 'خرید ' + s.name + ' از ' + s.unit });
    } else {
      db.tx.push({ id: uid(), ts: Date.now(), kind: 'service', cardId: null, amount, note: 'فروش نقدی ' + s.name });
    }
    db.serviceSales.push({ id: uid(), ts: Date.now(), serviceId: s.id, qty, amount });
    save(); closeModal(); toast('فروش ثبت شد ✔');
  };
}

/* ============ پرسنل ============ */
function renderStaff() {
  $('#staffTable').innerHTML = `<table><thead><tr>
    <th>نام</th><th>سمت</th><th>وضعیت حضور</th><th>عملیات</th></tr></thead><tbody>
    ${db.staff.map(p => `<tr><td>${p.name}</td><td>${p.role}</td>
      <td>${p.present ? '<span class="badge ok">حاضر</span>' : '<span class="badge bad">غایب</span>'}</td>
      <td><button class="btn sm primary" data-tgl="${p.id}">${p.present ? 'ثبت خروج' : 'ثبت ورود'}</button>
      <button class="btn sm" data-del-staff="${p.id}">حذف</button></td></tr>`).join('')}</tbody></table>`;
  $$('#staffTable [data-tgl]').forEach(b => b.onclick = () => {
    const p = db.staff.find(x => x.id === b.dataset.tgl);
    p.present = !p.present; save(); renderStaff();
    toast(p.name + (p.present ? ' ورود ثبت شد' : ' خروج ثبت شد'));
  });
  $$('#staffTable [data-del-staff]').forEach(b => b.onclick = () => confirmModal('حذف شود؟', () => {
    db.staff = db.staff.filter(x => x.id !== b.dataset.delStaff); save(); renderStaff();
  }));
}

/* ============ گزارش‌ها ============ */
function renderReports() {
  const t0 = todayKey(Date.now());
  const todayAdms = db.admissions.filter(a => todayKey(a.ts) === t0);

  $('#repSessionIncome').innerHTML = `<table><thead><tr><th>سانس</th><th>تعداد</th><th>درآمد</th></tr></thead><tbody>
    ${db.sessions.map(s => {
      const list = todayAdms.filter(a => a.sessionId === s.id);
      return `<tr><td>${s.name}</td><td>${faNum(list.reduce((x, a) => x + a.adult + a.child, 0))}</td>
      <td>${faMoney(list.reduce((x, a) => x + a.fee, 0))}</td></tr>`;
    }).join('')}</tbody></table>`;

  $('#repServiceIncome').innerHTML = (() => {
    const rows = db.serviceSales.filter(x => todayKey(x.ts) === t0);
    if (!rows.length) return '<p>امروز فروشی ثبت نشده است.</p>';
    const agg = {};
    rows.forEach(r => {
      const s = db.services.find(x => x.id === r.serviceId);
      const k = s ? s.name : 'حذف‌شده';
      agg[k] = agg[k] || { n: 0, sum: 0 };
      agg[k].n += r.qty; agg[k].sum += r.amount;
    });
    return `<table><thead><tr><th>قلم</th><th>تعداد</th><th>درآمد</th></tr></thead><tbody>
      ${Object.entries(agg).map(([k, v]) => `<tr><td>${k}</td><td>${faNum(v.n)}</td><td>${faMoney(v.sum)}</td></tr>`).join('')}
      </tbody></table>`;
  })();

  const tx = db.tx.slice(-15).reverse();
  $('#repAllTx').innerHTML = tx.length ? `<table><thead><tr><th>زمان</th><th>نوع</th><th>مبلغ</th><th>توضیح</th></tr></thead><tbody>
    ${tx.map(t => `<tr><td>${faTime(t.ts)}</td><td>${({ admission: 'پذیرش', charge: 'شارژ', refund: 'عودت', service: 'خدمات' })[t.kind] || t.kind}</td>
    <td>${faMoney(Math.abs(t.amount))}</td><td>${t.note}</td></tr>`).join('')}</tbody></table>` : '<p>تراکنشی نیست.</p>';
}

/* ============ تنظیمات ============ */
function renderSettings() {
  $('#setName').value = db.settings.poolName;
  renderThemePicker();
}

/* ============ پشتیبان ============ */
function downloadBackup() {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'estakhyar-backup-' + todayKey(Date.now()) + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ============ رندرها ============ */
const renders = {
  dashboard: renderDashboard,
  admission: renderAdmission,
  cards: renderCards,
  sessions: renderSessions,
  lockers: renderLockers,
  wallet: renderWallet,
  services: renderServices,
  staff: renderStaff,
  reports: renderReports,
  settings: renderSettings
};

/* ============ شروع ============ */
function tickClock() {
  $('#clock').textContent = new Date().toLocaleString('fa-IR', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  });
}

function init() {
  load();
  applyTheme(db.settings.theme || localStorage.getItem(THEME_KEY) || 'azure');
  $('#brandName').textContent = db.settings.poolName || 'استخریار';

  $$('.nav-item').forEach(b => b.onclick = () => showView(b.dataset.view));
  $('#menuBtn').onclick = () => {
    $('#sidebar').classList.toggle('open');
    $('#overlay').classList.toggle('show');
  };
  $('#overlay').onclick = () => {
    $('#sidebar').classList.remove('open');
    $('#overlay').classList.remove('show');
  };
  $('#themeBtn').onclick = () => showView('settings');
  $('#modal').onclick = (e) => { if (e.target === $('#modal')) closeModal(); };

  $('#admKind').onchange = () => $('#admCardWrap').classList.toggle('hidden', $('#admKind').value !== 'card');
  $('#admSession').onchange = updateAdmFee;
  $('#admAdult').oninput = updateAdmFee;
  $('#admChild').oninput = updateAdmFee;
  $('#admSubmit').onclick = submitAdmission;

  $('#cardNew').onclick = newCardModal;
  $('#sessNew').onclick = () => sessionModal(null);
  $('#lockerAdd').onclick = () => {
    const used = new Set(db.lockers.map(l => +l.num));
    let n = 1; while (used.has(n)) n++;
    db.lockers.push({ id: uid(), num: String(n), status: 'free', vip: false, holder: null });
    save(); renderLockers();
  };
  $('#walSubmit').onclick = submitWallet;
  $('#svcNew').onclick = () => {
    openModal(`<h3>افزودن قلم خدماتی</h3>
      <div class="form-grid">
        <label>نام<input id="nsName"></label>
        <label>واحد<input id="nsUnit" value="بوفه"></label>
        <label>قیمت<input type="number" id="nsPrice" value="50000" step="5000"></label>
      </div>
      <div class="modal-actions"><button class="btn primary" id="nsSave">ذخیره</button><button class="btn" id="nsCancel">انصراف</button></div>`);
    $('#nsCancel').onclick = closeModal;
    $('#nsSave').onclick = () => {
      const name = $('#nsName').value.trim();
      if (!name) return toast('نام لازم است');
      db.services.push({ id: uid(), name, unit: $('#nsUnit').value.trim() || 'عمومی', price: +$('#nsPrice').value || 0 });
      save(); closeModal(); renderServices(); toast('افزوده شد ✔');
    };
  };
  $('#staffNew').onclick = () => {
    openModal(`<h3>افزودن پرسنل</h3>
      <div class="form-grid">
        <label>نام<input id="npName"></label>
        <label>سمت<select id="npRole">
          <option>ناجی</option><option>ناجی ارشد</option><option>مربی شنای کودکان</option><option>پذیرش</option><option>خدمات</option>
        </select></label>
      </div>
      <div class="modal-actions"><button class="btn primary" id="npSave">ذخیره</button><button class="btn" id="npCancel">انصراف</button></div>`);
    $('#npCancel').onclick = closeModal;
    $('#npSave').onclick = () => {
      const name = $('#npName').value.trim();
      if (!name) return toast('نام لازم است');
      db.staff.push({ id: uid(), name, role: $('#npRole').value, present: false });
      save(); closeModal(); renderStaff(); toast('افزوده شد ✔');
    };
  };

  $('#setNameBtn').onclick = () => {
    db.settings.poolName = $('#setName').value.trim() || db.settings.poolName;
    $('#brandName').textContent = db.settings.poolName;
    save(); toast('ذخیره شد ✔');
  };
  $('#backupBtn').onclick = downloadBackup;
  $('#restoreBtn').onclick = () => $('#restoreFile').click();
  $('#restoreFile').onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (!d.cards || !d.sessions) throw new Error('bad');
        db = d; save(); toast('بازیابی انجام شد ✔');
        $('#brandName').textContent = db.settings.poolName;
        showView('dashboard');
      } catch (err) { toast('فایل نامعتبر است'); }
    };
    r.readAsText(f);
  };
  $('#resetBtn').onclick = () => confirmModal('همه داده‌ها به حالت نمونه اولیه برمی‌گردد. مطمئنید؟', () => {
    db = seed(); save(); $('#brandName').textContent = db.settings.poolName; showView('dashboard'); toast('بازنشانی شد');
  });

  tickClock();
  setInterval(tickClock, 30000);
  showView('dashboard');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
  }
}

document.addEventListener('DOMContentLoaded', init);
