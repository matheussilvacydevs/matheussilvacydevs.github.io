// Três coisas: a água da capa, o quadro "No ar agora" e os filtros. A página funciona sem este arquivo.
import { criarRio } from './rio.js?v=482187a002';

const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const estreito = matchMedia('(max-width: 60rem)');

// ---------- a água ----------
function agua() {
  const tela = document.getElementById('rio');
  const capa = document.getElementById('topo');
  if (!tela || calmo.matches || navigator.connection?.saveData) return; // fica a imagem parada
  let rio;
  try { rio = criarRio(tela); } catch { return; }
  if (!rio) return;

  const cena = () => (estreito.matches ? { eixo: [0.96, 0.28], desloc: 0.195 - 0.14 * Math.min(1.1, tela.width / tela.height) } : { eixo: [0.24, 0.9708], desloc: 0.105 });
  let escala = Math.min(devicePixelRatio || 1, 1.5), visivel = true, anterior = 0, tempo = 12, quadros = 0, gasto = 0;
  const mexe = new Float32Array(24), alvo = new Float32Array(6);
  let vaga = 0, ultimo = null;

  const mede = () => {
    const r = capa.getBoundingClientRect();
    const f = Math.min(1, 1440 / (r.width * escala));
    tela.width = Math.max(2, Math.round(r.width * escala * f));
    tela.height = Math.max(2, Math.round(r.height * escala * f));
  };
  mede();
  new ResizeObserver(mede).observe(capa);

  // passar o dedo ou o mouse faz a água girar; depois ela volta
  capa.addEventListener('pointermove', (ev) => {
    const r = capa.getBoundingClientRect();
    const p = [(ev.clientX - r.left - r.width / 2) / r.height, -(ev.clientY - r.top - r.height / 2) / r.height];
    if (ultimo) {
      const dx = p[0] - ultimo[0], dy = p[1] - ultimo[1];
      if (Math.hypot(dx, dy) < 0.07) return;
      mexe.set([p[0], p[1], 0.001, (dx + dy > 0 ? 1 : -1)], vaga * 4);
      alvo[vaga] = Math.min(1.15, Math.hypot(dx, dy) * 9);
      vaga = (vaga + 1) % 6;
    }
    ultimo = p;
  }, { passive: true });

  const quadro = (agora) => {
    if (!visivel || document.hidden) { anterior = 0; return; }
    requestAnimationFrame(quadro);
    if (agora - anterior < 31) return; // 30 quadros por segundo bastam
    const dt = anterior ? Math.min(0.1, (agora - anterior) / 1000) : 0.033;
    if (anterior) { gasto += agora - anterior; quadros++; }
    anterior = agora; tempo += dt;
    for (let i = 0; i < 6; i++) {
      const f = i * 4 + 2;
      if (alvo[i] > 0.01) { mexe[f] += (alvo[i] - mexe[f]) * Math.min(1, dt * 3.2); alvo[i] *= Math.exp(-dt * 0.55); }
      else mexe[f] = 0;
    }
    rio.desenha({ t: tempo, mexe, ...cena() });
    tela.classList.add('pronto');
    if (quadros === 24) { // aparelho sofrendo: desenha menor
      if (gasto / quadros > 48 && escala > 0.45) { escala *= 0.7; mede(); }
      quadros = 0; gasto = 0;
    }
  };
  const segue = () => { if (visivel && !document.hidden) { anterior = 0; requestAnimationFrame(quadro); } };
  new IntersectionObserver(([x]) => { const antes = visivel; visivel = x.isIntersecting; if (visivel && !antes) segue(); }).observe(capa);
  document.addEventListener('visibilitychange', segue);
  tela.addEventListener('webglcontextlost', () => { visivel = false; tela.classList.remove('pronto'); });
  segue();
}

// ---------- o barco vira quando a página sobe ----------
function barco() {
  const b = document.querySelector('.barco');
  if (!b) return;
  let y = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - y) < 24) return;
    b.classList.toggle('subindo', scrollY < y);
    y = scrollY;
  }, { passive: true });
}

// ---------- no ar agora ----------
function noAr() {
  const lista = document.querySelector('.regua');
  if (!lista) return;
  const itens = [...lista.children], pe = document.querySelector('.regua-pe');
  const botao = document.getElementById('medir'), resumo = document.getElementById('resumo-ar');
  const LIMITE = 9000;
  let ocupado = false;

  const pede = (li) => new Promise((ok) => {
    const url = (li.dataset.img || li.dataset.url) + '?m=' + Date.now().toString(36);
    const inicio = performance.now();
    const relogio = setTimeout(() => ok(null), LIMITE);
    const fim = (deu) => { clearTimeout(relogio); ok(deu ? Math.round(performance.now() - inicio) : null); };
    if (li.dataset.img) { // só conta se o arquivo veio de verdade
      const img = new Image();
      img.onload = () => fim(true); img.onerror = () => fim(false);
      img.referrerPolicy = 'no-referrer'; img.src = url;
    } else {
      fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(() => fim(true), () => fim(false));
    }
  });

  async function mede() {
    if (ocupado) return;
    ocupado = true; botao.setAttribute('aria-disabled', 'true');
    itens.forEach((li) => { li.classList.remove('falhou'); li.classList.add('medindo'); li.querySelector('.tempo').textContent = lista.dataset.medindo; li.querySelector('i').style.width = ''; });
    const tempos = new Map();
    await Promise.all(itens.map(async (li) => {
      const ms = await pede(li);
      tempos.set(li, ms);
      li.classList.remove('medindo'); li.classList.toggle('falhou', ms === null);
      li.querySelector('.tempo').textContent = ms === null ? lista.dataset.falhou : `${ms.toLocaleString(document.documentElement.lang)} ms`;
      const teto = Math.max(400, ...[...tempos.values()].filter(Boolean));
      tempos.forEach((v, el) => { el.querySelector('i').style.width = v ? `${Math.max(2, (v / teto) * 100)}%` : '0'; });
    }));
    const bons = [...tempos.values()].filter((v) => v !== null).length;
    const hora = new Date().toLocaleTimeString(document.documentElement.lang, { hour: '2-digit', minute: '2-digit' });
    resumo.textContent = resumo.dataset.modelo.replace('{ok}', bons).replace('{total}', itens.length).replace('{hora}', hora);
    ocupado = false; botao.removeAttribute('aria-disabled');
  }

  pe.hidden = false;
  botao.addEventListener('click', mede);
  const olho = new IntersectionObserver((xs) => { if (xs.some((x) => x.isIntersecting)) { olho.disconnect(); mede(); } }, { rootMargin: '120px' });
  olho.observe(lista);
}

// ---------- abas de código ----------
function abas() {
  const lista = document.querySelector('.abas-lista');
  if (!lista) return;
  const botoes = [...lista.children];
  const abre = (i, foca) => botoes.forEach((b, k) => {
    b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1;
    document.getElementById(b.getAttribute('aria-controls')).hidden = k !== i;
    if (k === i && foca) b.focus();
  });
  lista.addEventListener('click', (ev) => { const b = ev.target.closest('.aba'); if (b) abre(botoes.indexOf(b)); });
  lista.addEventListener('keydown', (ev) => {
    const i = botoes.indexOf(document.activeElement), n = botoes.length;
    const para = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[ev.key];
    if (para === undefined || i < 0) return;
    ev.preventDefault(); abre((para + n) % n, true);
  });
  abre(0);
}

// ---------- filtros ----------
function filtros() {
  const caixa = document.querySelector('.filtros');
  if (!caixa) return;
  const itens = [...document.querySelectorAll('.lista li')], conta = document.querySelector('.conta');
  caixa.addEventListener('click', (ev) => {
    const b = ev.target.closest('.filtro');
    if (!b) return;
    const f = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.f;
    caixa.querySelectorAll('.filtro').forEach((x) => x.setAttribute('aria-pressed', x.dataset.f === f));
    let n = 0;
    itens.forEach((li) => { const mostra = !f || li.dataset.tec.split('|').includes(f); li.hidden = !mostra; n += mostra; });
    conta.textContent = n === 1 ? conta.dataset.um : conta.dataset.varios.replace('{n}', n);
  });
}

barco(); noAr(); abas(); filtros(); agua();
