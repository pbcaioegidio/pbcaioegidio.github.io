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
  if (semMovimento) {
    botao.hidden = true;
  } else {
    // Começa quando a fonte carregou, para a etiqueta não mudar de tamanho no meio.
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(imprimir, 350));
  }
})();
