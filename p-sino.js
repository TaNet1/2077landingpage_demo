import { createAct, show, seg, lerp, compact, easeOut } from './act-core.js?v=3';
const el = document.getElementById('four'), st = [...el.querySelectorAll('.st')], im = st.map(s => s.querySelector('img')), tx = st.map(s => s.querySelector('div')), head = el.querySelector('.four-h'), endc = el.querySelector('.four-e'); let W = 0, H = 0;
const IN = [0, .15, .34, .53];
createAct(el, { resize(w, h) { W = w; H = h; }, frame(p) { const small = compact.matches, end = seg(p, .84, .92);
    st.forEach((s, i) => { const k = i ? seg(p, IN[i], IN[i] + .13) : 1;
        if (small) { s.style.transform = `translate3d(0,${((1 - k) * H).toFixed(1)}px,0)`; im[i].style.transform = `scale(${lerp(1.12, 1, seg(p, IN[i], IN[i] + .2, easeOut)).toFixed(4)})`; }
        else { const g = seg(p, .14, .28), x = i ? lerp(W, W * i / 4, k) : lerp(W / 2, 0, g), sh = i ? 1 : g; s.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; im[i].style.transform = `translate3d(${(-W / 8 * sh).toFixed(1)}px,0,0)`; }
        show(tx[i], i ? seg(k, .75, 1) : small ? seg(p, .1, .15) : seg(p, .23, .28)); });
    const o = 1 - seg(p, .08, .145); el.style.setProperty('--scrim', o.toFixed(2)); show(head, o, `translate3d(0,calc(-50% - ${((1 - o) * 40).toFixed(1)}px),0)`); show(endc, end); } });
const wk = document.querySelector('.wk'); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { wk.classList.add('in'); o.disconnect(); } }, { threshold: .25 }).observe(wk);
