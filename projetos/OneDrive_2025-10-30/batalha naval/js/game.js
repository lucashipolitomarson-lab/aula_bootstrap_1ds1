const tamanho = 10;
const navios = [4, 3, 3, 2, 2, 4 ]; // 6 navios

const jogadorMapa = new Map();
const computadorMapa = new Map();
const jogadorNavios = new Map();
const computadorNavios = new Map();
const jogadasComputador = new Set();

let jogadorDestruidos = 0;
let computadorDestruidos = 0;

window.onload = () => {
  const jogadorTabuleiro = document.getElementById("tabuleiro-jogador");
  const computadorTabuleiro = document.getElementById("tabuleiro-computador");
  const mensagem = document.getElementById("mensagem");

  criarTabuleiro(jogadorTabuleiro, false);
  criarTabuleiro(computadorTabuleiro, true);

  gerarNavios(jogadorMapa, jogadorNavios);
  gerarNavios(computadorMapa, computadorNavios);

  function criarTabuleiro(container, isComputador) {
    for (let y = 0; y < tamanho; y++) {
      for (let x = 0; x < tamanho; x++) {
        const cel = document.createElement("div");
        cel.classList.add("celula");
        cel.dataset.x = x;
        cel.dataset.y = y;

        if (isComputador) {
          cel.addEventListener("click", () => jogadorAtaca(cel));
        }

        container.appendChild(cel);
      }
    }
  }

  function gerarNavios(mapa, naviosMap) {
    let id = 1;
    for (let tamanhoNavio of navios) {
      let colocado = false;
      while (!colocado) {
        const horizontal = Math.random() < 0.5;
        const x = Math.floor(Math.random() * (horizontal ? tamanho - tamanhoNavio : tamanho));
        const y = Math.floor(Math.random() * (horizontal ? tamanho : tamanho - tamanhoNavio));
        const coords = [];

        for (let i = 0; i < tamanhoNavio; i++) {
          const px = horizontal ? x + i : x;
          const py = horizontal ? y : y + i;
          const pos = `${px},${py}`;
          if (mapa.has(pos)) break;
          coords.push(pos);
        }

        if (coords.length === tamanhoNavio) {
          coords.forEach(pos => mapa.set(pos, id));
          naviosMap.set(id, coords);
          colocado = true;
          id++;
        }
      }
    }
  }

  function jogadorAtaca(cel) {
    const x = cel.dataset.x;
    const y = cel.dataset.y;
    const coord = `${x},${y}`;

    if (cel.classList.contains("acertou") || cel.classList.contains("errou")) return;

    if (computadorMapa.has(coord)) {
      cel.classList.add("acertou");
      cel.textContent = "💥";
      const id = computadorMapa.get(coord);
      marcarAcerto(computadorNavios, id, computadorMapa, computadorTabuleiro, true);
    } else {
      cel.classList.add("errou");
      cel.textContent = "🌊";
      mensagem.textContent = "Computador está atacando...";
      desativarTabuleiro(computadorTabuleiro);
      setTimeout(computadorAtaca, 1000);
    }
  }

  function computadorAtaca() {
    let coord;
    do {
      const x = Math.floor(Math.random() * tamanho);
      const y = Math.floor(Math.random() * tamanho);
      coord = `${x},${y}`;
    } while (jogadasComputador.has(coord));
    jogadasComputador.add(coord);

    const [x, y] = coord.split(",");
    const cel = jogadorTabuleiro.querySelector(`.celula[data-x="${x}"][data-y="${y}"]`);

    if (jogadorMapa.has(coord)) {
      cel.classList.add("acertou");
      cel.textContent = "💥";
      const id = jogadorMapa.get(coord);
      marcarAcerto(jogadorNavios, id, jogadorMapa, jogadorTabuleiro, false);
      setTimeout(computadorAtaca, 700);
    } else {
      cel.classList.add("errou");
      cel.textContent = "🌊";
      mensagem.textContent = "Sua vez! Ataque o inimigo.";
      ativarTabuleiro(computadorTabuleiro);
    }
  }

  function marcarAcerto(naviosMap, id, mapa, tabuleiro, isJogador) {
    const navio = naviosMap.get(id);
    const atingidos = navio.filter(coord => {
      const [x, y] = coord.split(",");
      const cel = tabuleiro.querySelector(`.celula[data-x="${x}"][data-y="${y}"]`);
      return cel.classList.contains("acertou");
    });

    if (atingidos.length === navio.length) {
      navio.forEach(coord => {
        const [x, y] = coord.split(",");
        const cel = tabuleiro.querySelector(`.celula[data-x="${x}"][data-y="${y}"]`);
        cel.classList.add("destruido");
      });

      if (isJogador) {
        computadorDestruidos++;
        if (computadorDestruidos === computadorNavios.size) {
          mensagem.textContent = "Parabéns! Você venceu!";
          desativarTabuleiro(computadorTabuleiro);
        }
      } else {
        jogadorDestruidos++;
        if (jogadorDestruidos === jogadorNavios.size) {
          mensagem.textContent = "O computador venceu!";
          desativarTabuleiro(computadorTabuleiro);
        }
      }
    }
  }

  function desativarTabuleiro(tabuleiro) {
    tabuleiro.querySelectorAll(".celula").forEach(c => c.classList.add("inativa"));
  }

  function ativarTabuleiro(tabuleiro) {
    tabuleiro.querySelectorAll(".celula").forEach(c => c.classList.remove("inativa"));
  }
};
