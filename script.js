const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/K5BDDRYJUL';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · БАРС · Больше чем новости"],
    ["max_2/channel", "MAX · ИВАНОВО НОВОСТИ"],
    ["max_3/channel", "MAX · Местные. Иваново"],
    ["max_4/channel", "MAX · Красивая дача"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const setBars = (el, n) => $$('i', el).forEach((b, i) => b.classList.toggle('on', i < n));
  const goTo = (sel) => { const t = $(sel); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 64, behavior: reduce ? 'auto' : 'smooth' }); };

  // шапка
  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 20);
  addEventListener('scroll', fb, { passive: true }); fb();

  // услуга в форму + плавный переход
  const setSvc = v => { const s = $('#svc'); if (!s || !v) return; [...s.options].forEach(o => { if (o.text === v) s.value = o.value; }); };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2 || !$(h)) return;
    e.preventDefault(); if (a.dataset.svc) setSvc(a.dataset.svc); goTo(h);
  }));

  // ===== hero: наведите антенну на вышку =====
  safe(() => {
    const fig = $('#aim'), svg = $('svg', fig), ant = $('#aimAnt'), beam = $('#aimBeam'), bars = $('#aimBars'), st = $('#aimState'), wifi = $('#aimWifi');
    const P = { x: 186, y: 146 }, T = { x: 430, y: 160 };
    const TA = Math.atan2(T.y - P.y, T.x - P.x) * 180 / Math.PI;
    let a = -70, goal = -70, lastN = -1, raf = 0, idleT;
    const draw = () => {
      ant.setAttribute('transform', `translate(${P.x} ${P.y}) rotate(${a.toFixed(2)})`);
      const diff = (a - TA) * Math.PI / 180;
      const q = Math.pow(clamp(Math.cos(diff)), 40);
      const n = Math.round(q * 5);
      if (n !== lastN) {
        lastN = n; setBars(bars, n);
        const ok = n >= 5;
        beam.classList.toggle('on', ok); wifi.classList.toggle('on', ok);
        st.textContent = ok ? 'есть сигнал' : n >= 3 ? 'почти' : 'ищем вышку';
      }
      const r = a * Math.PI / 180;
      beam.setAttribute('d', `M${(P.x + 21 * Math.cos(r)).toFixed(1)} ${(P.y + 21 * Math.sin(r)).toFixed(1)} L${T.x} ${T.y}`);
    };
    const tick = () => {
      const d = goal - a;
      a += Math.abs(d) < 0.05 ? d : d * 0.09;
      draw();
      raf = Math.abs(goal - a) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const aimAt = g => { goal = clamp(g, -100, 100); if (reduce) { a = goal; draw(); } else if (!raf) raf = requestAnimationFrame(tick); };
    if (reduce) { a = goal = TA; draw(); }
    else {
      draw();
      const seq = [[500, 35], [1500, -35], [2500, TA]];
      seq.forEach(([t, g]) => setTimeout(() => { if (!touched) aimAt(g); }, t));
    }
    let touched = false;
    const toSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
    const follow = e => {
      touched = true; clearTimeout(idleT);
      const p = toSvg(e);
      aimAt(Math.atan2(p.y - P.y, p.x - P.x) * 180 / Math.PI);
      idleT = setTimeout(() => aimAt(TA), 2600);
    };
    if (matchMedia('(pointer:fine)').matches) svg.addEventListener('pointermove', follow);
    svg.addEventListener('click', follow);
  });

  // ===== сцена «всё за один выезд» =====
  safe(() => {
    const sec = $('#visit'); if (!sec) return;
    const steps = $$('#vSteps li'), chips = $$('#kit span'), bars = $('#vBars'), num = $('#vStep'), ant = $('#vAnt');
    const vs = k => $$('.vs-' + k, sec);
    const groups = { mast: vs('mast'), pick: vs('pick'), ant: vs('ant'), beam: vs('beam'), cable: vs('cable'), router: vs('router'), wifi: vs('wifi') };
    const show = (k, on) => groups[k].forEach(el => el.classList.toggle('on', on));
    let lastS = -1, lastC = -1;
    const apply = p => {
      const s = clamp(Math.floor(p * 4), 0, 3);
      const c = s > 0 ? chips.length : Math.round(clamp(p / 0.2) * chips.length);
      if (c !== lastC) { lastC = c; chips.forEach((el, i) => el.classList.toggle('on', i < c)); }
      if (s === lastS) return;
      lastS = s;
      steps.forEach((l, i) => l.classList.toggle('on', i === s));
      num.textContent = s + 1;
      show('mast', s >= 1); show('pick', s === 2);
      ['ant', 'beam', 'cable', 'router', 'wifi'].forEach(k => show(k, s >= 3));
      ant.setAttribute('transform', s >= 3 ? 'translate(148 62) rotate(10)' : 'translate(148 62) rotate(-40)');
      setBars(bars, [1, 2, 3, 5][s]);
    };
    if (reduce || !('IntersectionObserver' in window)) {
      sec.classList.add('static'); apply(0.99); lastC = -1; chips.forEach(el => el.classList.add('on')); steps.forEach(l => l.classList.add('on'));
      return;
    }
    let busy = false;
    const upd = () => { busy = false; const r = sec.getBoundingClientRect(); apply(clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 0.999)); };
    const on = () => { if (!busy) { busy = true; requestAnimationFrame(upd); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
  });

  // ===== цены: выбор по ответу =====
  safe(() => {
    const map = { own: 'Монтаж своего оборудования, 3 600 ₽', kit: 'Оборудование с установкой, 9 000-27 000 ₽', diag: 'Диагностика, 900 ₽' };
    $$('[data-pick]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.pick;
      $$('.tf').forEach(t => t.classList.toggle('is-pick', t.dataset.tf === k));
      setSvc(map[k]);
    }));
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('msg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Услуга: ' + payload.service + (payload.city ? '. Населённый пункт: ' + payload.city : '') + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const receipt = await r.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      msg.textContent = 'Заявка отправлена. Скоро свяжемся.'; form.reset();
    } catch (err) {
      console.warn(err);
      msg.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Проверьте подключение к интернету и нажмите «Отправить заявку» ещё раз.';
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
