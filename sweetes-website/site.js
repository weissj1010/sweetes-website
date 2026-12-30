(function () {
  var s = SEASONS[ACTIVE_SEASON] || SEASONS.everyday;
  var root = document.documentElement.style;
  Object.keys(s.colors).forEach(function (k) { root.setProperty('--' + k, s.colors[k]); });

  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function pic(p) { return s.photos ? p.replace('images/products/', s.photos) : p; }

  var closed = Date.now() < Date.parse(ORDERS_OPEN_AT);
  $('banner').textContent = closed ? 'Online ordering opens ' + ORDERS_OPEN_TEXT + '. Take a look around until then.' : s.banner;
  $('hero-eyebrow').textContent = s.hero.eyebrow;
  $('hero-italic').textContent = s.hero.titleItalic;
  $('hero-title').textContent = s.hero.title;
  $('hero-text').textContent = s.hero.text;
  $('hero-button').textContent = s.hero.button;
  if ($('hero-image')) $('hero-image').src = s.hero.image;
  $('hero-image').alt = s.hero.imageAlt;
  if (s.storyImage) $('story-image').src = s.storyImage;

  if (s.photos) document.querySelectorAll('img[src^="images/products/"]').forEach(function (i) { i.src = pic(i.getAttribute('src')); i.classList.add('clean'); });

  if (s.featured) {
    $('season').hidden = false;
    $('feat-eyebrow').textContent = s.featured.eyebrow;
    $('feat-title').textContent = s.featured.title;
    $('feat-text').textContent = s.featured.text;
    $('feat-grid').innerHTML = s.featured.items.map(function (i) {
      return '<article class="card"><div class="photo' + (s.squareCards ? '' : ' tall') + '"><img' + (s.photos ? ' class="clean"' : '') + ' src="' + esc(pic(i.image)) + '" alt="' + esc(i.name) + '" loading="lazy"></div>' +
        '<h3>' + esc(i.name) + '</h3><p class="note">' + esc(i.note) + '</p><p class="price">' + esc(i.price) + '</p></article>';
    }).join('');
    $('nav-season').textContent = s.navLabel || 'Seasonal';
  } else {
    $('nav-season').remove();
  }

  if (s.giftSets) {
    $('giftsets').hidden = false;
    $('gift-eyebrow').textContent = s.giftSets.eyebrow;
    $('gift-title').textContent = s.giftSets.title;
    $('gift-text').textContent = s.giftSets.text;
    $('gift-list').innerHTML = s.giftSets.items.map(function (i) {
      return '<li><span class="n">' + esc(i.name) + '</span><span class="p">' + esc(i.price) + '</span><span class="d">' + esc(i.note) + '</span></li>';
    }).join('');
  }

  document.querySelectorAll('.order-link').forEach(function (a) { a.href = ORDER_URL; if (/^https?:/.test(ORDER_URL)) { a.target = '_blank'; a.rel = 'noopener'; } });
  /* before ordering opens, every order button just shows the menu */
  if (closed) {
    document.querySelectorAll('.btn.order-link').forEach(function (a) { a.textContent = a.classList.contains('btn-small') ? 'Menu' : 'See the menu'; });
    document.querySelectorAll('.foot .order-link').forEach(function (a) { a.textContent = 'See the menu'; a.parentNode.lastChild.textContent = 'Ordering opens ' + ORDERS_OPEN_TEXT; });
    var dup = document.querySelector('.hero-actions .text-link'); if (dup) dup.textContent = 'See the favorites';
  }
  $('year').textContent = new Date().getFullYear();

  /* gentle snowfall in the hero */
  var c = $('snow');
  if (!s.snow || !c.getContext || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { c.remove(); return; }
  var ctx = c.getContext('2d'), flakes = [], w, h, dpr = window.devicePixelRatio || 1;
  function size() { w = c.offsetWidth; h = c.offsetHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); window.addEventListener('resize', size);
  var count = Math.round(s.falling === 'hearts' ? Math.min(34, w / 26) : Math.min(70, w / 16));
  for (var i = 0; i < count; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.4, v: .25 + Math.random() * .6, d: Math.random() * 6.28 });
  (function tick() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = s.colors.gold;
    flakes.forEach(function (f) {
      f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .3;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      if (s.falling === 'hearts') {
        var z = f.r * 2.6; ctx.globalAlpha = .3; ctx.fillStyle = s.colors.accent; ctx.beginPath(); ctx.moveTo(f.x, f.y + z);
        ctx.bezierCurveTo(f.x - z * 1.7, f.y - z * .1, f.x - z * .8, f.y - z * 1.2, f.x, f.y - z * .35);
        ctx.bezierCurveTo(f.x + z * .8, f.y - z * 1.2, f.x + z * 1.7, f.y - z * .1, f.x, f.y + z); ctx.fill();
      } else { ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill(); }
    });
    requestAnimationFrame(tick);
  })();
})();
