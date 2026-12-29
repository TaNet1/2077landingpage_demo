import { actor } from './clip.js?v=1';
const con = document.querySelector('.con'), $ = s => con.querySelector(s), $$ = s => [...con.querySelectorAll(s)], tr = s => window.__i18nTr ? window.__i18nTr(s) : s;
const press = (all, b) => all.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
const tabs = $$('[role=tab]'), panes = $$('[role=tabpanel]'), open = (i, f) => { tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; }); panes.forEach((p, n) => { p.hidden = n !== i; }); if (f) tabs[i].focus(); };
tabs.forEach((t, i) => { t.addEventListener('click', () => open(i)); t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); open((i + d + tabs.length) % tabs.length, true); } }); });
/* dashboard: hourly counts come from a real one-week report */
const H = [5, 24, 39, 16, 43, 53, 66, 84, 52, 47, 54, 44, 31, 3], cols = $$('.ch div'), R = { all: [0, 13], am: [0, 2], pm: [3, 8], eve: [9, 13] }, n1 = $('#kSum'), n2 = $('#kTop'), rep = $('.rep');
cols.forEach((c, i) => { c.querySelector('i').style.height = H[i] / 84 * 88 + '%'; });
const range = k => { const [a, b] = R[k], s = H.slice(a, b + 1); cols.forEach((c, i) => c.classList.toggle('is-on', i >= a && i <= b)); n1.textContent = s.reduce((x, y) => x + y, 0); n2.textContent = 9 + a + s.indexOf(Math.max(...s)) + ':00'; };
$$('[data-range]').forEach((b, _, all) => b.addEventListener('click', () => { press(all, b); range(b.dataset.range); })); range('all');
$('#export').addEventListener('click', () => { rep.hidden = false; rep.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
/* devices */
$$('.dvs li').forEach(li => { const v = li.querySelector('input'), o = li.querySelector('output'), b = li.querySelector('button'), s = li.querySelector('.st'); v.addEventListener('input', () => { o.textContent = v.value + '%'; }); b.addEventListener('click', () => { const z = li.classList.toggle('is-sleep'); s.textContent = tr(z ? '已休眠' : '在线'); b.textContent = tr(z ? '唤醒' : '休眠'); v.disabled = z; }); });
/* knowledge */
const body = $('.kb tbody'), row = (q, a) => { const r = document.createElement('tr'); r.className = 'is-new'; const x = document.createElement('td'), y = document.createElement('td'), f = document.createElement('input'); x.textContent = q; f.value = a; f.setAttribute('aria-label', q); y.append(f); r.append(x, y); body.append(r); return f; };
const more = [['可以带宠物进来吗？', '可以，请全程抱着或使用推车。'], ['哪里可以充电？', '每层服务台都有共享充电宝。'], ['丢了东西找谁？', '请到 G 层服务台登记，我们会联系您。']]; let done = false;
$('#import').addEventListener('click', e => { if (done) return; done = true; more.forEach((m, i) => setTimeout(() => row(tr(m[0]), tr(m[1])), i * 240)); e.currentTarget.textContent = tr('已导入 3 条'); });
body.querySelectorAll('input').forEach(i => { i.value = tr(i.dataset.zh); }); addEventListener('site-language-change', () => body.querySelectorAll('input[data-zh]').forEach(i => { i.value = tr(i.dataset.zh); }));
/* character */
const body3 = $$('.fc .dv-s > canvas, .fc .dv-s > img'), her = actor(body3[0]), fur = actor(body3[1]), CLIP = { kiko: 'kiko-tech', shirt: 'kiko-shirt', suit: 'kiko-suit', mike: 'mike-idle' };
$$('.fc-r button').forEach((b, _, all) => b.addEventListener('click', () => { press(all, b); const k = b.dataset.r, n = k === 'panda' ? 1 : k === 'casual' ? 2 : 0; body3.forEach((e, i) => { e.hidden = i !== n; }); if (!n) her.base(CLIP[k], k !== 'mike'); }));
const cut = document.querySelector('.chg video'); new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!cut.src) cut.src = cut.dataset.src; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) cut.play().catch(() => {}); } else cut.pause(); }, { threshold: .2 }).observe(cut);
$$('.fc [data-bg-swatch]').forEach((b, _, all) => b.addEventListener('click', () => { press(all, b); $('.fc .dv-s').dataset.scene = b.dataset.bgSwatch; }));
/* tour order */
const ol = $('.tour ol'), pathEl = $('.tour path'), dots = $$('.tour g[data-stop]'), P = { a: [70, 250], b: [150, 80], c: [300, 130], d: [330, 260] };
const draw = () => { const s = [...ol.children]; pathEl.setAttribute('d', 'M40 320 ' + s.map(l => 'L' + P[l.dataset.s].join(' ')).join(' ')); s.forEach((l, i) => { l.querySelector('i').textContent = i + 1; dots.find(d => d.dataset.stop === l.dataset.s).querySelector('text').textContent = i + 1; const [u, d] = l.querySelectorAll('button'); u.disabled = !i; d.disabled = i === s.length - 1; }); };
ol.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const l = b.closest('li'); if (b.dataset.d === 'up') l.previousElementSibling.before(l); else l.nextElementSibling.after(l); draw(); (b.disabled ? l.querySelector('button:not(:disabled)') : b).focus(); }); draw();
/* roles */
const CAN = { boss: [1, 1, 1, 1, 1], edit: [1, 0, 1, 1, 0], tech: [0, 1, 0, 0, 1] }, cell = $$('.rl td:last-child');
const role = k => cell.forEach((c, i) => { c.textContent = tr(CAN[k][i] ? '可以' : '不可以'); c.className = CAN[k][i] ? 'y' : 'n'; }); let rk = 'boss';
$$('[data-role-k]').forEach((b, _, all) => b.addEventListener('click', () => { press(all, b); role(rk = b.dataset.roleK); })); role(rk); addEventListener('site-language-change', () => role(rk)); open(0);
