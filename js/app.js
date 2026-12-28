import { initKit } from '../kit/kit.js?v=1';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const R = document.documentElement, quieto = R.classList.contains('quieto');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fl = (d) => `<svg viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="${d < 0 ? 'M12 2L3 11l9 9M3 11h22' : 'M14 2l9 9-9 9M23 11H1'}"/></svg>`;
const CRUZ = '<svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="3.500" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18"/></svg>';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ================= portada + intro ================= */
(async () => {
  const banda = $$('.corre .band img');
  const cargarPlatos = () => banda.forEach((i) => { if (i.dataset.src) { i.src = i.dataset.src; delete i.dataset.src; } });
  document.readyState === 'complete' ? cargarPlatos() : addEventListener('load', cargarPlatos, { once: true });
  const hero = $('#inicio'); let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; hero.classList.toggle('quieta', !visible); }).observe(hero);
  const cambiarPlatos = () => { let i = 0; setInterval(() => {
    const j = (i + 1) % banda.length; if (!visible || document.hidden || !banda[j].complete || !banda[j].naturalWidth) return;
    const v = banda[i]; v.className = 'sale'; i = j;
    setTimeout(() => { banda[i].className = 'on'; }, 170); setTimeout(() => { if (v !== banda[i]) v.className = ''; }, 520);
  }, 2600); };
  if (R.classList.contains('con-intro')) {
    const M = $('.intro .m'), co = $('.corre');
    scrollTo(0, 0);
    await Promise.race([Promise.all([document.fonts.ready, ...$$('img', M).map((i) => i.decode().catch(() => 0))]), espera(1800)]);
    const an = []; for (let i = 0; i <= 8; i++) an.push({ transform: `translate(${(8 - i) * 14}vw,${i % 2 ? -7 : 0}%) rotate(${i % 2 ? -3 : 2}deg)` });
    await M.animate(an, { duration: 900, easing: 'linear', fill: 'forwards' }).finished.catch(() => 0);
    const r = co.getBoundingClientRect(), q = { w: M.offsetWidth, x: innerWidth / 2, y: M.offsetTop + M.offsetHeight / 2 };
    $$('.cinta').forEach((c) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 320, fill: 'backwards' }));
    $$('.logo,.sup,.pieb').forEach((e, i) => e.animate([{ transform: i < 2 ? 'translateY(-120%)' : 'translateY(110%)' }, { transform: 'none' }], { duration: 480, delay: 330 + i * 70, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'backwards' }));
    await M.animate([{ transform: 'translate(0,0) rotate(2deg)' }, { transform: `translate(${r.x + r.width / 2 - q.x}px,${r.y + r.height / 2 - q.y}px) scale(${r.width / q.w})` }], { duration: 440, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.catch(() => 0);
    R.classList.remove('con-intro');
  }
  if (!quieto) cambiarPlatos();
})();

/* ================= entradas al bajar ================= */
const ojo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.sec h2.fk,.sec .baj.fk,.bot.fk,.nota.fk,.prensa.fk').forEach((e) => ojo.observe(e));
// la caja rotada mide distinto: se observa el contenedor
const ojoG = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); ojoG.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
[$('#muro'), $('#gfila'), $('#carta .cen')].forEach((e) => ojoG.observe(e));
if (matchMedia('(min-width:900px)').matches) $$('.gf').forEach((e) => ojoG.observe(e));   // #gfila es display:contents en desktop

/* ================= menú de separadores ================= */
const nav = $('.nav');
{
  const as = $$('a[href^="#"]', nav), secs = $$('main>section');
  let pend = 0;
  const mirar = () => { pend = 0; nav.classList.toggle('si', scrollY > innerHeight * .55);
    let n = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) n = i; });
    as.forEach((a) => { const aca = a.hash === '#' + secs[n]?.id; a.classList.toggle('aqui', aca); aca ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
  addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(mirar); }, { passive: true }); mirar();
}

/* ================= visor: la foto siempre entera ================= */
const vis = $('#vis'); let vl = [], vi = 0, volver = null;
{
  const [a, b, c] = $$('.nv button', vis); a.innerHTML = fl(-1); b.innerHTML = fl(1); c.innerHTML = CRUZ;
}
const verFoto = (lista, i) => { vl = lista; vi = i; volver = document.activeElement; vis.classList.add('si'); R.classList.add('tapado'); $$('[data-v="-1"],[data-v="1"]', vis).forEach((b) => { b.hidden = lista.length < 2; }); pintaVis(); $('[data-v="0"]', vis).focus(); };
function pintaVis() {
  const im = $('.gr', vis), x = vl[vi]; im.classList.remove('ok'); $('.caja', vis).classList.remove('zoom'); $('.nv p', vis).textContent = x.t; im.alt = x.t;
  const p = new Image(); p.onload = () => { if (vl[vi] === x) { im.src = x.src; im.classList.add('ok'); } }; p.src = x.src;
}
const cierraVis = () => { vis.classList.remove('si'); if (!$('.caj.abierto')) R.classList.remove('tapado'); volver?.focus?.({ preventScroll: true }); };
const pasaVis = (d) => { if (vl.length > 1) { vi = (vi + d + vl.length) % vl.length; pintaVis(); } };
{
  let x0 = null, mv = false;
  vis.addEventListener('pointerdown', (e) => { x0 = e.clientX; mv = false; });
  vis.addEventListener('pointerup', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) { mv = true; pasaVis(d < 0 ? 1 : -1); } });
  vis.addEventListener('dragstart', (e) => e.preventDefault());
  vis.addEventListener('click', (e) => { if (mv) { mv = false; return; } const b = e.target.closest('[data-v]'); if (b) return +b.dataset.v ? pasaVis(+b.dataset.v) : cierraVis();
    if (e.target.classList.contains('gr')) { const c = $('.caja', vis), r = c.getBoundingClientRect(); e.target.style.transformOrigin = `${(e.clientX - r.x) / r.width * 100}% ${(e.clientY - r.y) / r.height * 100}%`; c.classList.toggle('zoom'); } else if (!e.target.closest('.nv')) cierraVis(); });
}
addEventListener('keydown', (e) => { if (!vis.classList.contains('si')) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); cierraVis(); } if (e.key === 'ArrowRight') pasaVis(1); if (e.key === 'ArrowLeft') pasaVis(-1);
  if (e.key === 'Tab') { const bs = $$('button:not([hidden])', vis), i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); } }, true);
$$('#muro,#gfila').forEach((c) => { const bs = $$('[data-ver]', c), L = bs.map((b) => ({ src: b.dataset.ver, t: b.dataset.t })); bs.forEach((b, i) => b.addEventListener('click', () => { if (!c.movio) verFoto(L, i); })); });

/* filas que se arrastran con el mouse desde cualquier punto */
$$('#muro,#gfila').forEach((c) => {
  let x0 = null, s0, v = 0, ux, raf;
  c.addEventListener('pointerdown', (e) => { c.movio = false; if (e.pointerType !== 'mouse' || e.button || c.scrollWidth <= c.clientWidth) return; x0 = ux = e.clientX; s0 = c.scrollLeft; v = 0; cancelAnimationFrame(raf); });
  addEventListener('pointermove', (e) => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 5) { c.movio = true; c.classList.add('arr'); } if (c.movio) { c.scrollLeft = s0 - d; v = e.clientX - ux; ux = e.clientX; } });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; const sigue = () => { v *= .93; c.scrollLeft -= v; if (Math.abs(v) > .6) raf = requestAnimationFrame(sigue); else c.classList.remove('arr'); }; sigue(); setTimeout(() => { c.movio = false; }, 40); });
  c.addEventListener('dragstart', (e) => e.preventDefault());
});

/* pestañas de los dos lados (celu) */
$$('.pest').forEach((p) => { const bs = $$('button', p);
  const pon = (n) => { bs.forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; }); p.lado = n; $$(':scope>*', $('#' + p.dataset.para)).forEach((x, i) => x.classList.toggle('on', i === n)); };
  p.addEventListener('click', (e) => { const i = bs.indexOf(e.target.closest('button')); if (i >= 0) pon(i); });
  p.addEventListener('keydown', (e) => { if (/Arrow(Left|Right)/.test(e.key)) { pon((p.lado + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length); bs[p.lado].focus(); } });
  p.pon = pon; p.lado = 0; });

/* ================= kit: carta, agenda y panel ================= */
const kit = await initKit({ config: 'cliente.json', imagenes: false, badge: false });
const MEITRE = kit.config.meitre;
const plata = (n) => '$' + Number(n).toLocaleString('es-AR');
const precio = (p, c = '') => p.variantes?.length ? p.variantes.map((v) => c + Number(v.precio).toLocaleString('es-AR')).join(' / ') : p.precio == null ? 'Consultar' : c + Number(p.precio).toLocaleString('es-AR');
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const partes = (f) => { const [y, m, d] = f.split('-').map(Number); return { y, m, d, dia: DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] }; };
const May = (s) => s.charAt(0).toUpperCase() + s.slice(1);

let prods = [], cats = [];
async function dibujar() {
  [prods, cats] = await Promise.all([kit.store.getProductos(), kit.store.getCategorias()]);
  const de = (c) => prods.filter((p) => p.categoria === c), nom = (c) => esc(cats.find((x) => x.id === c)?.nombre || '');
  const tema = (p, L, i) => { const f = p.foto, T = f ? 'button' : 'div'; return `<${T} class="tema${f ? ' foto' : ''}${p.disponible === false ? ' no' : ''}"${f ? ` data-p="${esc(p.id)}"` : ''}><b>${L}${i + 1}</b><b class="n">${esc(p.nombre)}</b><span class="pr">${p.disponible === false ? 'Hoy no hay' : precio(p)}</span>${p.descripcion ? `<small>${esc(p.descripcion)}</small>` : ''}</${T}>`; };
  const cara = (c, L) => `<div class="cara"><div class="cab"><h3>${nom(c)}</h3><span>Lado ${L}</span></div>${de(c).map((p, i) => tema(p, L, i)).join('')}</div>`;
  const pon = (id, h) => { const e = $('#' + id); if (e.innerHTML !== h) e.innerHTML = h; };
  
  const ex = de('extras'), igual = ex.length && ex.every((x) => x.precio === ex[0].precio);
  // categorías que sume el dueño: entran abajo, como más temas
  const propias = cats.filter((c) => !['entradas', 'platos', 'postres', 'extras', 'tintas', 'blancas', 'tragos', 'sin-alcohol'].includes(c.id) && de(c.id).length);
  pon('caras', cara('entradas', 'A') + cara('platos', 'B') + `<div class="cara bonus"><div class="cab"><h3>Bonus</h3></div>${de('postres').map((p, i) => tema(p, 'P', i)).join('')}${igual ? `<div class="tema"><b>+</b><b>${nom('extras')}</b><span class="pr">${precio(ex[0])} c/u</span><small>${ex.map((x) => esc(x.nombre)).join(', ')}</small></div>` : ex.map((p) => tema(p, '+', '')).join('')}${propias.map((c) => de(c.id).map((p, i) => tema(p, 'C', i)).join('')).join('')}<div class="gdisco" id="gdisco" aria-hidden="true"><img src="img/disco.svg" alt="" width="1100" height="980" loading="lazy"><div class="gira"><img alt="" width="760" height="760"></div></div></div>`);
  const vino = (p) => `<div class="vino${p.disponible === false ? ' no' : ''}"><b>${esc(p.nombre)}</b><span class="pr">${p.disponible === false ? 'Hoy no hay' : precio(p)}</span>${p.descripcion ? `<small>${esc(p.descripcion)}</small>` : ''}</div>`;
  const grupo = (c) => `<h3>${nom(c)}</h3><div class="vcol">${de(c).map(vino).join('')}</div>`;
  pon('vlist', `<div class="vl a">${grupo('tintas')}</div><div class="vl b">${grupo('blancas')}${grupo('tragos')}${grupo('sin-alcohol')}</div>`);
  $$('.pest').forEach((p) => p.pon(p.lado));
}
await dibujar();

/* el disco de la contratapa muestra el plato que mirás */
{
  const H = matchMedia('(hover:hover)').matches;
  const pone = (e) => { const b = e.target.closest?.('.tema.foto'); if (!b) return; const p = prods.find((x) => x.id === b.dataset.p); if (p) { $('#gdisco .gira img').src = kit.asset(p.foto); $('#gdisco').classList.add('con-foto'); } };
  if (H) { $('.contra').addEventListener('pointerover', pone); $('.contra').addEventListener('pointerleave', () => $('#gdisco').classList.remove('con-foto')); }
  $('.contra').addEventListener('click', (e) => { const b = e.target.closest('.tema.foto'); if (!b) return; const L = prods.filter((p) => p.foto && ['entradas', 'platos', 'postres'].includes(p.categoria)); verFoto(L.map((p) => ({ src: kit.asset(p.foto), t: `${p.nombre}, ${precio(p, '$')}` })), L.findIndex((p) => p.id === b.dataset.p)); });
}

/* ================= el cajón ================= */
const COL = { 'n-003': '#381d2a', 'n-004': '#fffdee', 'n-007': '#fffdee', 'n-009': '#bbb3b4', 'n-024': '#fe877c', 'n-025': '#afafb3', 'n-033': '#cdbdc9', 'n-036': '#3987b4', 'n-047': '#323628' };
// afiches que suba el dueño: el sobre toma el color del borde de la imagen
const colorDe = (src) => new Promise((ok) => { const k = Object.keys(COL).find((x) => src.includes(x)); if (k) return ok(COL[k]); const i = new Image(); i.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 8, 8); const d = x.getImageData(0, 0, 1, 8).data; let r = 0, g = 0, b = 0; for (let n = 0; n < 8; n++) { r += d[n * 4]; g += d[n * 4 + 1]; b += d[n * 4 + 2]; } ok(`rgb(${r >> 3},${g >> 3},${b >> 3})`); } catch (_) { ok('#003030'); } }; i.onerror = () => ok('#003030'); i.src = src; });
// los ingredientes son la lista de temas: hasta cuatro renglones
const temas = (d, max = 4) => { if (/\n/.test(d)) return d.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, max); const l = d.split(/,\s*|\.\s+/).map((s) => s.trim()).filter(Boolean); while (l.length > max) { let k = 0; for (let i = 1; i < l.length - 1; i++) if (l[i].length + l[i + 1].length < l[k].length + l[k + 1].length) k = i; l.splice(k, 2, `${l[k]} y ${l[k + 1]}`.replace(/ y (.*) y /, ', $1 y ')); } return l.map(May); };

async function discos() {
  const platos = prods.filter((p) => p.foto && p.disponible !== false && ['entradas', 'platos', 'postres'].includes(p.categoria)).slice(0, 9)
    .map((p) => ({ k: 'p-' + p.id, t: p.nombre.replace(/[“”"]/g, ''), src: kit.asset(p.foto), p: precio(p, '$'), l: temas(p.descripcion || 'Preguntá en la mesa') }));
  platos.push({ k: 'p-arroz-de-mar', t: 'Arroz de mar', src: 'img/p-arroz.webp', p: 'De estación', l: ['Va y viene con la temporada', 'Preguntá si esta noche hay'] });
  const hoy = kit.hoy(), evs = kit.eventos.lista();
  const noche = async (e) => { const f = partes(e.fecha), ya = e.fecha < hoy, src = e.foto ? kit.asset(e.foto) : ''; return { k: 'n-' + e.id, n: 1, ya, t: e.nombre, src, c: src ? await colorDe(src) : '#003030', s: ya ? 'YA<br>SONÓ' : `${f.dia.slice(0, 3).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()}<br>${f.d}.${String(f.m).padStart(2, '0')}`, f: `${May(f.dia)} ${f.d} de ${MESES[f.m - 1].toLowerCase()}${ya ? '' : `, ${e.hora} hs`}`, l: e.descripcion ? temas(e.descripcion) : ['Vinos y vinilos'], p: ya ? 'Ya sonó' : e.precio ? plata(e.precio) : '' }; };
  const prox = await Promise.all(evs.filter((e) => e.fecha >= hoy).map(noche)), pas = await Promise.all(evs.filter((e) => e.fecha < hoy).reverse().slice(0, 12).map(noche));
  const h = partes(hoy), mesCon = (m) => evs.some((e) => e.fecha >= hoy && partes(e.fecha).m === m);
  const m = mesCon(h.m) || h.d > 24 ? h.m % 12 + 1 : h.m;
  const vac = mesCon(m) ? [] : [{ k: 'vacio', v: 1, t: MESES[m - 1], f: 'Próximas noches', p: '', l: [`Las fechas de ${MESES[m - 1].toLowerCase()} todavía no salieron`, 'Se anuncian primero en Instagram'] }];
  return { D: [...platos, ...prox, ...vac, ...pas], ini: platos.length };
}

{
  const c = $('#caj'), fr = $('.frente', c);
  $('.riel', c).innerHTML = `<button data-d="-1" aria-label="Disco anterior">${fl(-1)}</button><div class="ojos" aria-hidden="true"><i></i><i></i></div><button data-d="1" aria-label="Disco siguiente">${fl(1)}</button>`;
  c.insertAdjacentHTML('beforeend', `<div class="ab" role="dialog" aria-label="Contratapa del disco"><button class="cer" tabindex="-1" aria-label="Volver al cajón"></button><div class="obj"><div class="dis"><div class="gira"><img alt="" width="760" height="760"></div><div class="brillo"></div></div><div class="con"><div class="lado"></div><h3></h3><div class="cue"><ol></ol><button class="agr" aria-label="Ver el afiche entero"><img class="ilu" alt="" width="300" height="375"></button></div><div class="pie"><strong></strong><a class="sol res" href="${esc(MEITRE)}" target="_blank" rel="noopener"></a></div><button class="x" aria-label="Volver al cajón">${CRUZ}</button></div></div><div class="fl"><button data-d="-1" aria-label="Anterior">${fl(-1)}</button><button data-d="1" aria-label="Siguiente">${fl(1)}</button></div></div>`);
  const ab = $('.ab', c), ojos = $('.ojos', c);
  let D = [], its = [], N = 0, a = 0, ini = 0, off = 0, abierto = false, toco = false, cerca = false, t1;
  const montar = async () => {
    const r = await discos(), k = D[a]?.k; D = r.D; ini = r.ini; N = D.length;
    its.forEach((e) => e.remove());
    fr.insertAdjacentHTML('beforebegin', D.map((x, i) => x.v ? `<button class="tapa vac" data-i="${i}" aria-label="${x.t}: se está prensando"><img src="img/disco.svg" alt="" width="1100" height="980" loading="lazy"><b aria-hidden="true">${x.t}</b><span aria-hidden="true">se está prensando</span></button>`
      : `<button class="tapa ${x.n ? 'noche' : 'd' + (i % 4)}${x.src ? '' : ' vac'}" data-i="${i}" aria-label="${esc(x.t)}"${x.n ? ` style="background:${x.c}"` : ''}>${x.src ? `<img ${cerca ? 'src' : 'data-src'}="${esc(x.src)}" alt="" width="760" height="760" draggable="false">` : `<img src="img/disco.svg" alt="" width="1100" height="980"><b aria-hidden="true">${esc(x.t)}</b>`}${x.n ? '' : `<span class="tit" aria-hidden="true">${esc(x.t)}</span>`}<span class="stk" aria-hidden="true">${x.n ? x.s : esc(x.p).replace('De ', 'De<br>').replace(' / ', '<br>')}</span></button>`).join(''));
    its = $$('.tapa', c); const j = D.findIndex((x) => x.k === k); a = j >= 0 && toco ? j : ini; pinta(); if (abierto) llena();
  };
  const pinta = () => { if (!N) return; const S = its[0].offsetWidth, fh = fr.offsetHeight;
    its.forEach((e, i) => { const d = i - a + off, k = Math.abs(d), r = ((i * 37) % 7 - 3) * .7;
      const sube = Math.max(0, 1 - k) * S * .33 + Math.max(0, 1 - k / 6) * S * .05 + ((i * 53) % 5) * S * .012;
      const paso = S * (innerWidth < 900 ? .3 : .36), x = d * paso + Math.sign(d) * Math.min(1, k) * S * .3;
      e.style.setProperty('--tx', x + 'px'); e.style.transform = `translate(${x}px,${-(fh - S * .49 + sube)}px) rotate(${r * Math.min(1, k)}deg)`;
      e.style.zIndex = 100 - Math.round(k * 4); e.classList.toggle('act', i === a); e.tabIndex = k < 1.5 ? 0 : -1; e.style.visibility = k * paso > innerWidth / 2 + S ? 'hidden' : ''; }); };
  const mira = (x, y) => { ojos.style.setProperty('--ox', x + 'px'); ojos.style.setProperty('--oy', y + 'px'); };
  const ir = (n) => { a = Math.max(0, Math.min(N - 1, n)); off = 0; pinta(); };
  const llena = () => { const x = D[a], q = (s) => $(s, ab);
    q('.lado').textContent = x.f || 'Lado A, de la carta'; q('h3').innerHTML = `<span>${esc(x.t)}</span>`;
    q('ol').innerHTML = x.l.map((l, i) => `<li><b>${x.n || x.v ? 'B' : 'A'}${i + 1}</b><span>${esc(l)}</span></li>`).join('');
    q('strong').textContent = x.p; const r = q('.res'); r.textContent = x.ya ? 'La próxima' : 'Reservar';
    const u = q('.ilu'), ag = q('.agr'), con = x.n && x.src; u.className = 'ilu' + (con ? '' : ' mas'); u.src = con ? x.src : x.v ? 'img/botella.svg' : 'img/disco.svg'; ag.disabled = !con; u.alt = con ? 'Afiche de ' + x.t : '';
    const g = q('.gira'), im = $('img', g); g.className = 'gira' + (x.n || x.v ? ' noche' : ''); im.src = x.src || 'img/isotipo.svg'; };
  const abre = () => { llena(); abierto = true; R.classList.add('tapado'); c.classList.add('abierto'); ab.classList.add('si'); requestAnimationFrame(() => requestAnimationFrame(() => ab.classList.add('ent'))); clearTimeout(t1); t1 = setTimeout(() => ab.classList.add('sal'), quieto ? 0 : 380); $('.x', ab).focus({ preventScroll: true }); c.closest('section').scrollIntoView({ block: 'start' }); };
  const cierra = () => { clearTimeout(t1); ab.classList.remove('sal', 'ent'); abierto = false; R.classList.remove('tapado'); c.classList.remove('abierto'); t1 = setTimeout(() => ab.classList.remove('si'), quieto ? 0 : 300); pinta(); its[a]?.focus({ preventScroll: true }); };
  const cambia = (n) => { if (n < 0 || n >= N || n === a) return; ab.classList.remove('sal'); clearTimeout(t1); t1 = setTimeout(() => { ir(n); llena(); t1 = setTimeout(() => ab.classList.add('sal'), 60); }, quieto ? 0 : 300); };
  const mover = (d) => { toco = true; abierto ? cambia(a + d) : ir(a + d); mira(d * 4, 0); setTimeout(() => mira(0, -2), 400); };
  let x0 = null, mv = 0, id;
  c.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a,.riel button,.fl,.x,.agr')) return; x0 = e.clientX; mv = 0; id = e.pointerId; toco = true; });
  c.addEventListener('pointermove', (e) => { if (x0 === null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6 && !mv) { mv = 1; c.classList.add('arr'); try { c.setPointerCapture(id); } catch (_) { /* puntero ya suelto */ } }
    if (!mv || abierto) return; const p = its[0].offsetWidth * .34; let o = dx / p; const b = Math.max(-a, Math.min(N - 1 - a, Math.round(-o))); if (b) { a += b; x0 -= b * p; o = (e.clientX - x0) / p; } off = Math.max(-.6, Math.min(.6, o)); mira(-Math.sign(dx) * 4, 0); pinta(); });
  const up = (e) => { if (x0 === null) return; const dx = e.clientX - x0; if (mv) { if (abierto && Math.abs(dx) > 40) cambia(a + (dx < 0 ? 1 : -1)); else if (!abierto) ir(a); } x0 = null; c.classList.remove('arr'); setTimeout(() => { mv = 0; }, 30); mira(0, -2); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('dragstart', (e) => e.preventDefault());
  c.addEventListener('click', (e) => { if (mv) { e.preventDefault(); return; } toco = true; const d = e.target.closest('[data-d]'); if (d) return mover(+d.dataset.d);
    if (e.target.closest('.cer,.x')) return cierra();
    if (e.target.closest('.agr')) return verFoto([{ src: D[a].src, t: D[a].t }], 0);
    if (e.target.closest('.res') && D[a].ya) { e.preventDefault(); return cambia(ini); }
    const t = e.target.closest('.tapa'); if (t) { const i = +t.dataset.i; i === a ? abre() : ir(i); } });
  addEventListener('keydown', (e) => { if (!abierto || vis.classList.contains('si')) return; if (e.key === 'Escape') cierra(); if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1);
    if (e.key === 'Tab') { const bs = $$('.con .agr:not(:disabled),.con a,.con .x,.fl button', ab), i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); } });
  addEventListener('resize', pinta);
  addEventListener('pointermove', (e) => { if (!enPantalla || e.pointerType !== 'mouse' || mv) return; const r = ojos.getBoundingClientRect(); mira(Math.max(-4, Math.min(4, (e.clientX - r.x - r.width / 2) / 90)), Math.max(-5, Math.min(5, (e.clientY - r.y) / 60))); }, { passive: true });
  let enPantalla = false, salto = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { cerca = true; $$('[data-src]', c).forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); } }, { rootMargin: '900px' }).observe(c);
  new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; if (abierto && !enPantalla) cierra();
    if (enPantalla && !salto && !quieto) { salto = true; its.forEach((t, i) => t.animate([{ translate: '0 70svh' }, { translate: '0 -3svh', offset: .7 }, { translate: '0 0' }], { duration: 520, delay: Math.abs(i - a) * 55, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' })); } }, { threshold: .3 }).observe(c);
  let s = 1, quieta = 0; if (!quieto) setInterval(() => { if (toco || !enPantalla || document.hidden) { quieta = 0; return; } if (!quieta++) return; if (a + s > ini + 4 || a + s < ini - 3) s = -s; ir(a + s); ojos.classList.remove('guino'); void ojos.offsetWidth; ojos.classList.add('guino'); }, 2600);
  await montar(); document.fonts.ready.then(pinta);
  let t; const otra = () => { clearTimeout(t); t = setTimeout(async () => { await dibujar(); await montar(); }, 60); };
  kit.store.onChange(otra); document.addEventListener('kit:eventos', otra);
}

/* ================= abierto ahora ================= */
{
  const pinta = () => { const e = kit.abierto(), el = $('#est'), d = partes(kit.hoy()); el.classList.toggle('si', e.abierto);
    $('span', el).textContent = e.abierto ? `Abierto ahora, hasta las ${e.cierra} hs` : e.abre ? `Hoy abre a las ${e.abre} hs` : 'Cerrado ahora. Abre de martes a sábado';
    const n = DIAS.indexOf(d.dia); $$('.hor tr').forEach((r) => r.classList.toggle('hoy', +r.dataset.dia === n)); };
  pinta(); setInterval(pinta, 60000);
}
R.dataset.lista = '1';
