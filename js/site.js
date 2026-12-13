(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const money = n => 'R' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- sponge scroll bar + bubbles ---------- */
const rail = $('#rail'), sponge = $('#sponge'), foam = $('#foam');
let lastY = scrollY, lastBub = 0, live = 0, tiltT;
function spawnBubble(x, y) {
  if (RM || live > 14) return;
  const b = document.createElement('i'); b.className = 'bub'; live++;
  const s = 6 + Math.random() * 12;
  b.style.cssText = `left:${x}px;top:${y}px;--s:${s}px;--dx:${(Math.random() - .5) * 40}px;--t:${.8 + Math.random() * .7}s`;
  document.body.appendChild(b); b.addEventListener('animationend', () => { b.remove(); live--; });
}
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
  const sh = sponge.getBoundingClientRect().height || 30, y = p * (rail.clientHeight - sh), dy = scrollY - lastY; lastY = scrollY;
  sponge.style.transform = `translateY(${y}px) rotate(${RM ? 0 : clamp(dy * .6, -14, 14)}deg)`;
  foam.style.height = (y + sh / 2) + 'px';
  clearTimeout(tiltT); tiltT = setTimeout(() => { sponge.style.transform = `translateY(${y}px) rotate(0deg)`; }, 140);
  const now = performance.now();
  if (Math.abs(dy) > 2 && now - lastBub > 90) { lastBub = now; const r = sponge.getBoundingClientRect(); spawnBubble(r.left + Math.random() * r.width, r.top + r.height / 2); }
}
sponge.style.transition = 'transform .14s ease-out';
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

/* tap = soap bubbles */
let down = null;
addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
addEventListener('pointerup', e => {
  if (RM || !down || e.target.closest('input,textarea,select,dialog,.shine-in')) return;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10 || performance.now() - down.t > 600) return;
  for (let i = 0; i < 5; i++) {
    const p = document.createElement('i'); p.className = 'pop';
    p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--s:${8 + Math.random() * 14}px;--dx:${(Math.random() - .5) * 90}px;--dy:${-20 - Math.random() * 70}px`;
    document.body.appendChild(p); p.addEventListener('animationend', () => p.remove());
  }
}, { passive: true });

/* ---------- reveal + count-up ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });
const sio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; sio.unobserve(e.target);
  $$('b[data-n]', e.target).forEach(b => {
    const n = +b.dataset.n, d = +(b.dataset.d || 0), suf = b.dataset.s || '', t0 = performance.now();
    if (RM) return;
    (function tick(t) { const k = clamp((t - t0) / 1200, 0, 1), v = n * (1 - Math.pow(1 - k, 3)); b.textContent = v.toFixed(d) + suf; if (k < 1) requestAnimationFrame(tick); })(t0);
  });
}), { threshold: .5 });
sio.observe($('.statbar'));


/* ---------- booking data ---------- */
const veh = (c, s, v) => [{ id: 'car', label: 'Car', sub: 'Sedan or hatch', price: c }, { id: 'suv', label: 'SUV / 4x4', sub: 'Bakkie, SUV', price: s }, { id: 'van', label: 'Minibus', sub: 'Large vehicle', price: v }];
const SERVICES = [
  { id: 'express', name: 'Express wash', sub: 'Foam wash, hand dry, tyre shine', smp: 1, extras: 1, optTitle: 'Vehicle size', opts: veh(100, 130, 160) },
  { id: 'valet', name: 'Full valet', sub: 'Wash plus interior clean', smp: 1, extras: 1, optTitle: 'Vehicle size', opts: veh(260, 320, 380) },
  { id: 'detail', name: 'Full detail', sub: 'Clay bar, machine polish, wax', extras: 1, deposit: .3, lastStart: 11, optTitle: 'Vehicle size', opts: veh(1200, 1500, 1700) },
  { id: 'carpet', name: 'Carpet & rug cleaning', sub: 'Priced by size', optTitle: 'What are we cleaning?', opts: [
    { id: 'r1', label: 'Rug small', sub: '1 x 1 m', price: 295 }, { id: 'r2', label: 'Rug medium', sub: '1.5 x 1.5 m', price: 350 }, { id: 'r3', label: 'Rug large', sub: '2 x 2 m', price: 475 },
    { id: 'r4', label: 'Rug X-large', sub: '3 x 3 m', price: 650 }, { id: 'r5', label: 'Rug XXL', sub: '4 x 4 m', price: 775 }, { id: 'f1', label: 'Fitted carpet', sub: '3 x 3 m', price: 395 }, { id: 'f2', label: 'Fitted carpet large', sub: '4 x 4 m', price: 575 }] }
];
const EXTRAS = [{ id: 'engine', name: 'Engine bay clean', price: 120 }, { id: 'lights', name: 'Headlight restore', price: 250 }, { id: 'pet', name: 'Pet hair removal', price: 150 }];
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16], CAP = 3;
const hh = h => String(h).padStart(2, '0') + ':00';
const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today = new Date(); today.setHours(0, 0, 0, 0);
const START = new Date().getHours() >= HOURS[HOURS.length - 1] ? 1 : 0;
const DAYS = Array.from({ length: 10 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + START + i); return d; });
const nice = k => { const d = new Date(k + 'T00:00'); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };

/* storage */
const SK = 'fresh-carwash-bookings';
let store = [];
try { store = JSON.parse(localStorage.getItem(SK) || 'null') || null; } catch (e) { store = null; }
if (!store) {
  const t = key(DAYS[0]), n = key(DAYS[1]), mk = (date, time, name, s, o, st) => ({ id: 'FC-' + Math.random().toString(36).slice(2, 6).toUpperCase(), date, time, name, phone: '', svc: s, opt: o, extras: [], total: priceOf(s, o), status: st, demo: 1 });
  store = [mk(t, '09:00', 'Thandi M.', 'express', 'car', 'Confirmed'), mk(t, '10:00', 'Pieter V.', 'valet', 'suv', 'New'), mk(t, '11:00', 'Sipho K.', 'detail', 'car', 'Confirmed'), mk(n, '08:00', 'Ayanda N.', 'carpet', 'r3', 'New'), mk(n, '10:00', 'Lerato D.', 'express', 'suv', 'Confirmed')];
  save();
}
function save() { try { localStorage.setItem(SK, JSON.stringify(store)); } catch (e) {} }
function svcOf(id) { return SERVICES.find(s => s.id === id); }
function optOf(sid, oid) { return svcOf(sid).opts.find(o => o.id === oid); }
function priceOf(sid, oid) { return optOf(sid, oid).price; }
function seeded(k, h) { const d = new Date(k + 'T00:00'), v = (d.getDate() * 7 + h * 13 + d.getMonth() * 3) % 11; return v === 0 ? CAP : v === 4 || v === 8 ? 1 : v === 2 ? 2 : 0; }
function bays(k, h) { const used = store.filter(b => b.date === k && b.time === hh(h) && b.status !== 'Cancelled').length; return Math.max(0, CAP - seeded(k, h) - used); }
function slotOpen(k, h, svc) {
  if (k === key(today) && h <= new Date().getHours()) return false;
  if (svc && svc.lastStart && h > svc.lastStart) return false;
  return bays(k, h) > 0;
}

/* ---------- booking UI ---------- */
const S = { svc: null, opt: null, extras: new Set(), date: key(DAYS[0]), time: null };
const svcBox = $('#svcOpts'), sizeBox = $('#sizeOpts'), extraBox = $('#extraOpts'), daysBox = $('#days'), slotsBox = $('#slots');
const btn = (cls, html, on, checked) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', !!checked); b.innerHTML = html; b.addEventListener('click', on); return b; };

function renderSvc() {
  svcBox.replaceChildren(...SERVICES.map(s => btn('opt-b', `<b>${s.name}</b><span>${s.sub}${s.smp ? ' &middot; sample price' : ''}</span>`, () => pickSvc(s.id), S.svc === s.id)));
}
function renderOpts() {
  const s = svcOf(S.svc); $('#optTitle').textContent = s ? s.optTitle : 'Vehicle size';
  sizeBox.replaceChildren(...(s ? s.opts.map(o => btn('opt-b', `<b>${o.label}</b><span>${o.sub} &middot; ${money(o.price)}</span>`, () => { S.opt = o.id; renderOpts(); update(); }, S.opt === o.id)) : []));
  $('#extrasBox').style.display = s && s.extras ? '' : 'none';
  extraBox.replaceChildren(...EXTRAS.map(x => { const b = btn('opt-b', `<b>${x.name}</b><span>+ ${money(x.price)}</span>`, () => { S.extras.has(x.id) ? S.extras.delete(x.id) : S.extras.add(x.id); renderOpts(); update(); }, S.extras.has(x.id)); b.setAttribute('role', 'checkbox'); return b; }));
}
function pickSvc(id) { S.svc = id; S.opt = null; S.extras.clear(); if (S.time && !slotOpen(S.date, +S.time.slice(0, 2), svcOf(id))) S.time = null; renderSvc(); renderOpts(); update(); }
function renderDays(box, cur, on) {
  box.replaceChildren(...DAYS.map((d, i) => btn('day', `<small>${i || START ? DOW[d.getDay()] : 'Today'}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small>`, () => on(key(d)), cur === key(d))));
}
function renderSlots() {
  const s = svcOf(S.svc);
  slotsBox.replaceChildren(...HOURS.map(h => {
    const open = slotOpen(S.date, h, s), n = bays(S.date, h), b = btn('slot', `${hh(h)}<small>${open ? (n === 1 ? '1 bay left' : 'Free') : 'Full'}</small>`, () => { S.time = hh(h); renderSlots(); update(); }, S.time === hh(h));
    b.disabled = !open; b.setAttribute('role', 'radio'); return b;
  }));
  $('#slotNote').textContent = s && s.lastStart ? 'Full details start by 11:00 so we can finish the same day.' : '';
}
function extrasTotal() { return [...S.extras].reduce((a, id) => a + EXTRAS.find(x => x.id === id).price, 0); }
function total() { return S.svc && S.opt ? priceOf(S.svc, S.opt) + extrasTotal() : 0; }
function update() {
  const s = svcOf(S.svc), o = s && S.opt ? optOf(S.svc, S.opt) : null, rows = [];
  if (s) rows.push(['Service', s.name]); if (o) rows.push([s.id === 'carpet' ? 'Item' : 'Size', o.label]);
  if (S.extras.size) rows.push(['Extras', [...S.extras].map(id => EXTRAS.find(x => x.id === id).name).join(', ')]);
  if (S.time) rows.push(['When', nice(S.date) + ', ' + S.time]);
  $('#sum').innerHTML = rows.length ? rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('') : '<div><dt>Service</dt><dd>&mdash;</dd></div>';
  const t = total(); $('#tot').textContent = money(t);
  $('#dep').textContent = !t ? '' : s.deposit ? `30% deposit of ${money(t * s.deposit)} holds the booking. The rest is paid on the day.` : 'Pay on the day.';
  $('#to2').disabled = !(S.svc && S.opt); $('#to3').disabled = !S.time;
}
function go(n) {
  $$('.pane').forEach(p => p.classList.toggle('on', +p.dataset.pane === n));
  $$('#bkSteps li').forEach((li, i) => { li.classList.toggle('on', i + 1 === Math.min(n, 3)); li.classList.toggle('ok', i + 1 < n); });
  if (n === 2) { renderDays(daysBox, S.date, pickDay); renderSlots(); }
  const top = $('#bk').getBoundingClientRect().top + scrollY - 96; scrollTo({ top, behavior: RM ? 'auto' : 'smooth' });
}
function pickDay(k) { S.date = k; if (S.time && !slotOpen(k, +S.time.slice(0, 2), svcOf(S.svc))) S.time = null; renderDays(daysBox, S.date, pickDay); renderSlots(); update(); }
$$('[data-next]').forEach(b => b.addEventListener('click', () => go(+b.dataset.next)));
$$('[data-book]').forEach(b => b.addEventListener('click', () => { pickSvc(b.dataset.book); $('#book').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); go(1); }));

const form = $('#bkForm');
form.addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(form), name = (f.get('name') || '').trim(), phone = (f.get('phone') || '').replace(/[\s()-]/g, '').replace(/^\+27/, '0');
  const errs = form.querySelectorAll('.err'); errs[0].textContent = name.length < 2 ? 'Please tell us your name.' : ''; errs[1].textContent = /^0\d{9}$/.test(phone) ? '' : 'Enter a 10-digit cell number, like 082 000 0000.';
  if (name.length < 2 || !/^0\d{9}$/.test(phone)) return;
  const id = 'FC-' + Math.random().toString(36).slice(2, 6).toUpperCase(), t = total(), s = svcOf(S.svc), o = optOf(S.svc, S.opt);
  store.push({ id, date: S.date, time: S.time, name, phone, reg: (f.get('reg') || '').trim(), remind: !!f.get('remind'), svc: S.svc, opt: S.opt, extras: [...S.extras], total: t, status: 'New' }); save();
  const when = `${nice(S.date)} at ${S.time}`;
  $('#doneTxt').textContent = `${s.name} (${o.label}) on ${when}. Total ${money(t)}${s.deposit ? `, with a ${money(t * s.deposit)} deposit` : ''}.`;
  $('#doneRef').textContent = id;
  $('#doneWa').href = 'https://wa.me/27645177505?text=' + encodeURIComponent(`Hi Fresh CarWash, ${name} here. I booked ${s.name} (${o.label}) for ${when}. Reference ${id}.`);
  const have = tokens(phone);
  $('#doneEarn').textContent = `Token card ${phone}: ${have}/${GOAL}. This wash adds a token when the team marks your car done.`;
  go(4);
});
$('#again').addEventListener('click', () => { S.svc = S.opt = S.time = null; S.extras.clear(); form.reset(); renderSvc(); renderOpts(); update(); go(1); });

/* ---------- owner's view ---------- */
const dlg = $('#staff'); let stDate = key(DAYS[0]);
function renderStaff() {
  renderDays($('#stDays'), stDate, k => { stDate = k; renderStaff(); });
  const list = store.filter(b => b.date === stDate).sort((a, b) => a.time.localeCompare(b.time)), live = list.filter(b => b.status !== 'Cancelled');
  $('#stSum').innerHTML = `<div><b>${live.length}</b><span>Bookings</span></div><div><b>${money(live.reduce((a, b) => a + b.total, 0))}</b><span>Expected</span></div><div><b>${list.filter(b => b.status === 'New').length}</b><span>To confirm</span></div><div><b>${list.filter(b => b.tokened).length}</b><span>Tokens given</span></div>`;
  $('#stList').innerHTML = list.length ? list.map(b => { const s = svcOf(b.svc), o = optOf(b.svc, b.opt); return `<div class="st-row ${b.status}"><time>${b.time}</time><div><b>${b.name}<span class="st-badge ${b.status}">${b.status}</span>${b.tokened ? '<span class="st-badge tok">+1 token</span>' : ''}${b.remind ? '<span class="st-badge">reminder</span>' : ''}</b><small>${s.name} &middot; ${o.label}${b.extras && b.extras.length ? ' + extras' : ''} &middot; ${money(b.total)} &middot; ${b.id}${b.phone ? ' &middot; ' + b.phone : ''}</small></div><div class="st-act" data-id="${b.id}"><button data-a="Confirmed" class="ok">Confirm</button><button data-a="move">Move</button><button data-a="Done">Done</button><button data-a="Cancelled">Cancel</button></div></div>`; }).join('') : '<div class="st-empty">No bookings this day yet.</div>';
}
$('#stList').addEventListener('click', e => {
  const a = e.target.closest('button[data-a]'); if (!a) return; const b = store.find(x => x.id === a.parentNode.dataset.id); if (!b) return;
  if (a.dataset.a === 'move') { let h = +b.time.slice(0, 2); for (let i = 1; i < 9; i++) { const n = h + i; if (n <= 16 && bays(b.date, n) > 0) { b.time = hh(n); break; } } b.status = b.status === 'New' ? 'Confirmed' : b.status; } else { b.status = a.dataset.a; if (b.status === 'Done' && b.phone && !b.tokened) { b.tokened = 1; addToken(b.phone); } }
  save(); renderStaff(); renderSlots(); update();
});
const openStaff = () => { stDate = S.date; renderStaff(); dlg.showModal(); };
$('#openStaff').addEventListener('click', () => { stDate = key(DAYS[0]); renderStaff(); dlg.showModal(); });
$('#seeStaff').addEventListener('click', openStaff);
$('#stClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- Fresh tokens (sample rule: 5 washes = 1 free express wash) ---------- */
const GOAL = 5, TK = 'fresh-carwash-tokens', DEMO_PHONE = '0821234567';
let cards = {};
try { cards = JSON.parse(localStorage.getItem(TK) || 'null') || { [DEMO_PHONE]: 3 }; } catch (e) { cards = { [DEMO_PHONE]: 3 }; }
const saveCards = () => { try { localStorage.setItem(TK, JSON.stringify(cards)); } catch (e) {} };
function tokens(ph) { return cards[ph] || 0; }
function addToken(ph) { cards[ph] = tokens(ph) >= GOAL ? 0 : tokens(ph) + 1; saveCards(); if (ph === cardPhone) renderCard(true); }
const cleanPhone = v => (v || '').replace(/[\s()-]/g, '').replace(/^\+27/, '0');
let cardPhone = null;
function renderCard(animate) {
  const n = cardPhone ? tokens(cardPhone) : 0, box = $('#tcTokens');
  box.replaceChildren(...Array.from({ length: GOAL + 1 }, (_, i) => {
    const t = document.createElement('span'), free = i === GOAL;
    t.className = 'tk' + (free ? ' free' : '') + ((free ? n >= GOAL : i < n) ? ' on' : '') + (animate && (free ? n === GOAL : i === n - 1) ? ' new' : '');
    if (free) t.textContent = 'FREE'; return t;
  }));
  $('#tcNum').textContent = cardPhone ? cardPhone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3') : 'Fresh token card';
  $('#tcMsg').textContent = !cardPhone ? 'Enter your number to see your card' : n >= GOAL ? 'Your free wash is ready. Show this card at the counter.' : n === 0 ? 'Your first wash earns token one.' : `${GOAL - n} more wash${GOAL - n === 1 ? '' : 'es'} to a free one.`;
  $('#tcSub').textContent = `${n}/${GOAL} tokens`;
}
$('#tokFind').addEventListener('submit', e => {
  e.preventDefault(); const ph = cleanPhone($('#tokPhone').value);
  if (!/^0\d{9}$/.test(ph)) { $('#tokErr').textContent = 'Enter a 10-digit cell number. Try 082 123 4567 for the demo card.'; return; }
  $('#tokErr').textContent = ''; cardPhone = ph; renderCard(false);
});
$('#tokDemo').addEventListener('click', () => { if (!cardPhone) { cardPhone = DEMO_PHONE; $('#tokPhone').value = '082 123 4567'; } addToken(cardPhone); renderCard(true); });
renderCard(false);

/* ---------- Wash Club + gift vouchers (open WhatsApp with the details) ---------- */
const wa = t => 'https://wa.me/27645177505?text=' + encodeURIComponent(t);
$$('[data-join]').forEach(a => { a.href = wa(`Hi Fresh CarWash, I'd like to join the ${a.dataset.join} plan.`); a.target = '_blank'; a.rel = 'noopener'; });
const AMTS = [150, 300, 500, 1200], code = 'FRESH-' + Math.random().toString(36).slice(2, 6).toUpperCase();
let gAmt = 300;
function renderGift() {
  $('#giftAmt').replaceChildren(...AMTS.map(v => btn('opt-b', `<b>${money(v)}</b><span>${v === 1200 ? 'A full detail' : v === 150 ? 'An express wash' : 'Any service'}</span>`, () => { gAmt = v; renderGift(); }, gAmt === v)));
  const to = $('#giftTo').value.trim() || 'someone special', from = $('#giftFrom').value.trim() || 'you';
  $('#vAmt').textContent = money(gAmt); $('#vTo').textContent = to; $('#vFrom').textContent = from; $('.v-code').textContent = code;
  $('#giftWa').href = wa(`Hi Fresh CarWash, I'd like a ${money(gAmt)} gift voucher for ${to}, from ${from}.`);
  $('#giftWa').target = '_blank';
}
['#giftTo', '#giftFrom'].forEach(s => $(s).addEventListener('input', renderGift));
renderGift();

renderSvc(); renderOpts(); update();
})();
