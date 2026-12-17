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
  // Chips de tecnologia entram um a um.
  document.querySelectorAll('.icones').forEach((lista) => {
    if (!semMovimento) lista.classList.add('vem');
    lista.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
  });
  // Barra da graduação em andamento: quanto do curso já passou, pela data de hoje.
  document.querySelectorAll('.progresso').forEach((barra) => {
    const ini = new Date(barra.dataset.inicio), fim = new Date(barra.dataset.fim);
    const pct = Math.round(Math.min(1, Math.max(0, (Date.now() - ini) / (fim - ini))) * 100);
    barra.style.setProperty('--p', pct + '%');
    const legenda = document.createElement('span');
    legenda.className = 'progresso-legenda';
    legenda.textContent = pct + '% do curso';
    barra.after(legenda);
  });
  const desenhos = document.querySelectorAll('.vis, .pv, .conversa, .icones, .progresso');
  if ('IntersectionObserver' in window && !semMovimento) {
    const olho = new IntersectionObserver((itens) => {
      for (const item of itens) {
        if (item.isIntersecting) {
          item.target.classList.add('visto');
          olho.unobserve(item.target);
        }
      }
    }, { threshold: 0.45 });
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

  // Linha do tempo: o trilho enche conforme a página desce e cada emprego acende.
  const linha = document.getElementById('linha');
  const empregos = linha ? [...linha.children] : [];
  function atualizarLinha() {
    const alvo = window.innerHeight * 0.65;
    const r = linha.getBoundingClientRect();
    const progresso = Math.min(1, Math.max(0, (alvo - r.top) / r.height));
    linha.style.setProperty('--progresso', progresso.toFixed(3));
    for (const li of empregos) li.classList.toggle('aceso', li.getBoundingClientRect().top + 30 < alvo);
  }
  if (linha) {
    if (semMovimento) {
      linha.style.setProperty('--progresso', 1);
      empregos.forEach((li) => li.classList.add('aceso'));
    } else {
      let pedido = false;
      const agendar = () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; atualizarLinha(); }); } };
      window.addEventListener('scroll', agendar, { passive: true });
      window.addEventListener('resize', agendar);
      atualizarLinha();
    }
  }

  // Tema: sistema, claro ou escuro (guardado no aparelho).
  const botoesTema = document.querySelectorAll('.tema button');
  function aplicarTema(tema) {
    if (tema === 'claro' || tema === 'escuro') document.documentElement.dataset.tema = tema;
    else delete document.documentElement.dataset.tema;
    botoesTema.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tema === (tema || 'sistema'))));
  }
  let temaSalvo = 'sistema';
  try { temaSalvo = localStorage.getItem('tema') || 'sistema'; } catch (e) {}
  aplicarTema(temaSalvo);
  botoesTema.forEach((b) => b.addEventListener('click', () => {
    const tema = b.dataset.tema;
    try { if (tema === 'sistema') localStorage.removeItem('tema'); else localStorage.setItem('tema', tema); } catch (e) {}
    aplicarTema(tema);
  }));
})();
