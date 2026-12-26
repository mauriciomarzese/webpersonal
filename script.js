// Poné tu número con código de país. Se limpian solos el "+", los espacios y los guiones.
// Formato Argentina celular: 549 + código de área + número. Ej.: "5493834464529"
var WHATSAPP_NUMBER = "5493834464529";

// Cloudflare Turnstile (verificación anti robots en los formularios). Clave PÚBLICA del sitio.
// Vacía = sin verificación. La clave SECRETA va solo en api/config.php del servidor.
var TURNSTILE_SITEKEY = "0x4AAAAAAG3xTN-EWp9I0-8Q";
(function () {
  if (!TURNSTILE_SITEKEY) return;
  var forms = document.querySelectorAll('form[action^="/api/"]');
  if (!forms.length) return;
  forms.forEach(function (f) {
    var d = document.createElement('div');
    d.className = 'cf-turnstile';
    d.setAttribute('data-sitekey', TURNSTILE_SITEKEY);
    d.setAttribute('data-language', 'es');
    d.setAttribute('data-theme', 'light');
    d.setAttribute('data-size', 'flexible');
    d.style.margin = '6px 0 14px';
    var btn = f.querySelector('button[type=submit], .kfoot');
    f.insertBefore(d, btn ? (btn.closest('.kfoot') || btn) : null);
  });
  var s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  s.async = true; s.defer = true;
  document.head.appendChild(s);
})();

// Píxel de Meta (dataset "Mauricio Marzese"). Para cambiarlo, reemplazá el número.
// Solo se carga si la persona acepta las cookies de publicidad.
var META_PIXEL_ID = "1110218368419584";
function mmLoadPixel() {
  (function (f, b, e, v, n, t, s) {
    if (!META_PIXEL_ID || f.fbq) return;
    n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = true; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    fbq('init', META_PIXEL_ID);
    fbq('track', 'PageView');
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
}

// Aviso de cookies: guarda la elección 12 meses y actualiza Google y Meta.
(function () {
  var KEY = 'mm_consent', MAX = 365 * 24 * 3600 * 1000;
  function read() {
    try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && c.v === 1 && Date.now() - c.t < MAX) return c; } catch (e) {}
    return null;
  }
  function apply(c) {
    var a = c.a ? 'granted' : 'denied', m = c.m ? 'granted' : 'denied';
    if (window.gtag) gtag('consent', 'update', { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m });
    if (c.m) mmLoadPixel();
  }
  function save(a, m) {
    var c = { v: 1, a: !!a, m: !!m, t: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    apply(c); close();
    if (window.dataLayer) dataLayer.push({ event: 'consent_update', analytics: c.a, marketing: c.m });
  }
  var box;
  function close() { if (box) { box.classList.remove('show'); setTimeout(function () { if (box) { box.remove(); box = null; } }, 250); } }
  function open(detail) {
    if (box) box.remove();
    var c = read() || { a: false, m: false };
    box = document.createElement('div');
    box.className = 'cookie-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML =
      '<p class="cookie-t">Usamos cookies</p>' +
      '<p class="cookie-d">Usamos cookies propias y de terceros para medir las visitas y mostrar nuestros anuncios. Podés aceptarlas, rechazarlas o elegir cuáles usar. Más información en la <a href="/politica-de-cookies/">política de cookies</a>.</p>' +
      '<div class="cookie-opts"' + (detail ? '' : ' hidden') + '>' +
        '<label><input type="checkbox" checked disabled><span><b>Necesarias</b>Recuerdan tu elección. Siempre activas.</span></label>' +
        '<label><input type="checkbox" id="ckA"' + (c.a ? ' checked' : '') + '><span><b>Análisis</b>Google Analytics, para saber qué páginas se usan.</span></label>' +
        '<label><input type="checkbox" id="ckM"' + (c.m ? ' checked' : '') + '><span><b>Publicidad</b>Píxel de Meta, para medir y mostrar nuestros anuncios.</span></label>' +
      '</div>' +
      '<div class="cookie-btns">' +
        '<button type="button" class="ck-b ck-cfg">' + (detail ? 'Guardar elección' : 'Configurar') + '</button>' +
        '<button type="button" class="ck-b ck-no">Rechazar</button>' +
        '<button type="button" class="ck-b ck-yes">Aceptar todas</button>' +
      '</div>';
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('show'); });
    var opts = box.querySelector('.cookie-opts'), cfg = box.querySelector('.ck-cfg');
    cfg.addEventListener('click', function () {
      if (opts.hidden) { opts.hidden = false; cfg.textContent = 'Guardar elección'; return; }
      save(box.querySelector('#ckA').checked, box.querySelector('#ckM').checked);
    });
    box.querySelector('.ck-no').addEventListener('click', function () { save(false, false); });
    box.querySelector('.ck-yes').addEventListener('click', function () { save(true, true); });
  }
  var saved = read();
  if (saved) apply(saved); else open(false);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cookie-open');
    if (b) { e.preventDefault(); open(true); }
  });
})();

(function () {
  // Botones de WhatsApp
  var num = String(WHATSAPP_NUMBER).replace(/\D/g, '');
  document.querySelectorAll('.wa').forEach(function (el) {
    var msg = encodeURIComponent(el.getAttribute('data-msg') || '');
    var base = num ? 'https://wa.me/' + num : 'https://wa.me/';
    el.setAttribute('href', base + '?text=' + msg);
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });
})();

// Conversiones: "Lead" al enviar el formulario y "Contact" al tocar WhatsApp o el mail.
// Meta solo recibe el evento si la persona aceptó las cookies de publicidad (si no, el píxel no está cargado).
// Google Analytics respeta el modo de consentimiento.
function mmTrack(metaEvent, gaEvent, params) {
  try { if (window.fbq) fbq('track', metaEvent, params || {}); } catch (e) {}
  try { if (window.gtag) gtag('event', gaEvent, params || {}); } catch (e) {}
}
(function () {
  // Formulario de contacto enviado bien: /contacto/?ok=1
  var q = new URLSearchParams(location.search);
  if (/^\/contacto\/?$/.test(location.pathname) && q.get('ok')) {
    mmTrack('Lead', 'generate_lead', { method: 'formulario' });
    // Saca el ?ok de la dirección para que recargar no cuente otra consulta
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
  }
  // Clics en WhatsApp o mail (en cualquier página)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me|api\.whatsapp\.com/.test(h)) mmTrack('Contact', 'whatsapp_click', { method: 'whatsapp' });
    else if (/^mailto:/i.test(h)) mmTrack('Contact', 'mail_click', { method: 'mail' });
    // Solo en Google Analytics (no son contactos todavía): botón hacia Contacto y clics en proyectos
    else if (window.gtag && /^\/contacto\/?(#.*)?$/.test(h)) { try { gtag('event', 'contact_button_click', { link_url: h, page: location.pathname }); } catch (x) {} }
    else if (window.gtag && /^\/casos-de-exito\/[^\/]+\/$/.test(h)) { try { gtag('event', 'select_content', { content_type: 'proyecto', item_id: h.split('/')[2] }); } catch (x) {} }
  });
})();

// Menú acordeón (celular y tablet)
(function () {
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('menu');
  if (!toggle || !menu) return;
  var mq = window.matchMedia('(max-width:1100px)');

  function set(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  toggle.addEventListener('click', function () { set(!menu.classList.contains('open')); });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { set(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) set(false);
  });
  function sync() { if (!mq.matches) menu.classList.remove('open'); set(menu.classList.contains('open')); }
  if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);
  sync();
})();

// Submenú de servicios
(function () {
  document.querySelectorAll('.has-sub').forEach(function (li) {
    var b = li.querySelector('.sub-toggle');
    function set(open) { li.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!li.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!li.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  });
})();

// Carrusel con puntos
(function () {
  var track = document.getElementById('track');
  if (!track) return;
  var cards = track.querySelectorAll('.work');
  var dotsBox = document.getElementById('dots');
  var dots = [];

  function posOf(c) { return c.offsetLeft - track.offsetLeft; }
  cards.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ir al trabajo ' + (i + 1));
    b.addEventListener('click', function () { track.scrollTo({ left: posOf(c), behavior: 'smooth' }); });
    dotsBox.appendChild(b); dots.push(b);
  });
  function current() {
    var best = 0, d = Infinity;
    cards.forEach(function (c, i) {
      var diff = Math.abs(posOf(c) - track.scrollLeft);
      if (diff < d) { d = diff; best = i; }
    });
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
    return best;
  }
  function paint() {
    var cur = current();
    dots.forEach(function (b, i) { b.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
  }
  track.addEventListener('scroll', function () { window.requestAnimationFrame(paint); });
  function go(dir) {
    var cur = current(), next = cur + dir;
    if (next >= cards.length) next = 0;
    if (next < 0) next = cards.length - 1;
    track.scrollTo({ left: posOf(cards[next]), behavior: 'smooth' });
  }
  document.getElementById('prev').addEventListener('click', function () { go(-1); });
  document.getElementById('next').addEventListener('click', function () { go(1); });
  paint();

  // Autoplay: se pausa al tocar o pasar el mouse, y se retoma solo
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = false, resumeTimer;
  function pause() { paused = true; clearTimeout(resumeTimer); }
  function resume(ms) { clearTimeout(resumeTimer); resumeTimer = setTimeout(function () { paused = false; }, ms || 0); }
  ['mouseenter', 'focusin', 'touchstart'].forEach(function (e) { track.addEventListener(e, pause, { passive: true }); });
  ['mouseleave', 'focusout'].forEach(function (e) { track.addEventListener(e, function () { resume(0); }); });
  ['touchend', 'touchcancel'].forEach(function (e) { track.addEventListener(e, function () { resume(6000); }, { passive: true }); });
  if (!reduce) {
    setInterval(function () {
      if (!paused && !document.hidden && !document.querySelector('.vid.playing')) go(1);
    }, 4500);
  }
})();

// Videos: reproducir con botón, un solo video a la vez y botón de sonido
(function () {
  var OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  var ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.5a8 8 0 0 1 0 11"/></svg>';
  var items = [];

  function paint(it) {
    var muted = it.video.muted;
    it.snd.setAttribute('aria-pressed', muted ? 'false' : 'true');
    it.snd.innerHTML = (muted ? OFF : ON) + '<span>' + (muted ? 'Activar sonido' : 'Silenciar') + '</span>';
  }

  document.querySelectorAll('.vid').forEach(function (box) {
    var video = box.querySelector('video');
    if (!video) return;
    function hasSrc() { return video.getAttribute('src') || video.querySelector('source'); }
    if (hasSrc()) box.classList.add('live');

    var play = document.createElement('button');
    play.type = 'button';
    play.className = 'pbtn';
    play.setAttribute('aria-label', 'Reproducir video');
    var snd = document.createElement('button');
    snd.type = 'button';
    snd.className = 'snd';
    box.appendChild(play);
    box.appendChild(snd);

    var it = { box: box, video: video, snd: snd };
    items.push(it);
    video.muted = false;
    paint(it);

    function start() {
      if (!hasSrc()) return;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    play.addEventListener('click', start);
    video.addEventListener('click', function () { if (video.paused) start(); else video.pause(); });

    video.addEventListener('play', function () {
      items.forEach(function (o) { if (o !== it) o.video.pause(); });
      box.classList.add('playing');
      paint(it);
    });
    video.addEventListener('pause', function () { box.classList.remove('playing'); });
    video.addEventListener('ended', function () { box.classList.remove('playing'); });

    snd.addEventListener('click', function () { video.muted = !video.muted; paint(it); });
  });
})();

/* Fondo animado: puntos y líneas que se conectan (secciones oscuras) */
(function () {
  var secs = document.querySelectorAll('.s-blue');
  if (!secs.length || !window.requestAnimationFrame) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RGB = '169,211,143';
  secs.forEach(function (sec) {
    var cv = document.createElement('canvas');
    cv.className = 'net';
    cv.setAttribute('aria-hidden', 'true');
    var fx = sec.querySelector('.fx');
    sec.insertBefore(cv, fx ? fx.nextSibling : sec.firstChild);
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var w = 0, h = 0, pts = [], raf = 0, visible = false;
    function size() {
      var r = sec.getBoundingClientRect();
      w = r.width; h = r.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(36, Math.max(10, (w * h) / 30000)));
      if (w < 700) n = Math.round(n * 0.6);
      while (pts.length < n) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16 });
      pts.length = n;
      draw();
    }
    function step() {
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var L = w < 700 ? 110 : 150, i, j;
      ctx.lineWidth = 1;
      for (i = 0; i < pts.length; i++) {
        for (j = i + 1; j < pts.length; j++) {
          var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < L) {
            ctx.strokeStyle = 'rgba(' + RGB + ',' + ((1 - d / L) * 0.15).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'rgba(' + RGB + ',.28)';
      for (i = 0; i < pts.length; i++) {
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.4, 0, 6.2832); ctx.fill();
      }
    }
    function loop() {
      if (!visible) { raf = 0; return; }
      step(); draw();
      raf = requestAnimationFrame(loop);
    }
    size();
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      }).observe(sec);
    } else { visible = true; raf = requestAnimationFrame(loop); }
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(size, 200); });
  });
})();

/* Pasos interactivos */
(function () {
  var flow = document.getElementById('flow');
  if (!flow) return;
  var items = [].slice.call(flow.querySelectorAll('.fs'));
  function setProg(i) {
    var last = items[i].querySelector('.fn'), first = items[0].querySelector('.fn');
    var h = last.getBoundingClientRect().top - first.getBoundingClientRect().top;
    flow.style.setProperty('--prog', Math.max(0, h) + 'px');
  }
  function open(i) {
    items.forEach(function (li, k) {
      li.classList.toggle('on', k === i);
      li.classList.toggle('done', k < i);
      li.querySelector('button').setAttribute('aria-expanded', k === i ? 'true' : 'false');
    });
    setProg(i);
    setTimeout(function () { setProg(i); }, 650);
  }
  var canHover = window.matchMedia && matchMedia('(hover:hover)').matches;
  items.forEach(function (li, i) {
    var b = li.querySelector('button');
    b.addEventListener('click', function () { open(i); });
    if (canHover) b.addEventListener('mouseenter', function () { open(i); });
  });
  open(0);
  window.addEventListener('resize', function () {
    var k = items.findIndex(function (l) { return l.classList.contains('on'); });
    setProg(k < 0 ? 0 : k);
  });
})();

/* Menú: opacidad reducida al bajar */
(function () {
  var hd = document.querySelector('header.top');
  if (!hd) return;
  function f() { hd.classList.toggle('scrolled', (window.pageYOffset || document.documentElement.scrollTop) > 40); }
  window.addEventListener('scroll', f, { passive: true }); f();
})();

/* Filtros por rubro: los botones salen de los data-rubro de cada sección */
(function () {
  var NOMBRES = {
    salud: 'Salud', construccion: 'Construcción', indumentaria: 'Indumentaria', hogar: 'Hogar', eventos: 'Eventos',
    lubricantes: 'Lubricantes', servicios: 'Servicios', marketing: 'Marketing',
    sitios: 'Sitios web', landings: 'Landings', menus: 'Menús digitales'
  };
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-filtros]').forEach(function (bar) {
    var sec = bar.closest('section');
    var items = [].slice.call(sec.querySelectorAll('[data-rubro]'));
    var grupos = [].slice.call(sec.querySelectorAll('[data-grupo]'));
    function rubros(el) { return el.getAttribute('data-rubro').split(' '); }
    function entrar(el) {
      if (quieto || !el.animate) return;
      el.animate([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.22,.8,.3,1)' });
    }
    function filtrar(k, animar) {
      items.forEach(function (el) {
        var ver = k === 'todos' || rubros(el).indexOf(k) > -1;
        el.hidden = !ver;
        if (ver) { if (animar) { el.classList.add('in'); entrar(el); } return; }
        var v = el.querySelector('video');
        if (v) v.pause();
      });
      grupos.forEach(function (g) { g.hidden = !g.querySelector('[data-rubro]:not([hidden])'); });
      sec.classList.toggle('filtrado', k !== 'todos');
      var fila = sec.querySelector('.hx-reels');
      if (fila) fila.scrollLeft = 0;
      [].forEach.call(bar.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === k ? 'true' : 'false'); });
    }
    ['todos'].concat(Object.keys(NOMBRES)).forEach(function (k) {
      var n = k === 'todos' ? items.length : items.filter(function (el) { return rubros(el).indexOf(k) > -1; }).length;
      if (!n) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-f', k);
      b.textContent = k === 'todos' ? 'Todos' : NOMBRES[k];
      b.addEventListener('click', function () { if (b.getAttribute('aria-pressed') !== 'true') filtrar(k, true); });
      bar.appendChild(b);
    });
    filtrar('todos');
  });
})();

/* Aparición suave al scrollear */
(function () {
  var els = [].slice.call(document.querySelectorAll('.rv'));
  if (!els.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();
