/* The 3D flight between two events: a road through time, with the drawings popping up beside it.
   Plain CSS 3D, no library. The eye sits at distance 0 and looks down the road.
   All lengths are multiples of the stage height, so it looks the same on every screen. */
const FLIGHT = (() => {
  const LENS = 2, HORIZON = .6, EYE = .37;      // focal length, horizon line (from the top), eye height
  const FOCUS = 2.15, FAR = 9, ROAD_END = 40;   // where an event is "reached", where it first shows, how far the road runs
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smooth = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t);
  const spring = t => (t = clamp(t, 0, 1) - 1, 1 + 2.4 * t * t * t + 1.4 * t * t);
  const mix = (a, b, f) => a + (b - a) * f;

  /* stops: events in travel order. bands: [{ year, color }].
     onMove({ i, at, next, key, year }): i is the event now in view (-1 on an empty stretch), at is the one just reached (or -1),
     next is the one ahead, key and year are the date on the road here.
     onEnd(arrived). Returns a function that stops the flight. */
  function start(el, stops, { bands, label, hop, onMove, onEnd }) {
    const H = el.clientHeight, W = el.clientWidth, last = stops.length - 1;
    const side = clamp(.25 * W / H * FOCUS / LENS, .52, 1.25), half = clamp(side - .5, .28, .5);
    const begin = -Math.max(FOCUS, (side + .54) * LENS * 2 * H / W);     // far enough back to see all of the first drawing

    // Longer gaps are longer stretches of road, but not in proportion: that would leave nothing to see.
    const gaps = stops.slice(1).map((e, i) => Math.abs(e.key - stops[i].key)), widest = Math.max(...gaps, 1e-9);
    const at = [0];
    for (const g of gaps) at.push(at[at.length - 1] + 2.7 + 13 * Math.sqrt(g / widest));
    const seg = s => { let j = 0; while (j < last - 1 && s >= at[j + 1]) j++; return j; };
    const along = (s, field) => { const j = seg(s); return mix(stops[j][field], stops[j + 1][field], clamp((s - at[j]) / (at[j + 1] - at[j]), 0, 1)); };

    // The road is the ruler laid flat: each stretch has the colour of its age.
    const cuts = [];
    gaps.forEach((_, j) => bands.forEach(b => {
      const f = (b.year - stops[j].year) / (stops[j + 1].year - stops[j].year);
      if (f > 0 && f < 1) cuts.push(mix(at[j], at[j + 1], f));
    }));
    const ends = [begin - 1, ...cuts.sort((a, b) => a - b), at[last] + ROAD_END];
    const roads = ends.slice(1).map((to, i) => ({ from: ends[i], to, color: bands.findLast(b => b.year <= along((Math.max(0, ends[i]) + Math.min(at[last], to)) / 2, 'year'))?.color || bands[0].color }));

    const px = v => (v * H).toFixed(1) + 'px';
    const flat = (cls, w, style = '') => `<i class="${cls}" style="width:${px(w)};${style}"></i>`;
    const MARKS = 14, GAP = .8, STONES = 34, SPREAD = .27;
    const chance = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };   // same stone, same place
    el.innerHTML = `<div class="fly" style="--hz:${HORIZON * 100}%;perspective:${px(LENS)}">
      <div class="lands"></div>
      <div class="eye">${flat('stone', .16).repeat(STONES)}${roads.map(r => flat('road', half * 2, `background:${r.color}`)).join('')}${flat('dash', .05).repeat(MARKS)}</div>
      <div class="eye">${flat('post', .035, `height:${px(.13)};margin-top:${px(-.13)}`).repeat(MARKS * 2)}${stops.map(e => `<div class="pop"><i class="shade" style="width:${px(.8)};height:${px(.26)}"></i>${ART.cut(e, `width:${px(1)};height:${px(.8)};margin:${px(-.775)} 0 0 ${px(-.5)}`)}</div>`).join('')}</div>
      <span class="tag"></span></div>`;
    const fly = el.firstElementChild, all = s => [...fly.querySelectorAll(s)];
    const eyes = all('.eye'), roadEls = all('.road'), dashes = all('.dash'), stones = all('.stone'), posts = all('.post'), pops = all('.pop'), tag = fly.querySelector('.tag'), lands = fly.querySelector('.lands');

    // Look around by moving the pointer or a finger over the scene.
    let look = 0, turn = 0;
    const steer = e => { const r = el.getBoundingClientRect(); look = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); };
    const rest = () => { look = 0; };
    el.addEventListener('pointermove', steer); el.addEventListener('pointerleave', rest);

    let scenery = null, shown;
    function show(i, bandKey) {
      const id = i < 0 ? 'age' + bandKey : i;
      if (id === shown) return;
      shown = id;
      tag.innerHTML = label(i, bandKey);
      if (i < 0) return;
      const land = ART.land(stops[i]);
      if (land.key === scenery) return;
      scenery = land.key;
      lands.insertAdjacentHTML('beforeend', land.html);
      if (lands.children.length === 1) lands.firstChild.style.animation = 'none';
      while (lands.children.length > 2) lands.firstChild.remove();
    }

    const lay = (node, x, from, to) => {        // lay a strip on the ground, from one distance to another
      node.hidden = to <= .08;
      if (!node.hidden) { from = Math.max(.08, from); node.style.transform = `translate3d(${px(x)},${px(EYE)},${px(-from)}) rotateX(-90deg) scaleY(${((to - from) * H / 100).toFixed(4)})`; }
    };
    const goal = at[last] - FOCUS;
    const speed = c => {
      const s = c + FOCUS, j = seg(s), near = Math.min(Math.abs(s - at[j]), Math.abs(at[j + 1] - s));
      return Math.min(1.5 + 9 * smooth((near - .5) / 5), (goal - c) * 2.2 + .1);
    };
    // Work out how long the trip would take, and hurry a little if it's over half a minute.
    let time = 0;
    for (let c = begin; c < goal - .005 && time < 200; time += 1 / 60) c += speed(c) / 60;
    const pace = Math.max(1, time / 28);

    function draw(c, t) {
      turn += ((look * 8 + Math.sin(t * .6) * .9) - turn) * .06;
      for (const e of eyes) e.style.transform = `translateZ(${px(LENS)}) rotateY(${turn.toFixed(3)}deg) translateX(${px(-turn * .012)})`;
      lands.style.transform = `translateX(${px(-Math.tan(turn * Math.PI / 180) * LENS)})`;
      roads.forEach((r, i) => lay(roadEls[i], -half, r.from - c, Math.min(ROAD_END, r.to - c)));
      const first = Math.ceil(c / GAP) * GAP - c;
      dashes.forEach((d, i) => lay(d, -.025, first + i * GAP, first + i * GAP + .35));
      const n0 = Math.ceil(c / SPREAD);
      stones.forEach((d, i) => { const n = n0 + i, r = chance(n), z = n * SPREAD - c; lay(d, (n % 2 ? 1 : -1) * (half + .25 + r * 3.4) - .08, z, z + .1 + r * .12); });
      posts.forEach((p, i) => { const z = first + (i >> 1) * GAP + .1; p.style.transform = `translate3d(${px((i % 2 ? 1 : -1) * (half + .06) - .0175)},${px(EYE)},${px(-z)})`; });
      pops.forEach((p, i) => {
        const z = at[i] - c, on = z > .3 && z < FAR;
        p.hidden = !on;
        if (!on) return;
        const s = i === last ? 0 : i % 2 ? 1 : -1;
        p.style.transform = `translate3d(${px(s * side)},${px(EYE)},${px(-z)}) rotateY(${-s * 16}deg)`;
        for (const n of p.children) n.style.opacity = Math.min(1, (FAR - z) / .8, (z - .3) / .5).toFixed(3);
        p.lastElementChild.style.transform = `rotateX(${(88 * (1 - spring((6.4 - z) / 1.7))).toFixed(2)}deg)`;
      });
    }

    let c = begin, t = 0, before = 0, rested = 0, frame;
    function tick(ms) {
      const dt = before ? Math.min(.05, (ms - before) / 1000) : 0;
      before = ms; t += dt;
      if (t > .9) c = Math.min(goal, c + speed(c) * pace * smooth((t - .9) / 1.2 + .15) * dt);
      draw(c, t);
      const s = c + FOCUS, j = seg(s), arrived = goal - c < .006;
      const i = arrived ? last : s - at[j] < .7 ? j : at[j + 1] - s < 3.4 ? j + 1 : -1;
      const reached = arrived ? last : s - at[j] < .3 ? j : at[j + 1] - s < .15 ? j + 1 : -1;
      const year = along(s, 'year');
      show(i, bands.findLastIndex(b => b.year <= year));
      onMove({ i, at: reached, next: j + 1, year, key: along(s, 'key') });
      if (arrived) {
        if (!rested && hop) pops[last].classList.add('jump');
        rested += dt || .001;
        if (rested > 2) return onEnd(true);
      }
      frame = requestAnimationFrame(tick);
    }
    show(0);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', steer); el.removeEventListener('pointerleave', rest);
      el.innerHTML = '';
    };
  }
  return { start };
})();
