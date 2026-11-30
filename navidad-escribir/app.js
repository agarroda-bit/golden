/* A quién escribir hoy (Navidad) · GOLDEN OCLOCK (30/11/2026)
   Lista de clientes e interesados por grupo, con su mensaje de Navidad y botón de WhatsApp (wa.me) con el texto ya escrito.
   Datos cifrados con el PIN de Páginas (datos.enc.json). Lo que se marca en las casillas amarillas se guarda en este
   aparato (localStorage) y sale con «Exportar» / «Copiar estado»; el script lo recoge al rehacer la lista.
   Nada se envía desde aquí: el botón abre WhatsApp y el mensaje lo mandas tú. */
'use strict';
const $ = (s, p) => (p || document).querySelector(s);
const $$ = (s, p) => Array.from((p || document).querySelectorAll(s));
const h = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const K = { llave: 'navEsc.llave', fallos: 'navEsc.fallos', bloqueo: 'navEsc.bloqueo', st: 'navEsc.st', tope: 'navEsc.tope',
            firma: 'navEsc.firma', rep: 'navEsc.rep', tab: 'navEsc.tab' };
const lee = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : v; } catch (e) { return def; } };
const pon = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

const SEG = { 1: 'VIP y recompradores', 2: 'Grandes compradores y revendedores', 3: 'No compran desde hace meses',
              4: 'Catálogo en Linktree sin compra', 5: 'Solo pidieron catálogo' };
const COLOR = { 1: '#0E6B4E', 2: '#9A6B00', 3: '#5B4B8A', 4: '#B3261E', 5: '#3D6E8F' };
const ORDEN_RELLENO = [2, 1, 4, 3, 5];   // si un grupo no llena su cupo, se rellena en este orden

let D = null;            // datos descifrados
let ST = {};             // {tel9: {c: 'AAAA-MM-DDTHH:MM', r: 'respondio'|'compro'|'baja', rt, s}}
try { ST = JSON.parse(lee(K.st, '{}')) || {}; } catch (e) { ST = {}; }
let TAB = lee(K.tab, 'hoy');
let FILTRO = 0, BUSCA = '', VER = 30, AJ = false;   // AJ: caja de ajustes abierta

/* ---------- abrir con PIN (mismo cifrado que Catálogo sin compra y Leads Linktree) ---------- */
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function descifra(sobre, clave) {
  const txt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(sobre.iv) }, clave, b64(sobre.datos));
  return JSON.parse(new TextDecoder().decode(txt));
}
async function claveDePin(pin, sobre, extraible) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(sobre.sal), iterations: sobre.iter, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, !!extraible, ['decrypt']);
}
async function arranca() {
  const SOBRE = fetch('datos.enc.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  let ocupado = false;
  $('#abrir').onclick = async () => { if (ocupado) return; ocupado = true; try { await abrir(); } finally { ocupado = false; } };
  $('#pin').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#abrir').click(); });
  let sobre;
  try { sobre = await SOBRE; } catch (e) { $('#mal').textContent = 'No se pudo cargar la lista. Recarga la página.'; return; }
  try {
    const g = JSON.parse(lee(K.llave, 'null'));
    if (g && g.sal === sobre.sal && g.hasta > Date.now()) {
      const clave = await crypto.subtle.importKey('jwk', g.jwk, { name: 'AES-GCM' }, false, ['decrypt']);
      D = await descifra(sobre, clave);
      return entra();
    }
  } catch (e) {}
  async function abrir() {
    if (D) return;
    const bloq = Number(lee(K.bloqueo, 0));
    if (bloq > Date.now()) { $('#mal').textContent = 'Bloqueado. Prueba en ' + Math.ceil((bloq - Date.now()) / 60000) + ' min.'; return; }
    const pin = $('#pin').value.trim();
    if (!/^\d{4}$/.test(pin)) { $('#mal').textContent = 'El PIN son 4 cifras.'; return; }
    $('#mal').textContent = 'Abriendo…';
    try {
      const clave = await claveDePin(pin, sobre, $('#rec').checked);
      D = await descifra(sobre, clave);
      try { localStorage.removeItem(K.fallos); } catch (e) {}
      if ($('#rec').checked) {
        const jwk = await crypto.subtle.exportKey('jwk', clave);
        pon(K.llave, JSON.stringify({ jwk, sal: sobre.sal, hasta: Date.now() + 30 * 864e5 }));
      }
      entra();
    } catch (e) {
      const f = Number(lee(K.fallos, 0)) + 1;
      pon(K.fallos, String(f));
      if (f >= 5) { pon(K.bloqueo, String(Date.now() + 30 * 60000)); try { localStorage.removeItem(K.fallos); } catch (x) {} }
      $('#mal').textContent = f >= 5 ? '5 fallos: bloqueado 30 minutos.' : 'PIN incorrecto (' + f + ' de 5).';
    }
  }
}

/* ---------- utilidades ---------- */
const ahora = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const hoy = () => ahora().slice(0, 10);
const dm = (f) => f ? f.slice(8, 10) + '/' + f.slice(5, 7) : '';
const dma = (f) => f ? f.slice(8, 10) + '/' + f.slice(5, 7) + '/' + f.slice(0, 4) : '';
const eur = (n) => Number(n || 0).toLocaleString('es-ES') + ' €';
const pct = (a, b) => b ? (100 * a / b).toFixed(1).replace('.', ',') + ' %' : '—';
const telBonito = (t) => '+34 ' + t.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
function toast(t) { const x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { x.hidden = true; }, 2600); }
function copia(txt, ok) {
  const fin = () => toast(ok);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(fin, () => viejo());
  else viejo();
  function viejo() { const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); fin(); } catch (e) { toast('No se pudo copiar'); } a.remove(); }
}

/* ---------- ajustes (casillas amarillas) ---------- */
const tope = () => { const n = parseInt(lee(K.tope, ''), 10); return n > 0 ? Math.min(n, 300) : (D.tope || 40); };
const firma = () => lee(K.firma, '').trim();
function reparto() {
  let r = {}; try { r = JSON.parse(lee(K.rep, 'null')) || {}; } catch (e) {}
  const out = {}; [1, 2, 3, 4, 5].forEach((s) => { const v = parseInt(r[s], 10); out[s] = isNaN(v) ? D.reparto[s] : Math.max(0, v); });
  return out;
}
function texto(p) {
  const f = firma();
  return p.msg.replace('{presenta}', f ? 'Soy ' + f + ', de GOLDEN OCLOCK.' : 'Te escribimos de GOLDEN OCLOCK.');
}

/* ---------- estado de cada persona (lo marcado aquí + lo que trae la lista) ---------- */
const DATOS_ST = {};   // de exportaciones anteriores ya recogidas por el script
function cargaDatosST() {
  (D.eventos || []).forEach((e) => {
    const t = String(e.tel || '').replace(/\D/g, '').slice(-9);
    const o = DATOS_ST[t] = DATOS_ST[t] || {};
    if (e.r === 'contactado') { if (!o.c || e.t < o.c) o.c = e.t; }
    else if (e.r) { if (!o.rt || e.t >= o.rt) { o.r = e.r; o.rt = e.t; } }
    if (e.s) o.s = e.s;
  });
}
function est(t) {
  const a = DATOS_ST[t] || {}, b = ST[t] || {};
  const o = { c: b.c || a.c || '', r: b.r !== undefined ? b.r : (a.r || ''), s: b.s || a.s };
  const crm = (D.crm_compras || {})[t];
  if (crm) { o.crm = crm; if (o.r !== 'baja') o.r = 'compro'; }
  return o;
}
function guarda() { pon(K.st, JSON.stringify(ST)); }
function marcaContactado(p) {
  const o = ST[p.tel] = ST[p.tel] || {};
  const e = est(p.tel);
  if (e.c) { if (o.c) delete o.c; else { toast('Esto viene de una lista anterior: no se puede quitar aquí.'); return; } }
  else { o.c = ahora(); o.s = p.seg; }
  if (!Object.keys(o).filter((k) => k !== 's').length) delete ST[p.tel];
  guarda();
}
function marcaRes(p, r) {
  const o = ST[p.tel] = ST[p.tel] || {};
  const e = est(p.tel);
  o.s = p.seg;
  if (e.r === r) { o.r = ''; o.rt = ahora(); }
  else { o.r = r; o.rt = ahora(); if (!e.c) o.c = ahora(); }
  guarda();
}
function hechosHoy() {
  const d = hoy(); let n = 0;
  Object.values(ST).forEach((o) => { if (o.c && o.c.slice(0, 10) === d) n++; });
  return n;
}

/* ---------- la lista de hoy: tope diario repartido por grupos ---------- */
function listaHoy() {
  const T = tope(), R = reparto(), d = hoy();
  const hechos = D.personas.filter((p) => { const o = ST[p.tel]; return o && o.c && o.c.slice(0, 10) === d; });
  const quedan = Math.max(0, T - hechos.length);
  const libres = {}; [1, 2, 3, 4, 5].forEach((s) => { libres[s] = []; });
  D.personas.forEach((p) => { const e = est(p.tel); if (!e.c && e.r !== 'baja' && e.r !== 'compro') libres[p.seg].push(p); });
  const sumaR = Object.values(R).reduce((a, b) => a + b, 0) || 1;
  const cupo = {}; let asignado = 0;
  [1, 2, 3, 4, 5].forEach((s) => { cupo[s] = Math.floor(T * R[s] / sumaR); asignado += cupo[s]; });
  for (const s of ORDEN_RELLENO) { if (asignado >= T) break; if (R[s] > 0) { cupo[s]++; asignado++; } }
  hechos.forEach((p) => { cupo[p.seg] = Math.max(0, cupo[p.seg] - 1); });
  const pend = []; let falta = quedan;
  ORDEN_RELLENO.forEach((s) => { const k = Math.min(cupo[s], libres[s].length, falta); pend.push(...libres[s].slice(0, k)); libres[s] = libres[s].slice(k); falta -= k; });
  for (const s of ORDEN_RELLENO) { if (falta <= 0) break; if (!R[s]) continue; const k = Math.min(libres[s].length, falta); pend.push(...libres[s].slice(0, k)); libres[s] = libres[s].slice(k); falta -= k; }
  return { hechos, pend, T, quedan };
}

/* ---------- pintar ---------- */
function entra() {
  cargaDatosST();
  $('#gate').hidden = true; $('#nav').hidden = false; $('#main').hidden = false; $('#pie').hidden = false; $('#marcador').hidden = false;
  $('#sub').textContent = 'Lista del ' + dma(D.generado) + ' · CRM del ' + dma(D.crm) + ' · Linktree hasta el ' + dma(D.linktree_hasta) +
    '. Los mensajes los mandas tú, a mano, desde el móvil.';
  $$('nav button').forEach((b) => { b.onclick = () => { TAB = b.dataset.t; pon(K.tab, TAB); VER = 30; pinta(); window.scrollTo(0, 0); }; });
  $('#btnExportar').onclick = exporta;
  $('#btnCopiar').onclick = () => { const e = estado(); if (!e.eventos.length) return toast('Aún no has marcado a nadie en este aparato.'); copia(JSON.stringify(e), 'Estado copiado (' + e.eventos.length + ' anotaciones)'); };
  $('#btnImportar').onclick = importar;
  pinta();
}
function marcador() {
  const L = listaHoy();
  let contactados = 0, compras = 0;
  D.personas.forEach((p) => { const e = est(p.tel); if (e.c) contactados++; if (e.r === 'compro') compras++; });
  $('#marcador').innerHTML =
    '<div><b class="oro">' + L.hechos.length + '<span style="display:inline;color:#CFE0D6;font-size:14px"> / ' + L.T + '</span></b><span>escritos hoy (tope)</span></div>' +
    '<div><b>' + contactados.toLocaleString('es-ES') + '</b><span>contactados en total</span></div>' +
    '<div><b class="oro">' + compras + '</b><span>han comprado</span></div>';
  $('#nHoy').textContent = '(' + L.pend.length + ')';
  $('#nTodos').textContent = '(' + D.personas.length.toLocaleString('es-ES') + ')';
}
function pinta() {
  $$('nav button').forEach((b) => b.classList.toggle('on', b.dataset.t === TAB));
  marcador();
  if (TAB === 'todos') return pintaTodos();
  if (TAB === 'resumen') return pintaResumen();
  pintaHoy();
}
function ajustesHTML() {
  const R = reparto();
  return '<details class="ajustes"' + (AJ ? ' open' : '') + '><summary>✏️ Tus ajustes (tope diario, tu nombre, reparto)</summary><div class="g">' +
    '<div><label for="aTope">TÚ: CUÁNTOS MENSAJES COMO MÁXIMO AL DÍA</label><input id="aTope" type="number" min="1" max="300" inputmode="numeric" value="' + tope() + '">' +
    '<small>Propuesta: 40. Más de eso a gente que no te tiene guardado arriesga que WhatsApp limite el número.</small></div>' +
    '<div><label for="aFirma">TÚ: CON QUÉ NOMBRE FIRMAS LOS MENSAJES</label><input id="aFirma" type="text" maxlength="30" placeholder="vacío = «Te escribimos de GOLDEN OCLOCK»" value="' + h(firma()) + '">' +
    '<small>Pon el nombre que quieras que vea el cliente. Si lo dejas vacío, no sale ningún nombre.</small></div>' +
    '<div><label>TÚ: REPARTO DE LOS DE CADA DÍA POR GRUPO (%)</label><div class="rep">' +
    [1, 2, 3, 4, 5].map((s) => '<div><span>' + s + ' · ' + h(SEG[s].split(' ')[0]) + '</span><input data-rep="' + s + '" type="number" min="0" max="100" inputmode="numeric" value="' + R[s] + '"></div>').join('') +
    '</div><small>Si un grupo se queda sin gente, sus huecos pasan a los otros (orden: 2, 1, 4, 3, 5).</small></div></div></details>';
}
function engAjustes() {
  const a = $('#aTope'); if (!a) return;
  const caja = $('details.ajustes'); caja.ontoggle = () => { AJ = caja.open; };
  a.onchange = () => { AJ = true; pon(K.tope, String(parseInt(a.value, 10) || 40)); pinta(); };
  $('#aFirma').onchange = (e) => { AJ = true; pon(K.firma, e.target.value.trim()); pinta(); };
  $$('[data-rep]').forEach((i) => { i.onchange = () => { AJ = true; const r = reparto(); r[i.dataset.rep] = parseInt(i.value, 10) || 0; pon(K.rep, JSON.stringify(r)); pinta(); }; });
}
function tarjeta(p, conMsg, bloqueado) {
  const e = est(p.tel);
  const nombre = [p.nombre, p.apellidos].filter(Boolean).join(' ') || 'Sin nombre en el CRM';
  let que;
  if (p.lista && p.lista.length) {
    const u = p.lista[0];
    const pre = (e) => e ? eur(e) : 'sin precio en el CRM';
    que = '<b>Compró:</b> ' + h(u.m) + ' · ' + pre(u.e) + ' · ' + dma(u.f) +
      (p.lista.length > 1 ? '<span class="hist">Antes: ' + p.lista.slice(1).map((x) => h(x.m) + ' (' + dm(x.f) + ', ' + pre(x.e) + ')').join(' · ') + '</span>' : '') +
      '<span class="hist">' + p.compras + ' compra' + (p.compras > 1 ? 's' : '') + ' · ' + eur(p.gastado) + ' en total</span>';
  } else que = '<b>Pidió:</b> ' + h(p.pidio) + ' · ' + dma(p.alta_ult || p.alta);
  const chips = ['<span class="chip">' + h(p.motivo) + '</span>'];
  if (p.naranja) chips.push('<span class="chip nar">ya rehusó algún paquete</span>');
  if (p.canarias) chips.push('<span class="chip can">Canarias: pago por adelantado</span>');
  if (p.aissa) chips.push('<span class="chip ais">en la cola de Aissa el ' + dm(p.aissa) + '</span>');
  if (p.dudoso) chips.push('<span class="chip nar">nombre dudoso: el saludo va sin nombre</span>');
  const tx = texto(p);
  const off = bloqueado && !e.c;
  const wa = 'https://wa.me/34' + p.tel + '?text=' + encodeURIComponent(tx);
  const res = [['respondio', '💬 Respondió'], ['compro', '💰 Compró'], ['baja', '🚫 No quiere más']];
  const cls = 'tarjeta' + (e.c ? ' hecha' : '') + (e.r === 'baja' ? ' baja' : '');
  return '<div class="' + cls + '" style="--c:' + COLOR[p.seg] + '" data-tel="' + p.tel + '">' +
    '<div class="cab"><div class="nom">' + h(nombre) + '</div><div class="num">#' + p.n + ' · G' + p.seg + '</div></div>' +
    '<div class="tel">' + telBonito(p.tel) + '</div>' +
    '<div class="que">' + que + '</div><div class="chips">' + chips.join('') + '</div>' +
    (conMsg ? '<div class="msg">' + h(tx) + '</div>' : '<details><summary class="letra">Ver el mensaje</summary><div class="msg">' + h(tx) + '</div></details>') +
    '<div class="acc"><a class="' + (off ? 'off' : '') + '" href="' + (off ? '#' : wa) + '" target="_blank" rel="noopener" data-wa>' +
    (off ? 'Tope de hoy alcanzado' : '🟢 Abrir WhatsApp con el mensaje') + '</a><button data-copiar>Copiar texto</button></div>' +
    '<div class="yel"><div><div class="t">TÚ: ¿LE HAS ESCRITO?</div><button data-c class="' + (e.c ? 'on' : '') + '">' + (e.c ? '✓ Sí' : 'Marcar: sí') + '</button>' +
    (e.c ? '<div class="f">' + dma(e.c.slice(0, 10)) + ' ' + e.c.slice(11, 16) + '</div>' : '') + '</div>' +
    '<div><div class="t">TÚ: ¿RESPONDIÓ O COMPRÓ?</div>' +
    res.map(([k, t]) => '<button data-r="' + k + '" class="' + (e.r === k ? 'on' : '') + (k === 'baja' ? ' baja' : '') + '">' + t + '</button>').join('') +
    (e.crm ? '<div class="f">En el CRM: compró el ' + dma(e.crm.f) + ' (' + eur(e.crm.e) + ', fila ' + e.crm.fila + ')</div>' : '') + '</div></div></div>';
}
function engancha(cont) {
  $$('.tarjeta', cont).forEach((c) => {
    const p = PORTEL[c.dataset.tel];
    $('[data-copiar]', c).onclick = () => copia(texto(p), 'Mensaje copiado');
    $('[data-c]', c).onclick = () => { marcaContactado(p); pinta(); };
    $$('[data-r]', c).forEach((b) => { b.onclick = () => { marcaRes(p, b.dataset.r); pinta(); }; });
    const a = $('[data-wa]', c);
    a.addEventListener('click', (ev) => { if (a.classList.contains('off')) { ev.preventDefault(); toast('Tope de hoy alcanzado. Súbelo en tus ajustes si quieres más.'); } else setTimeout(() => toast('Cuando lo hayas enviado, marca «sí» en amarillo.'), 400); });
  });
}
let PORTEL = {};
function pintaHoy() {
  PORTEL = {}; D.personas.forEach((p) => { PORTEL[p.tel] = p; });
  const L = listaHoy();
  let html = ajustesHTML();
  if (L.quedan === 0) html += '<div class="aviso rojo"><b>Tope de hoy alcanzado: ' + L.hechos.length + ' de ' + L.T + '.</b> Mañana salen más. Así no arriesgas el número.</div>';
  else html += '<div class="aviso verde">Te quedan <b>' + L.quedan + '</b> de ' + L.T + ' hoy. Abre WhatsApp, envía, y marca «sí» en amarillo. Lo que respondan o compren, en la casilla de al lado.</div>';
  const porSeg = {}; L.pend.forEach((p) => { (porSeg[p.seg] = porSeg[p.seg] || []).push(p); });
  ORDEN_RELLENO.forEach((s) => {
    if (!porSeg[s]) return;
    html += '<h3 class="seg"><i class="s' + s + '">' + s + '</i>' + h(SEG[s]) + ' · ' + porSeg[s].length + '</h3>';
    html += porSeg[s].map((p) => tarjeta(p, true, L.quedan === 0)).join('');
  });
  if (!L.pend.length && L.quedan > 0) html += '<div class="aviso gris">No queda nadie sin contactar en los grupos con reparto. Cambia el reparto en tus ajustes o rehaz la lista.</div>';
  if (L.hechos.length) {
    html += '<h3 class="seg">✓ Ya escritos hoy · ' + L.hechos.length + '</h3>';
    html += L.hechos.map((p) => tarjeta(p, false, false)).join('');
  }
  $('#main').innerHTML = html;
  engAjustes(); engancha($('#main'));
}
function pintaTodos() {
  PORTEL = {}; D.personas.forEach((p) => { PORTEL[p.tel] = p; });
  const L = listaHoy();
  const q = BUSCA.toLowerCase().replace(/\s/g, '');
  const lista = D.personas.filter((p) => (!FILTRO || p.seg === FILTRO) &&
    (!q || (p.nombre + p.apellidos).toLowerCase().replace(/\s/g, '').includes(q) || p.tel.includes(q)));
  const cuenta = {}; D.personas.forEach((p) => { cuenta[p.seg] = (cuenta[p.seg] || 0) + 1; });
  let html = '<div class="filtros">' + '<button data-f="0" class="' + (!FILTRO ? 'on' : '') + '">Todos</button>' +
    [2, 1, 3, 4, 5].map((s) => '<button data-f="' + s + '" class="' + (FILTRO === s ? 'on' : '') + '">' + s + ' · ' + h(SEG[s]) + ' (' + (cuenta[s] || 0) + ')</button>').join('') + '</div>' +
    '<input class="buscar" id="busca" placeholder="Buscar por nombre o teléfono" value="' + h(BUSCA) + '">' +
    '<div class="letra">' + lista.length.toLocaleString('es-ES') + ' personas, en el orden en que conviene escribirles dentro de cada grupo.</div>';
  html += lista.slice(0, VER).map((p) => tarjeta(p, false, L.quedan === 0)).join('');
  if (lista.length > VER) html += '<button class="mas" id="mas">Ver 30 más (' + (lista.length - VER) + ' quedan)</button>';
  $('#main').innerHTML = html;
  $$('[data-f]').forEach((b) => { b.onclick = () => { FILTRO = Number(b.dataset.f); VER = 30; pinta(); }; });
  const bus = $('#busca'); bus.oninput = () => { BUSCA = bus.value; VER = 30; clearTimeout(pintaTodos.t); pintaTodos.t = setTimeout(() => { pinta(); const b2 = $('#busca'); b2.focus(); b2.setSelectionRange(b2.value.length, b2.value.length); }, 250); };
  const m = $('#mas'); if (m) m.onclick = () => { VER += 30; pinta(); };
  engancha($('#main'));
}
function pintaResumen() {
  const fila = {}; [1, 2, 3, 4, 5].forEach((s) => { fila[s] = { per: 0, c: 0, r: 0, v: 0, b: 0, e: 0 }; });
  const segDe = {}; D.personas.forEach((p) => { segDe[p.tel] = p.seg; fila[p.seg].per++; });
  const tels = new Set([...Object.keys(ST), ...Object.keys(DATOS_ST), ...Object.keys(D.crm_compras || {})]);
  tels.forEach((t) => {
    const e = est(t); const s = e.s || segDe[t]; if (!s || !fila[s] || !e.c) return;
    const f = fila[s]; f.c++;
    if (e.r === 'respondio' || e.r === 'compro') f.r++;
    if (e.r === 'compro') { f.v++; if (e.crm) f.e += e.crm.e; }
    if (e.r === 'baja') f.b++;
  });
  const T = D.tasas || {};
  const candidatos = [1, 2, 3, 4, 5].filter((s) => fila[s].c >= 10);
  let mejor = 0;
  candidatos.forEach((s) => { if (!mejor || fila[s].v / fila[s].c > fila[mejor].v / fila[mejor].c) mejor = s; });
  let html = '';
  if (mejor && fila[mejor].v > 0) {
    html += '<div class="ganador">Ahora mismo convierte mejor el <b>grupo ' + mejor + ' · ' + h(SEG[mejor]) + '</b>: ' +
      fila[mejor].v + ' compras de ' + fila[mejor].c + ' escritos (<b>' + pct(fila[mejor].v, fila[mejor].c) + '</b>). ' +
      '<span>Solo cuentan los grupos con 10 escritos o más. Sube su porcentaje en tus ajustes.</span></div>';
  } else {
    let ref = 0; [1, 2, 3, 4, 5].forEach((s) => { const a = (T.todo || {})[s]; if (a && (!ref || a.tasa > T.todo[ref].tasa)) ref = s; });
    html += '<div class="ganador">Aún no hay datos para saber qué grupo convierte mejor: hace falta que algún grupo tenga <b>10 escritos</b> y alguna compra marcada. ' +
      (ref ? '<span>De referencia, sin mensaje y con el histórico del CRM, el que más vuelve a comprar solo es el </span><b>grupo ' + ref + ' · ' + h(SEG[ref]) + '</b><span> (' + pct(T.todo[ref].compran, T.todo[ref].casos) + ' en 14 días).</span>' : '') + '</div>';
  }
  html += '<table class="res"><tr><th>Grupo</th><th>Escritos</th><th>Resp.</th><th>Compran</th><th>% compra</th></tr>' +
    [2, 1, 3, 4, 5].map((s) => { const f = fila[s]; return '<tr class="' + (s === mejor ? 'mejor' : '') + '"><td><b>' + s + '</b> · ' + h(SEG[s]) +
      '<br><small>' + f.per.toLocaleString('es-ES') + ' en la lista' + (f.e ? ' · ' + eur(f.e) + ' (CRM)' : '') + (f.b ? ' · ' + f.b + ' bajas' : '') + '</small></td><td class="n">' + f.c +
      '</td><td class="n">' + f.r + '</td><td class="n">' + f.v + '</td><td class="n"><b>' + pct(f.v, f.c) + '</b></td></tr>'; }).join('') +
    '</table><div class="letra">«Resp.» = respondieron (incluye a los que compraron). «Compran» = lo que marcas en amarillo + lo que el CRM ve después de escribirle (al rehacer la lista). Los euros salen solo del CRM.</div>';
  html += '<h3 class="seg">Referencia: cuánto vuelve a comprar cada grupo sin mensaje</h3>' +
    '<div class="letra">Histórico del CRM: cada lunes desde marzo de 2025 se miró quién estaba en cada grupo y cuántos compraron en los 14 días siguientes, sin que nadie les escribiera. Sirve para comparar: lo que pase de aquí es lo que suma el mensaje.</div>' +
    '<table class="res"><tr><th>Grupo</th><th>Todo el año</th><th>Navidad 2025</th></tr>' +
    [2, 1, 3, 4, 5].map((s) => { const a = (T.todo || {})[s] || {}, b = (T.navidad || {})[s] || {};
      return '<tr><td><b>' + s + '</b> · ' + h(SEG[s]) + (a.ticket ? '<br><small>ticket medio ' + eur(a.ticket) + '</small>' : '') + '</td><td class="n">' + pct(a.compran, a.casos) + '<br><small>' + (a.compran || 0) + ' de ' + (a.casos || 0).toLocaleString('es-ES') + '</small></td><td class="n">' +
        (b.casos ? pct(b.compran, b.casos) + '<br><small>' + b.compran + ' de ' + b.casos.toLocaleString('es-ES') + '</small>' : '—<br><small>Linktree empezó en 2026</small>') + '</td></tr>'; }).join('') +
    '</table><div class="letra">Navidad 2025 = lunes del 17/11 al 15/12 de 2025, compras hasta el 29/12. «De» cuenta persona y lunes: la misma persona sale una vez por cada lunes que estuvo en el grupo.</div>';
  const fc = D.fuera_clientes || {}, fl = D.fuera_leads || {};
  html += '<details class="fuera"><summary>Quién se ha quedado fuera y por qué</summary><p class="letra"><b>Clientes:</b></p><ul>' +
    Object.entries(fc).map(([k, v]) => '<li>' + h(k) + ': ' + v + '</li>').join('') + '</ul><p class="letra"><b>Interesados de Linktree:</b></p><ul>' +
    Object.entries(fl).map(([k, v]) => '<li>' + h(k) + ': ' + v + '</li>').join('') + '</ul></details>';
  $('#main').innerHTML = html;
}

/* ---------- exportar / importar ---------- */
function estado() {
  const ev = [];
  Object.entries(ST).forEach(([t, o]) => {
    if (o.c) ev.push({ tel: '+34' + t, t: o.c, r: 'contactado', s: o.s });
    if (o.r !== undefined && o.rt) ev.push({ tel: '+34' + t, t: o.rt, r: o.r || 'sin_resultado', s: o.s });
  });
  return { pagina: 'navidad-escribir', exportado: ahora(), lista: D.generado, firma: firma(), eventos: ev };
}
function exporta() {
  const e = estado();
  if (!e.eventos.length) return toast('Aún no has marcado a nadie en este aparato.');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(e, null, 1)], { type: 'application/json' }));
  a.download = 'navidad_escribir_estado_' + hoy() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  toast('Guárdalo en Descargas del Mac: al rehacer la lista se recoge solo.');
}
function importar() {
  const html = '<h3 class="seg">Pegar estado de otro aparato</h3><div class="letra">Pega aquí lo que copiaste con «Copiar estado» en el otro móvil u ordenador. Se suma a lo de este aparato.</div>' +
    '<textarea id="imp"></textarea><button class="mas" id="impOk">Sumar a este aparato</button><button class="mas" id="impNo">Cancelar</button>';
  $('#main').innerHTML = html;
  $('#impNo').onclick = () => pinta();
  $('#impOk').onclick = () => {
    let j; try { j = JSON.parse($('#imp').value); } catch (e) { return toast('Eso no es un estado válido.'); }
    let n = 0;
    (j.eventos || []).forEach((e) => {
      const t = String(e.tel || '').replace(/\D/g, '').slice(-9); if (!/^[67]\d{8}$/.test(t)) return;
      const o = ST[t] = ST[t] || {}; if (e.s) o.s = e.s;
      if (e.r === 'contactado') { if (!o.c || e.t < o.c) o.c = e.t; n++; }
      else if (!o.rt || e.t >= o.rt) { o.r = e.r === 'sin_resultado' ? '' : e.r; o.rt = e.t; n++; }
    });
    guarda(); toast(n + ' anotaciones sumadas'); pinta();
  };
}

arranca();
