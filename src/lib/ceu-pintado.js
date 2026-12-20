/* eslint-disable */
/* Céu pintado: desenha um céu em pinceladas num <canvas>, sem imagens externas.
 *
 * Uso:
 *   <div class="ceu" data-ceu="crepusculo" data-semente="7"></div>
 *   <script src="ceu-pintado.js"></script>
 *
 * O elemento precisa de position e tamanho definidos no CSS. O script cria três
 * camadas (.ceu-fundo, .ceu-longe, .ceu-perto) para parallax e deriva.
 * Transição em nuvens para uma seção clara: <div data-borda="crepusculo"></div>
 * (com altura definida no CSS; use scale: 1 -1 para a borda de cima).
 *
 * Para trocar a paleta da página toda: CeuPintado.trocar('lilas').
 * Paletas: crepusculo, dia, aquarela, lilas.
 *
 * Composição: x e y são frações da largura e da altura; r é fração de uma unidade
 * baseada no menor lado. Cada nuvem é um grupo de "bolhas" iluminadas.
 */
(() => {
  'use strict';

  const PALETAS = {
    // Nuvem em torre, laranja, contra azul profundo; lua crescente e avião.
    crepusculo: {
      ceu: ['#062a52', '#0a3b6b', '#1d4a76', '#3d5c82'],
      luz: [0.75, 0.45],
      estrelas: 130,
      lua: { x: 0.82, y: 0.2, r: 0.024 },
      aviao: { x: 0.69, y: 0.43, comprimento: 0.75, angulo: -0.46 },
      longe: [
        { x: 0.08, y: 0.22, rx: 0.2, ry: 0.34, r: 0.13, n: 22, tons: ['#4a4a68', '#5a5470', '#6c5e75', '#7d6a7c'] },
        { x: 0.85, y: 0.93, rx: 0.3, ry: 0.1, r: 0.09, n: 16, tons: ['#26466c', '#3a5276', '#4f5c7e', '#626885'] },
        { x: 0.94, y: 0.42, rx: 0.04, ry: 0.09, r: 0.05, n: 6, alfa: 0.45, tons: ['#1d466f', '#2a5078', '#365980', '#426287'] },
      ],
      perto: [
        { x: 0.04, y: 0.58, rx: 0.13, ry: 0.4, r: 0.12, n: 20, tons: ['#5b4d69', '#6f5568', '#96605f', '#c4705a'] },
        { x: 0.25, y: 0.5, rx: 0.07, ry: 0.19, r: 0.1, n: 14, tons: ['#8a5c69', '#d97752', '#f39458', '#ffbd6e'] },
        { x: 0.23, y: 0.88, rx: 0.12, ry: 0.14, r: 0.1, n: 15, tons: ['#6d5169', '#cd6f55', '#f48f55', '#ffd17c'] },
        { x: 0.41, y: 0.77, rx: 0.09, ry: 0.11, r: 0.095, n: 12, tons: ['#99606a', '#e8804f', '#ffa85f', '#ffd986'] },
      ],
    },

    // Faixas de cumulus brancos em guache chapado, céu azul de meio-dia.
    dia: {
      ceu: ['#3d8fe0', '#56a5ea', '#7fc0f1', '#b3dcf8'],
      luz: [0.35, -0.95],
      achatar: 0.55,
      riscos: 70,
      longe: [
        { x: 0.12, y: 0.17, rx: 0.17, ry: 0.04, r: 0.07, n: 15, tons: ['#8fb5da', '#b4d0ea', '#e3eef9', '#ffffff'] },
        { x: 0.36, y: 0.1, rx: 0.07, ry: 0.025, r: 0.045, n: 7, tons: ['#9dc0e0', '#c3daee', '#eef6fc', '#ffffff'] },
        { x: 0.93, y: 0.34, rx: 0.12, ry: 0.07, r: 0.08, n: 14, tons: ['#93bade', '#bad6ee', '#eaf3fb', '#ffffff'] },
        { x: 0.5, y: 0.73, rx: 0.55, ry: 0.05, r: 0.065, n: 30, tons: ['#7fb2e2', '#9cc6ea', '#c9e1f5', '#e8f4fd'] },
      ],
      perto: [
        { x: 0.1, y: 0.68, rx: 0.2, ry: 0.035, r: 0.07, n: 17, tons: ['#8bb3da', '#bcd6ee', '#eff7fd', '#ffffff'] },
        { x: 0.8, y: 0.64, rx: 0.2, ry: 0.075, r: 0.085, n: 22, tons: ['#8db4da', '#c0d9ef', '#f2f8fd', '#ffffff'] },
        { x: 0.3, y: 0.92, rx: 0.36, ry: 0.05, r: 0.085, n: 24, tons: ['#8fbbe3', '#c3def3', '#f4faff', '#ffffff'] },
        { x: 0.85, y: 0.98, rx: 0.26, ry: 0.07, r: 0.1, n: 20, tons: ['#8ab5de', '#bdd9f0', '#eef7fe', '#ffffff'] },
      ],
    },

    // Cumulus creme e coral em diagonal, faixas turquesa, contorno fino.
    aquarela: {
      ceu: ['#999bd2', '#9ea0d4', '#a3a2d3', '#8fa9d8'],
      luz: [0.45, -0.9],
      contorno: 'rgba(255, 244, 232, .75)',
      respingos: 260,
      longe: [
        { x: 0.04, y: 0.52, rx: 0.1, ry: 0.15, r: 0.11, n: 18, tons: ['#f08f9a', '#fbb7a8', '#ffe0c8', '#fff1de'] },
        { x: 0.26, y: 0.66, rx: 0.14, ry: 0.07, r: 0.09, n: 16, tons: ['#ee8795', '#f9aa9d', '#fed6bd', '#fff0db'] },
        { x: 0.68, y: 0.7, rx: 0.2, ry: 0.06, r: 0.085, n: 18, tons: ['#f19f9f', '#fcc4ab', '#ffe6cc', '#fff3e0'] },
        { x: 0.3, y: 0.78, rx: 0.42, ry: 0.025, r: 0.05, n: 28, tons: ['#5f9fd0', '#68b4dc', '#8dc3e4', '#b4b6e0'] },
      ],
      perto: [
        { x: 0.08, y: 0.72, rx: 0.16, ry: 0.03, r: 0.06, n: 14, tons: ['#e8607f', '#f4818c', '#fba3a0', '#fdc2b2'] },
        { x: 0.45, y: 0.86, rx: 0.5, ry: 0.025, r: 0.06, n: 28, tons: ['#7d7fbe', '#9890c8', '#a9a3d4', '#bdb4df'] },
        { x: 0.16, y: 0.99, rx: 0.26, ry: 0.025, r: 0.08, n: 14, tons: ['#4f93cc', '#64aedb', '#8fc8e8', '#b8dcef'] },
        { x: 0.76, y: 0.96, rx: 0.22, ry: 0.06, r: 0.085, n: 22, tons: ['#ef7f92', '#fbaa9c', '#ffdcc0', '#fff2dd'] },
      ],
    },

    // Fim de tarde rosa e lilás, brilhos de quatro pontas, bordas suaves.
    lilas: {
      ceu: ['#8498e4', '#93a9ee', '#c2b8ee', '#f6cce4'],
      luz: [0.7, 0.7],
      suave: true,
      estrelas: 90,
      brilhos: 6,
      flocos: 130,
      longe: [
        { x: 0.88, y: 0.14, rx: 0.14, ry: 0.07, r: 0.05, n: 20, alfa: 0.55, tons: ['#9f8fda', '#b99ade', '#dca7dc', '#f8bcd8'] },
        { x: 0.1, y: 0.62, rx: 0.13, ry: 0.07, r: 0.085, n: 15, tons: ['#b79ee0', '#e3b0e0', '#ffcbdc', '#fff0e0'] },
        { x: 0.38, y: 0.77, rx: 0.2, ry: 0.07, r: 0.085, n: 20, tons: ['#bca2e2', '#e8b4e0', '#ffd0d9', '#fff3de'] },
        { x: 0.88, y: 0.83, rx: 0.2, ry: 0.05, r: 0.07, n: 15, tons: ['#c4a8e4', '#edbade', '#ffd6d8', '#fff2e0'] },
      ],
      perto: [
        { x: 0.03, y: 0.76, rx: 0.1, ry: 0.1, r: 0.085, n: 15, tons: ['#8578cc', '#9382d4', '#ab90da', '#d0a2dc'] },
        { x: 0.22, y: 0.99, rx: 0.34, ry: 0.04, r: 0.085, n: 24, tons: ['#8f82d2', '#9e8ad8', '#b698dc', '#dca8dc'] },
        { x: 0.82, y: 1.0, rx: 0.28, ry: 0.04, r: 0.075, n: 20, tons: ['#9a8ad6', '#aa93da', '#c4a0de', '#e8b2de'] },
      ],
    },
  };

  // Gerador com semente: o mesmo quadro sai igual a cada carregamento.
  const sorteio = (semente) => () => {
    semente = (semente + 0x6d2b79f5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mistura = (tons, t) => {
    const p = Math.min(0.999, Math.max(0, t)) * (tons.length - 1);
    const i = Math.floor(p);
    const a = rgb(tons[i]);
    const b = rgb(tons[i + 1]);
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * (p - i))).join(',')})`;
  };

  const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  // Pincéis: manchas irregulares com sulcos de cerdas, tingidas sob demanda.
  function criarPinceis(rnd) {
    const formas = Array.from({ length: 6 }, () => {
      const c = tela(96, 96);
      const g = c.getContext('2d');
      const fases = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
      g.beginPath();
      for (let k = 0; k <= 64; k++) {
        const a = (k / 64) * Math.PI * 2;
        const r = 38 + Math.sin(a * 3 + fases[0]) * 4 + Math.sin(a * 7 + fases[1]) * 3 + Math.sin(a * 13 + fases[2]) * 2 + rnd() * 2;
        g.lineTo(48 + Math.cos(a) * r, 48 + Math.sin(a) * r);
      }
      g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 26; i++) {
        g.globalAlpha = 0.08 + rnd() * 0.22;
        g.fillRect(rnd() * 50 - 10, rnd() * 96, 30 + rnd() * 70, 0.6 + rnd() * 1.8);
      }
      return c;
    });
    const cache = new Map();
    return (cor, i) => {
      const chave = cor + i;
      let c = cache.get(chave);
      if (!c) {
        c = tela(96, 96);
        const g = c.getContext('2d');
        g.drawImage(formas[i], 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = cor;
        g.fillRect(0, 0, 96, 96);
        cache.set(chave, c);
      }
      return c;
    };
  }

  function pincelada(ctx, pincel, rnd, x, y, rx, ry, cor, alfa, giro = 0) {
    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.drawImage(pincel(cor, Math.floor(rnd() * 6)), -rx * 1.2, -ry * 1.2, rx * 2.4, ry * 2.4);
    ctx.restore();
  }

  function pintarFundo(ctx, p, w, h, u, rnd, pincel) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    p.ceu.forEach((cor, i) => grad.addColorStop(i / (p.ceu.length - 1), cor));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Pinceladas largas quase da cor do fundo: é o que tira a cara de degradê digital.
    for (let i = 0; i < 520; i++) {
      const y = rnd() * h;
      const base = mistura(p.ceu, y / h + (rnd() - 0.5) * 0.22);
      pincelada(ctx, pincel, rnd, rnd() * w, y, u * (0.06 + rnd() * 0.16), u * (0.008 + rnd() * 0.022), base, 0.35 + rnd() * 0.3, (rnd() - 0.5) * 0.25 - 0.08);
    }

    // Fiapos de nuvem arrastados com pincel seco.
    for (let i = 0; i < (p.riscos || 0); i++) {
      const gx = rnd() * w;
      const gy = h * (0.12 + rnd() * 0.7);
      for (let k = 0; k < 3; k++) {
        pincelada(ctx, pincel, rnd, gx + k * u * 0.025, gy - k * u * 0.004, u * (0.01 + rnd() * 0.035), u * (0.002 + rnd() * 0.004), '#ffffff', 0.25 + rnd() * 0.45, -0.12);
      }
    }

    for (let i = 0; i < (p.flocos || 0); i++) {
      const gx = w * (0.45 + (rnd() - 0.3) * 0.75);
      const gy = h * Math.pow(rnd(), 1.4) * 0.65;
      pincelada(ctx, pincel, rnd, gx, gy, u * (0.004 + Math.pow(rnd(), 3) * 0.035), u * (0.002 + rnd() * 0.009), rnd() > 0.5 ? '#f3b8e2' : '#c59fe4', 0.35 + rnd() * 0.45, -0.2);
    }

    ctx.fillStyle = '#fff';
    for (let i = 0; i < (p.estrelas || 0); i++) {
      ctx.globalAlpha = 0.25 + rnd() * 0.65;
      ctx.beginPath();
      ctx.arc(w * (0.2 + rnd() * 0.8), h * Math.pow(rnd(), 1.5) * 0.75, u * (0.0006 + Math.pow(rnd(), 4) * 0.0026), 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < (p.brilhos ?? (p.estrelas ? 5 : 0)); i++) {
      brilho(ctx, w * (0.35 + rnd() * 0.6), h * (0.05 + rnd() * 0.45), u * (0.006 + rnd() * 0.009));
    }
    ctx.globalAlpha = 1;

    if (p.lua) crescente(ctx, w * p.lua.x, h * p.lua.y, u * p.lua.r);
  }

  function brilho(ctx, x, y, r) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#fffdf2';
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  }

  function crescente(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = '#ffd9ae';
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.95, Math.PI * 2.05);
    ctx.bezierCurveTo(x + r * 0.55, y - r * 0.75, x - r * 0.55, y - r * 0.75, x - r * 0.99, y - r * 0.16);
    ctx.fill();
    ctx.restore();
  }

  function aviao(ctx, p, w, h, u) {
    const { x, y, comprimento, angulo } = p.aviao;
    ctx.save();
    ctx.translate(w * x, h * y);
    ctx.rotate(angulo);
    const rastro = ctx.createLinearGradient(-u * comprimento, 0, 0, 0);
    rastro.addColorStop(0, 'rgba(255,196,140,0)');
    rastro.addColorStop(0.4, 'rgba(255,196,140,.85)');
    rastro.addColorStop(1, '#ffd2a6');
    ctx.strokeStyle = rastro;
    ctx.lineWidth = u * 0.0035;
    ctx.lineCap = 'round';
    for (const d of [-0.007, 0.007]) {
      ctx.beginPath();
      ctx.moveTo(-u * comprimento, u * d);
      ctx.lineTo(-u * 0.022, u * d);
      ctx.stroke();
    }
    ctx.scale(u * 0.001, u * 0.001);
    ctx.fillStyle = '#f59a62';
    ctx.beginPath();
    [[22, 0], [6, -4], [-4, -19], [-10, -18], [-5, -4], [-15, -3], [-20, -10], [-24, -9], [-21, 0], [-24, 9], [-20, 10], [-15, 3], [-5, 4], [-10, 18], [-4, 19], [6, 4]]
      .forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.fill();
    ctx.restore();
  }

  function pintarNuvem(ctx, p, n, w, h, u, rnd, pincel) {
    const retrato = h > w * 1.1;
    // Em telas em pé, a composição desce para deixar o alto livre para o texto.
    const cy = h * (retrato ? 0.34 + n.y * 0.68 : n.y);
    const cx = w * n.x;
    const rx = w * n.rx;
    const ry = h * n.ry * (retrato ? 0.65 : 1);
    const achatar = p.achatar || 0.9;
    const [lx, ly] = p.luz;

    const bolhas = Array.from({ length: n.n }, () => {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd());
      return { x: cx + Math.cos(a) * d * rx, y: cy + Math.sin(a) * d * ry, r: u * n.r * (0.45 + rnd() * 0.75) * (1.15 - d * 0.4) };
    }).sort((a, b) => a.y - b.y);

    const camada = tela(w, h);
    const g = camada.getContext('2d');

    for (const b of bolhas) {
      // 1. massa de sombra, que define o volume
      pincelada(g, pincel, rnd, b.x, b.y, b.r * 0.9, b.r * 0.9 * achatar, mistura(n.tons, 0.08), 0.96);

      // 2. borda recortada em pequenos toques
      for (let i = 0; i < 38; i++) {
        const a = rnd() * Math.PI * 2;
        const luz = Math.cos(a) * lx + Math.sin(a) * ly;
        const tam = b.r * (0.08 + rnd() * 0.17);
        const dist = b.r * (0.78 + rnd() * 0.2);
        pincelada(g, pincel, rnd, b.x + Math.cos(a) * dist, b.y + Math.sin(a) * dist * achatar, tam, tam * achatar, mistura(n.tons, Math.round((0.45 + luz * 0.5) * 7) / 7), p.suave ? 0.75 : 0.95, rnd() * 0.7 - 0.35);
      }

      // 3. miolo: toques cada vez menores e mais claros na direção da luz
      for (let i = 0; i < 85; i++) {
        const passo = i / 85;
        const a = rnd() * Math.PI * 2;
        const d = Math.sqrt(rnd()) * 0.82;
        const px = Math.cos(a) * d + lx * passo * 0.22;
        const py = Math.sin(a) * d + ly * passo * 0.22;
        const luz = px * lx + py * ly;
        const t = Math.round((0.42 + luz * 0.68 + (rnd() - 0.5) * 0.18) * 9) / 9;
        const tam = b.r * (0.3 - passo * 0.2) * (0.6 + rnd() * 0.8);
        pincelada(g, pincel, rnd, b.x + px * b.r, b.y + py * b.r * achatar, tam * (p.achatar ? 1.6 : 1), tam * achatar, mistura(n.tons, t), p.suave ? 0.5 + rnd() * 0.3 : 0.65 + rnd() * 0.3, rnd() * 0.8 - 0.4);
      }

      // 4. traço de contorno solto no topo (estilo ilustração)
      if (p.contorno && rnd() > 0.55) {
        g.save();
        g.strokeStyle = p.contorno;
        g.lineWidth = Math.max(1, u * 0.0016);
        g.lineCap = 'round';
        g.beginPath();
        const inicio = Math.PI * (1.05 + rnd() * 0.2);
        for (let k = 0; k < 4; k++) {
          const a = inicio + k * 0.34;
          g.arc(b.x + Math.cos(a) * b.r * 0.86, b.y + Math.sin(a) * b.r * 0.78, b.r * 0.17, a - 1.2, a + 1.2);
        }
        g.stroke();
        g.restore();
      }
    }

    ctx.globalAlpha = n.alfa ?? 1;
    ctx.drawImage(camada, 0, 0);
    ctx.globalAlpha = 1;
  }

  // Trama de tela de pintura, aplicada uma vez por cima de cada camada.
  // Nas camadas de nuvem usa source-atop, para não sujar as áreas transparentes.
  function tramar(ctx, w, h, rnd, modo = 'soft-light', alfa = 0.16) {
    const t = tela(160, 160);
    const g = t.getContext('2d');
    const img = g.createImageData(160, 160);
    for (let y = 0; y < 160; y++) {
      for (let x = 0; x < 160; x++) {
        const fio = Math.sin(x * 1.57) * 9 + Math.sin(y * 1.57) * 9 + (rnd() - 0.5) * 38;
        const i = (y * 160 + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 128 + fio;
        img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = modo;
    ctx.globalAlpha = alfa;
    ctx.fillStyle = ctx.createPattern(t, 'repeat');
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function pintar(el, nome = el.dataset.ceu) {
    const p = PALETAS[nome] || PALETAS.crepusculo;
    el.dataset.ceu = nome;
    const escala = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(el.clientWidth * escala);
    const h = Math.round(el.clientHeight * escala);
    if (!w || !h) return;
    const u = Math.min(Math.max(w, h * 0.75), h * 1.5);
    const semente = Number(el.dataset.semente) || 7;
    const rnd = sorteio(semente);
    const pincel = criarPinceis(rnd);

    const camadas = ['fundo', 'longe', 'perto'].map((tipo) => {
      const c = tela(w, h);
      c.className = `ceu-${tipo}`;
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      return c;
    });
    const [fundo, longe, perto] = camadas.map((c) => c.getContext('2d'));

    pintarFundo(fundo, p, w, h, u, rnd, pincel);
    p.longe.forEach((n) => pintarNuvem(longe, p, n, w, h, u, rnd, pincel));
    if (p.aviao) aviao(longe, p, w, h, u);
    p.perto.forEach((n) => pintarNuvem(perto, p, n, w, h, u, rnd, pincel));

    for (let i = 0; i < (p.respingos || 0); i++) {
      pincelada(perto, pincel, rnd, rnd() * w, h * (0.45 + rnd() * 0.55), u * 0.0022 * rnd(), u * 0.0022 * rnd(), '#fff6ea', 0.8);
    }

    tramar(fundo, w, h, rnd);
    tramar(longe, w, h, rnd, 'source-atop', 0.05);
    tramar(perto, w, h, rnd, 'source-atop', 0.05);

    el.querySelectorAll(':scope > canvas').forEach((c) => c.remove());
    el.prepend(...camadas);
  }

  // Mar de nuvens que dissolve o céu na cor sólida da seção vizinha.
  // A cor final (BORDAS[nome].claro) deve ser igual ao fundo da seção no CSS.
  const BORDAS = {
    crepusculo: { claro: '#ffe3bd', tras: ['#8a5c69', '#e8804f', '#ffa85f', '#ffd986'], frente: ['#ffcc94', '#ffd9aa', '#ffe3bd', '#ffedd2'] },
    dia: { claro: '#f4faff', tras: ['#8db4da', '#bcd6ee', '#eff7fd', '#ffffff'], frente: ['#d3e6f6', '#e5f1fb', '#f4faff', '#ffffff'] },
    aquarela: { claro: '#fff1de', tras: ['#ee8795', '#f9aa9d', '#fed6bd', '#fff0db'], frente: ['#fdd8c2', '#ffe6d0', '#fff1de', '#fff7ec'] },
    lilas: { claro: '#fdeaf1', tras: ['#a58fd8', '#dcaade', '#ffcbdc', '#fff0e0'], frente: ['#f6d2e6', '#fbdfec', '#fdeaf1', '#fff5f4'] },
  };

  function pintarBorda(el, nome = el.dataset.borda) {
    const chave = BORDAS[nome] ? nome : 'crepusculo';
    const b = BORDAS[chave];
    const p = PALETAS[chave];
    el.dataset.borda = chave;
    const escala = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(el.clientWidth * escala);
    const h = Math.round(el.clientHeight * escala);
    if (!w || !h) return;
    const rnd = sorteio(Number(el.dataset.semente) || 11);
    const pincel = criarPinceis(rnd);
    const c = tela(w, h);
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'display:block;width:100%;height:100%';
    const ctx = c.getContext('2d');
    const estilo = { luz: [0.2, -0.98], suave: p.suave, contorno: p.contorno, achatar: p.achatar };
    const n = Math.ceil(w / (h * 0.13));

    pintarNuvem(ctx, estilo, { x: 0.5, y: 0.66, rx: 0.56, ry: 0.09, r: 0.24, n, tons: b.tras }, w, h, h * 1.4, rnd, pincel);
    pintarNuvem(ctx, estilo, { x: 0.5, y: 0.9, rx: 0.56, ry: 0.05, r: 0.23, n, tons: b.frente }, w, h, h * 1.4, rnd, pincel);

    const [r, g, bl] = rgb(b.claro);
    const fim = ctx.createLinearGradient(0, h * 0.7, 0, h * 0.94);
    fim.addColorStop(0, `rgba(${r},${g},${bl},0)`);
    fim.addColorStop(1, b.claro);
    ctx.fillStyle = fim;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);

    el.replaceChildren(c);
  }

  // Uma nuvem avulsa, para o visitante pintar. Devolve um canvas pronto para drawImage.
  function carimbo(nome, raio, semente) {
    const b = BORDAS[nome] || BORDAS.crepusculo;
    const p = PALETAS[nome] || PALETAS.crepusculo;
    const lado = Math.ceil(raio * 4);
    const c = tela(lado, lado);
    const rnd = sorteio(semente);
    const estilo = { luz: [0.2, -0.98], suave: p.suave, contorno: p.contorno, achatar: p.achatar };
    pintarNuvem(c.getContext('2d'), estilo, { x: 0.5, y: 0.5, rx: 0.14, ry: 0.05, r: 0.21, n: 4, tons: b.tras }, lado, lado, lado, rnd, criarPinceis(rnd));
    return c;
  }

  const iniciar = () => {
    document.querySelectorAll('[data-ceu]').forEach((el) => pintar(el));
    document.querySelectorAll('[data-borda]').forEach((el) => pintarBorda(el));
  };

  const trocar = (nome) => {
    document.querySelectorAll('[data-ceu]').forEach((el) => pintar(el, nome));
    document.querySelectorAll('[data-borda]').forEach((el) => pintarBorda(el, nome));
  };

  let largura = window.innerWidth;
  let espera;
  window.addEventListener('resize', () => {
    // Ignora mudanças só de altura (barra de endereço no celular).
    if (window.innerWidth === largura) return;
    largura = window.innerWidth;
    clearTimeout(espera);
    espera = setTimeout(iniciar, 250);
  });

  window.CeuPintado = { pintar, pintarBorda, trocar, carimbo, paletas: Object.keys(PALETAS) };
  iniciar();
})();

// torna o arquivo um módulo para o TypeScript aceitar o import()
export {};
