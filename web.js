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

document.querySelector('#copiar').addEventListener('click', async () => {
  const aviso = document.querySelector('#aviso');
  try {
    await navigator.clipboard.writeText('natanloveyou');
    aviso.textContent = 'Copiado. Pégalo en "Añadir amigo" en Discord.';
  } catch {
    aviso.textContent = 'No se pudo copiar. Mi usuario es natanloveyou.';
  }
});
