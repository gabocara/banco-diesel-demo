/* Banco Diesel - demo web (sin backend). Todo corre en el navegador con datos simulados.
   La secuencia de tramas del monitor reproduce el protocolo real capturado del banco (INFORME.md 6.3). */
(function () {
  'use strict';

  // ------------------------------------------------------------------ utilidades
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
  const f2 = n => (Math.round(n * 100) / 100).toFixed(2);
  const hex2 = n => ('0' + (n & 0xFF).toString(16).toUpperCase()).slice(-2);
  const randn = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const LS = {
    get(k, d) { try { const v = localStorage.getItem('bd_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { localStorage.setItem('bd_' + k, JSON.stringify(v)); }
  };
  const config = () => Object.assign({ taller: 'Taller Diesel', tecnico: 'Administrador', email: 'admin@taller.local', monitor: true, simular: 'aleatorio' }, LS.get('config', {}));

  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  // ------------------------------------------------------------------ iconos
  const I = {
    home: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-7h6v7"/></svg>',
    apps: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    iny: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2h4v4h-4zM8 6h8v5H8zM10 11h4v8l-2 3-2-3z"/></svg>',
    bomba: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="7" width="12" height="10" rx="2"/><path d="M16 10h4v4h-4M8 7V4h4v3M7 17v3M13 17v3"/></svg>',
    db: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    hist: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
    clientes: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7M16 4a4 4 0 0 1 0 8M22 21c0-3-1.8-5.6-4.5-6.6"/></svg>',
    perfil: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>',
    config: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    salir: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    gota: '<svg viewBox="0 0 64 64" width="22" height="22"><path d="M28 6h8v10h-8zM24 16h16v8H24zM27 24h10v20l-5 12-5-12z" fill="white"/></svg>'
  };

  // Iconos de la barra F1..F8 (dibujados, estilo de la interfaz del banco)
  const FI = {
    teclado: '<svg viewBox="0 0 80 44"><rect x="2" y="4" width="76" height="36" rx="4" fill="#111"/><g fill="#fff">' +
      Array.from({ length: 3 }, (_, r) => Array.from({ length: 10 }, (_, c) => `<rect x="${7 + c * 7}" y="${9 + r * 8}" width="5" height="5" rx="1"/>`).join('')).join('') +
      '<rect x="20" y="32" width="40" height="4" rx="1"/></g></svg>',
    ayuda: '<svg viewBox="0 0 64 44"><ellipse cx="32" cy="22" rx="30" ry="20" fill="#111"/><text x="32" y="33" font-size="30" font-weight="900" text-anchor="middle" fill="#fff">?</text></svg>',
    set: '<svg viewBox="0 0 64 44"><path d="M10 38 34 14l6 6-24 24z" fill="#111"/><path d="M30 6c6-4 14-2 16 4l-6 4 2 6 6-2c2 8-6 14-14 10" fill="none" stroke="#111" stroke-width="5"/><path d="M48 38 26 16" stroke="#111" stroke-width="5"/></svg>',
    rapida: '<svg viewBox="0 0 72 44"><ellipse cx="30" cy="28" rx="18" ry="11" fill="#111"/><circle cx="50" cy="20" r="8" fill="#111"/><path d="M47 13c-2-8 0-12 3-12s2 7 1 12zM53 13c1-8 5-11 7-10s-1 7-4 11z" fill="#111"/><circle cx="13" cy="25" r="4" fill="#111"/><path d="M18 36l-8 6h8l6-5M38 36l4 6h7l-5-7" fill="#111"/><circle cx="53" cy="19" r="1.6" fill="#fff"/></svg>',
    normal: '<svg viewBox="0 0 80 44"><path d="M14 30c0-12 10-20 24-20s24 8 24 20z" fill="#111"/><path d="M62 26c4-6 10-6 14-2-2 4-6 6-12 6" fill="#111"/><rect x="18" y="30" width="7" height="8" fill="#111"/><rect x="48" y="30" width="7" height="8" fill="#111"/></svg>',
    stop: '<svg viewBox="0 0 64 44"><circle cx="32" cy="22" r="19" fill="none" stroke="#111" stroke-width="5"/><rect x="23" y="13" width="18" height="18" fill="#111"/></svg>',
    volver: '<svg viewBox="0 0 64 44"><path d="M30 6 12 22l18 16M50 6 32 22l18 16" fill="none" stroke="#111" stroke-width="5"/></svg>',
    informe: '<svg viewBox="0 0 72 44"><rect x="18" y="2" width="36" height="14" fill="#fff" stroke="#111" stroke-width="3"/><rect x="6" y="14" width="60" height="20" rx="3" fill="#111"/><rect x="16" y="28" width="40" height="14" fill="#fff" stroke="#111" stroke-width="3"/><path d="M22 34h28M22 38h20" stroke="#111" stroke-width="2"/></svg>'
  };

  // Iconos de los recuadros de medicion
  const TI = {
    rpm: '<svg viewBox="0 0 44 30"><path d="M4 24a18 18 0 0 1 36 0" fill="none" stroke="#c00" stroke-width="3" stroke-dasharray="3 2"/><path d="M22 24 32 10" stroke="#111" stroke-width="3"/></svg>',
    q: '<svg viewBox="0 0 44 30"><text x="2" y="24" font-size="22" font-weight="700">Q</text><path d="M24 26 40 4" stroke="#111" stroke-width="3"/><path d="M34 6l6-2-1 6" fill="#111"/></svg>',
    ret: '<svg viewBox="0 0 44 30"><rect x="2" y="8" width="20" height="18" fill="none" stroke="#111" stroke-width="2.5"/><path d="M12 10v12M8 18l4 4 4-4" stroke="#111" stroke-width="2.5" fill="none"/><path d="M26 26 40 4" stroke="#111" stroke-width="3"/></svg>',
    p: '<svg viewBox="0 0 44 30"><text x="0" y="26" font-size="28" font-weight="800">p</text><rect x="18" y="10" width="24" height="8" rx="2" fill="#111"/></svg>',
    bip: '<svg viewBox="0 0 44 30"><text x="0" y="24" font-size="18" font-weight="900" fill="#ccc" stroke="#111" stroke-width="1">BIP</text></svg>',
    l: '<svg viewBox="0 0 44 30"><text x="0" y="22" font-size="18" font-weight="800">L</text><path d="M20 6c6 0 6 6 0 6s6 0 6 6-6 6 0 6" fill="none" stroke="#111" stroke-width="2"/></svg>',
    reloj: '<svg viewBox="0 0 44 30"><circle cx="22" cy="15" r="12" fill="#fff" stroke="#111" stroke-width="3"/><path d="M22 7v8l6 3" stroke="#111" stroke-width="2.5" fill="none"/></svg>',
    u: '<svg viewBox="0 0 44 30"><text x="8" y="26" font-size="30" font-weight="800">U</text></svg>',
    t: '<svg viewBox="0 0 44 30"><path d="M4 26V8h4v14h8V6h6v16h20" fill="none" stroke="#111" stroke-width="2"/><path d="M16 6c4 0 4 16 10 16" fill="none" stroke="#c00" stroke-width="1.5"/></svg>',
    temp: '<svg viewBox="0 0 44 30"><rect x="6" y="6" width="32" height="20" rx="3" fill="none" stroke="#111" stroke-width="3"/><path d="M16 22V10M28 22V10" stroke="#111" stroke-width="3"/></svg>',
    a: '<svg viewBox="0 0 44 30"><circle cx="22" cy="15" r="12" fill="#fff" stroke="#111" stroke-width="3"/><text x="22" y="21" font-size="16" font-weight="800" text-anchor="middle">A</text></svg>',
    nivel: '<svg viewBox="0 0 44 30"><rect x="8" y="4" width="18" height="24" rx="2" fill="#111"/><path d="M26 10h6v14h4" fill="none" stroke="#111" stroke-width="3"/></svg>',
    igual: '<svg viewBox="0 0 44 20"><path d="M10 7h24M10 14h24" stroke="#111" stroke-width="3"/></svg>',
    flechas: '<svg viewBox="0 0 44 20"><path d="M4 10h14M26 10h14M14 5l5 5-5 5M30 5l-5 5 5 5M22 2v16" stroke="#111" stroke-width="2.5" fill="none"/></svg>'
  };

  // Ilustraciones para las tarjetas de aplicaciones
  function dibujoInyector(x, y, s, c1, c2) {
    return `<g transform="translate(${x},${y}) scale(${s})">
      <rect x="-9" y="0" width="18" height="16" rx="3" fill="${c2}"/>
      <rect x="-14" y="16" width="28" height="30" rx="4" fill="${c1}"/>
      <rect x="-20" y="22" width="12" height="8" rx="2" fill="${c2}"/>
      <rect x="-11" y="46" width="22" height="46" rx="3" fill="${c1}" opacity=".92"/>
      <rect x="-11" y="60" width="22" height="5" fill="${c2}" opacity=".6"/>
      <rect x="-7" y="92" width="14" height="18" rx="2" fill="${c2}"/>
      <path d="M-4 110h8l-2 14h-4z" fill="${c1}"/></g>`;
  }
  const ARTE = {
    inyector: `<svg viewBox="0 0 260 140" width="100%" height="140"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1d3a"/><stop offset="1" stop-color="#0f62fe"/></linearGradient></defs><rect width="260" height="140" fill="url(#g1)"/>${dibujoInyector(95, 8, .98, '#dbe4f3', '#8ea4c8')}${dibujoInyector(135, 14, .9, '#f4f6fa', '#a9b8d4')}${dibujoInyector(172, 20, .82, '#c7d3e8', '#7f95bc')}<g fill="#7dd3fc" opacity=".8"><circle cx="135" cy="134" r="2"/><circle cx="128" cy="138" r="1.5"/><circle cx="142" cy="137" r="1.5"/></g></svg>`,
    bomba: `<svg viewBox="0 0 260 140" width="100%" height="140"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b0764"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="260" height="140" fill="url(#g2)"/><g fill="#e9ddff"><rect x="70" y="48" width="100" height="56" rx="10"/><rect x="170" y="62" width="30" height="28" rx="4" fill="#c4b5fd"/><rect x="90" y="26" width="22" height="22" rx="3" fill="#c4b5fd"/><rect x="128" y="26" width="22" height="22" rx="3" fill="#c4b5fd"/><circle cx="100" cy="76" r="12" fill="#a78bfa"/><rect x="200" y="70" width="18" height="12" fill="#ddd6fe"/></g></svg>`,
    piezo: `<svg viewBox="0 0 260 140" width="100%" height="140"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#064e3b"/><stop offset="1" stop-color="#10b981"/></linearGradient></defs><rect width="260" height="140" fill="url(#g3)"/>${dibujoInyector(130, 10, 1, '#d1fae5', '#6ee7b7')}<path d="M40 70h20l8-20 10 40 10-30 8 10h20" fill="none" stroke="#a7f3d0" stroke-width="3"/></svg>`,
    heui: `<svg viewBox="0 0 260 140" width="100%" height="140"><defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c2d12"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><rect width="260" height="140" fill="url(#g4)"/><g fill="#ffedd5"><rect x="104" y="14" width="52" height="40" rx="6"/><rect x="116" y="54" width="28" height="56" rx="4"/><path d="M124 110h12l-3 22h-6z"/></g><path d="M60 40c20 0 20 20 40 20" stroke="#fed7aa" stroke-width="4" fill="none"/></svg>`,
    eui: `<svg viewBox="0 0 260 140" width="100%" height="140"><defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#64748b"/></linearGradient></defs><rect width="260" height="140" fill="url(#g5)"/><g fill="#e2e8f0"><rect x="96" y="16" width="68" height="26" rx="5"/><rect x="112" y="42" width="36" height="60" rx="4"/><path d="M122 102h16l-4 26h-8z"/><circle cx="130" cy="29" r="8" fill="#94a3b8"/></g></svg>`,
    codigo: `<svg viewBox="0 0 260 140" width="100%" height="140"><rect width="260" height="140" fill="#0e7490"/><g transform="translate(90,20)" fill="#ecfeff">${[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2],[4,0],[5,1],[4,2],[6,0],[6,2],[0,4],[2,4],[1,5],[0,6],[1,6],[2,6],[4,4],[5,5],[6,6],[4,6],[6,4],[3,3],[5,3]].map(([x,y])=>`<rect x="${x*12}" y="${y*12}" width="11" height="11"/>`).join('')}</g></svg>`,
    db: `<svg viewBox="0 0 260 140" width="100%" height="140"><rect width="260" height="140" fill="#1e3a8a"/><g fill="none" stroke="#bfdbfe" stroke-width="5"><ellipse cx="130" cy="34" rx="46" ry="14"/><path d="M84 34v70c0 8 20 14 46 14s46-6 46-14V34M84 70c0 8 20 14 46 14s46-6 46-14"/></g></svg>`,
    reportes: `<svg viewBox="0 0 260 140" width="100%" height="140"><rect width="260" height="140" fill="#334155"/><rect x="92" y="14" width="76" height="112" rx="6" fill="#f8fafc"/><g stroke="#94a3b8" stroke-width="4"><path d="M104 36h52M104 50h40M104 64h52"/></g><path d="M104 104l14-16 12 10 22-26" stroke="#22c55e" stroke-width="5" fill="none"/></svg>`
  };

  const APPS = [
    { id: 'inyector-cr', nombre: 'Inyector Common Rail', desc: 'Prueba de inyectores CR: caudal, retorno, BIP e inductancia, paso a paso.', arte: 'inyector', activa: true },
    { id: 'bomba-cr', nombre: 'Bomba Common Rail', desc: 'Caudal, presión y válvula dosificadora (ZME) de bombas CP1/CP3/HP.', arte: 'bomba', activa: true, ruta: '#/app/bomba-cr' },
    { id: 'piezo', nombre: 'Inyector Piezo', desc: 'Inyectores piezoeléctricos con perfil de tensión.', arte: 'piezo', activa: false },
    { id: 'heui', nombre: 'HEUI', desc: 'Inyectores hidráulicos accionados por aceite (CAT / Navistar).', arte: 'heui', activa: false },
    { id: 'eui', nombre: 'EUI / EUP', desc: 'Inyector bomba y bomba unitaria electrónicos.', arte: 'eui', activa: false },
    { id: 'codificacion', nombre: 'Codificación IMA / QR', desc: 'Cálculo del código de corrección para la ECU.', arte: 'codigo', activa: false },
    { id: 'base', nombre: 'Base de datos', desc: 'Planes de prueba por código: pasos, presiones y tolerancias.', arte: 'db', activa: true, ruta: '#/base' },
    { id: 'reportes', nombre: 'Historial e informes', desc: 'Resultados guardados, informes para el cliente en PDF.', arte: 'reportes', activa: true, ruta: '#/historial' }
  ];

  // ------------------------------------------------------------------ sesion
  const sesion = () => sessionStorage.getItem('bd_sesion') === '1';
  function login(u, p) {
    const pass = LS.get('pass', 'admin');
    if (u.trim().toLowerCase() === 'admin' && p === pass) { sessionStorage.setItem('bd_sesion', '1'); return true; }
    return false;
  }
  function logout() { detenerPrueba(true); sessionStorage.removeItem('bd_sesion'); location.hash = '#/login'; }

  // ------------------------------------------------------------------ router
  const root = $('#root');
  function router() {
    const h = location.hash || '#/inicio';
    if (!sesion() && h !== '#/login') { location.hash = '#/login'; return; }
    if (h === '#/login') { if (sesion()) { location.hash = '#/inicio'; return; } return vistaLogin(); }
    if (!h.startsWith('#/app/inyector-cr')) detenerPrueba(true);
    if (!h.startsWith('#/app/bomba-cr')) detenerBomba(true);
    const rutas = {
      '#/inicio': ['Inicio', vistaInicio], '#/apps': ['Aplicaciones', vistaApps], '#/base': ['Base de datos', vistaBase],
      '#/historial': ['Historial', vistaHistorial], '#/clientes': ['Clientes', vistaClientes], '#/perfil': ['Perfil', vistaPerfil],
      '#/config': ['Configuración', vistaConfig], '#/app/inyector-cr': ['Inyector Common Rail', vistaInyector],
      '#/app/bomba-cr': ['Bomba Common Rail', vistaBomba]
    };
    const ruta = Object.keys(rutas).find(k => h === k || h.startsWith(k + '?'));
    if (ruta) return marco(rutas[ruta][0], ruta, rutas[ruta][1]);
    if (h.startsWith('#/app/')) return marco('Aplicaciones', '#/apps', c => vistaProximamente(c, h.slice(6)));
    location.hash = '#/inicio';
  }
  window.addEventListener('hashchange', router);

  // ------------------------------------------------------------------ login
  function vistaLogin() {
    const cfg = config();
    root.innerHTML = `
    <div class="login">
      <div class="login-arte">
        <div class="marca"><span class="ico" style="width:40px;height:40px;border-radius:10px;background:rgba(255,255,255,.15);display:grid;place-items:center">${I.gota}</span>${esc(cfg.taller)}</div>
        <div><h1>Plataforma de pruebas para banco diesel</h1>
        <p>Inyectores y bombas common rail desde cualquier navegador: planes de prueba, resultados en vivo e informes para el cliente.</p></div>
        <small style="opacity:.6">Versión demostración · datos simulados</small>
        <svg class="fondo" viewBox="0 0 260 140">${dibujoInyector(130, 6, 1.05, '#fff', '#fff')}</svg>
      </div>
      <div class="login-form">
        <form class="login-card" id="flogin" autocomplete="off">
          <h2>Iniciar sesión</h2>
          <p class="sub">Ingresá con tu usuario del taller.</p>
          <div class="campo"><label for="u">Usuario</label><input id="u" placeholder="admin" autofocus></div>
          <div class="campo"><label for="p">Contraseña</label><input id="p" type="password" placeholder="••••••"></div>
          <div class="error" id="err"></div>
          <button class="btn full" type="submit">Ingresar</button>
          <div class="pista">Demo: usuario <b>admin</b> · contraseña <b>admin</b></div>
        </form>
      </div>
    </div>`;
    $('#flogin').addEventListener('submit', e => {
      e.preventDefault();
      if (login($('#u').value, $('#p').value)) location.hash = '#/inicio';
      else $('#err').textContent = 'Usuario o contraseña incorrectos.';
    });
  }

  // ------------------------------------------------------------------ marco con barra lateral
  function marco(titulo, ruta, vista) {
    const cfg = config();
    const it = (href, ico, txt, tag) => `<a class="item ${ruta === href ? 'activo' : ''}" href="${href}">${ico}<span class="txt">${txt}</span>${tag ? `<span class="tag">${tag}</span>` : ''}</a>`;
    const colapsado = LS.get('colapsado', false);
    root.innerHTML = `
    <div class="layout ${colapsado ? 'colapsado' : ''}">
      <aside class="side">
        <div class="logo"><span class="ico">${I.gota}</span><span class="txt">${esc(cfg.taller)}</span></div>
        <nav>
          <div class="grupo">General</div>
          ${it('#/inicio', I.home, 'Inicio')}
          ${it('#/apps', I.apps, 'Aplicaciones')}
          <div class="grupo">Pruebas</div>
          ${it('#/app/inyector-cr', I.iny, 'Inyector CR')}
          ${it('#/app/bomba-cr', I.bomba, 'Bomba CR')}
          ${it('#/base', I.db, 'Base de datos')}
          ${it('#/historial', I.hist, 'Historial')}
          ${it('#/clientes', I.clientes, 'Clientes')}
          <div class="grupo">Cuenta</div>
          ${it('#/perfil', I.perfil, 'Perfil')}
          ${it('#/config', I.config, 'Configuración')}
        </nav>
        <div class="pie"><a class="item" href="#" id="salir">${I.salir}<span class="txt">Cerrar sesión</span></a></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="burger" id="burger" title="Menú">${I.menu}</button>
          <div class="titulo">${esc(titulo)}</div>
          <div class="der">
            <span class="chip" title="El banco real se conectará mediante el agente local"><span class="punto"></span>Banco: simulador</span>
            <div class="usuario"><div class="avatar">${esc(cfg.tecnico.slice(0, 1).toUpperCase())}</div><div class="txt">${esc(cfg.tecnico)}<small>Administrador</small></div></div>
          </div>
        </header>
        <section class="contenido" id="contenido"></section>
      </div>
    </div>`;
    $('#salir').addEventListener('click', e => { e.preventDefault(); logout(); });
    $('#burger').addEventListener('click', () => { LS.set('colapsado', !LS.get('colapsado', false)); $('.layout').classList.toggle('colapsado'); });
    vista($('#contenido'));
  }

  // ------------------------------------------------------------------ inicio / aplicaciones
  function tarjetasApps() {
    return `<div class="apps">${APPS.map(a => `
      <div class="app ${a.activa ? '' : 'deshab'}" data-ruta="${a.ruta || '#/app/' + a.id}">
        <div class="img">${ARTE[a.arte]}</div>
        <div class="cuerpo"><h3>${esc(a.nombre)}</h3><p>${esc(a.desc)}</p>
        <div class="estado ${a.activa ? 'on' : 'off'}">${a.activa ? '● Disponible' : 'Próximamente'}</div></div>
      </div>`).join('')}</div>`;
  }
  function enlazarApps(c) { $$('.app', c).forEach(el => el.addEventListener('click', () => { location.hash = el.dataset.ruta; })); }

  function vistaInicio(c) {
    const h = historial();
    const hoy = new Date().toDateString();
    const ok = h.filter(x => x.aprobado).length;
    const cfg = config();
    c.innerHTML = `
      <div class="saludo"><h1>Hola, ${esc(cfg.tecnico)}</h1><p>${esc(cfg.taller)} · ${new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
      <div class="kpis">
        <div class="kpi"><div class="l">Pruebas registradas</div><div class="kv">${h.length}</div></div>
        <div class="kpi"><div class="l">Hoy</div><div class="kv">${h.filter(x => new Date(x.fecha).toDateString() === hoy).length}</div></div>
        <div class="kpi"><div class="l">Aprobados</div><div class="kv">${h.length ? Math.round(ok * 100 / h.length) : 0}%</div></div>
        <div class="kpi"><div class="l">Planes de prueba</div><div class="kv">${window.INYECTORES.length + (window.BOMBAS ? window.BOMBAS.length : 0)}</div></div>
      </div>
      <h2 class="seccion-t">Aplicaciones</h2>
      ${tarjetasApps()}`;
    enlazarApps(c);
  }
  function vistaApps(c) { c.innerHTML = `<h2 class="seccion-t">Todas las aplicaciones</h2>${tarjetasApps()}`; enlazarApps(c); }

  function vistaProximamente(c, id) {
    const a = APPS.find(x => x.id === id) || { nombre: 'Aplicación', arte: 'eui', desc: '' };
    c.innerHTML = `<div class="card" style="max-width:640px;margin:20px auto;text-align:center;padding:0;overflow:hidden">
      <div>${ARTE[a.arte]}</div><div style="padding:24px"><h2 style="margin:0 0 8px">${esc(a.nombre)}</h2>
      <p style="color:var(--suave)">${esc(a.desc)}</p><p>Este módulo se habilita en la siguiente etapa, cuando terminemos de mapear su protocolo en el banco real.</p>
      <a class="btn" href="#/inicio" style="text-decoration:none;display:inline-block">Volver al inicio</a></div></div>`;
  }

  // ------------------------------------------------------------------ base de datos
  function vistaBase(c) {
    c.innerHTML = `
      <div class="card">
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px">
          <h2 class="seccion-t" style="margin:0">Planes de prueba · Inyectores CR</h2>
          <input id="buscar" placeholder="Buscar código o marca…" style="margin-left:auto;border:1px solid var(--borde);border-radius:8px;padding:9px 12px;width:260px">
        </div>
        <table class="tabla"><thead><tr><th>Código</th><th>Marca</th><th>Curva eléctrica</th><th>Codificación</th><th>Pasos</th><th></th></tr></thead><tbody id="filas"></tbody></table>
        <p class="nota">Demo con ${window.INYECTORES.length} planes reales tomados de la base del banco (la base completa tiene más de 18.000).</p>
      </div>
      <div id="detalle"></div>`;
    const pintar = () => {
      const q = $('#buscar').value.toLowerCase();
      $('#filas').innerHTML = window.INYECTORES.filter(i => (i.codigo + ' ' + i.marca).toLowerCase().includes(q)).map(i => `
        <tr><td><b>${esc(i.codigo)}</b></td><td>${esc(i.marca)}</td><td>${esc(i.curva)}</td><td>${esc(i.codigo_tipo || '—')}</td><td>${i.pasos.length}</td>
        <td style="text-align:right"><button class="btn sec" data-ver="${esc(i.codigo)}">Ver pasos</button> <button class="btn" data-probar="${esc(i.codigo)}">Probar</button></td></tr>`).join('');
    };
    pintar();
    $('#buscar').addEventListener('input', pintar);
    c.addEventListener('click', e => {
      const v = e.target.dataset.ver, p = e.target.dataset.probar;
      if (p) location.hash = '#/app/inyector-cr?' + encodeURIComponent(p);
      if (v) {
        const i = window.INYECTORES.find(x => x.codigo === v);
        $('#detalle').innerHTML = `<div class="card" style="margin-top:16px"><h2 class="seccion-t">${esc(i.marca)} ${esc(i.codigo)}</h2>
          <table class="tabla"><thead><tr><th>Paso</th><th>Presión (bar)</th><th>rpm</th><th>Frecuencia</th><th>Pulso (µs)</th><th>Caudal (mm³)</th><th>Retorno (mm³)</th><th>Mediciones</th></tr></thead>
          <tbody>${i.pasos.map(s => `<tr><td><b>${esc(s.n)}</b></td><td>${s.bar}</td><td>${s.rpm}</td><td>${s.fr}</td><td>${s.pw}</td>
          <td>${s.q ? f1(s.q) + ' ± ' + f1(s.qt) : '—'}</td><td>${s.r ? f1(s.r) + ' ± ' + f1(s.rt) : '—'}</td><td>${s.cnt}</td></tr>`).join('')}</tbody></table></div>`;
        $('#detalle').scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // ------------------------------------------------------------------ historial
  function historial() {
    let h = LS.get('historial', null);
    if (!h) {
      const d = Date.now();
      h = [
        { id: 'D1', fecha: d - 86400000 * 2, codigo: '0445110002', marca: 'Bosch', cliente: 'Transportes del Sur', vehiculo: 'Fiat Ducato 2.8', aprobado: true, modo: 'Normal', filas: [] },
        { id: 'D2', fecha: d - 86400000, codigo: '095000-5600', marca: 'Denso', cliente: 'Juan Pérez', vehiculo: 'Toyota Hilux 3.0', aprobado: false, modo: 'Rápida', filas: [] },
        { id: 'D3', fecha: d - 3600000 * 5, codigo: 'EJBR04501D', marca: 'Delphi', cliente: 'Agro Norte SRL', vehiculo: 'Ford Transit 2.4', aprobado: true, modo: 'Rápida', filas: [] }
      ];
      LS.set('historial', h);
    }
    return h;
  }
  function vistaHistorial(c) {
    const h = historial().slice().sort((a, b) => b.fecha - a.fecha);
    c.innerHTML = `<div class="card"><div style="display:flex;align-items:center;margin-bottom:12px"><h2 class="seccion-t" style="margin:0">Pruebas realizadas</h2>
      <button class="btn sec" id="borrar" style="margin-left:auto">Borrar historial</button></div>
      ${h.length ? `<table class="tabla"><thead><tr><th>Fecha</th><th>Inyector</th><th>Cliente</th><th>Vehículo</th><th>Tipo</th><th>Resultado</th><th></th></tr></thead><tbody>
      ${h.map(x => `<tr><td>${new Date(x.fecha).toLocaleString('es-AR')}</td><td><b>${esc(x.marca)} ${esc(x.codigo)}</b></td><td>${esc(x.cliente || '—')}</td><td>${esc(x.vehiculo || '—')}</td><td>${esc(x.modo)}</td>
      <td><span class="pill ${x.aprobado ? 'ok' : 'mal'}">${x.aprobado ? 'APROBADO' : 'RECHAZADO'}</span></td>
      <td style="text-align:right">${x.filas && x.filas.length ? `<button class="btn sec" data-inf="${x.id}">Informe</button>` : '<small style="color:var(--suave)">ejemplo</small>'}</td></tr>`).join('')}
      </tbody></table>` : '<div class="vacio">Todavía no hay pruebas guardadas.</div>'}</div>`;
    const b = $('#borrar'); if (b) b.addEventListener('click', () => { if (confirm('¿Borrar todo el historial de esta demo?')) { LS.set('historial', []); vistaHistorial(c); } });
    c.addEventListener('click', e => { const id = e.target.dataset.inf; if (id) mostrarInforme(historial().find(x => x.id === id), false); });
  }

  function vistaClientes(c) {
    const h = historial();
    const m = {};
    h.forEach(x => { if (!x.cliente) return; (m[x.cliente] = m[x.cliente] || { n: 0, ult: 0, veh: x.vehiculo }); m[x.cliente].n++; m[x.cliente].ult = Math.max(m[x.cliente].ult, x.fecha); });
    const filas = Object.keys(m).sort();
    c.innerHTML = `<div class="card"><h2 class="seccion-t">Clientes</h2>${filas.length ? `<table class="tabla"><thead><tr><th>Cliente</th><th>Vehículo</th><th>Pruebas</th><th>Última</th></tr></thead><tbody>
      ${filas.map(k => `<tr><td><b>${esc(k)}</b></td><td>${esc(m[k].veh || '—')}</td><td>${m[k].n}</td><td>${new Date(m[k].ult).toLocaleDateString('es-AR')}</td></tr>`).join('')}</tbody></table>` : '<div class="vacio">Sin clientes todavía.</div>'}
      <p class="nota">Los clientes se cargan al generar el informe de una prueba.</p></div>`;
  }

  // ------------------------------------------------------------------ perfil / configuracion
  function vistaPerfil(c) {
    const cfg = config();
    c.innerHTML = `<div class="grid2">
      <div class="card"><div style="display:flex;align-items:center;gap:16px;margin-bottom:18px"><div class="avatar" style="width:64px;height:64px;font-size:26px">${esc(cfg.tecnico.slice(0, 1).toUpperCase())}</div>
        <div><h2 style="margin:0">${esc(cfg.tecnico)}</h2><div style="color:var(--suave)">Administrador · ${esc(cfg.taller)}</div></div></div>
        <div class="campo"><label>Nombre</label><input id="pn" value="${esc(cfg.tecnico)}"></div>
        <div class="campo"><label>Email</label><input id="pe" value="${esc(cfg.email)}"></div>
        <button class="btn" id="gp">Guardar perfil</button></div>
      <div class="card"><h2 class="seccion-t">Cambiar contraseña</h2>
        <div class="campo"><label>Contraseña actual</label><input id="c0" type="password"></div>
        <div class="campo"><label>Nueva contraseña</label><input id="c1" type="password"></div>
        <div class="error" id="cerr"></div><button class="btn" id="gc">Actualizar</button>
        <p class="nota">En esta demo la contraseña se guarda solo en este navegador.</p></div></div>`;
    $('#gp').addEventListener('click', () => { LS.set('config', Object.assign(config(), { tecnico: $('#pn').value.trim() || 'Administrador', email: $('#pe').value.trim() })); toast('Perfil guardado'); router(); });
    $('#gc').addEventListener('click', () => {
      if ($('#c0').value !== LS.get('pass', 'admin')) { $('#cerr').textContent = 'La contraseña actual no coincide.'; return; }
      if ($('#c1').value.length < 4) { $('#cerr').textContent = 'Usá al menos 4 caracteres.'; return; }
      LS.set('pass', $('#c1').value); $('#cerr').textContent = ''; toast('Contraseña actualizada');
    });
  }
  function vistaConfig(c) {
    const cfg = config();
    c.innerHTML = `<div class="grid2"><div class="card"><h2 class="seccion-t">Taller</h2>
      <div class="campo"><label>Nombre del taller (aparece en los informes)</label><input id="ct" value="${esc(cfg.taller)}"></div>
      <div class="campo"><label>Inyector simulado</label><select id="cs">
        <option value="aleatorio" ${cfg.simular === 'aleatorio' ? 'selected' : ''}>Aleatorio (como en la vida real)</option>
        <option value="bueno" ${cfg.simular === 'bueno' ? 'selected' : ''}>Inyector en buen estado</option>
        <option value="gastado" ${cfg.simular === 'gastado' ? 'selected' : ''}>Inyector gastado (fuera de tolerancia)</option></select></div>
      <div class="campo"><label><input type="checkbox" id="cm" ${cfg.monitor ? 'checked' : ''}> Mostrar monitor de protocolo en la prueba</label></div>
      <button class="btn" id="gcf">Guardar</button></div>
      <div class="card"><h2 class="seccion-t">Conexión con el banco</h2>
      <table class="tabla"><tr><td>Modo</td><td><span class="pill" style="background:#fff4d6;color:#8a5a00">Simulador</span></td></tr>
      <tr><td>Puerto de la placa</td><td>COM7 · 115200 baudios · 8N2</td></tr><tr><td>Agente local</td><td>Pendiente (siguiente etapa)</td></tr>
      <tr><td>Protocolo</td><td>Tramas de 8 bytes <code>EE a b c d f e suma</code></td></tr></table>
      <p class="nota">En la versión final, un agente instalado junto al banco maneja la placa y los cortes de seguridad; esta web solo elige el plan y muestra los resultados.</p></div></div>`;
    $('#gcf').addEventListener('click', () => { LS.set('config', Object.assign(config(), { taller: $('#ct').value.trim() || 'Taller Diesel', simular: $('#cs').value, monitor: $('#cm').checked })); toast('Configuración guardada'); router(); });
  }

  // ------------------------------------------------------------------ prueba de inyector
  // Protocolo real (capturado): suma PC->banco incluye EE; banco->PC no. Presion: cuentas = 1.19654*bar + 414.96
  const PRES_K = 1.19654, PRES_O = 414.96;
  const tramaPC = (a, b, c = 0, d = 0, f = 0, e = 0) => { const x = [0xEE, a, b, c, d, f, e]; x.push(x.reduce((s, v) => s + v, 0) & 0xFF); return x; };
  const tramaBanco = (a, b, c = 0, d = 0, f = 0, e = 0) => { const x = [0xEE, a, b, c, d, f, e]; x.push(x.slice(1).reduce((s, v) => s + v, 0) & 0xFF); return x; };
  const u16 = n => [n & 0xFF, (n >> 8) & 0xFF];

  let P = null;   // estado de la prueba de inyector en curso
  let PB = null;  // estado de la prueba de bomba en curso
  let LOGT = null; // prueba cuyo log alimenta el monitor
  let timer = null;

  function filasPasos(iny) {
    const filas = [];
    iny.pasos.forEach((s, i) => {
      if (s.q > 0) filas.push({ paso: i, nombre: s.n, tipo: 'q', nom: s.q, tol: s.qt });
      if (s.r > 0 && (s.q === 0 || /^(VL|VE)$/i.test(s.n))) filas.push({ paso: i, nombre: s.q === 0 ? s.n : s.n + '(R)', tipo: 'r', nom: s.r, tol: s.rt, sufijo: '(R)' });
    });
    return filas;
  }

  function vistaInyector(c) {
    const pedido = decodeURIComponent((location.hash.split('?')[1] || ''));
    const iny = window.INYECTORES.find(i => i.codigo === pedido) || (P && P.iny) || window.INYECTORES[0];
    const cfg = config();
    c.innerHTML = `
      <div style="overflow-x:auto">
      <div class="prueba" id="prueba">
        <div class="p-sup">
          <div class="p-izq">
            <div class="foto"><svg viewBox="0 0 220 150" width="210" height="150">${dibujoInyector(60, 8, 1.05, '#9aa3ad', '#3d4550')}${dibujoInyector(110, 14, 1, '#b9c1ca', '#4b5563')}${dibujoInyector(160, 6, .98, '#8c96a1', '#2f3741')}</svg></div>
            <div class="et">Part Number</div>
            <select id="selIny">${window.INYECTORES.map(i => `<option value="${esc(i.codigo)}" ${i.codigo === iny.codigo ? 'selected' : ''}>${esc(i.codigo)} · ${esc(i.marca)}</option>`).join('')}</select>
            <div class="et">Test Step</div><div class="val" id="pasoAct">—</div>
          </div>
          <div class="p-der">
            <div class="p-titulo"><h2>Injector Test</h2><span class="estado-p" id="estadoP">Listo</span></div>
            <div class="p-cuerpo">
              <div class="canales">${[1, 2, 3, 4, 5, 6].map(n => `<div class="canal"><input type="checkbox" ${n === 1 ? 'checked' : ''} disabled> ${n} <input type="text" placeholder="${n === 1 ? 'SN' : ''}"></div>`).join('')}</div>
              <div class="tiles">
                ${tile('rpm', '/min', 'rpm')}${tile('q', 'mm3/H', 'qi')}${tile('ret', 'mm3/H', 'qr')}${tile('p', 'MPa', 'pr')}${tile('bip', 'µS', 'bip')}${tile('l', 'µH', 'ind')}
                ${tile('reloj', 'S', 'tm', true)}${tileU()}${tile('t', 'µS', 'pw', true)}${tile('temp', '℃', 'tp')}${tileA()}${tileNivel()}
              </div>
            </div>
          </div>
        </div>
        <div class="p-medio">
          <div class="opciones">
            <label><input type="checkbox" id="fwd"> FWD</label><label><input type="checkbox" id="rev" checked> REV</label>
            <div style="height:20px"></div>
            <label><input type="checkbox" id="vopen" checked> Open</label><label><input type="checkbox" id="vclose"> Close</label>
          </div>
          <div class="medidores">${medidor('mQ', 'Q_Inj')}${medidor('mR', 'Q_Ret')}${medidor('mL', 'Inductance')}${medidor('mT', 'T_Response')}</div>
          <div class="pasos" id="pasos"></div>
        </div>
        <div class="fbar">
          ${fb('F1', 'Keyboard', FI.teclado, 'k1')}${fb('F2', 'Help', FI.ayuda, 'k2')}${fb('F3', 'Set', FI.set, 'k3')}${fb('F4', 'Fast Test', FI.rapida, 'k4')}
          ${fb('F5', 'Normal Test', FI.normal, 'k5')}${fb('F6', 'Stop', FI.stop, 'k6')}${fb('F7', 'Back', FI.volver, 'k7')}${fb('F8', 'Report', FI.informe, 'k8')}
        </div>
      </div></div>
      <div class="monitor card" id="monitor" style="${cfg.monitor ? '' : 'display:none'}">
        <div class="cab"><h3>Monitor de protocolo</h3><span class="chip"><span class="punto"></span>tramas reales del banco, valores simulados</span>
        <button class="btn sec" id="limpiar" style="margin-left:auto;padding:6px 12px">Limpiar</button></div>
        <pre id="log"><span class="cm">// Esperando inicio de prueba…</span></pre>
        <div class="nota">Verde = PC → banco · naranja = banco → PC. Presión: cuentas = 1,19654 × bar + 415 (medido en el banco real, prueba 0445110002).</div>
      </div>`;

    if (!P || P.iny.codigo !== iny.codigo || !P.corriendo) nuevaPrueba(iny);
    pintarPasos(); pintarTiles();
    $('#selIny').addEventListener('change', e => { if (P && P.corriendo) { toast('Detené la prueba para cambiar de inyector'); e.target.value = P.iny.codigo; return; } location.hash = '#/app/inyector-cr?' + encodeURIComponent(e.target.value); });
    $('#k4').addEventListener('click', () => iniciar('rapida'));
    $('#k5').addEventListener('click', () => iniciar('normal'));
    $('#k6').addEventListener('click', () => detenerPrueba(false));
    $('#k7').addEventListener('click', () => { location.hash = '#/inicio'; });
    $('#k8').addEventListener('click', () => { if (!P.resultados.length) { toast('Corré una prueba para generar el informe'); return; } mostrarInforme(armarRegistro(), true); });
    $('#k3').addEventListener('click', () => { location.hash = '#/config'; });
    $('#k2').addEventListener('click', ayuda);
    $('#k1').addEventListener('click', () => toast('Teclado en pantalla: disponible en la versión táctil'));
    $('#limpiar').addEventListener('click', () => { $('#log').innerHTML = ''; });
    if (P.log.length) P.log.forEach(l => escribirLog(l, true));
  }

  function tile(ic, un, id, sinFlechas) {
    return `<div class="tile"><div class="ic">${TI[ic]}${sinFlechas ? '' : TI.flechas}${TI.igual}</div>
      <div class="vals"><div class="un">${un}</div><div class="v" id="${id}0">—</div><div class="v" id="${id}1">—</div><div class="v gris" id="${id}2">0</div></div></div>`;
  }
  function tileU() {
    return `<div class="tile"><div class="ic">${TI.u}<b style="font-size:15px">Boost</b><b style="font-size:14px">R (Ω)</b></div>
      <div class="vals"><div class="un">V</div><div class="v" id="u0">24.0</div><div class="v" id="u1">0.0</div><div class="v" id="u2">0.0</div></div></div>`;
  }
  function tileA() {
    return `<div class="tile"><div class="ic">${TI.a}<b style="font-size:11px">I_Pump</b><b style="font-size:11px">I_Drv</b><b style="font-size:11px">PWM %</b></div>
      <div class="vals"><div class="un">A</div><div class="v" id="a0">0.00</div><div class="v" id="a1">0.00</div><div class="v" id="a2">0.00</div></div></div>`;
  }
  function tileNivel() {
    return `<div class="tile"><div class="ic">${TI.nivel}<b style="font-size:12px">F I</b><b style="font-size:12px">E I</b></div>
      <div class="vals"><div class="un">%</div><div class="v" id="niv">80</div></div></div>`;
  }
  function medidor(id, nom) {
    return `<div class="medidor"><div class="nom">${nom}</div><div class="caja"><div class="barra" id="${id}b" style="height:0"></div>
      <div class="linea" id="${id}s" style="bottom:85%"><span>—</span></div><div class="linea" id="${id}i" style="bottom:15%"><span>—</span></div></div>
      <div class="lectura" id="${id}v">0.0</div></div>`;
  }
  const fb = (k, t, svg, id) => `<button class="fbtn" id="${id}"><span class="t">${t}</span><span class="b"><span class="k">${k}</span>${svg}</span></button>`;

  function nuevaPrueba(iny) {
    detenerPrueba(true);
    P = { iny, filas: filasPasos(iny), resultados: [], corriendo: false, paso: -1, fase: 'listo', t: 0, modo: null, log: [],
      live: { rpm: 0, bar: 0, temp: 26 + Math.random() * 4, qi: 0, qr: 0, bip: 0, ind: 0, drv: 0, pwm: 0, boost: 0, res: 0 },
      calidad: null, inicio: null };
  }

  function iniciar(modo) {
    if (P.corriendo) return;
    const iny = P.iny; nuevaPrueba(iny);
    const cfg = config();
    P.modo = modo; P.corriendo = true; P.inicio = Date.now(); LOGT = P;
    P.calidad = cfg.simular === 'bueno' ? 0.25 : cfg.simular === 'gastado' ? 1.4 : (Math.random() < .55 ? 0.3 : 0.9);
    P.live.ind = 180 + Math.random() * 60; P.live.res = 0.22 + Math.random() * 0.08;
    $('#log').innerHTML = '';
    log('cm', `// ${modo === 'rapida' ? 'Fast Test' : 'Normal Test'} · ${iny.marca} ${iny.codigo} · ${new Date().toLocaleTimeString('es-AR')}`);
    log('cm', '// Inicialización: caudalímetros, DRV a 1000 Hz, PID de presión (float32)');
    tx(0x02, 0x13, 0x00, 0x3C); tx(0x07, 0x02, 0x01, 0xB4); tx(0x07, 0x1A, 0x01, ...u16(1000));
    const fl = v => Array.from(new Uint8Array(new Float32Array([v]).buffer));
    tx(0x07, 0x09, ...fl(0.06)); tx(0x07, 0x0A, ...fl(0.01)); tx(0x07, 0x0B, 0, 0, 0, 0);
    pintarPasos();
    siguientePaso();
    timer = setInterval(tick, 200);
  }

  function siguientePaso() {
    P.paso++;
    if (P.paso >= P.iny.pasos.length) return finalizar();
    const s = P.iny.pasos[P.paso];
    P.fase = 'presion'; P.t = 0;
    P.estab = P.modo === 'rapida' ? 2 : 5;
    P.medir = Math.max(4, Math.round(s.cnt / (P.modo === 'rapida' ? 6 : 2.5)));
    // resultado "real" de este paso segun la calidad del inyector simulado
    P.objetivo = {};
    P.filas.filter(f => f.paso === P.paso).forEach(f => {
      let desv = randn() * f.tol * 0.45 * P.calidad;
      if (P.calidad > 1 && Math.random() < .6) desv = (Math.random() < .5 ? -1 : 1) * f.tol * (1.1 + Math.random() * .6);
      P.objetivo[f.tipo] = Math.max(0, f.nom + desv);
    });
    P.objetivoBip = s.bip + randn() * s.bipt * .15;
    const cuentas = Math.round(s.bar * PRES_K + PRES_O);
    log('cm', `// Paso ${s.n}: ${s.bar} bar → ${cuentas} cuentas · ${s.fr} · ${s.pw} µs`);
    tx(0x02, 0x14, 0x00, 0x08); tx(0x11, 0x01, 0xAA, 0x00, 0x01); tx(0x02, 0x10, 0x01); tx(0x07, 0x04, ...u16(cuentas));
    tx(0x0A, 0x0E, 0xAA); tx(0x0A, 0x0F, 0xAA);
    $('#pasoAct') && ($('#pasoAct').textContent = s.n);
    pintarPasos();
  }

  function tick() {
    if (!P || !P.corriendo) return;
    const s = P.iny.pasos[P.paso], L = P.live, dt = 0.2;
    P.t += dt;
    L.rpm += (s.rpm - L.rpm) * 0.25 + randn() * 2;
    L.temp += (40 - L.temp) * 0.02 + randn() * 0.05;
    const dif = s.bar - L.bar; L.bar += clamp(dif, -450 * dt, 450 * dt) + randn() * 1.5;
    L.drv = 0.55 + L.bar / 2600 + randn() * 0.01; L.pwm = 18 + L.bar / 80 + randn() * 0.3;
    const inyectando = P.fase === 'medir' || P.fase === 'estab';
    L.boost = s.pw > 0 && inyectando ? 100 + randn() * 0.6 : 0;
    if (P.fase === 'presion') {
      if (Math.round(P.t * 5) % 5 === 0) rx(0x03, 0x01, ...u16(Math.round(L.bar * PRES_K + PRES_O)), ...u16(Math.round(L.bar * PRES_K + PRES_O)));
      if (Math.abs(dif) < 15) { P.fase = 'estab'; P.t = 0; if (s.pw > 0) { tx(0x11, 0x02, ...u16(s.fr)); tx(0x11, 0x03, ...u16(s.pw)); tx(0x11, 0x01, 0x55); log('cm', '// Inyección ON (11 01 55)'); } }
    } else if (P.fase === 'estab') {
      if (P.t >= P.estab) { P.fase = 'medir'; P.t = 0; log('cm', `// Midiendo ${P.medir} s…`); }
    } else if (P.fase === 'medir') {
      const k = clamp(P.t / P.medir, 0, 1);
      if (P.objetivo.q != null) L.qi = P.objetivo.q * (0.6 + 0.4 * k) + randn() * P.objetivo.q * 0.02 * (1 - k);
      else L.qi = 0;
      L.qr = (P.objetivo.r != null ? P.objetivo.r : (s.r || 0)) * (0.6 + 0.4 * k) + randn() * 0.4 * (1 - k);
      L.bip = s.pw > 0 ? P.objetivoBip + randn() * 4 : 0;
      if (Math.round(P.t * 5) % 10 === 0) { tx(0x02, 0x0B, 0x02, s.cnt & 0xFF); rx(0x03, 0x01, ...u16(Math.round(L.bar * PRES_K + PRES_O)), ...u16(Math.round(L.bar * PRES_K + PRES_O))); }
      if (P.t >= P.medir) cerrarPaso();
    }
    pintarTiles();
  }

  function cerrarPaso() {
    const s = P.iny.pasos[P.paso];
    P.filas.filter(f => f.paso === P.paso).forEach(f => {
      const v = P.objetivo[f.tipo];
      P.resultados.push({ fila: f, valor: v, ok: Math.abs(v - f.nom) <= f.tol + 1e-9 });
    });
    if (s.pw > 0) { tx(0x11, 0x01, 0xAA, 0x00, 0x01); }
    P.live.qi = 0; P.live.qr = 0;
    pintarPasos();
    siguientePaso();
  }

  function finalizar() {
    clearInterval(timer); timer = null;
    P.corriendo = false; P.fase = 'fin';
    log('cm', '// Fin de prueba: presión a 0 (07 04 335 = 415 − 80) y DRV apagada');
    tx(0x07, 0x04, ...u16(335)); tx(0x07, 0x03, 0x01); tx(0x11, 0x01, 0xAA, 0x00, 0x01);
    P.live.rpm = 0; P.live.bar = 0; P.live.boost = 0; P.live.drv = 0; P.live.pwm = 0; P.live.bip = 0; P.live.ind = 0;
    pintarTiles(); pintarPasos();
    const reg = armarRegistro();
    const h = historial(); h.push(reg); LS.set('historial', h);
    toast(reg.aprobado ? 'Prueba finalizada: APROBADO' : 'Prueba finalizada: RECHAZADO');
  }

  function detenerPrueba(silencioso) {
    if (timer) { clearInterval(timer); timer = null; }
    if (P && P.corriendo) {
      P.corriendo = false; P.fase = 'detenido';
      if (!silencioso) { log('cm', '// STOP: inyección y presión cortadas'); tx(0x11, 0x01, 0xAA, 0x00, 0x01); tx(0x07, 0x04, ...u16(335)); toast('Prueba detenida'); }
      P.live.rpm = 0; P.live.bar = 0; P.live.boost = 0;
      if ($('#prueba')) { pintarTiles(); pintarPasos(); }
    }
  }

  function armarRegistro() {
    const aprobado = P.resultados.length > 0 && P.resultados.every(r => r.ok) && P.resultados.length === P.filas.length;
    return { id: 'P' + Date.now(), fecha: Date.now(), tipo: 'iny', unidad: 'mm³', codigo: P.iny.codigo, marca: P.iny.marca, modo: P.modo === 'rapida' ? 'Rápida' : 'Normal',
      aprobado, cliente: '', vehiculo: '', canal: 1,
      filas: P.resultados.map(r => ({ nombre: r.fila.nombre, tipo: r.fila.tipo, nom: r.fila.nom, tol: r.fila.tol, valor: r.valor, ok: r.ok })) };
  }

  // ------------------------------------------------------------------ pintado
  function setV(id, txt, clase) { const el = document.getElementById(id); if (!el) return; el.textContent = txt; el.className = 'v' + (clase ? ' ' + clase : ''); }

  function pintarTiles() {
    if (!$('#prueba') || !P) return;
    const s = P.iny.pasos[Math.max(0, Math.min(P.paso, P.iny.pasos.length - 1))];
    const L = P.live, run = P.corriendo, midiendo = P.fase === 'medir';
    setV('rpm0', run ? s.rpm : (s.rpm || 0)); setV('rpm1', 50);
    setV('rpm2', run ? Math.round(L.rpm) : 0, run ? (Math.abs(L.rpm - s.rpm) <= 50 ? 'ok' : 'mal') : 'gris');
    setV('qi0', f1(s.q || 0)); setV('qi1', f1(s.qt || 0)); setV('qi2', f1(L.qi), midiendo && s.q ? (Math.abs(L.qi - s.q) <= s.qt ? 'ok' : 'mal') : 'ok');
    setV('qr0', f1(s.r || 0)); setV('qr1', f1(s.rt || 0)); setV('qr2', f1(L.qr), midiendo && s.r ? (Math.abs(L.qr - s.r) <= s.rt ? 'ok' : 'mal') : 'ok');
    setV('pr0', f1(s.bar / 10)); setV('pr1', '1.0'); setV('pr2', f1(Math.max(0, L.bar) / 10), run && Math.abs(L.bar - s.bar) <= 10 ? 'ok' : (run ? 'mal' : 'ok'));
    setV('bip0', s.bip); setV('bip1', s.bipt); setV('bip2', Math.round(L.bip), 'gris');
    setV('ind0', '--'); setV('ind1', '--'); setV('ind2', run ? Math.round(L.ind) : 0, 'gris');
    const total = P.corriendo ? (P.fase === 'medir' ? P.medir : P.estab) : (P.modo === 'normal' ? 60 : 60);
    setV('tm0', P.corriendo ? total : 60); setV('tm1', P.corriendo && P.fase === 'estab' ? Math.max(0, Math.ceil(P.estab - P.t)) : 0);
    setV('tm2', P.corriendo ? Math.max(0, Math.ceil((P.fase === 'medir' ? P.medir : P.estab) - P.t)) : 0, 'gris');
    setV('u0', '24.0'); setV('u1', f1(L.boost), L.boost > 90 ? 'ok' : ''); setV('u2', f1(run ? L.res : 0));
    setV('pw0', s.pw); setV('pw1', s.fr); setV('pw2', 0, 'gris');
    setV('tp0', '40.0'); setV('tp1', '2.0'); setV('tp2', f1(L.temp), Math.abs(L.temp - 40) <= 2 ? 'ok' : 'mal');
    setV('a0', '0.00'); setV('a1', f2(run ? L.drv : 0)); setV('a2', f2(run ? L.pwm : 0));
    setV('niv', 80, 'mal');
    medidorSet('mQ', s.q ? s.q - s.qt : 0, s.q ? s.q + s.qt : 0, L.qi, midiendo && s.q ? Math.abs(L.qi - s.q) > s.qt : false);
    medidorSet('mR', s.r ? Math.max(0, s.r - s.rt) : 0, s.r ? s.r + s.rt : 0, L.qr, false);
    medidorSet('mL', 100, 600, run ? L.ind : 0, false, true);
    medidorSet('mT', 200, 1400, L.bip, false, true);
    const ep = $('#estadoP');
    if (ep) {
      const txt = { listo: 'Listo', presion: 'Subiendo presión…', estab: 'Estabilizando…', medir: 'Midiendo…', fin: 'Finalizada', detenido: 'Detenida' }[P.fase] || '';
      ep.textContent = (P.corriendo ? (P.modo === 'rapida' ? 'Fast · ' : 'Normal · ') : '') + txt;
      ep.className = 'estado-p' + (P.corriendo ? ' run' : P.fase === 'fin' ? ' fin' : '');
    }
    ['k4', 'k5', 'k8', 'k7'].forEach(k => { const b = document.getElementById(k); if (b) b.disabled = P.corriendo && k !== 'k6'; });
    const k6 = document.getElementById('k6'); if (k6) k6.disabled = !P.corriendo;
    const sel = $('#selIny'); if (sel) sel.disabled = P.corriendo;
  }

  function medidorSet(id, min, max, val, mal, entero) {
    const lo = $('#' + id + 'i'), hi = $('#' + id + 's'), b = $('#' + id + 'b'), v = $('#' + id + 'v');
    if (!b) return;
    lo.querySelector('span').textContent = entero ? Math.round(min) : f1(min);
    hi.querySelector('span').textContent = entero ? Math.round(max) : f1(max);
    const rango = (max - min) || 1;
    const pct = max > 0 && val > 0 ? clamp(15 + (val - min) / rango * 70, 1, 100) : 0;
    b.style.height = pct + '%'; b.className = 'barra' + (mal ? ' mal' : '');
    v.textContent = entero ? Math.round(val) : f1(val);
  }

  function pintarPasos() {
    const cont = $('#pasos'); if (!cont || !P) return;
    cont.innerHTML = P.filas.map(f => {
      const r = P.resultados.find(x => x.fila === f);
      const actual = P.corriendo && f.paso === P.paso;
      return `<div class="paso ${actual ? 'actual' : ''}"><div class="nom">${esc(f.nombre)}</div>
        <div class="ref">${f1(f.nom)}(${f1(Math.max(0, f.nom - f.tol))}-${f1(f.nom + f.tol)})${f.sufijo || ''}</div>
        <div class="med ${r ? (r.ok ? 'ok' : 'mal') : ''}">${r ? f1(r.valor) : '0.0'}</div>
        <div class="res ${r ? (r.ok ? 'ok' : 'mal') : ''}">${r ? (r.ok ? '✓' : '✗') : ''}</div></div>`;
    }).join('');
  }

  // ------------------------------------------------------------------ monitor de protocolo
  function linea(tipo, bytes) { return { tipo, txt: bytes.map(hex2).join(' ') }; }
  function tx(...a) { log('tx', linea('tx', tramaPC(...a)).txt); }
  function rx(...a) { log('rx', linea('rx', tramaBanco(...a)).txt); }
  function log(tipo, txt) {
    const base = LOGT || P || PB;
    const t = ((Date.now() - (base && base.inicio || Date.now())) / 1000).toFixed(1).padStart(6, ' ');
    const l = { tipo, txt, t };
    if (base) { base.log.push(l); if (base.log.length > 400) base.log.shift(); }
    escribirLog(l);
  }
  function escribirLog(l) {
    const pre = $('#log'); if (!pre) return;
    const pref = l.tipo === 'tx' ? 'PC→ ' : l.tipo === 'rx' ? '←BANCO ' : '';
    const span = document.createElement('span'); span.className = l.tipo;
    span.textContent = (l.tipo === 'cm' ? '' : l.t + 's  ' + pref) + l.txt + '\n';
    pre.appendChild(span);
    while (pre.childNodes.length > 400) pre.removeChild(pre.firstChild);
    pre.scrollTop = pre.scrollHeight;
  }

  // ------------------------------------------------------------------ informe
  function mostrarInforme(reg, nuevo) {
    const cfg = config();
    const esBomba = reg.tipo === 'bomba';
    const unidad = reg.unidad || (esBomba ? 'ml' : 'mm³');
    const pieza = esBomba ? 'Bomba' : 'Inyector';
    const etqMed = t => esBomba ? (t === 'q' ? 'Caudal entregado' : 'Retorno / fuga') : (t === 'q' ? 'Caudal inyección' : 'Retorno');
    const fondo = document.createElement('div'); fondo.className = 'modal-fondo';
    fondo.innerHTML = `<div class="modal imprimible">
      <div class="mcab no-print"><h3>Informe de prueba</h3><button class="x" title="Cerrar">×</button></div>
      <div class="mcuerpo informe">
        <div class="enc"><div><h2>${esc(cfg.taller)}</h2><div style="color:var(--suave)">Informe de prueba de ${esBomba ? 'bomba' : 'inyector'} common rail</div></div>
          <div style="text-align:right;font-size:13px">${new Date(reg.fecha).toLocaleString('es-AR')}<br>N.º ${esc(reg.id)}</div></div>
        <div class="datos">
          <div><b>${pieza}</b>${esc(reg.marca)} ${esc(reg.codigo)}</div><div><b>Tipo de prueba</b>${esc(reg.modo)}</div><div><b>Técnico</b>${esc(cfg.tecnico)}</div>
          <div><b>Cliente</b><input id="icli" value="${esc(reg.cliente)}" placeholder="Nombre del cliente" style="width:100%;border:1px solid var(--borde);border-radius:6px;padding:6px"></div>
          <div><b>Vehículo</b><input id="iveh" value="${esc(reg.vehiculo)}" placeholder="Marca, modelo, patente" style="width:100%;border:1px solid var(--borde);border-radius:6px;padding:6px"></div>
          <div><b>Canal</b>1</div>
        </div>
        <table class="tabla"><thead><tr><th>Paso</th><th>Medición</th><th>Referencia</th><th>Rango</th><th>Medido</th><th>Resultado</th></tr></thead><tbody>
        ${reg.filas.map(f => `<tr><td><b>${esc(f.nombre)}</b></td><td>${etqMed(f.tipo)} (${unidad})</td><td>${f1(f.nom)}</td><td>${f1(Math.max(0, f.nom - f.tol))} – ${f1(f.nom + f.tol)}</td><td><b>${f1(f.valor)}</b></td>
        <td><span class="pill ${f.ok ? 'ok' : 'mal'}">${f.ok ? 'OK' : 'FUERA'}</span></td></tr>`).join('')}</tbody></table>
        <div class="veredicto" style="background:${reg.aprobado ? 'var(--ok-bg)' : 'var(--mal-bg)'};color:${reg.aprobado ? '#15803d' : '#b91c1c'}">
          ${reg.aprobado ? pieza.toUpperCase() + ' APROBADA: todos los pasos dentro de tolerancia' : pieza.toUpperCase() + ' RECHAZADA: hay pasos fuera de tolerancia'}</div>
        <div class="firma"><div>Firma del técnico</div><div>Conformidad del cliente</div></div>
      </div>
      <div class="mpie no-print"><button class="btn sec" id="icerrar">Cerrar</button><button class="btn sec" id="iguardar">Guardar datos</button><button class="btn" id="iimp">Imprimir / PDF</button></div>
    </div>`;
    document.body.appendChild(fondo);
    const cerrar = () => fondo.remove();
    $('.x', fondo).addEventListener('click', cerrar); $('#icerrar', fondo).addEventListener('click', cerrar);
    fondo.addEventListener('click', e => { if (e.target === fondo) cerrar(); });
    const guardar = () => {
      const h = historial(); const x = h.find(y => y.id === reg.id) || (nuevo ? reg : null);
      if (!x) return;
      x.cliente = $('#icli', fondo).value.trim(); x.vehiculo = $('#iveh', fondo).value.trim();
      if (!h.includes(x)) h.push(x);
      LS.set('historial', h);
    };
    $('#iguardar', fondo).addEventListener('click', () => { guardar(); toast('Datos del cliente guardados'); });
    $('#iimp', fondo).addEventListener('click', () => { guardar(); window.print(); });
  }

  function ayuda() {
    const fondo = document.createElement('div'); fondo.className = 'modal-fondo';
    fondo.innerHTML = `<div class="modal" style="max-width:560px"><div class="mcab"><h3>Ayuda rápida</h3><button class="x">×</button></div>
      <div class="mcuerpo" style="line-height:1.6">
      <b>F4 Fast Test</b>: prueba rápida, todos los pasos con tiempos cortos.<br>
      <b>F5 Normal Test</b>: prueba completa con estabilización y medición largas.<br>
      <b>F6 Stop</b>: corta inyección y presión.<br><b>F8 Report</b>: informe para el cliente (imprimir o PDF).<br><br>
      Elegí el código en <b>Part Number</b>. En <b>Configuración</b> podés simular un inyector bueno o gastado.<br>
      <small style="color:var(--suave)">Atajos de teclado: F4, F5, F6, F7 y F8.</small></div></div>`;
    document.body.appendChild(fondo);
    fondo.addEventListener('click', e => { if (e.target === fondo || e.target.classList.contains('x')) fondo.remove(); });
  }

  // ================================================================== BOMBA CR
  function filasPasosBomba(b) {
    const filas = [];
    b.pasos.forEach((s, i) => {
      if (s.q > 0) filas.push({ paso: i, nombre: s.n, tipo: 'q', nom: s.q, tol: s.qt });
      if (s.r > 0) filas.push({ paso: i, nombre: (s.q > 0 ? s.n + '(R)' : s.n), tipo: 'r', nom: s.r, tol: s.rt, sufijo: '(R)' });
    });
    return filas;
  }

  function tileB(ic, un, id, sinFlechas) {
    return `<div class="tile"><div class="ic">${TI[ic]}${sinFlechas ? '' : TI.flechas}${TI.igual}</div>
      <div class="vals"><div class="un">${un}</div><div class="v" id="${id}0">—</div><div class="v" id="${id}1">—</div><div class="v gris" id="${id}2">0</div></div></div>`;
  }

  function vistaBomba(c) {
    const pedido = decodeURIComponent((location.hash.split('?')[1] || ''));
    const bo = window.BOMBAS.find(i => i.codigo === pedido) || (PB && PB.bomba) || window.BOMBAS[0];
    const cfg = config();
    c.innerHTML = `
      <div style="overflow-x:auto">
      <div class="prueba" id="pruebaB">
        <div class="p-sup">
          <div class="p-izq">
            <div class="foto"><svg viewBox="0 0 220 150" width="210" height="150">
              <rect x="40" y="46" width="110" height="64" rx="10" fill="#9aa3ad"/><rect x="150" y="60" width="34" height="34" rx="5" fill="#6b7280"/>
              <rect x="60" y="20" width="26" height="26" rx="4" fill="#6b7280"/><rect x="104" y="20" width="26" height="26" rx="4" fill="#6b7280"/>
              <circle cx="78" cy="80" r="16" fill="#b9c1ca"/><circle cx="78" cy="80" r="6" fill="#4b5563"/>
              <rect x="184" y="70" width="22" height="14" fill="#8c96a1"/><rect x="20" y="74" width="20" height="10" fill="#8c96a1"/></svg></div>
            <div class="et">Part Number</div>
            <select id="selBomba">${window.BOMBAS.map(i => `<option value="${esc(i.codigo)}" ${i.codigo === bo.codigo ? 'selected' : ''}>${esc(i.codigo)} · ${esc(i.familia)}</option>`).join('')}</select>
            <div class="et">Familia</div><div class="val" style="font-size:13px">${esc(bo.familia)} · ${esc(bo.modelo)}</div>
            <div class="et">Test Step</div><div class="val" id="pasoActB">—</div>
          </div>
          <div class="p-der">
            <div class="p-titulo"><h2>Pump Test</h2><span class="estado-p" id="estadoPB">Listo</span></div>
            <div class="p-cuerpo">
              <div class="tiles">
                ${tileB('rpm', '/min', 'brpm')}${tileB('q', 'ml', 'bq')}${tileB('ret', 'ml', 'br')}
                ${tileB('p', 'MPa', 'bp')}${tileB('a', 'A', 'bz')}${tileB('reloj', 'S', 'btm', true)}
              </div>
              <div class="nota" style="margin-top:8px">Giro de la bomba, presión de rail, caudal entregado, retorno y corriente de la válvula dosificadora (ZME/IMV/SCV).</div>
            </div>
          </div>
        </div>
        <div class="p-medio">
          <div class="opciones">
            <label><input type="checkbox" id="bfwd" checked> FWD</label><label><input type="checkbox" id="brev"> REV</label>
            <div style="height:20px"></div>
            <label><input type="checkbox" id="bzme" checked> ZME</label><label><input type="checkbox" id="bret" checked> Retorno</label>
          </div>
          <div class="medidores">${medidor('bmQ', 'Q_Pump')}${medidor('bmR', 'Q_Ret')}${medidor('bmZ', 'I_ZME')}${medidor('bmP', 'P_Rail')}</div>
          <div class="pasos" id="pasosB"></div>
        </div>
        <div class="fbar">
          ${fb('F1', 'Keyboard', FI.teclado, 'k1')}${fb('F2', 'Help', FI.ayuda, 'k2')}${fb('F3', 'Set', FI.set, 'k3')}${fb('F4', 'Fast Test', FI.rapida, 'k4')}
          ${fb('F5', 'Normal Test', FI.normal, 'k5')}${fb('F6', 'Stop', FI.stop, 'k6')}${fb('F7', 'Back', FI.volver, 'k7')}${fb('F8', 'Report', FI.informe, 'k8')}
        </div>
      </div></div>
      <div class="monitor card" id="monitor" style="${cfg.monitor ? '' : 'display:none'}">
        <div class="cab"><h3>Monitor de protocolo</h3><span class="chip"><span class="punto"></span>tramas reales del banco, valores simulados</span>
        <button class="btn sec" id="limpiarB" style="margin-left:auto;padding:6px 12px">Limpiar</button></div>
        <pre id="log"><span class="cm">// Esperando inicio de prueba de bomba…</span></pre>
        <div class="nota">Verde = PC → banco · naranja = banco → PC. Motor: 33 01 (rpm). ZME: 33 02 (corriente ×100). Presión: 07 04 (cuentas = 1,19654 × bar + 415).</div>
      </div>`;

    if (!PB || PB.bomba.codigo !== bo.codigo || !PB.corriendo) nuevaPruebaB(bo);
    pintarPasosB(); pintarTilesB();
    $('#selBomba').addEventListener('change', e => { if (PB && PB.corriendo) { toast('Detené la prueba para cambiar de bomba'); e.target.value = PB.bomba.codigo; return; } location.hash = '#/app/bomba-cr?' + encodeURIComponent(e.target.value); });
    $('#k4').addEventListener('click', () => iniciarB('rapida'));
    $('#k5').addEventListener('click', () => iniciarB('normal'));
    $('#k6').addEventListener('click', () => detenerBomba(false));
    $('#k7').addEventListener('click', () => { location.hash = '#/inicio'; });
    $('#k8').addEventListener('click', () => { if (!PB.resultados.length) { toast('Corré una prueba para generar el informe'); return; } mostrarInforme(armarRegistroB(), true); });
    $('#k3').addEventListener('click', () => { location.hash = '#/config'; });
    $('#k2').addEventListener('click', ayuda);
    $('#k1').addEventListener('click', () => toast('Teclado en pantalla: disponible en la versión táctil'));
    $('#limpiarB').addEventListener('click', () => { $('#log').innerHTML = ''; });
    if (PB.log.length) PB.log.forEach(l => escribirLog(l));
  }

  function nuevaPruebaB(bomba) {
    detenerBomba(true);
    PB = { bomba, filas: filasPasosBomba(bomba), resultados: [], corriendo: false, paso: -1, fase: 'listo', t: 0, modo: null, log: [],
      live: { rpm: 0, bar: 0, zme: 0, q: 0, r: 0, temp: 26 + Math.random() * 4 }, calidad: null, inicio: null };
  }

  function iniciarB(modo) {
    if (PB.corriendo) return;
    const bomba = PB.bomba; nuevaPruebaB(bomba);
    const cfg = config();
    PB.modo = modo; PB.corriendo = true; PB.inicio = Date.now(); LOGT = PB;
    PB.calidad = cfg.simular === 'bueno' ? 0.25 : cfg.simular === 'gastado' ? 1.4 : (Math.random() < .55 ? 0.3 : 0.9);
    $('#log').innerHTML = '';
    log('cm', `// ${modo === 'rapida' ? 'Fast Test' : 'Normal Test'} · ${bomba.marca} ${bomba.codigo} (${bomba.familia}) · ${new Date().toLocaleTimeString('es-AR')}`);
    log('cm', `// Inicialización: caudalímetros, DRV a ${bomba.freq} Hz, PID de presión (float32)`);
    tx(0x02, 0x13, 0x00, 0x3C); tx(0x07, 0x02, 0x01, 0xB4); tx(0x07, 0x1A, 0x01, ...u16(bomba.freq));
    const fl = v => Array.from(new Uint8Array(new Float32Array([v]).buffer));
    tx(0x07, 0x09, ...fl(0.08)); tx(0x07, 0x0A, ...fl(0.01)); tx(0x07, 0x0B, 0, 0, 0, 0);
    pintarPasosB();
    siguientePasoB();
    timer = setInterval(tickB, 200);
  }

  function siguientePasoB() {
    PB.paso++;
    if (PB.paso >= PB.bomba.pasos.length) return finalizarB();
    const s = PB.bomba.pasos[PB.paso];
    PB.fase = 'motor'; PB.t = 0;
    PB.estab = PB.modo === 'rapida' ? 2 : 4;
    PB.medir = Math.max(4, Math.round((s.cnt || 25) / (PB.modo === 'rapida' ? 6 : 2.5)));
    PB.objetivo = {};
    PB.filas.filter(f => f.paso === PB.paso).forEach(f => {
      let desv = randn() * f.tol * 0.45 * PB.calidad;
      if (PB.calidad > 1 && Math.random() < .6) desv = (Math.random() < .5 ? -1 : 1) * f.tol * (1.1 + Math.random() * .6);
      PB.objetivo[f.tipo] = Math.max(0, f.nom + desv);
    });
    const cuentas = Math.round(s.bar * PRES_K + PRES_O);
    const zmeC = Math.round((s.zme || 0) * 100);
    log('cm', `// Paso ${s.n}: ${s.rpm} rpm · ${s.bar} bar → ${cuentas} cuentas · ZME ${f2(s.zme || 0)} A`);
    tx(0x0A, 0x07, 0x01); tx(0x33, 0x01, ...u16(s.rpm)); tx(0x07, 0x04, ...u16(cuentas)); tx(0x33, 0x02, ...u16(zmeC)); tx(0x02, 0x10, ...u16(cuentas));
    $('#pasoActB') && ($('#pasoActB').textContent = s.n);
    pintarPasosB();
  }

  function tickB() {
    if (!PB || !PB.corriendo) return;
    const s = PB.bomba.pasos[PB.paso], L = PB.live, dt = 0.2;
    PB.t += dt;
    L.rpm += (s.rpm - L.rpm) * 0.22 + randn() * 3;
    L.zme += ((s.zme || 0) - L.zme) * 0.3 + randn() * 0.02;
    L.temp += (40 - L.temp) * 0.02 + randn() * 0.05;
    const dif = s.bar - L.bar; L.bar += clamp(dif, -450 * dt, 450 * dt) + randn() * 1.5;
    if (PB.fase === 'motor') {
      if (Math.abs(L.rpm - s.rpm) < 40) { PB.fase = 'presion'; PB.t = 0; log('cm', `// Motor a ${s.rpm} rpm · consigna de presión enviada`); }
    } else if (PB.fase === 'presion') {
      if (Math.round(PB.t * 5) % 5 === 0) rx(0x03, 0x01, ...u16(Math.round(L.bar * PRES_K + PRES_O)), ...u16(Math.round(L.bar * PRES_K + PRES_O)));
      if (Math.abs(dif) < 15) { PB.fase = 'estab'; PB.t = 0; }
    } else if (PB.fase === 'estab') {
      if (PB.t >= PB.estab) { PB.fase = 'medir'; PB.t = 0; log('cm', `// Midiendo ${PB.medir} s (caudal y retorno)…`); }
    } else if (PB.fase === 'medir') {
      const k = clamp(PB.t / PB.medir, 0, 1);
      L.q = (PB.objetivo.q != null ? PB.objetivo.q : 0) * (0.6 + 0.4 * k) + randn() * (PB.objetivo.q || 0) * 0.02 * (1 - k);
      L.r = (PB.objetivo.r != null ? PB.objetivo.r : (s.r || 0)) * (0.6 + 0.4 * k) + randn() * 0.4 * (1 - k);
      if (Math.round(PB.t * 5) % 10 === 0) { tx(0x02, 0x0B, 0x02, s.cnt & 0xFF); rx(0x03, 0x01, ...u16(Math.round(L.bar * PRES_K + PRES_O)), ...u16(Math.round(L.bar * PRES_K + PRES_O))); rx(0x07, 0x1C, ...u16(Math.round(L.zme / (3.3 / 4095 / 20 / 0.025)))); }
      if (PB.t >= PB.medir) cerrarPasoB();
    }
    pintarTilesB();
  }

  function cerrarPasoB() {
    const s = PB.bomba.pasos[PB.paso];
    PB.filas.filter(f => f.paso === PB.paso).forEach(f => {
      const v = PB.objetivo[f.tipo];
      PB.resultados.push({ fila: f, valor: v, ok: Math.abs(v - f.nom) <= f.tol + 1e-9 });
    });
    PB.live.q = 0; PB.live.r = 0;
    pintarPasosB();
    siguientePasoB();
  }

  function finalizarB() {
    clearInterval(timer); timer = null;
    PB.corriendo = false; PB.fase = 'fin';
    log('cm', '// Fin de prueba: motor a 0, presión a 0 (07 04 335) y DRV apagada');
    tx(0x33, 0x01, 0, 0); tx(0x0A, 0x07, 0x00); tx(0x07, 0x04, ...u16(335)); tx(0x07, 0x03, 0x01);
    PB.live.rpm = 0; PB.live.bar = 0; PB.live.zme = 0; PB.live.q = 0; PB.live.r = 0;
    pintarTilesB(); pintarPasosB();
    const reg = armarRegistroB();
    const h = historial(); h.push(reg); LS.set('historial', h);
    toast(reg.aprobado ? 'Prueba finalizada: APROBADA' : 'Prueba finalizada: RECHAZADA');
  }

  function detenerBomba(silencioso) {
    if (timer) { clearInterval(timer); timer = null; }
    if (PB && PB.corriendo) {
      PB.corriendo = false; PB.fase = 'detenido';
      if (!silencioso) { log('cm', '// STOP: motor y presión cortados'); tx(0x33, 0x01, 0, 0); tx(0x07, 0x04, ...u16(335)); toast('Prueba detenida'); }
      PB.live.rpm = 0; PB.live.bar = 0; PB.live.zme = 0; PB.live.q = 0; PB.live.r = 0;
      if ($('#pruebaB')) { pintarTilesB(); pintarPasosB(); }
    }
  }

  function armarRegistroB() {
    const aprobado = PB.resultados.length > 0 && PB.resultados.every(r => r.ok) && PB.resultados.length === PB.filas.length;
    return { id: 'B' + Date.now(), fecha: Date.now(), tipo: 'bomba', unidad: 'ml', codigo: PB.bomba.codigo, marca: PB.bomba.marca, modo: PB.modo === 'rapida' ? 'Rápida' : 'Normal',
      aprobado, cliente: '', vehiculo: '', canal: 1,
      filas: PB.resultados.map(r => ({ nombre: r.fila.nombre, tipo: r.fila.tipo, nom: r.fila.nom, tol: r.fila.tol, valor: r.valor, ok: r.ok })) };
  }

  function pintarTilesB() {
    if (!$('#pruebaB') || !PB) return;
    const s = PB.bomba.pasos[Math.max(0, Math.min(PB.paso, PB.bomba.pasos.length - 1))];
    const L = PB.live, run = PB.corriendo, midiendo = PB.fase === 'medir';
    setV('brpm0', s.rpm || 0); setV('brpm1', 50);
    setV('brpm2', run ? Math.round(L.rpm) : 0, run ? (Math.abs(L.rpm - s.rpm) <= 50 ? 'ok' : 'mal') : 'gris');
    setV('bq0', f1(s.q || 0)); setV('bq1', f1(s.qt || 0)); setV('bq2', f1(Math.max(0, L.q)), midiendo && s.q ? (Math.abs(L.q - s.q) <= s.qt ? 'ok' : 'mal') : 'ok');
    setV('br0', f1(s.r || 0)); setV('br1', f1(s.rt || 0)); setV('br2', f1(Math.max(0, L.r)), midiendo && s.r ? (Math.abs(L.r - s.r) <= s.rt ? 'ok' : 'mal') : 'ok');
    setV('bp0', f1((s.bar || 0) / 10)); setV('bp1', '1.0'); setV('bp2', f1(Math.max(0, L.bar) / 10), run && Math.abs(L.bar - s.bar) <= 10 ? 'ok' : (run ? 'mal' : 'ok'));
    setV('bz0', f2(s.zme || 0)); setV('bz1', '0.30'); setV('bz2', f2(run ? Math.max(0, L.zme) : 0), run ? 'ok' : 'gris');
    setV('btm0', PB.corriendo ? (PB.fase === 'medir' ? PB.medir : PB.estab) : 60);
    setV('btm1', PB.corriendo && PB.fase === 'estab' ? Math.max(0, Math.ceil(PB.estab - PB.t)) : 0);
    setV('btm2', PB.corriendo ? Math.max(0, Math.ceil((PB.fase === 'medir' ? PB.medir : PB.estab) - PB.t)) : 0, 'gris');
    medidorSet('bmQ', s.q ? Math.max(0, s.q - s.qt) : 0, s.q ? s.q + s.qt : 0, L.q, midiendo && s.q ? Math.abs(L.q - s.q) > s.qt : false);
    medidorSet('bmR', s.r ? Math.max(0, s.r - s.rt) : 0, s.r ? s.r + s.rt : 0, L.r, false);
    medidorSet('bmZ', 0, Math.max(1, (s.zme || 1) * 1.3), run ? L.zme : 0, false);
    medidorSet('bmP', 0, Math.max(100, (s.bar || 100) * 1.2), run ? Math.max(0, L.bar) : 0, false, true);
    const ep = $('#estadoPB');
    if (ep) {
      const txt = { listo: 'Listo', motor: 'Acelerando bomba…', presion: 'Subiendo presión…', estab: 'Estabilizando…', medir: 'Midiendo…', fin: 'Finalizada', detenido: 'Detenida' }[PB.fase] || '';
      ep.textContent = (PB.corriendo ? (PB.modo === 'rapida' ? 'Fast · ' : 'Normal · ') : '') + txt;
      ep.className = 'estado-p' + (PB.corriendo ? ' run' : PB.fase === 'fin' ? ' fin' : '');
    }
    ['k4', 'k5', 'k8', 'k7'].forEach(k => { const b = document.getElementById(k); if (b) b.disabled = PB.corriendo && k !== 'k6'; });
    const k6 = document.getElementById('k6'); if (k6) k6.disabled = !PB.corriendo;
    const sel = $('#selBomba'); if (sel) sel.disabled = PB.corriendo;
  }

  function pintarPasosB() {
    const cont = $('#pasosB'); if (!cont || !PB) return;
    cont.innerHTML = PB.filas.map(f => {
      const r = PB.resultados.find(x => x.fila === f);
      const actual = PB.corriendo && f.paso === PB.paso;
      return `<div class="paso ${actual ? 'actual' : ''}"><div class="nom">${esc(f.nombre)}</div>
        <div class="ref">${f1(f.nom)}(${f1(Math.max(0, f.nom - f.tol))}-${f1(f.nom + f.tol)})${f.sufijo || ''}</div>
        <div class="med ${r ? (r.ok ? 'ok' : 'mal') : ''}">${r ? f1(r.valor) : '0.0'}</div>
        <div class="res ${r ? (r.ok ? 'ok' : 'mal') : ''}">${r ? (r.ok ? '✓' : '✗') : ''}</div></div>`;
    }).join('');
  }

  document.addEventListener('keydown', e => {
    const enApp = location.hash.startsWith('#/app/inyector-cr') || location.hash.startsWith('#/app/bomba-cr');
    if (!enApp || document.querySelector('.modal-fondo')) return;
    const m = { F2: 'k2', F3: 'k3', F4: 'k4', F5: 'k5', F6: 'k6', F7: 'k7', F8: 'k8' }[e.key];
    if (m) { e.preventDefault(); const b = document.getElementById(m); if (b && !b.disabled) b.click(); }
  });

  router();
})();
