/* =========================================================
   Painel de azulejos
   Cada azulejo é um SVG de 100 × 100 desenhado por código.
   O painel sorteia o desenho e a rotação de cada peça;
   clicar em uma peça gira 90 graus.
   ========================================================= */

const COR = { azul: '#1d3fae', branco: '#ffffff', claro: '#cfe0f5', ipe: '#ffc21a' };

/* 1. Desenhos: cada função devolve o conteúdo de um azulejo */
const DESENHOS = {
  // Dois arcos em cantos opostos: as curvas continuam na peça vizinha
  orbita: () => `
    <rect width="100" height="100" fill="${COR.branco}"/>
    <circle r="50" fill="none" stroke="${COR.azul}" stroke-width="28"/>
    <circle cx="100" cy="100" r="50" fill="none" stroke="${COR.azul}" stroke-width="28"/>`,

  planeta: () => `
    <rect width="100" height="100" fill="${COR.azul}"/>
    <ellipse cx="50" cy="50" rx="44" ry="13" fill="none" stroke="${COR.claro}" stroke-width="6" transform="rotate(-28 50 50)"/>
    <circle cx="50" cy="50" r="25" fill="${COR.branco}"/>
    <path d="M6 50A44 13 0 0 0 94 50" fill="none" stroke="${COR.claro}" stroke-width="6" transform="rotate(-28 50 50)"/>`,

  faceta: () => `
    <rect width="100" height="100" fill="${COR.claro}"/>
    <path d="M0 0H100L0 100Z" fill="${COR.azul}"/>`,

  luas: () => `
    <rect width="100" height="100" fill="${COR.azul}"/>
    <path d="M0 0A50 50 0 0 1 0 100Z" fill="${COR.branco}"/>
    <path d="M100 0A50 50 0 0 0 100 100Z" fill="${COR.claro}"/>`,

  codigo: () => `
    <rect width="100" height="100" fill="${COR.branco}"/>
    <path d="M100 0H62L12 50L62 100H100L50 50Z" fill="${COR.azul}"/>`,

  ipe: () => `
    <rect width="100" height="100" fill="${COR.ipe}"/>
    <path d="M0 0H100A100 100 0 0 1 0 100Z" fill="${COR.azul}"/>
    <path d="M0 0H48A48 48 0 0 1 0 48Z" fill="${COR.branco}"/>`,
};

/* 2. Sorteio com pesos: "orbita" aparece mais, "ipe" é o destaque raro */
const SACOLA = ['orbita', 'orbita', 'orbita', 'orbita', 'orbita', 'faceta', 'faceta', 'luas', 'luas', 'planeta', 'codigo', 'ipe'];

// Gerador simples: a mesma semente sempre produz o mesmo painel
function criarSorteio(semente) {
  return () => {
    semente = (semente * 1664525 + 1013904223) % 4294967296;
    return semente / 4294967296;
  };
}

function sortearPeca(sorteio) {
  return {
    desenho: SACOLA[Math.floor(sorteio() * SACOLA.length)],
    giro: Math.floor(sorteio() * 4),
  };
}

/* 3. Montagem dos painéis na página */
function montarPainel(painel, semente) {
  const sorteio = criarSorteio(semente);
  const total = Number(painel.dataset.pecas);
  painel.querySelectorAll('.peca').forEach((p) => p.remove());

  for (let i = 0; i < total; i += 1) {
    const { desenho, giro } = sortearPeca(sorteio);
    const peca = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    peca.setAttribute('viewBox', '0 0 100 100');
    peca.setAttribute('class', 'peca');
    peca.dataset.giro = giro;
    peca.style.transform = `rotate(${giro * 90}deg)`;
    peca.innerHTML = DESENHOS[desenho]();
    painel.append(peca);
  }
}

document.querySelectorAll('.painel').forEach((painel) => {
  montarPainel(painel, Number(painel.dataset.semente));

  // Um único ouvinte no painel (delegação de eventos)
  painel.addEventListener('click', (evento) => {
    const peca = evento.target.closest('.peca');
    if (!peca) return;
    peca.dataset.giro = Number(peca.dataset.giro) + 1;
    peca.style.transform = `rotate(${peca.dataset.giro * 90}deg)`;
  });
});

document.querySelector('#embaralhar')?.addEventListener('click', () => {
  montarPainel(document.querySelector('#painel-inicio'), Math.floor(Math.random() * 1e9));
});

/* 4. Copiar o e-mail */
document.querySelector('#copiar-email')?.addEventListener('click', async (evento) => {
  const botao = evento.currentTarget;
  try {
    await navigator.clipboard.writeText(botao.dataset.email);
    botao.textContent = 'E-mail copiado';
  } catch {
    botao.textContent = 'Selecione o endereço acima e copie';
  }
  setTimeout(() => { botao.textContent = 'Copiar e-mail'; }, 2500);
});
