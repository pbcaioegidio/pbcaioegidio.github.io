// A etiqueta do topo: código de barras gerado do nome e a "impressão" saindo da impressora.
(() => {
  const etiqueta = document.getElementById('etiqueta');
  const barras = document.getElementById('barras');
  const codigo = document.getElementById('codigo');
  const botao = document.getElementById('reimprimir');
  const area = document.querySelector('.impressora-area');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Código de barras a partir do texto (sempre igual para o mesmo texto).
  const texto = 'CAIO EGIDIO FULL STACK';
  let semente = 0;
  for (const c of texto) semente = (semente * 31 + c.charCodeAt(0)) >>> 0;
  const aleatorio = () => ((semente = (semente * 1103515245 + 12345) >>> 0) % 1000) / 1000;

  const larguras = [];
  for (let i = 0; i < 46; i++) larguras.push(1 + Math.floor(aleatorio() * 4));
  barras.innerHTML = larguras
    .map((l, i) => `<span style="flex:${l} 0 0;${i % 2 ? 'background:transparent' : ''}"></span>`)
    .join('');
  codigo.textContent = '7 ' + String(semente).padStart(10, '0').slice(0, 6) + ' ' + String(semente * 7).slice(-6);

  let animacao = null;

  function imprimir() {
    if (semMovimento) return;
    if (animacao) animacao.cancel();
    botao.disabled = true;
    area.classList.add('imprimindo');

    // Sai aos trancos, como cabeça térmica: passos curtos com uma pausa no meio.
    animacao = etiqueta.animate(
      [
        { transform: 'translateY(-101%)' },
        { transform: 'translateY(-62%)', offset: 0.38 },
        { transform: 'translateY(-60%)', offset: 0.48 },
        { transform: 'translateY(-4%)', offset: 0.9 },
        { transform: 'translateY(0)', offset: 0.93 },
        { transform: 'translateY(0) rotate(-1.2deg)', offset: 1 },
      ],
      { duration: 3000, easing: 'steps(60, end)', fill: 'forwards' }
    );
    animacao.onfinish = () => {
      area.classList.remove('imprimindo');
      botao.disabled = false;
    };
  }

  botao.addEventListener('click', imprimir);

  // Leitor: passa o laser, toca um bip e abre a ficha, como um coletor lendo um produto.
  const leitor = document.getElementById('leitor');
  const ficha = document.getElementById('ficha');
  let audio = null;
  function bip() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = 'square';
      osc.frequency.value = 2650;
      vol.gain.setValueAtTime(0.06, audio.currentTime);
      vol.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.14);
      osc.connect(vol).connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.15);
    } catch (e) { /* sem som, segue sem bip */ }
  }
  function abrirFicha() {
    if (typeof ficha.showModal === 'function') ficha.showModal();
    else ficha.setAttribute('open', '');
  }
  leitor.addEventListener('click', () => {
    if (area.classList.contains('bipando')) return;
    if (semMovimento) { bip(); abrirFicha(); return; }
    area.classList.add('bipando');
    setTimeout(() => {
      bip();
      area.classList.add('lido');
      if (navigator.vibrate) navigator.vibrate(40);
    }, 900);
    setTimeout(() => {
      area.classList.remove('bipando', 'lido');
      abrirFicha();
    }, 1250);
  });
  // Fecha ao tocar fora da ficha.
  ficha.addEventListener('click', (e) => { if (e.target === ficha) ficha.close(); });

  // Desenhos dos projetos: animam uma vez, quando aparecem na tela.
  const desenhos = document.querySelectorAll('.vis');
  if ('IntersectionObserver' in window && !semMovimento) {
    const olho = new IntersectionObserver((itens) => {
      for (const item of itens) {
        if (item.isIntersecting) {
          item.target.classList.add('visto');
          olho.unobserve(item.target);
        }
      }
    }, { threshold: 0.6 });
    desenhos.forEach((d) => olho.observe(d));
  } else {
    desenhos.forEach((d) => d.classList.add('visto'));
  }
  if (semMovimento) {
    botao.hidden = true;
  } else {
    // Começa quando a fonte carregou, para a etiqueta não mudar de tamanho no meio.
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(imprimir, 350));
  }
})();
