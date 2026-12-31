/* The 3D road through time: a full-window ride from one event to another that you can drive yourself.
   Plain CSS 3D, no library. The eye sits at distance 0 and looks down the road.
   Lengths are multiples of one unit (u, set by the window size), so it looks the same on every screen. */
const FLIGHT = (() => {
  const LENS = 2, EYE = .37;                    // focal length, eye height
  const FOCUS = 2.15, FAR = 9, ROAD_END = 40;   // where an event is "reached", where it first shows, how far the road runs
  const SHEETS = 9, THICK = .0095;              // each cut-out is a stack of sheets, so it has real thickness
  const MARKS = 14, GAP = .8, STONES = 34, SPREAD = .27;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smooth = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t);
  const spring = t => (t = clamp(t, 0, 1) - 1, 1 + 2.4 * t * t * t + 1.4 * t * t);
  const mix = (a, b, f) => a + (b - a) * f;
  const chance = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };   // same stone, same place
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  /* box: the <dialog>. stops: events in travel order. bands: [{ year, color, name, sub }].
     date(event), solemn(event) and count({ at, next, year }) come from the page. */
  function open(box, stops, { bands, date, solemn, count }) {
    const $ = s => box.querySelector(s), last = stops.length - 1;
    const el = $('.fly'), sign = $('.sign'), reading = $('.count'), slider = $('.route input'), play = $('.play-pause'), tip = $('.tip');
    const off = new AbortController(), on = (node, type, f) => node.addEventListener(type, f, { signal: off.signal });

    // Longer gaps are longer stretches of road, but not in proportion: that would leave nothing to see.
    const gaps = stops.slice(1).map((e, i) => Math.abs(e.key - stops[i].key)), widest = Math.max(...gaps, 1e-9);
    const at = [0];
    for (const g of gaps) at.push(at[at.length - 1] + 2.7 + 13 * Math.sqrt(g / widest));
    const seg = s => { let j = 0; while (j < last - 1 && s >= at[j + 1]) j++; return j; };
    const yearAt = s => { const j = seg(s); return mix(stops[j].year, stops[j + 1].year, clamp((s - at[j]) / (at[j + 1] - at[j]), 0, 1)); };
    const bandAt = s => { const y = yearAt(s); return bands.findLast(b => b.year <= y) || bands[0]; };

    // The road is the ruler laid flat: each stretch has the colour of its age.
    const cuts = [];
    gaps.forEach((_, j) => bands.forEach(b => {
      const f = (b.year - stops[j].year) / (stops[j + 1].year - stops[j].year);
      if (f > 0 && f < 1) cuts.push(mix(at[j], at[j + 1], f));
    }));
    const ends = [-FOCUS - 6, ...cuts.sort((a, b) => a - b), at[last] + ROAD_END];
    const roads = ends.slice(1).map((to, i) => ({ from: ends[i], to, color: bandAt((Math.max(0, ends[i]) + Math.min(at[last], to)) / 2).color }));

    let W, H, u, hz, side, half, begin, parts, scenery, shown;
    const px = v => (v * u).toFixed(1) + 'px';
    const goal = i => i ? at[i] - FOCUS : begin;                        // where to stand to look at event i
    const sideOf = i => i === last ? 0 : i % 2 ? 1 : -1;

    /* ---------- build the scene for this window size ---------- */
    function mount() {
      W = el.clientWidth; H = el.clientHeight;
      const room = H - $('.panel').offsetHeight;
      u = Math.min(room, W / 1.25);
      hz = room * .5 + u * .1;
      side = clamp(.25 * W / u * FOCUS / LENS, .52, 1.25); half = clamp(side - .5, .28, .5);
      begin = -Math.max(FOCUS, (side + .54) * LENS * 2 * u / W);        // far enough back to see all of the first drawing
      const full = Math.min(1, 1000 / (u * devicePixelRatio));          // no sheet needs more than about 1,000 pixels across
      const flat = (cls, w, style = '') => `<i class="${cls}" style="width:${px(w)};${style}"></i>`;
      const sheets = e => Array.from({ length: SHEETS }, (_, k) => { const res = k && k < SHEETS - 1 ? full / 3 : full; return ART.cut(e, `--w:${(2 * res).toFixed(2)}px;width:${px(res)};height:${px(.8 * res)};transform:translateZ(${px((k - SHEETS + 1) * THICK)}) scale(${1 / res})`); }).join('');
      el.style.setProperty('--hz', hz.toFixed(1) + 'px');
      el.style.setProperty('--sky', Math.max(u, hz / .8167).toFixed(1) + 'px');
      el.style.perspective = px(LENS);
      el.innerHTML = `<div class="lands"></div>
        <div class="eye">${flat('stone', .16).repeat(STONES)}${roads.map(r => flat('road', half * 2, `background:${r.color}`)).join('')}${flat('dash', .05).repeat(MARKS)}</div>
        <div class="eye">${flat('post', .035, `height:${px(.13)};margin-top:${px(-.13)}`).repeat(MARKS * 2)}${stops.map(e => `<div class="pop"><i class="shade" style="width:${px(.8)};height:${px(.26)}"></i><div class="cut" style="width:${px(1)};height:${px(.8)};margin:${px(-.775)} 0 0 ${px(-.5)}">${sheets(e)}<i class="spine" style="width:${px((SHEETS - 1) * THICK)}"></i></div></div>`).join('')}</div>`;
      const all = s => [...el.querySelectorAll(s)];
      parts = { eyes: all('.eye'), roads: all('.road'), dashes: all('.dash'), stones: all('.stone'), posts: all('.post'), pops: all('.pop'), lands: el.firstElementChild };
      // The solid edge of each cut-out, seen when it's side-on: as tall as its drawing.
      parts.pops.forEach(p => {
        const b = p.querySelector('use').getBBox(), t = (SHEETS - 1) * THICK;
        Object.assign(p.querySelector('.spine').style, { top: px(b.y / 200), height: px(b.height / 200), left: px((b.x + b.width / 2) / 200 - t / 2), transform: `translateZ(${px(-t / 2)}) rotateY(90deg)` });
      });
      scenery = null;
      // The route map: the same road seen from above.
      slider.min = begin; slider.max = goal(last); slider.step = 'any';
      const part = s => clamp((s - FOCUS - begin) / (goal(last) - begin) * 100, 0, 100);
      $('.line').innerHTML = roads.map(r => `<i style="left:${part(r.from)}%;width:${part(r.to) - part(r.from)}%;background:${r.color}"></i>`).join('') + stops.map((_, i) => `<b style="left:${part(goal(i) + FOCUS)}%"></b>`).join('');
    }

    /* ---------- where we are and where we're heading ---------- */
    // tour: driving to the end. go: driving to one event. seek: following the route map. free: stopped, or rolling after a drag.
    let mode = 'tour', target = last, c = 0, seekTo = 0, roll = 0, warm = -1.3, pace = 1, t = 0, before = 0, told = 0;
    let drag = null, hand = null, looked = 0,                           // hand: the picture being spun, { i, deg, v, hop }
       sway = 0, turn = 0;
    const driving = () => mode === 'tour' || mode === 'go';
    const slow = c => { const s = c + FOCUS, j = seg(s), near = Math.min(Math.abs(s - at[j]), Math.abs(at[j + 1] - s)); return 1.5 + 9 * smooth((near - .5) / 5); };
    function setMode(m, i = last, speed = 0) {
      mode = m; target = i; roll = speed;
      play.textContent = driving() ? 'Pause' : c >= goal(last) - .01 ? 'Start again' : 'Drive on';
      sign.setAttribute('aria-live', m === 'free' ? 'polite' : 'off');
    }
    const go = i => { warm = 0; setMode('go', clamp(i, 0, last)); };
    const touched = () => { tip.hidden = true; };
    function cheer(i) { if (!solemn(stops[i])) hand = { i, deg: 0, v: 0, hop: 0 }; }     // one turn and a little hop

    /* ---------- draw one moment ---------- */
    const lay = (node, x, from, to) => {        // lay a strip on the ground, from one distance to another
      node.hidden = to <= .08;
      if (!node.hidden) { from = Math.max(.08, from); node.style.transform = `translate3d(${px(x)},${px(EYE)},${px(-from)}) rotateX(-90deg) scaleY(${((to - from) * u / 100).toFixed(4)})`; }
    };
    function draw() {
      const pan = Math.tan(turn * Math.PI / 180) * LENS;
      for (const e of parts.eyes) e.style.transform = `translateZ(${px(LENS)}) rotateY(${turn.toFixed(3)}deg)`;
      for (const l of parts.lands.children) l.querySelector('svg').style.transform = `translateX(calc(-50% - ${px(pan)}))`;
      roads.forEach((r, i) => lay(parts.roads[i], -half, r.from - c, Math.min(ROAD_END, r.to - c)));
      const first = Math.ceil(c / GAP) * GAP - c, n0 = Math.ceil(c / SPREAD);
      parts.dashes.forEach((d, i) => lay(d, -.025, first + i * GAP, first + i * GAP + .35));
      parts.stones.forEach((d, i) => { const n = n0 + i, r = chance(n), z = n * SPREAD - c; lay(d, (n % 2 ? 1 : -1) * (half + .25 + r * 3.4) - .08, z, z + .1 + r * .12); });
      parts.posts.forEach((p, i) => { const z = first + (i >> 1) * GAP + .1; p.style.transform = `translate3d(${px((i % 2 ? 1 : -1) * (half + .06) - .0175)},${px(EYE)},${px(-z)})`; });
      parts.pops.forEach((p, i) => {
        const z = at[i] - c, near = z > .3 && z < FAR;
        p.hidden = !near;
        if (!near) return;
        const [shade, cut] = p.children, o = Math.min(1, (FAR - z) / .8, (z - .3) / .5).toFixed(3);
        p.style.transform = `translate3d(${px(sideOf(i) * side)},${px(EYE)},${px(-z)}) rotateY(${-sideOf(i) * 16}deg)`;
        shade.style.opacity = o;
        // How squarely the picture faces us: 1 is face on, 0 is edge on.
        const held = hand?.i === i ? hand : null, face = Math.abs(Math.cos(((held?.deg || 0) - sideOf(i) * 16) * Math.PI / 180 + Math.atan2(sideOf(i) * side, z)));
        shade.style.transform = `translate(-50%,-50%) rotateX(90deg) scaleX(${Math.max(.12, face).toFixed(3)})`;
        for (const sheet of cut.children) sheet.style.opacity = face < .05 ? 0 : o;
        cut.lastElementChild.style.opacity = face < .3 ? o : 0;
        cut.style.transform = `translateY(${px(held?.hop ? -.1 * Math.sin(Math.PI * held.hop) : 0)}) rotateX(${(88 * (1 - spring((6.4 - z) / 1.7))).toFixed(2)}deg) rotateY(${held ? held.deg.toFixed(1) : 0}deg)`;
      });
    }

    /* ---------- the sign, the scenery and the count ---------- */
    function tell(i, reached, next, still) {
      const band = bandAt(c + FOCUS), id = i < 0 ? band.name : i + (still ? '+' : '');
      if (id !== shown) {
        shown = id;
        const e = stops[i];
        sign.innerHTML = e ? `<b>${esc(e.name)}</b><span>${esc(date(e))}</span>${still && e.note ? `<p>${esc(e.note)}</p>` : ''}` : `<b>${esc(band.name)}</b><span>${esc(band.sub)}</span>`;
        slider.setAttribute('aria-valuetext', sign.firstElementChild.textContent);
      }
      const land = i >= 0 && ART.land(stops[i]);
      if (land && land.key !== scenery) {
        parts.lands.insertAdjacentHTML('beforeend', land.html);
        if (scenery == null) parts.lands.lastElementChild.style.animation = 'none';
        scenery = land.key;
        while (parts.lands.children.length > 2) parts.lands.firstElementChild.remove();
      }
      if (reached < 0 && performance.now() - told < 70) return;         // the count is only readable at a steady pace
      told = performance.now();
      const text = count({ at: reached, next, year: yearAt(c + FOCUS) });
      if (reading.textContent !== text) reading.textContent = text;
    }

    /* ---------- the clock ---------- */
    let frame;
    function tick(ms) {
      const dt = before ? Math.min(.05, (ms - before) / 1000) : 0;
      before = ms; t += dt; warm += dt;
      if (driving()) {
        const left = goal(target) - c, v = Math.min(slow(c) * (mode === 'tour' ? pace : 1.8), Math.abs(left) * 2.4 + .1) * (warm > 0 ? smooth(warm / 1.1 + .12) : 0);
        c += Math.sign(left) * Math.min(Math.abs(left), v * dt);
        if (Math.abs(goal(target) - c) < .006) { c = goal(target); const i = target; setMode('free'); cheer(i); }
      } else if (mode === 'seek') c += (seekTo - c) * Math.min(1, dt * 10);
      else if (!drag) { c += roll * dt; roll *= Math.exp(-dt * 2.6); }
      c = clamp(c, begin, goal(last));

      const s = c + FOCUS, j = seg(s), end = goal(last) - c < .006;
      const view = end ? last : s - at[j] < .7 ? j : at[j + 1] - s < 3.4 ? j + 1 : -1;
      const reached = end ? last : s - at[j] < .3 ? j : at[j + 1] - s < .15 ? j + 1 : -1;
      const still = (!drag || drag.spin) && mode === 'free' && Math.abs(roll) < .25;

      // A picture spun by hand slows down and comes to rest facing the front.
      if (hand?.hop != null) {
        hand.hop += dt / 1.15; hand.deg = 360 * smooth(hand.hop);
        if (hand.hop >= 1) hand = null;
      } else if (hand && !drag?.spin) {
        const idle = Math.abs(hand.v) < 90;
        hand.deg += hand.v * dt + (idle ? (360 * Math.round(hand.deg / 360) - hand.deg) * Math.min(1, dt * 4) : 0);
        hand.v *= Math.exp(-dt * (idle ? 5 : 1.4));
      }

      // Glance at events while passing; turn to face the one we've stopped at.
      if (driving()) looked *= Math.exp(-dt * 2);
      const facing = view < 0 ? 0 : Math.atan2(sideOf(view) * side, Math.max(1.4, at[view] - c)) * 180 / Math.PI * (still ? .8 : mode === 'go' && view === target ? .6 : .22);
      turn += (clamp(facing + looked + sway + Math.sin(t * .6) * .7, -46, 46) - turn) * Math.min(1, dt * (drag ? 14 : 3.6));

      draw();
      tell(view, reached, j + 1, still);
      if (mode !== 'seek') slider.value = c;
      frame = requestAnimationFrame(tick);
    }

    /* ---------- hands on the road ---------- */
    // Which cut-out is under this point? The nearest one wins.
    function under(x, y) {
      const rad = turn * Math.PI / 180;
      return at.findIndex((a, i) => {
        const z = a - c, X = sideOf(i) * side, d = X * Math.sin(rad) + z * Math.cos(rad), k = LENS * u / d;
        if (z < .5 || z > 6 || d < .2) return false;
        const foot = hz + EYE * k;
        return Math.abs(x - W / 2 - (X * Math.cos(rad) - z * Math.sin(rad)) * k) < .46 * k && y < foot + 8 && y > foot - .78 * k;
      });
    }
    on(el, 'pointerdown', e => {
      if (e.button) return;
      drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: false, t: performance.now(), on: under(e.clientX, e.clientY) };
      try { el.setPointerCapture(e.pointerId); } catch {}
    });
    on(el, 'pointermove', e => {
      if (!drag) { sway = e.pointerType === 'mouse' ? (e.clientX / W * 2 - 1) * 5 : 0; el.style.cursor = under(e.clientX, e.clientY) < 0 ? '' : 'pointer'; return; }
      if (!drag.far && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
      if (!drag.far) {
        drag.far = true; setMode('free'); touched();
        // Sideways on a picture spins it. Anything else drives and looks around.
        drag.spin = drag.on >= 0 && !solemn(stops[drag.on]) && Math.abs(e.clientX - drag.x0) > Math.abs(e.clientY - drag.y0);
        if (drag.spin) hand = { i: drag.on, deg: hand?.i === drag.on ? hand.deg : 0, v: 0 };
      }
      const now = performance.now(), dy = (e.clientY - drag.y) / u * 3.4;
      if (drag.spin) {
        const deg = (e.clientX - drag.x) / u * 230;
        hand.deg += deg; hand.v = mix(hand.v, clamp(deg / Math.max(.008, (now - drag.t) / 1000), -900, 900), .5);
        Object.assign(drag, { x: e.clientX, y: e.clientY, t: now });
        return;
      }
      c = clamp(c + dy, begin, goal(last));                             // pull the road towards you to move forward
      roll = mix(roll, clamp(dy / Math.max(.008, (now - drag.t) / 1000), -16, 16), .5);
      looked = clamp(looked - (e.clientX - drag.x) / u * 45, -46, 46);
      Object.assign(drag, { x: e.clientX, y: e.clientY, t: now });
    });
    const drop = e => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.spin) { if (performance.now() - d.t > 90) hand.v = 0; return; }
      if (d.far) return setMode('free', last, performance.now() - d.t > 90 ? 0 : roll);
      if (e.type === 'pointercancel') return;
      touched();
      const i = under(e.clientX, e.clientY);
      if (i < 0) toggle(); else if (Math.abs(goal(i) - c) < .02) { setMode('free'); cheer(i); } else go(i);
    };
    on(el, 'pointerup', drop); on(el, 'pointercancel', drop);
    on(el, 'pointerleave', () => { sway = 0; });

    /* ---------- buttons, route map, keys ---------- */
    function toggle() {
      if (driving()) return setMode('free');
      if (c >= goal(last) - .01) { c = begin; warm = -.6; } else warm = 0;
      setMode('tour');
    }
    const next = () => { const i = at.findIndex((_, k) => goal(k) > c + .05); go(i < 0 ? last : i); };
    const back = () => go(at.findLastIndex((_, k) => goal(k) < c - .05));
    const press = (sel, f) => on($(sel), 'click', () => { touched(); f(); });
    press('.play-pause', toggle); press('.next', next); press('.back', back); press('.leave', () => box.close());
    let settle;
    on(slider, 'input', () => { touched(); clearTimeout(settle); if (mode !== 'seek') setMode('seek'); seekTo = +slider.value; });
    on(slider, 'change', () => { settle = setTimeout(() => { if (mode === 'seek') { c = seekTo; setMode('free'); } }, 400); });
    on(box, 'keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next(); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') back(); else return;
      e.preventDefault(); touched();
    });
    let wait;
    on(window, 'resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (box.open && (el.clientWidth !== W || el.clientHeight !== H)) mount(); }, 120); });
    on(box, 'close', () => { cancelAnimationFrame(frame); off.abort(); el.innerHTML = sign.innerHTML = reading.textContent = ''; });

    box.showModal();
    tip.hidden = false;
    mount();
    c = begin;
    // Work out how long the whole trip would take, and hurry a little if it's much over half a minute.
    let time = 0;
    for (let k = c; k < goal(last) - .005 && time < 200; time += 1 / 60) k += Math.min(slow(k), (goal(last) - k) * 2.4 + .1) / 60;
    pace = Math.max(1, time / 38);
    setMode('tour');
    play.focus();
    frame = requestAnimationFrame(tick);
  }
  return { open };
})();
