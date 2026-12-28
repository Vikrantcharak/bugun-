/* ═══════════════════════════════════════════════════════════════════
   BICHOM — the living scenes

   You don't need to edit this file. It adds, on top of site.js:
     • the time of day at Bichom, on the first picture
     • embers, mist, petals and dust that drift over the pictures
     • the Lichini walk from the side, with a walker who moves as you scroll
     • the basket story, one picture for each part of the telling
     • the hearth and the plan of the house, that answer a tap
     • the word cards (the words are in settings.js)
     • the valley month by month
     • the visit planner, which writes the WhatsApp message
   Take this file away and the page still works; only these go.
   ═══════════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BICHOM; if (!B) return;
var $ = B.$, $$ = B.$$, el = B.el, SITE = B.SITE, reduce = B.reduce, IO = 'IntersectionObserver' in window;
var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
var spot = B.coords(SITE.mapPlace) || [27.311, 92.592];
function mix(a, b, t){ return a + (b - a) * t; }
function hex(a, b, t){
  function c(h, i){ return parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); }
  return 'rgb(' + [0, 1, 2].map(function(i){ return Math.round(mix(c(a, i), c(b, i), t)); }).join(',') + ')';
}
/* India time, wherever the phone is */
function ist(){ var d = new Date(Date.now() + 330 * 6e4); return {min: d.getUTCHours() * 60 + d.getUTCMinutes(), month: d.getUTCMonth()}; }

/* ── the time at Bichom, and the light on the first picture ── */
(function now(){
  var head = $('#home .ch__head'), sub = head && $('.sub', head); if (!sub) return;
  var chip = el('p', 'now'), dot = el('i'), text = el('span'); chip.appendChild(dot); chip.appendChild(text);
  sub.parentNode.insertBefore(chip, sub.nextSibling);
  var stage = $('.stage'), sky = null;
  if (stage){ sky = el('div', 'sky'); stage.appendChild(sky); }
  function tick(){
    var t = ist(), s = B.sunTimes(spot[0], spot[1], t.month), m = t.min, kind, say;
    if (m < s[0] - 75 || m > s[1] + 75){ kind = 'night'; say = 'night, first sun about ' + B.clock(s[0]); }
    else if (m < s[0]){ kind = 'dawn'; say = 'the sky is turning light'; }
    else if (m < s[0] + 60){ kind = 'dawn'; say = 'the sun is just up'; }
    else if (m < s[1] - 75){ kind = 'day'; say = 'sunset about ' + B.clock(s[1]); }
    else if (m <= s[1]){ kind = 'dusk'; say = 'the light is going'; }
    else { kind = 'dusk'; say = 'the sun has set'; }
    text.textContent = B.clock(m) + ' at ' + B.village + ' · ' + say;
    chip.setAttribute('data-kind', kind);
    if (sky) sky.setAttribute('data-kind', kind);
  }
  tick(); setInterval(tick, 30000);
  function part(id){ if (sky) sky.classList.toggle('on', id === 'home'); }
  part(B.part() || 'home');
  document.addEventListener('bichom:part', function(e){ part(e.detail); });
})();

/* ── what drifts in the air of each part ── */
(function air(){
  var stage = $('.stage'); if (!stage || reduce || !window.requestAnimationFrame) return;
  /* n: how many · v: speed up(−) or down(+) · x: sideways · r: size · c: colour · g: glow */
  var AIR = {
    home:         {n: 16, v: -.05, x: .16, r: [.8, 2.2], c: '255,246,222', a: .5},
    bird:         {n: 12, v: .22, x: -.18, r: [2, 4], c: '205,214,150', a: .55, leaf: 1},
    lichini:      {n: 9,  v: 0, x: .22, r: [60, 130], c: '236,240,236', a: .09},
    rhododendron: {n: 0},
    cave:         {n: 26, v: -.04, x: .05, r: [.6, 1.8], c: '255,240,205', a: .6},
    river:        {n: 24, v: -.16, x: .12, r: [.7, 2], c: '235,248,250', a: .55},
    bamboo:       {n: 12, v: .26, x: .16, r: [2.4, 5], c: '222,214,140', a: .5, leaf: 1},
    nettle:       {n: 34, v: .1, x: .14, r: [.7, 2.4], c: '238,240,226', a: .6},
    house:        {n: 34, v: -.62, x: .1, r: [.8, 2.4], c: '255,170,80', a: .95, ember: 1},
    story:        {n: 20, v: -.1, x: .04, r: [.8, 2.2], c: '255,225,160', a: .7},
    words:        {n: 8,  v: 0, x: .18, r: [60, 130], c: '240,242,236', a: .08},
    visit:        {n: 12, v: -.05, x: .14, r: [.8, 2], c: '255,244,214', a: .5}
  };
  var cv = el('canvas', 'air'), g = cv.getContext('2d'), W, H, bits = [], cfg = null, run = 0, last = 0;
  if (!g) return;
  stage.appendChild(cv);
  function size(){ var d = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  function born(b, fresh){
    b.x = Math.random() * W; b.y = fresh ? Math.random() * H : cfg.v < 0 ? H + 8 : cfg.v > 0 ? -8 : Math.random() * H;
    b.r = mix(cfg.r[0], cfg.r[1], Math.random()); b.p = Math.random() * 6.28; b.s = mix(.6, 1.4, Math.random()); b.life = 1;
    return b;
  }
  function set(id){
    cfg = AIR[id] && AIR[id].n ? AIR[id] : null; bits = [];
    if (cfg) for (var i = 0, n = Math.round(cfg.n * (W > 900 ? 1.5 : 1)); i < n; i++) bits.push(born({}, true));
    g.clearRect(0, 0, W, H); wake();
  }
  /* on a phone the paper covers everything while you read: rest then */
  function seen(){
    if (document.hidden || !cfg) return false;
    if (W > 820) return true;
    var sec = document.getElementById(B.part()), p = sec && $('.paper', sec); if (!p) return true;
    var r = p.getBoundingClientRect(); return r.top > 70 || r.bottom < H - 40;
  }
  function frame(t){
    run = 0; if (!seen()) return;
    run = requestAnimationFrame(frame);
    if (t - last < 30) return;                      /* 30 pictures a second is enough */
    var k = Math.min(3, (t - last) / 16.7); last = t;
    g.clearRect(0, 0, W, H);
    bits.forEach(function(b){
      b.p += .018 * k; b.y += cfg.v * b.s * k * 1.6; b.x += (cfg.x * b.s + Math.sin(b.p) * (cfg.ember ? .5 : .16)) * k;
      if (cfg.ember) b.life = Math.max(0, b.y / H);
      if (b.y < -10 || b.y > H + 10 || b.x > W + b.r + 10 || b.x < -b.r - 10){ born(b, cfg.v === 0); if (cfg.v === 0) b.x = -b.r; }
      var a = cfg.a * (.55 + .45 * Math.sin(b.p * 1.7)) * b.life;
      if (b.r > 20){
        var q = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); q.addColorStop(0, 'rgba(' + cfg.c + ',' + cfg.a + ')'); q.addColorStop(1, 'rgba(' + cfg.c + ',0)');
        g.fillStyle = q; g.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); return;
      }
      g.fillStyle = 'rgba(' + cfg.c + ',' + a.toFixed(3) + ')'; g.beginPath();
      if (cfg.leaf) g.ellipse(b.x, b.y, b.r * 1.5, b.r * .55 * Math.abs(Math.cos(b.p)) + .4, b.p, 0, 6.3);
      else g.arc(b.x, b.y, b.r, 0, 6.3);
      g.fill();
    });
  }
  function wake(){ if (!run && seen()){ last = performance.now(); run = requestAnimationFrame(frame); } }
  size(); addEventListener('resize', function(){ size(); });
  addEventListener('scroll', wake, {passive: true}); document.addEventListener('visibilitychange', wake);
  document.addEventListener('bichom:part', function(e){ set(e.detail); });
  set(B.part() || 'home');
})();

/* ── the Lichini walk from the side: metres above the sea, every 100 m, from the GPS track ── */
$$('[data-profile]').forEach(function(fig){
  var ALT = [805,802,800,798,797,794,791,788,781,777,774,772,771,773,778,786,793,798,802,800,793,784,778,774,774,775,776,779,783,787,792,798,805,810,814,817,823,829,843,869,902,935,966,997,1021,1041,1063,1083,1105,1130,1155,1179,1199,1219,1235,1249,1261,1269,1280,1297,1314,1328,1339,1353,1371,1392,1412,1431,1452,1475,1500,1521,1537,1554,1568,1586,1605,1620,1637,1655,1670];
  var W = 460, H = 270, L = 18, R = 18, T = 74, F = 40, n = ALT.length - 1;
  function X(i){ return L + (W - L - R) * i / n; }
  function Y(a){ return T + (H - T - F) * (1 - (a - 740) / (1700 - 740)); }
  var line = ALT.map(function(a, i){ return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(a).toFixed(1); }).join('');
  /* a few trees along the slope, small and out of the way */
  var trees = [41, 44, 48, 52, 55, 60, 64, 67, 71, 75].map(function(i, k){ var x = X(i) + 5, y = Y(ALT[i]) + 26 + (k % 3) * 9; return '<path d="M' + x + ' ' + y + 'l5-15 5 15z"/>'; }).join('');
  $('.profile__draw', fig).innerHTML =
    '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="The walk seen from the side. Bichom is at about 805 metres. The first 3.8 kilometres are almost level, beside the river. Then it climbs to Lichini, at about 1,670 metres, 8 kilometres from Bichom.">' +
    '<defs><linearGradient id="pfs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe6dc"/><stop offset="1" stop-color="#f6ead0"/></linearGradient><linearGradient id="pfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9160"/><stop offset="1" stop-color="#4f6333"/></linearGradient></defs>' +
    '<rect width="' + W + '" height="' + H + '" fill="url(#pfs)"/><path d="M0 190C60 120 120 150 180 110S300 60 360 80 430 40 460 34V270H0Z" fill="#b9c6b2" opacity=".6"/>' +
    '<path d="M0 ' + Y(805) + line.replace('M', 'L') + 'L' + W + ' ' + Y(1670) + 'V' + H + 'H0Z" fill="url(#pfg)"/><g fill="#37482a" opacity=".75">' + trees + '</g>' +
    '<path class="pf-water" d="M0 ' + (H - 30) + 'C40 ' + (H - 36) + ' 70 ' + (H - 24) + ' 110 ' + (H - 30) + 'S180 ' + (H - 36) + ' ' + X(38) + ' ' + (H - 29) + 'L' + (X(38) + 26) + ' ' + H + 'H0Z" fill="#8fb0b4"/>' +
    '<path d="' + line + '" fill="none" stroke="#f8f3ea" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>' +
    '<path class="pf-done" pathLength="1" d="' + line + '" fill="none" stroke="#a83f12" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<g font-family="Source Sans 3,sans-serif" font-size="13.5" font-weight="600" fill="#1e1710"><text x="' + L + '" y="' + (Y(805) - 14) + '" class="pf-a">Bichom</text><text x="' + (W - R - 26) + '" y="' + (Y(1670) - 8) + '" text-anchor="end">Lichini</text>' +
    '<path d="M' + X(38) + ' ' + (Y(843) + 7) + 'v22" stroke="#f8f3ea" stroke-width="2"/><text x="' + (X(38) + 7) + '" y="' + (Y(843) + 30) + '" fill="#f8f3ea" font-size="12.5">the vehicle road starts</text><text x="' + L + '" y="' + (H - 9) + '" fill="#24383c" font-size="12.5">beside the river</text></g>' +
    '<g class="pf-walker"><circle r="15" fill="#a83f12" opacity=".16"/><g fill="none" stroke="#1e1710" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M0-14L1-6"/><path class="leg" d="M1-6L-4 0"/><path class="leg b" d="M1-6L6 0"/><path d="M0-12L5-9L8 0" stroke-width="1.6"/></g><circle cx="0" cy="-18" r="3.2" fill="#1e1710"/><path d="M-1-14.5C-6-14-6-8-2-7.4Z" fill="#a83f12"/></g></svg>' +
    '<p class="profile__say" aria-hidden="true"><b></b><span></span></p>';
  fig.hidden = false;
  var walker = $('.pf-walker', fig), done = $('.pf-done', fig), big = $('.profile__say b', fig), small = $('.profile__say span', fig), was = -1;
  function put(t){
    t = Math.max(0, Math.min(1, t)); if (Math.abs(t - was) < .0015) return; was = t;
    var f = t * n, i = Math.min(n - 1, Math.floor(f)), a = mix(ALT[i], ALT[i + 1], f - i);
    walker.setAttribute('transform', 'translate(' + mix(X(i), X(i + 1), f - i).toFixed(1) + ' ' + (Y(a) - 2).toFixed(1) + ')');
    done.style.strokeDasharray = t + ' 1.2';
    big.textContent = (f / 10).toFixed(1) + ' km'; small.textContent = String(Math.round(a / 5) * 5).replace(/(\d)(\d{3})$/, '$1,$2') + ' m above the sea';
  }
  if (reduce){ put(1); return; }
  var live = false;
  function onScroll(){ if (!live) return; var r = fig.getBoundingClientRect(), h = innerHeight; put((h * .82 - r.top) / (h * .62)); }
  if (IO) new IntersectionObserver(function(es){ live = es[0].isIntersecting; walker.classList.toggle('go', live); onScroll(); }).observe(fig); else live = true;
  addEventListener('scroll', onScroll, {passive: true}); put(0);
});

/* ── the basket story: the picture follows the words ── */
$$('[data-tale]').forEach(function(tale){
  var scenes = $$('.sc', tale), dots = $$('.tale__dots li', tale), steps = $$('.tale__step', tale), at = -1;
  function show(i){
    if (i === at) return; at = i;
    scenes.forEach(function(s, k){ s.classList.toggle('on', k === i); });
    dots.forEach(function(d, k){ d.classList.toggle('on', k === i); });
    steps.forEach(function(s, k){ s.classList.toggle('on', k === i); });
  }
  show(0);
  if (!IO) return;
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) show(+e.target.getAttribute('data-i')); }); }, {rootMargin: '-68% 0px -30% 0px'});
  steps.forEach(function(s){ io.observe(s); });
  new IntersectionObserver(function(es){ tale.classList.toggle('live', es[0].isIntersecting); }).observe(tale);
});

/* ── the hearth and the plan: tap a part to read its name ── */
$$('[data-hearth]').forEach(function(box){
  var hots = $$('.hot', box), say = $('.hearth__say', box);
  function pick(h){
    hots.forEach(function(x){ x.classList.toggle('on', x === h); x.setAttribute('aria-pressed', String(x === h)); });
    $('b', say).textContent = h.getAttribute('data-w'); $('span', say).textContent = h.getAttribute('data-m');
    say.classList.remove('new'); void say.offsetWidth; say.classList.add('new');
  }
  hots.forEach(function(h){
    h.setAttribute('aria-label', h.getAttribute('data-w') + ': ' + h.getAttribute('data-m'));
    h.addEventListener('click', function(){ pick(h); });
    h.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(h); } });
    if (h.getAttribute('data-w') === $('b', say).textContent) h.classList.add('on');
  });
});

/* ── the words: a card turns over ── */
$$('[data-words]').forEach(function(grid){
  var words = (Array.isArray(SITE.words) ? SITE.words : []).filter(function(w){ return w && B.filled(w.bugun) && B.filled(w.english); });
  words.forEach(function(w){
    var li = el('li'), b = el('button', 'card'); b.type = 'button';
    var a = el('span', 'card__a', w.bugun.trim()), c = el('span', 'card__b', w.english.trim());
    b.appendChild(a); b.appendChild(c); b.setAttribute('aria-expanded', 'false'); c.setAttribute('aria-hidden', 'true');
    var sound;
    b.addEventListener('click', function(){
      var open = b.classList.toggle('turned');
      b.setAttribute('aria-expanded', String(open)); c.setAttribute('aria-hidden', String(!open));
      if (open && B.filled(w.say)){ sound = sound || new Audio('audio/' + w.say.trim() + '.mp3'); sound.currentTime = 0; var p = sound.play(); if (p && p.catch) p.catch(function(){}); }
    });
    li.appendChild(b); grid.appendChild(li);
  });
});

/* ── the valley, month by month ── */
$$('[data-almanac]').forEach(function(box){
  var WHAT = [
    'Bird guides take groups.',
    'Bird guides take groups.',
    'The rhododendrons begin to flower.',
    'Rhododendrons in flower. One of the two easiest months to find the bird.',
    'The last rhododendrons, and an easy month for the bird.',
    'The rains. The new nettle stems are ready to cut.',
    'The rains. The nettle is cut, while the stem is green.',
    'The last of the rains, and the end of the nettle cutting.',
    'Pham Kho Sowai, from the 10th to the 12th. Khow lut, the fish harvest, at the end of summer.',
    'Bird guides begin to take groups again.',
    'Bird guides take groups.',
    'The shortest days. Bird guides take groups.'
  ];
  var FLOWER = [0,0,.6,1,.55,0,0,0,0,0,0,0], RAIN = [0,0,0,0,.12,.9,1,.8,.25,0,0,0], GREEN = [.15,.2,.45,.7,.85,1,1,1,.85,.55,.3,.18];
  function flowers(){ var o = ''; [[56,196],[74,204],[92,192],[118,206],[306,186],[326,198],[346,184],[364,198],[288,200],[40,210]].forEach(function(p){ o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.5"/><circle cx="' + (p[0] + 7) + '" cy="' + (p[1] + 4) + '" r="4"/>'; }); return o; }
  function rain(){ var o = ''; for (var i = 0; i < 34; i++) o += '<path d="M' + ((i * 47) % 420) + ' ' + ((i * 83) % 230 - 20) + 'l-4 15"/>'; return o; }
  $('.almanac__scene', box).innerHTML =
    '<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="alm" x1="0" y1="0" x2="0" y2="1"><stop class="al-s1" offset="0"/><stop class="al-s2" offset="1"/></linearGradient><radialGradient id="alg"><stop offset="0" stop-color="#ffeec2" stop-opacity=".9"/><stop offset="1" stop-color="#ffeec2" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="230" fill="url(#alm)"/><g class="al-sun"><circle r="52" fill="url(#alg)"/><circle r="13" fill="#fff3cf"/></g>' +
    '<path class="al-h1" d="M0 132C50 92 96 118 150 82S250 52 300 84 370 74 400 92V230H0Z"/><path class="al-h2" d="M0 164C60 128 120 156 190 124S320 112 400 148V230H0Z"/><path class="al-h3" d="M0 196C70 172 140 190 220 170S340 168 400 184V230H0Z"/>' +
    '<g class="al-homes" fill="#4a382a"><path d="M184 176v-10l9-7 9 7v10zM206 173v-10l9-7 9 7v10zM228 172v-10l9-7 9 7v10zM196 186v-10l9-7 9 7v10z"/></g>' +
    '<path class="al-river" d="M-10 214C60 200 130 220 210 206S330 200 410 212V240H-10Z"/><path class="al-shine" d="M8 222C70 212 140 228 220 216S330 212 396 222" fill="none" stroke="#f3f8f7" stroke-width="2" stroke-dasharray="22 20" stroke-linecap="round"/>' +
    '<g class="al-tree"><path d="M56 212v-24M326 206v-22" stroke="#4a382a" stroke-width="4"/><path class="al-leaf" d="M30 204C26 186 44 178 58 180S92 188 96 202 40 216 30 204ZM296 200C290 184 308 176 326 176S366 184 364 196 306 212 296 200Z"/></g>' +
    '<g class="al-red" fill="#c22a20">' + flowers() + '</g>' +
    '<g class="al-birds" fill="none" stroke="#2c2620" stroke-width="1.8" stroke-linecap="round"><path d="M250 58q5-6 9 0 5-6 9 0"/><path d="M276 72q4-5 7 0 4-5 7 0"/><path d="M238 78q4-5 7 0 4-5 7 0"/></g>' +
    '<g class="al-feast"><path d="M176 148C196 158 232 158 254 146" fill="none" stroke="#4a382a" stroke-width="1.4"/><path d="M182 151l7 2-5 9zM198 154l8 1-5 9zM215 155l8 0-4 9zM232 153l8-2-3 10z" fill="#a83f12"/></g>' +
    '<g class="al-rain" stroke="#eaf1f3" stroke-width="1.5" stroke-linecap="round">' + rain() + '</g></svg><p class="almanac__say" aria-live="polite"><b></b><span></span></p>';
  box.hidden = false;
  var q = function(c){ return $('.' + c, box); }, range = $('input', box), play = $('.almanac__play', box), timer = 0, touched = false;
  function paint(m){
    var i = m - 1, s = B.sunTimes(spot[0], spot[1], i), long = (s[1] - s[0] - 620) / 220, r = RAIN[i], g = GREEN[i];
    q('al-s1').style.stopColor = hex('#7fa6bd', '#6f7f88', r); q('al-s2').style.stopColor = hex('#f7e3bd', '#c3cac6', r);
    q('al-h1').style.fill = hex('#a9ab92', '#7f9a84', g); q('al-h2').style.fill = hex('#8f8c60', '#5c7c50', g); q('al-h3').style.fill = hex('#7b7746', '#48663a', g); q('al-leaf').style.fill = hex('#7d8050', '#3f6135', g);
    q('al-sun').style.transform = 'translate(300px,' + (72 - long * 34).toFixed(0) + 'px)'; q('al-sun').style.opacity = 1 - r * .85;
    q('al-river').style.fill = hex('#8fb3b8', '#8d9a86', r); q('al-river').style.transform = 'translateY(' + (-7 * r).toFixed(1) + 'px)';
    q('al-red').style.opacity = FLOWER[i]; q('al-rain').style.opacity = r > .2 ? r * .8 : 0; q('al-feast').style.opacity = m === 9 ? 1 : 0; q('al-birds').style.opacity = r > .5 ? 0 : 1;
    $('.almanac__say b', box).textContent = MONTHS[i];
    $('.almanac__say span', box).textContent = WHAT[i] + ' Sun up ' + B.clock(s[0]) + ', down ' + B.clock(s[1]) + '.';
    range.value = m; range.setAttribute('aria-valuetext', MONTHS[i]); range.style.setProperty('--at', ((m - 1) / 11 * 100) + '%');
  }
  function stop(){ clearInterval(timer); timer = 0; play.textContent = '▶'; play.setAttribute('aria-label', 'Play the year'); }
  function start(){ if (timer) return; play.textContent = '❚❚'; play.setAttribute('aria-label', 'Stop'); timer = setInterval(function(){ paint(+range.value % 12 + 1); }, 2600); }
  range.addEventListener('input', function(){ touched = true; stop(); paint(+range.value); });
  play.addEventListener('click', function(){ touched = true; if (timer) stop(); else start(); });
  paint(ist().month + 1); stop();
  if (!reduce && IO) new IntersectionObserver(function(es){
    box.classList.toggle('live', es[0].isIntersecting);
    if (!es[0].isIntersecting) stop(); else if (!touched) start();
  }, {threshold: .5}).observe(box);
});

/* ── the planner: it writes the message, the visitor sends it from their own phone ── */
$$('[data-planner]').forEach(function(form){
  if (!B.wa) return;
  var ASK = [['bird', 'a bird guide'], ['lichini', 'the walk to Lichini'], ['rhododendron', 'the rhododendron walk'], ['cave', 'the cave, with a guide'], ['river', 'the river'], ['nettle', 'nettle cloth'], ['bamboo', 'bamboo'], ['house', 'a meal in a Bugun house'], ['story', 'the stories']];
  var chips = $('.chips', form), out = $('output', form), bubble = $('.bubble', form), send = $('[data-planned]'), from = form.elements.from, to = form.elements.to, people = 2;
  ASK.forEach(function(a){
    var sec = document.getElementById(a[0]); if (!sec || sec.hidden) return;
    var b = el('button', 'chip', a[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function(){ b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); write(); });
    chips.appendChild(b);
  });
  function iso(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nice(v){ var p = v.split('-'); return p.length === 3 ? +p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0] : ''; }
  from.min = to.min = iso(new Date());
  function write(){
    to.min = from.value || from.min; if (to.value && from.value && to.value < from.value) to.value = '';
    var picked = $$('.chip[aria-pressed=true]', chips).map(function(b){ return b.textContent; });
    var dates = from.value ? nice(from.value) + (to.value ? ' to ' + nice(to.value) : '') : 'not fixed yet';
    var text = 'Hello, I would like to visit ' + B.village + '.\nDates: ' + dates + '\nPeople: ' + people + (picked.length ? '\nWe would like: ' + picked.join(', ') : '');
    bubble.textContent = text; out.textContent = people;
    if (send) send.href = 'https://wa.me/' + B.wa + '?text=' + encodeURIComponent(text);
  }
  $$('[data-step]', form).forEach(function(b){ b.addEventListener('click', function(){ people = Math.max(1, Math.min(20, people + +b.getAttribute('data-step'))); write(); }); });
  form.addEventListener('input', write); form.addEventListener('submit', function(e){ e.preventDefault(); });
  form.hidden = false; write();
});

/* ── small drawings that start when they are reached ── */
(function(){
  var things = $$('.villages, .hamlets, .twelve, .stems, .leaves, .wares, .wordgrid');
  if (reduce || !IO){ things.forEach(function(t){ t.classList.add('go'); }); return; }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('go'); io.unobserve(e.target); } }); }, {threshold: .25, rootMargin: '0px 0px -8% 0px'});
  things.forEach(function(t){ io.observe(t); });
})();
})();
