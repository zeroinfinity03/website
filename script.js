// theme toggle
document.querySelector('.theme-toggle').addEventListener('click', function () {
  var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
});

// deterministic noise so the page looks the same on every load
function prng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

// divider: train and validation loss over training steps
(function () {
  var r = prng(11), train = '', val = '', x;
  for (x = 0; x <= 1200; x += 5) {
    var decay = Math.exp(-x / 230);
    var spike = 9 * Math.exp(-Math.pow((x - 540) / 9, 2));
    var t = 50 - 42 * decay + (r() - .5) * (2 + 7 * decay) - spike;
    var v = 47 - 37 * Math.exp(-x / 260) + (r() - .5) * 1.4 - Math.max(0, x - 900) * .012;
    train += (x ? ' L' : 'M') + x + ',' + t.toFixed(1);
    val += (x ? ' L' : 'M') + x + ',' + v.toFixed(1);
  }
  document.getElementById('lossTrain').setAttribute('d', train);
  document.getElementById('lossVal').setAttribute('d', val);
})();

// banner: points in an embedding space; a query (your pointer, or a drifting probe) retrieves its 5 nearest neighbours
(function () {
  var c = document.getElementById('space'), ctx = c.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r = prng(7), pts = [], t = 0, ptr = null, q = { x: .5, y: .5 }, K = 5;
  function gauss() { return (r() + r() + r() - 1.5) / 1.5; }
  var clusters = [[.16, .42, '--ink-faint'], [.38, .66, '--blue'], [.6, .34, '--accent'], [.84, .6, '--coral']];
  clusters.forEach(function (cl) { for (var i = 0; i < 20; i++) pts.push({ x: cl[0] + gauss() * .085, y: cl[1] + gauss() * .32, col: cl[2], ph: r() * 6.28, sp: .3 + r() * .5 }); });
  for (var i = 0; i < 14; i++) pts.push({ x: .06 + r() * .88, y: .1 + r() * .8, col: '--ink-faint', ph: r() * 6.28, sp: .3 + r() * .5 });
  c.parentElement.addEventListener('pointermove', function (e) { var b = c.getBoundingClientRect(); ptr = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height }; if (reduce) frame(); });
  c.parentElement.addEventListener('pointerleave', function () { ptr = null; });
  function size() { var d = window.devicePixelRatio || 1; c.width = c.clientWidth * d; c.height = c.clientHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function frame() {
    var w = c.clientWidth, h = c.clientHeight, accent = css('--accent'), faint = css('--ink-faint');
    var cols = {}; ['--ink-faint', '--blue', '--accent', '--coral'].forEach(function (k) { cols[k] = css(k); });
    ctx.clearRect(0, 0, w, h);
    var P = pts.map(function (p) { return { x: (p.x + Math.sin(t * p.sp + p.ph) * .006) * w, y: (p.y + Math.cos(t * p.sp * .8 + p.ph) * .03) * h, col: p.col }; });
    // faint graph edges between close points
    ctx.lineWidth = 1; ctx.strokeStyle = faint;
    for (var a = 0; a < P.length; a++) for (var b = a + 1; b < P.length; b++) {
      var dx = P[a].x - P[b].x, dy = P[a].y - P[b].y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 48) { ctx.globalAlpha = (1 - d / 48) * .28; ctx.beginPath(); ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[b].x, P[b].y); ctx.stroke(); }
    }
    // the query
    var target = ptr || { x: .5 + .4 * Math.sin(t * .21), y: .5 + .3 * Math.sin(t * .34 + 1) };
    q.x += (target.x - q.x) * (reduce ? 1 : .08); q.y += (target.y - q.y) * (reduce ? 1 : .08);
    var qx = q.x * w, qy = q.y * h;
    var near = P.map(function (p, i) { return { i: i, d: Math.hypot(p.x - qx, p.y - qy) }; }).sort(function (m, n) { return m.d - n.d; }).slice(0, K);
    var isNear = {}; near.forEach(function (n) { isNear[n.i] = true; });
    ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
    near.forEach(function (n) { ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(P[n.i].x, P[n.i].y); ctx.stroke(); });
    P.forEach(function (p, i) {
      ctx.globalAlpha = isNear[i] ? 1 : .7; ctx.fillStyle = cols[p.col];
      ctx.beginPath(); ctx.arc(p.x, p.y, isNear[i] ? 3.4 : 2, 0, 6.283); ctx.fill();
      if (isNear[i]) { ctx.globalAlpha = .9; ctx.strokeStyle = accent; ctx.beginPath(); ctx.arc(p.x, p.y, 6.5, 0, 6.283); ctx.stroke(); }
    });
    ctx.globalAlpha = .22; ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(qx, qy, 11, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(qx, qy, 4.2, 0, 6.283); ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(qx - 16, qy); ctx.lineTo(qx - 8, qy); ctx.moveTo(qx + 8, qy); ctx.lineTo(qx + 16, qy); ctx.moveTo(qx, qy - 16); ctx.lineTo(qx, qy - 8); ctx.moveTo(qx, qy + 8); ctx.lineTo(qx, qy + 16); ctx.stroke();
    t += 0.016;
    if (!reduce) requestAnimationFrame(frame);
  }
  size(); window.addEventListener('resize', function () { size(); if (reduce) frame(); });
  new MutationObserver(function () { if (reduce) frame(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  frame();
})();

// reveal on scroll
(function () {
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
})();
