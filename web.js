const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Imagen ampliada */
const visor = document.querySelector('#visor');
const grande = visor.querySelector('img');
document.querySelectorAll('.ampliar').forEach((enlace) => {
  enlace.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    grande.src = enlace.href;
    grande.alt = enlace.querySelector('img').alt;
    visor.showModal();
  });
});
visor.addEventListener('click', (e) => { if (e.target !== grande) visor.close(); });

/* Clips: en la página van mudos y en bucle; al pulsarlos se abren con sonido */
const cine = document.querySelector('#cine');
const pelicula = cine.querySelector('video');
const enPagina = document.querySelectorAll('.clip video');
document.querySelectorAll('.clip').forEach((enlace) => {
  enlace.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    enPagina.forEach((v) => v.pause());
    pelicula.src = enlace.href;
    cine.showModal();
    pelicula.play().catch(() => {});
  });
});
cine.addEventListener('click', (e) => { if (e.target !== pelicula) cine.close(); });
cine.addEventListener('close', () => { pelicula.pause(); pelicula.removeAttribute('src'); pelicula.load(); enPagina.forEach(sigue); });

function sigue(v) {
  if (v.dataset.visible && !calma && !cine.open) v.play().catch(() => {});
  else v.pause();
}
if (innerWidth >= 900) enPagina.forEach((v) => { if (v.dataset.grande) v.src = v.dataset.grande; });
const mira = new IntersectionObserver((entradas) => entradas.forEach((e) => {
  e.target.dataset.visible = e.isIntersecting ? '1' : '';
  sigue(e.target);
}), { threshold: .3 });
enPagina.forEach((v) => mira.observe(v));

document.querySelector('#copiar').addEventListener('click', async () => {
  const aviso = document.querySelector('#aviso');
  try {
    await navigator.clipboard.writeText('natanloveyou');
    aviso.textContent = 'Copied. Paste it into "Add Friend" on Discord.';
  } catch {
    aviso.textContent = "Couldn't copy it. My username is natanloveyou.";
  }
});

/* La heladeria se enciende y se apaga */
const postre = document.querySelector('.postre');
document.querySelector('#luces').addEventListener('click', (e) => {
  const noche = postre.classList.toggle('encendida');
  e.currentTarget.textContent = noche ? 'Back to daylight' : 'Turn on the lights';
  postre.querySelector('.pastel').href = `img/polo-dulce-${noche ? 'noche' : 'dia'}.webp`;
});

/* Las seis criaturas entran una a una: seis recortes de la misma imagen */
function entranCriaturas(figura) {
  const foto = figura.querySelector('img');
  if (calma) { figura.classList.add('visto'); return; }
  const enlace = figura.querySelector('.ampliar');
  const animaciones = [];
  for (let i = 0; i < 6; i++) {
    const col = i % 3, fila = Math.floor(i / 3);
    const trozo = document.createElement('span');
    trozo.className = 'trozo';
    const arriba = fila ? 54.5 : 0, abajo = fila ? 0 : 45.5;
    trozo.style.clipPath = `inset(${arriba}% ${(2 - col) * 100 / 3}% ${abajo}% ${col * 100 / 3}%)`;
    trozo.style.transformOrigin = `${(col + .5) * 100 / 3}% ${fila ? 85 : 45}%`;
    enlace.append(trozo);
    animaciones.push(trozo.animate(
      [{ opacity: 0, transform: 'translateY(50px) scale(.9)' }, { opacity: 1, transform: 'none' }],
      { duration: 800, delay: i * 130, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' }
    ).finished);
  }
  Promise.allSettled(animaciones).then(() => {
    figura.classList.add('visto');
    enlace.querySelectorAll('.trozo').forEach((t) => t.remove());
  });
  foto.loading = 'eager';
}

const alVer = new IntersectionObserver((entradas) => {
  entradas.filter((e) => e.isIntersecting).forEach((e, i) => {
    alVer.unobserve(e.target);
    if (e.target.matches('.criaturas')) return entranCriaturas(e.target);
    e.target.style.setProperty('--espera', `${i * 80}ms`);
    e.target.classList.add('visto');
  });
}, { threshold: .15 });
document.querySelectorAll('.sube, .criaturas, .filo').forEach((el) => alVer.observe(el));

if (!calma) {
  /* La isla sigue un poco al ratón */
  const portada = document.querySelector('.portada');
  const isla = portada.querySelector('.ampliar');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, metaX = 0, metaY = 0, activo = false;
    const paso = () => {
      x += (metaX - x) * .07;
      y += (metaY - y) * .07;
      isla.style.transform = `translate(${x}px, ${y}px)`;
      activo = Math.abs(metaX - x) + Math.abs(metaY - y) > .1;
      if (activo) requestAnimationFrame(paso);
    };
    const ir = (a, b) => { metaX = a; metaY = b; if (!activo) { activo = true; requestAnimationFrame(paso); } };
    portada.addEventListener('pointermove', (e) => ir((e.clientX / innerWidth - .5) * -44, (e.clientY / innerHeight - .5) * -28));
    portada.addEventListener('pointerleave', () => ir(0, 0));
  }

  /* Brasas que suben por el templo; se paran cuando no se ve */
  const lienzo = document.querySelector('.templo canvas');
  const c = lienzo.getContext('2d');
  let ancho = 0, alto = 0, cuadro = 0, antes = 0;
  const nueva = (b = {}) => Object.assign(b, {
    x: Math.random(), y: 1.05, r: 1.2 + Math.random() * 3.2, v: .05 + Math.random() * .11,
    fase: Math.random() * 6.3, tono: 12 + Math.random() * 28
  });
  const brasas = Array.from({ length: innerWidth < 700 ? 30 : 70 }, () => { const b = nueva(); b.y = Math.random(); return b; });
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio, 2);
    ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
    lienzo.width = ancho * d; lienzo.height = alto * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  }).observe(lienzo);
  const pinta = (t) => {
    const dt = Math.min((t - antes) / 1000, .05); antes = t;
    c.clearRect(0, 0, ancho, alto);
    for (const b of brasas) {
      b.y -= b.v * dt;
      if (b.y < -.05) nueva(b);
      const px = b.x * ancho + Math.sin(t / 900 + b.fase) * 16, py = b.y * alto;
      const luz = Math.min(1, b.y * 1.6) * (.6 + .4 * Math.sin(t / 170 + b.fase));
      c.fillStyle = `hsl(${b.tono} 100% 58% / ${luz * .22})`;
      c.beginPath(); c.arc(px, py, b.r * 3.2, 0, 6.3); c.fill();
      c.fillStyle = `hsl(${b.tono} 100% 65% / ${luz})`;
      c.beginPath(); c.arc(px, py, b.r, 0, 6.3); c.fill();
    }
    cuadro = requestAnimationFrame(pinta);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(cuadro);
    if (e.isIntersecting) { antes = performance.now(); cuadro = requestAnimationFrame(pinta); }
  }).observe(lienzo);
}