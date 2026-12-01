/* Lanzador GOLDEN OCLOCK — abre una app de Apps Script con icono y nombre propios.
   Desde el 27/10/2026 se entra SOLO con el PIN (Boveda.acceso): la app de Google da un token de 30 días que va en la bóveda.
   La clave larga queda como llave de emergencia en Ajustes (plegada) y, si ya estaba en este móvil, se sigue usando.
   (Antes: el enlace con su clave se pegaba UNA vez y se guardaba solo en este móvil, DENTRO DE LA BÓVEDA, cifrado con el PIN.)
   Nunca se guarda en el servidor ni en este archivo. Desde el 26/10/2026 ya no queda en claro en el móvil. */
(function () {
  'use strict';
  var C = window.LZ; // configuración de cada app (en su index.html)
  var K_ENLACE = 'lz_' + C.id + '_enlace';
  var K_MODO = 'lz_' + C.id + '_modo';

  function leerLS(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function escribirLS(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch (e) { return false; } }
  // El enlace con la clave va en la bóveda (abierta con el PIN); el modo de apertura puede quedarse en claro.
  var B = null, SECRETO = 'enlace_' + C.id;
  // 01/12/2026 (Rodri: «quítale el PIN a la APP»): la APP se abre SIN PIN. El enlace con la clave larga se guarda
  // en este móvil (como antes del 26/10). Basta entrar una vez (con el PIN o pegando la clave) y ya no lo vuelve a pedir.
  // Para volver atrás: quitar todo lo que use SIN_PIN / K_DIRECTO (o poner SIN_PIN = false).
  var SIN_PIN = C.id === 'app', K_DIRECTO = 'lz_' + C.id + '_directo';
  function leer(k) { if (k === K_ENLACE) return B ? (B.leer(SECRETO) || '') : ''; return leerLS(k); }
  function escribir(k, v) { if (k === K_ENLACE) { if (!B) return false; B.guardar(SECRETO, v || null); return true; } return escribirLS(k, v); }

  var ua = navigator.userAgent || '';
  var esIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var instalada = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var a in (attrs || {})) e.setAttribute(a, attrs[a]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* Comprueba y limpia el enlace pegado. Devuelve {ok, url, error, aviso}. */
  function validar(texto) {
    texto = String(texto || '').trim();
    var m = texto.match(/https:\/\/script\.google\.com\/[^\s"'<>]+/);
    if (!m && C.base && /^[A-Za-z0-9_-]{16,}$/.test(texto)) {
      // Solo la clave: se monta el enlace con la dirección de la app.
      var uk = new URL(C.base);
      if (C.vista) uk.searchParams.set(C.param || 'v', C.vista);
      uk.searchParams.set('k', texto);
      return { ok: true, url: uk.toString(), aviso: '' };
    }
    if (!m) return { ok: false, error: 'Eso no parece ni la clave ni el enlace. Copia el valor de la clave entero, sin espacios.' };
    var u;
    try { u = new URL(m[0]); } catch (e) { return { ok: false, error: 'El enlace está cortado. Cópialo otra vez entero.' }; }
    if (!/\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)) return { ok: false, error: 'Ese enlace no es el de la app (tiene que acabar en /exec…).' };
    if (!u.searchParams.get('k')) return { ok: false, error: 'Al enlace le falta la clave (la parte k=…). Copia el enlace completo, no el de sin clave.' };
    var aviso = '';
    var P = C.param || 'v';
    if (P !== 'vista' && u.searchParams.has('vista')) u.searchParams.delete('vista'); // 19/10: el enlace de la APP sirve para VENDER (v=vender, sin vista=app)
    if (C.vista && u.searchParams.get(P) !== C.vista) { u.searchParams.set(P, C.vista); aviso = 'He añadido ' + P + '=' + C.vista + ' al enlace.'; }
    if (C.prefijo && u.pathname.indexOf('/macros/s/' + C.prefijo) !== 0) aviso += (aviso ? ' ' : '') + 'Ojo: este enlace no parece el de ' + C.titulo + ' (esperaba uno que empieza por ' + C.prefijo + '…). Si es el bueno, adelante.';
    return { ok: true, url: u.toString(), aviso: aviso };
  }

  function modoActual() {
    var m = leer(K_MODO);
    if (m === 'marco' && !C.marcoListo) m = 'fuera'; // el modo «dentro» aún no funciona: la página sale en blanco
    if (m === 'marco' || m === 'fuera' || m === 'safari') return m;
    return C.marcoListo ? 'marco' : 'fuera';
  }

  /* ---------- Pantalla de arranque ---------- */
  function arrancar(enlace) {
    var modo = modoActual();
    var s = $('splash');
    s.style.display = 'flex';
    var cancelado = false;
    $('splash-ajustes').onclick = function (ev) { ev.preventDefault(); cancelado = true; ajustes(); };

    if (modo === 'fuera' || modo === 'safari') {
      $('splash-estado').textContent = 'Abriendo…';
      setTimeout(function () {
        if (cancelado) return;
        if (modo === 'safari' && esIOS) location.href = 'x-safari-' + enlace;
        else location.href = enlace;
      }, 1500);
      // Si a los 8 s seguimos aquí, algo no ha ido bien: se ofrece la otra forma.
      setTimeout(function () { if (!cancelado) { $('splash-ayuda').style.display = 'block'; } }, 8000);
      $('splash-abrir-fuera').onclick = function (ev) { ev.preventDefault(); location.href = (esIOS ? 'x-safari-' : '') + enlace; };
      return;
    }
    // Modo marco: la app dentro, a pantalla completa, con nuestro icono.
    $('splash-estado').textContent = 'Cargando…';
    var f = el('iframe', {
      id: 'marco', src: enlace, title: C.titulo,
      allow: 'camera *; microphone *; geolocation *; clipboard-read *; clipboard-write *; fullscreen *; autoplay *; web-share *'
    });
    document.body.appendChild(f);
    var visto = false;
    function mostrar() { if (visto || cancelado) return; visto = true; s.classList.add('fuera'); setTimeout(function () { s.style.display = 'none'; }, 350); }
    window.addEventListener('message', function (ev) {
      if (ev && ev.data && (ev.data === 'golden-listo' || ev.data.golden === 'listo')) mostrar();
    });
    f.addEventListener('load', function () { setTimeout(mostrar, C.marcoListo ? 2500 : 600); });
    setTimeout(function () {
      if (!visto && !cancelado) { $('splash-ayuda').style.display = 'block'; }
    }, 15000);
    $('splash-abrir-fuera').onclick = function (ev) { ev.preventDefault(); location.href = enlace; };
  }

  /* ---------- Pantalla de ajustes ---------- */
  function ajustes() {
    $('splash').style.display = 'none';
    var m = $('marco'); if (m) m.parentNode.removeChild(m);
    var a = $('ajustes'); a.style.display = 'block';
    var enlace = (SIN_PIN && leerLS(K_DIRECTO)) || leer(K_ENLACE);

    $('aviso-instalar').style.display = (esIOS && !instalada) ? 'block' : 'none';
    $('estado-guardado').innerHTML = enlace
      ? '<span class="ok">Guardado en este móvil</span> · termina en …' + enlace.slice(-6).replace(/[<>&]/g, '')
      : '<span class="no">Todavía no hay enlace guardado en este móvil</span>';
    $('campo').value = '';
    $('mensaje').textContent = ''; $('mensaje').className = 'mensaje';

    var modo = modoActual();
    $('op-marco').style.display = C.marcoListo ? 'flex' : 'none';
    $('modo-marco').checked = modo === 'marco';
    $('modo-fuera').checked = modo === 'fuera';
    $('modo-safari').checked = modo === 'safari';
    $('modo-marco').onchange = $('modo-fuera').onchange = $('modo-safari').onchange = function () {
      escribir(K_MODO, $('modo-marco').checked ? 'marco' : ($('modo-safari').checked ? 'safari' : 'fuera'));
    };

    $('btn-pegar').onclick = function () {
      if (!navigator.clipboard || !navigator.clipboard.readText) { $('campo').focus(); return; }
      navigator.clipboard.readText().then(function (t) { $('campo').value = t; comprobar(); })
        .catch(function () { $('campo').focus(); msg('No me deja leer el portapapeles: mantén el dedo en la casilla y pulsa Pegar.', 'no'); });
    };
    $('campo').oninput = comprobar;
    function msg(t, c) { $('mensaje').textContent = t; $('mensaje').className = 'mensaje ' + (c || ''); }
    function comprobar() {
      var t = $('campo').value.trim();
      if (!t) { msg(''); return null; }
      var r = validar(t);
      if (!r.ok) { msg(r.error, 'no'); return null; }
      msg('Correcto.' + (r.aviso ? ' ' + r.aviso : ''), r.aviso ? 'ojo' : 'ok');
      return r;
    }
    $('btn-guardar').onclick = function () {
      var r = comprobar();
      if (!r) { if (!$('campo').value.trim()) msg('Pega primero el enlace.', 'no'); return; }
      if (SIN_PIN) { escribirLS(K_DIRECTO, r.url); a.style.display = 'none'; if (location.hash) history.replaceState(null, '', location.pathname); arrancar(r.url); return; }
      conBoveda().then(function () {
        if (!B || !escribir(K_ENLACE, r.url)) { msg('Sin el PIN no se guarda la clave en este móvil.', 'no'); return; }
        a.style.display = 'none';
        if (location.hash) history.replaceState(null, '', location.pathname);
        arrancar(r.url);
      });
    };
    $('btn-abrir').style.display = enlace ? 'inline-block' : 'none';
    $('btn-abrir').onclick = function () {
      a.style.display = 'none';
      if (location.hash) history.replaceState(null, '', location.pathname);
      arrancar((SIN_PIN && leerLS(K_DIRECTO)) || leer(K_ENLACE));
    };
    $('btn-borrar').style.display = enlace ? 'inline-block' : 'none';
    $('btn-borrar').onclick = function () { escribirLS(K_DIRECTO, ''); escribir(K_ENLACE, ''); ajustes(); msg('Enlace borrado de este móvil.', 'ok'); };
  }

  // Entra con el PIN (27/10/2026: Boveda.acceso; en un aparato nuevo el PIN lo comprueba la app y no se pega nada).
  // Lo que hubiera en claro de versiones anteriores se mete dentro y se borra.
  function conBoveda() {
    if (B) return Promise.resolve(B);
    if (!window.Boveda) return Promise.resolve(null);
    var migrar = {}; var enClaro = leerLS(K_ENLACE); if (enClaro) migrar[SECRETO] = enClaro;
    return (Boveda.acceso ? Boveda.acceso({ titulo: C.titulo, propia: SECRETO, migrar: migrar }) : Boveda.abrir({ titulo: C.titulo, migrar: migrar })).then(function (b) {
      if (b) { B = b; escribirLS(K_ENLACE, ''); }
      return B;
    });
  }
  // El enlace con la credencial de la bóveda: la clave larga si la hay; si no, el token del PIN.
  function montar(cred) {
    var u = new URL((cred.indexOf('tk_') === 0 && C.baseToken) || C.base);
    if (C.vista) u.searchParams.set(C.param || 'v', C.vista);
    u.searchParams.set('k', cred); return u.toString();
  }
  function sinEntrar(texto) {
    var s = $('splash'); s.style.display = 'flex'; $('splash-estado').textContent = texto;
    $('splash-ayuda').style.display = 'block'; $('splash-ayuda').innerHTML = '<a href="#" id="splash-otra">Volver a probar</a>';
    $('splash-otra').onclick = function (ev) { ev.preventDefault(); location.reload(); };
    $('splash-ajustes').onclick = function (ev) { ev.preventDefault(); ajustes(); };
  }
  document.addEventListener('DOMContentLoaded', function () {
    var directo = SIN_PIN ? leerLS(K_DIRECTO) : '';
    if (directo) { if (location.hash === '#ajustes') ajustes(); else arrancar(directo); return; }
    if (SIN_PIN && !window.__conPin) {
      // Sin enlace guardado: se pega la clave una vez (DB_CLAVE) o se entra UNA vez con el PIN; luego, nunca más.
      ajustes();
      var det = document.querySelector('details.emergencia'); if (det) det.open = true;
      if (!$('btn-con-pin')) {
        var bp = el('button', { id: 'btn-con-pin', type: 'button', 'class': 'secundario' }, 'Entrar una vez con el PIN');
        bp.onclick = function () { window.__conPin = true; $('ajustes').style.display = 'none'; entrarConPin(); };
        $('ajustes').insertBefore(bp, $('ajustes').children[1]);
      }
      return;
    }
    entrarConPin();
  });
  function entrarConPin() {
    conBoveda().then(function () {
      if (!B) { sinEntrar('Sin el PIN no se abre.'); return; }
      var enlace = leer(K_ENLACE);
      // 27/10: sin enlace propio se usa la clave común de la bóveda (la de la APP, guardada desde cualquier página). Antes (19/10): solo VENDER con la de la APP.
      if (!enlace && B.credencial) { var cred = B.credencial(SECRETO); if (cred) enlace = montar(cred); }   // 27/10: clave común o token del PIN
      if (enlace && enlace.indexOf('k=tk_') < 0) { var r = validar(enlace); if (r.ok && r.url !== enlace) { enlace = r.url; if (leer(K_ENLACE)) escribir(K_ENLACE, enlace); } }
      if (SIN_PIN && enlace && enlace.indexOf('k=tk_') < 0) escribirLS(K_DIRECTO, enlace);   // clave larga: la próxima vez sin PIN
      if (location.hash === '#ajustes') ajustes(); else if (enlace) arrancar(enlace); else sinEntrar('La app no ha dado acceso. Vuelve a probar con tu PIN.');
    });
  }
})();
