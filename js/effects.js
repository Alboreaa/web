// ---------------------------------------------------------------------------
// effects.js — efectos visuales SOLO del index (todo en el navegador, sin librerías):
//  1) Red de puntos animada de fondo (canvas): los puntos flotan, se unen con líneas finas y reaccionan al ratón.
//  2) Cursor decorativo: un punto y un aro que lo sigue; el aro crece sobre los enlaces.
//  3) Iconos "magnéticos": se acercan un poco al ratón cuando está cerca.
// Si la persona prefiere menos movimiento (prefers-reduced-motion) se dibuja una imagen fija y no hay cursor/imán.
// ---------------------------------------------------------------------------
(function () {
  'use strict';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;   // ¿hay ratón? (no en móviles)

  // ======================= 1) RED DE PUNTOS ==================================
  const canvas = document.getElementById('net');
  const ctx = canvas.getContext('2d');
  const LINK = 130;          // distancia máxima (px) para unir dos puntos
  const MOUSE_R = 170;       // radio de influencia del ratón (px)
  let W = 0, H = 0, dpr = 1; // tamaño del lienzo y densidad de píxeles
  let nodes = [];            // los puntos: { x, y, vx, vy, r }
  const mouse = { x: -9999, y: -9999 };   // posición del ratón (fuera de pantalla al principio)
  const pulses = [];         // ondas que salen al hacer clic

  // Ajusta el lienzo al tamaño de la ventana y crea los puntos (menos en pantallas pequeñas, para ir ligero)
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);          // máximo 2: más sería gastar de más
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(22, Math.min(80, Math.round((W * H) / 16000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,   // velocidad lenta
      r: 1.2 + Math.random() * 1.6
    }));
  }

  // Dibuja un fotograma: mueve los puntos, une los cercanos y resalta los que están cerca del ratón
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
      if (d < MOUSE_R) { n.x += dx * .006; n.y += dy * .006; }   // el ratón los atrae suavemente
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;                        // rebotan en los bordes
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {               // línea entre puntos cercanos (más tenue cuanto más lejos)
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.22 * (1 - d / LINK)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(mouse.x - a.x, mouse.y - a.y);
      if (dm < MOUSE_R) {                                        // línea verde del punto al ratón
        ctx.strokeStyle = 'rgba(108,237,28,' + (0.55 * (1 - dm / MOUSE_R)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = dm < MOUSE_R ? 'rgba(108,237,28,.95)' : 'rgba(255,255,255,.75)';   // el punto
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
    }
    for (let i = pulses.length - 1; i >= 0; i--) {               // ondas del clic: crecen y se desvanecen
      const p = pulses[i];
      p.r += 3; p.a -= .02;
      if (p.a <= 0) { pulses.splice(i, 1); continue; }
      ctx.strokeStyle = 'rgba(108,237,28,' + p.a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.stroke();
    }
    if (!still) requestAnimationFrame(frame);                    // el navegador lo pausa solo si la pestaña no se ve
  }
  window.addEventListener('resize', () => { resize(); if (still) frame(); });
  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  window.addEventListener('mouseout', (e) => { if (!e.relatedTarget) { mouse.x = mouse.y = -9999; } });   // ratón fuera de la ventana
  window.addEventListener('click', (e) => { if (!still) pulses.push({ x: e.clientX, y: e.clientY, r: 4, a: .6 }); });
  resize();
  frame();

  // ======================= 2) CURSOR DECORATIVO ==============================
  if (fine && !still) {
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let rx = 0, ry = 0;                                          // posición actual del aro (va "persiguiendo" al ratón)
    window.addEventListener('mousemove', (e) => {
      document.body.classList.add('cursor-on');                  // muestra el cursor en el primer movimiento
      dot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      ring.classList.toggle('hot', !!e.target.closest('a, button, #ico'));   // el aro crece sobre enlaces
    }, { passive: true });
    (function follow() {
      rx += (mouse.x - rx) * .18; ry += (mouse.y - ry) * .18;    // acercamiento suave (18 % por fotograma)
      if (mouse.x > -9000) ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(follow);
    })();
  }

  // ======================= 3) ICONOS MAGNÉTICOS ==============================
  if (fine && !still) {
    const icons = [...document.querySelectorAll('#icons a')];
    window.addEventListener('mousemove', () => {
      icons.forEach((a) => {
        const r = a.getBoundingClientRect();
        const dx = mouse.x - (r.left + r.width / 2), dy = mouse.y - (r.top + r.height / 2), d = Math.hypot(dx, dy);
        // a menos de 90 px el icono se desplaza hasta 9 px hacia el ratón; si no, vuelve a su sitio
        a.style.translate = d < 90 ? (dx / d * 9 * (1 - d / 90)).toFixed(1) + 'px ' + (dy / d * 9 * (1 - d / 90)).toFixed(1) + 'px' : '0 0';
      });
    }, { passive: true });
  }
})();
