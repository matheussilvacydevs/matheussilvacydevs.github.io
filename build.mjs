// Monta o site: lê conteudo/ e src/ e escreve o HTML pronto. Sem dependências.
//   node build.mjs
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LINKS, NO_AR, TEXTOS } from './conteudo/textos.mjs';
import { FILTROS, PROJETOS } from './conteudo/projetos.mjs';

const SITE = 'https://matheussilvacydevs.github.io';
const TRECHOS = JSON.parse(readFileSync('conteudo/trechos.json', 'utf8'));
const EXTRAS = JSON.parse(readFileSync('conteudo/extras.json', 'utf8'));

const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const versao = (arq) => createHash('sha256').update(readFileSync(arq)).digest('hex').slice(0, 10);
const fora = 'target="_blank" rel="noopener"';

const MARCA = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#c79f73"/><path d="M17.5 1.100A15 15 0 1 0 15 31c5.2-3.4 6.8-6.8 5.2-10.4-1.3-2.9-5-3.6-4.8-6.6.2-2.7 3.6-2.6 4.7-5.5.9-2.5-.3-5.3-2.6-7.400Z" fill="#14252c" stroke="#f4efe6" stroke-width="1.4" stroke-linejoin="round"/></svg>';

const BARCO = `<svg viewBox="0 0 60 190" aria-hidden="true">
  <defs><linearGradient id="rastro" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f4efe6" stop-opacity="0"/><stop offset="1" stop-color="#f4efe6" stop-opacity=".8"/></linearGradient></defs>
  <path d="M24 106C22 70 15 34 3 4c13 22 22 52 25 88l2 14 2-14c3-36 12-66 25-88-12 30-19 66-21 102Z" fill="url(#rastro)" opacity=".75"/>
  <path d="M30 96C29 62 30 40 30 16" fill="none" stroke="url(#rastro)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>
  <path d="M21 102q-4 1-4 6c0 27 3 52 13 76 10-24 13-49 13-76q0-5-4-6-9-2-18 0Z" fill="#0a1216" opacity=".45" transform="translate(3 4)"/>
  <path d="M21 101q-4 1-4 6c0 27 3 52 13 76 10-24 13-49 13-76q0-5-4-6-9-2-18 0Z" fill="#fbf8f2"/>
  <path d="M22 144c1 10 4 20 8 29 4-9 7-19 8-29Z" fill="#a8774a"/>
  <path d="M21.500 105h17q1.500 0 1.500 2c0 14-.6 26-2.200 37H22.200c-1.600-11-2.200-23-2.200-37q0-2 1.500-2Z" fill="#ff7c9b"/>
  <path d="M20.200 112h19.600v6H20.200Zm.4 12h18.800l-.5 6H21.100Zm1 12h16.800l-.6 6H22.200Z" fill="#fbf8f2"/>
  <path d="M30 105v39" stroke="#0d181d" stroke-opacity=".25"/>
  <path d="M27 150h6l-1 7h-4Z" fill="#0d181d" opacity=".7"/>
</svg>`;

// ---------- peças ----------
function planta(c) {
  const linhas = c.linhas.map((nos) => `<div class="planta-linha" style="--n:${nos.length}">${nos.map(([t, s, tipo]) => `<div class="no${tipo ? ' ' + tipo : ''}"><b>${e(t)}</b><span>${e(s)}</span></div>`).join('')}</div>`);
  const fios = c.fios.map((pares, i) => {
    const a = c.linhas[i].length, b = c.linhas[i + 1].length;
    const x = (k, n) => +(((k + 0.5) / n) * 100).toFixed(2);
    return `<svg class="fio" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true">${pares.map(([de, para]) => `<path d="M${x(de, a)} 1C${x(de, a)} 20 ${x(para, b)} 14 ${x(para, b)} 33"/>`).join('')}</svg>`;
  });
  return `<figure class="planta" role="group" aria-label="${e(c.planta)}">${linhas.map((l, i) => l + (fios[i] || '')).join('')}</figure>`;
}

const ficha = (itens) => `<dl class="ficha">${itens.map(([t, d]) => `<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join('')}</dl>`;

function foto(nome, larguras, alt, sizes, w, h) {
  const src = larguras.map((l) => `/img/${nome}-${l}.webp ${l}w`).join(', ');
  return `<img src="/img/${nome}-${larguras.at(-1)}.webp" srcset="${src}" sizes="${sizes}" width="${w}" height="${h}" alt="${e(alt)}" loading="lazy" decoding="async">`;
}
const GRANDE = '(max-width: 60rem) 92vw, 36rem';
const PEQUENA = '(max-width: 60rem) 30vw, 10rem';

const telaCel = (nome, c, alto = 800) => `<div class="vitrine com-cel">
          <div class="tela">${foto(nome, [640, 1280], c.alt, GRANDE, 1280, alto)}</div>
          <div class="cel">${foto(nome + '-cel', [320, 640], c.altCel, PEQUENA, 640, 1313)}</div>
        </div>`;

const COMANDO = `<pre class="instala"><code translate="no">npm install celestia-baileys

<span class="c-chave">import</span> makeCelestiaSocket, {
  useMultiFileAuthState,
} <span class="c-chave">from</span> <span class="c-texto">'celestia-baileys'</span>

<span class="c-chave">const</span> { state } =
  <span class="c-chave">await</span> useMultiFileAuthState(<span class="c-texto">'auth'</span>)
<span class="c-chave">const</span> sock =
  makeCelestiaSocket({ auth: state })</code></pre>`;

const URLS = {
  onibus: { site: 'https://onibus-manaus.vercel.app', apk: EXTRAS.onibusApk },
  zapdesk: { site: 'https://zapdesk-sigma.vercel.app', codigo: LINKS.github + '/zapdesk' },
  silver: { site: 'https://silver-wolf-site.vercel.app' },
  celestia: { workflow: 'https://github.com/DevzPlayer/celestia-publisher/blob/main/.github/workflows/publicar.yml', npm: 'https://www.npmjs.com/package/celestia-baileys', codigo: LINKS.github + '/celestia' },
  society: { apk: LINKS.github + '/SocietyBots/releases/latest', codigo: LINKS.github + '/SocietyBots' },
};

function vitrine(id, c) {
  if (id === 'celestia') return COMANDO;
  if (id === 'society') return `<div class="abre">${foto('society', [320, 640], c.alt, '15rem', 640, 640)}</div>`;
  if (id === 'onibus' && EXTRAS.onibusFotos?.length) {
    const [grande, ...cels] = EXTRAS.onibusFotos;
    return `<div class="vitrine com-cel"><div class="tela">${foto(grande.nome, grande.larguras, c.alt, GRANDE, grande.w, grande.h)}</div>${cels.slice(0, 1).map((f) => `<div class="cel">${foto(f.nome, f.larguras, c.altCel, PEQUENA, f.w, f.h)}</div>`).join('')}</div>`;
  }
  return telaCel(id, c, id === 'zapdesk' ? 746 : 800);
}

function caso(id, t) {
  const c = t.casos[id];
  const links = Object.entries(c.links).filter(([k]) => URLS[id][k]);
  const numeros = c.numeros ? `<dl class="numeros">${c.numeros.map(([n, r]) => `<div><dt>${e(r)}</dt><dd>${e(n)}</dd></div>`).join('')}</dl>` : '';
  return `
    <article class="par caso" id="${id}" aria-labelledby="t-${id}">
      <div class="escuro">
        <p class="lado">${e(t.lados.negro)}</p>
        <h3 id="t-${id}">${e(c.nome)}</h3>
        <p class="resumo">${e(c.resumo)}</p>
        <p class="explica">${e(c.texto)}</p>
        ${planta(c)}
        ${ficha(c.ficha)}
      </div>
      <div class="onda" style="--desvio:${-id.length * 71}px" aria-hidden="true"></div>
      <div class="claro">
        <p class="lado">${e(t.lados.barro)}</p>
        ${vitrine(id, c)}
        <p class="usa">${e(c.usa)}</p>
        ${numeros}
        <div class="botoes">${links.map(([k, r], i) => `<a class="botao ${i ? 'botao-linha' : 'botao-cheio'}" href="${URLS[id][k]}" ${fora}>${e(r)}</a>`).join('')}${c.fechado ? `<span class="fechado">${e(c.fechado)}</span>` : ''}</div>
        ${c.credito ? `<p class="credito">${e(c.credito)}</p>` : ''}
      </div>
      <div class="onda vira" style="--desvio:${-id.length * 113}px" aria-hidden="true"></div>
    </article>`;
}

// ---------- cores do código ----------
function pinta(texto, ling) {
  return texto.split('\n').map((l) => {
    if (/^\s*(#|…)/.test(l)) return `<span class="c-nota">${e(l)}</span>`;
    let nota = '';
    if (ling === 'yaml') { const m = l.match(/^(.*?\S)(\s{2,}#.*)$/); if (m) { l = m[1]; nota = `<span class="c-nota">${e(m[2])}</span>`; } }
    if (ling === 'docker') return e(l).replace(/^([A-Z]+)\b/, '<span class="c-chave">$1</span>') + nota;
    if (ling === 'json') return e(l).replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="c-chave">$1</span>$2').replace(/(:\s*)(&quot;[^&]*?&quot;)/g, '$1<span class="c-texto">$2</span>') + nota;
    const m = l.match(/^(\s*(?:- )?)([\w.$-]+)(:)(\s.*|)$/);
    if (m) return `${m[1]}<span class="c-chave">${e(m[2])}</span>:${/^\s*['"]/.test(m[4]) ? `<span class="c-texto">${e(m[4])}</span>` : e(m[4])}${nota}`;
    return e(l).replace(/(\s|^)(sudo|if|then|else|fi|echo)(?=\s|$)/g, '$1<span class="c-ordem">$2</span>') + nota;
  }).join('\n');
}

function codigos(t) {
  const abas = TRECHOS.map((x, i) => {
    const [nome] = t.codigo.itens[x.id];
    return `<button class="aba" type="button" role="tab" id="aba-${x.id}" aria-controls="painel-${x.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><b>${e(nome)}</b><span>${e(x.arquivo.split('/').pop())}</span></button>`;
  }).join('');
  const paineis = TRECHOS.map((x, i) => {
    const [nome, frase] = t.codigo.itens[x.id];
    const url = `https://github.com/${x.repo}/blob/main/${x.arquivo}#L${x.faixas[0][0]}-L${x.faixas.at(-1)[1]}`;
    return `<div class="painel" role="tabpanel" id="painel-${x.id}" aria-labelledby="aba-${x.id}"${i ? ' data-fecha' : ''}>
        <p>${e(frase)}</p>
        <div class="arquivo">
          <div class="arquivo-topo"><span>${e(x.repo.split('/')[1])}/${e(x.arquivo)}</span><a href="${url}" ${fora}>${e(t.codigo.abrir)}<span class="so-leitor">: ${e(nome)}</span></a></div>
          <pre tabindex="0"><code translate="no">${pinta(x.texto, x.ling)}</code></pre>
        </div>
      </div>`;
  }).join('');
  return `
  <section class="faixa codigos" id="codigo" aria-labelledby="t-codigo">
    <div class="faixa-topo"><h2 id="t-codigo">${e(t.codigo.titulo)}</h2><p>${e(t.codigo.texto)}</p></div>
    <div class="abas"><div class="abas-lista" role="tablist" aria-label="${e(t.codigo.rotulo)}">${abas}</div><div>${paineis}</div></div>
  </section>`;
}

function todos(t, idioma) {
  const T = t.todos;
  const lista = PROJETOS.map((p) => {
    if (p.nome === 'Ônibus Manaus' && EXTRAS.onibusRelease) p = { ...p, apk: EXTRAS.onibusRelease };
    const nome = (idioma === 'en' && p.en_nome) || p.nome;
    const oculto = `<span class="so-leitor"> ${e(T.abre.replace('{nome}', nome))}</span>`;
    const links = [['site', T.site], ['codigo', T.codigo], ['apk', T.apk]].filter(([k]) => p[k]).map(([k, r]) => `<a href="${p[k]}" ${fora}>${e(r)}${oculto}</a>`);
    if (p.fechado && !p.codigo) links.push(`<em>${e(T.fechado)}</em>`);
    const tec = p.tec.map((x) => (x === 'HTML e CSS' && idioma === 'en' ? 'HTML and CSS' : x));
    return `<li data-tec="${e(p.tec.join('|'))}"><h3>${e(nome)}<span>${p.ano}</span></h3><p>${e(p[idioma])}</p><div class="pe"><span class="tec">${e(tec.join(', '))}</span>${links.length ? `<span class="vai">${links.join('')}</span>` : ''}</div></li>`;
  }).join('\n      ');
  const filtros = [`<button class="filtro" type="button" data-f="" aria-pressed="true">${e(T.tudo)}<sup>${PROJETOS.length}</sup></button>`]
    .concat(FILTROS.map((f) => `<button class="filtro" type="button" data-f="${e(f)}" aria-pressed="false">${e(f)}<sup>${PROJETOS.filter((p) => p.tec.includes(f)).length}</sup></button>`)).join('');
  return `
  <section class="faixa areia claro todos" id="todos" aria-labelledby="t-todos">
    <svg class="margem-solta" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true"><path fill="#f4efe6" d="M0 72V41c96-19 171-28 268-21 118 8 190 38 318 34 131-4 188-46 322-46 120 0 181 32 291 33 96 1 160-17 241-32v63Z"/></svg>
    <div class="faixa-topo"><h2 id="t-todos">${e(T.titulo)}</h2><p>${e(T.texto)}</p></div>
    <div class="filtros" role="group" aria-label="${e(T.filtro)}">${filtros}</div>
    <p class="conta" role="status" data-varios="${e(T.conta)}" data-um="${e(T.contaUm)}">${e(T.conta.replace('{n}', PROJETOS.length))}</p>
    <ul class="lista">
      ${lista}
    </ul>
  </section>`;
}

function noAr(t, idioma) {
  const N = t.noar;
  const onde = (x) => (typeof x.onde === 'string' ? x.onde : x.onde[idioma]);
  return `
      <section class="escuro noar" aria-labelledby="t-noar">
        <h2 id="t-noar">${e(N.titulo)}</h2>
        <p>${e(N.texto)}</p>
        <ul class="regua" data-medindo="${e(N.medindo)}" data-falhou="${e(N.falhou)}">${NO_AR.map((s) => `
          <li data-url="${s.url}"${s.img ? ` data-img="${s.img}"` : ''}><a href="${s.url}" ${fora}><span><strong>${e(s.nome)}</strong><small>${e(onde(s))}</small></span><span class="trilho" aria-hidden="true"><i></i></span><span class="tempo">${e(N.semjs)}</span></a></li>`).join('')}
        </ul>
        <div class="regua-pe" hidden><button class="botao botao-linha" type="button" id="medir">${e(N.botao)}</button><p role="status" id="resumo-ar" data-modelo="${e(N.resumo)}"></p></div>
        <p class="nota">${e(N.nota)}</p>
      </section>`;
}

const cabeca = (t, idioma, { titulo = t.titulo, indexa = true } = {}) => `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(t.descricao)}">
<meta name="theme-color" content="#0d181d">
${indexa ? `<link rel="canonical" href="${SITE}${t.caminho}">
<link rel="alternate" hreflang="pt-BR" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/icone-180.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(t.descricao)}">
<meta property="og:url" content="${SITE}${t.caminho}">
<meta property="og:image" content="${SITE}/img/cartao-${idioma}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${idioma === 'pt' ? 'pt_BR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fontes/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/estilo.css?v=${versao('estilo.css')}">
<script>document.documentElement.classList.add('js')</script>`;

function pagina(idioma) {
  const t = TEXTOS[idioma];
  const C = t.capa;
  const pessoa = {
    '@context': 'https://schema.org', '@type': 'Person', name: 'Matheus Silva', alternateName: 'Matheus Gonçalves da Silva', url: SITE + '/',
    jobTitle: idioma === 'pt' ? 'DevOps e Cloud' : 'DevOps and Cloud', address: { '@type': 'PostalAddress', addressLocality: 'Manaus', addressRegion: 'AM', addressCountry: 'BR' },
    sameAs: [LINKS.github, LINKS.linkedin], knowsAbout: ['DevOps', 'Cloud', 'CI/CD', 'Docker', 'Linux', 'Node.js'],
  };
  return `${cabeca(t, idioma)}
<script type="application/ld+json">${JSON.stringify(pessoa)}</script>
</head>
<body>
<a class="pular" href="#projetos">${e(t.pular)}</a>
<header class="capa" id="topo">
  <div class="agua" aria-hidden="true"><canvas id="rio"></canvas></div>
  <svg class="nome-rio rio-1" viewBox="0 0 360 90" aria-hidden="true"><path id="c1" fill="none" d="M4 78C90 34 190 28 356 40"/><text font-size="34"><textPath href="#c1">${e(C.negro)}</textPath></text></svg>
  <svg class="nome-rio rio-2" viewBox="0 0 520 150" aria-hidden="true"><path id="c2" fill="none" d="M4 60C130 128 310 132 516 40"/><text font-size="44"><textPath href="#c2">${e(C.solimoes)}</textPath></text></svg>
  <div class="topo">
    <a class="marca" href="#topo">${MARCA}Matheus Silva</a>
    <div class="atalhos">
      <nav aria-label="${e(t.menuRotulo)}">${t.menu.map(([h, r]) => `<a href="${h}">${e(r)}</a>`).join('')}</nav>
      <a class="idioma" href="${t.outro.href}" hreflang="${t.outro.lang}" lang="${t.outro.lang}">${e(t.outro.rotulo)}</a>
    </div>
  </div>
  <div class="capa-corpo">
    <div>
      <h1>Matheus Silva</h1>
      <p class="papel">${e(C.papel)}</p>
      <p class="frase">${e(C.texto)}</p>
      <div class="botoes"><a class="botao botao-cheio" href="#projetos">${e(C.ver)}</a><a class="botao botao-linha" href="#contato">${e(C.falar)}</a></div>
      <p class="vaga">${e(C.vaga)}</p>
    </div>
    <div class="lenda claro"><p class="local">${e(C.local)}</p><p>${e(C.lenda)}</p></div>
  </div>
</header>
<main>
  <div class="margens">
    <div class="leito" aria-hidden="true"><div class="barco">${BARCO}</div></div>
    <div class="par abertura">${noAr(t, idioma)}
      <div class="onda vira" style="--desvio:-210px" aria-hidden="true"></div>
      <section class="claro sobre" aria-labelledby="t-sobre">
        <h2 id="t-sobre">${e(t.sobre.titulo)}</h2>
        ${t.sobre.textos.map((p) => `<p>${e(p)}</p>`).join('\n        ')}
        <h3>${e(t.sobre.uso)}</h3>
        ${ficha(t.sobre.ferramentas)}
      </section>
    </div>
    <section id="projetos" aria-labelledby="t-projetos">
    <h2 class="so-leitor" id="t-projetos">${e(t.casosTitulo)}</h2>${['onibus', 'zapdesk', 'silver', 'celestia', 'society'].map((id) => caso(id, t)).join('')}
    </section>
  </div>
  <div class="curva" aria-hidden="true"></div>${codigos(t)}${todos(t, idioma)}
  <section class="faixa claro contato" id="contato" aria-labelledby="t-contato">
    <svg class="margem-solta" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true"><path fill="#f4efe6" d="M0 0v28c112 24 214 33 331 21 128-13 205-44 338-35 125 8 190 47 316 45 124-2 190-39 298-40 64-1 106 9 157 20V0Z"/></svg>
    <h2 id="t-contato">${e(t.contato.titulo)}</h2>
    <p>${e(t.contato.texto)}</p>
    <div class="botoes"><a class="botao botao-cheio" href="mailto:${LINKS.email}">${e(t.contato.email)}</a><a class="botao botao-linha" href="${LINKS.linkedin}" ${fora}>${e(t.contato.linkedin)}</a><a class="botao botao-linha" href="${LINKS.github}" ${fora}>${e(t.contato.github)}</a></div>
  </section>
</main>
<div class="onda vira" style="--fundo-onda:#c79f73;--desvio:-120px" aria-hidden="true"></div>
<footer class="rodape"><p>${e(t.rodape.lugar)}</p><p>${e(t.rodape.letras)}</p><a href="${LINKS.fonte}" ${fora}>${e(t.rodape.fonte)}</a><a href="#topo">${e(t.rodape.topo)}</a></footer>
<script type="module" src="/app.js?v=${versao('app.js')}"></script>
</body>
</html>
`;
}

// ---------- escreve ----------
const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').trim();
writeFileSync('estilo.css', minCss(readFileSync('src/estilo.css', 'utf8')) + '\n');
writeFileSync('rio.js', readFileSync('src/rio.js', 'utf8'));
writeFileSync('app.js', readFileSync('src/app.js', 'utf8').replace("'./rio.js'", `'./rio.js?v=${versao('rio.js')}'`));
if (!existsSync('en')) mkdirSync('en');
writeFileSync('index.html', pagina('pt'));
writeFileSync('en/index.html', pagina('en'));
const P = TEXTOS.pt, I = TEXTOS.en;
writeFileSync('404.html', `${cabeca(P, 'pt', { titulo: P.naoAchei.titulo, indexa: false })}
</head>
<body><main class="perdido"><h1>${e(P.naoAchei.titulo)}</h1><p>${e(P.naoAchei.texto)}</p><a class="botao botao-cheio" href="/">${e(P.naoAchei.volta)}</a><p lang="en">${e(I.naoAchei.titulo)}. <a href="/en/">${e(I.naoAchei.volta)}</a></p></main></body>
</html>
`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['/', '/en/'].map((c) => `<url><loc>${SITE}${c}</loc><xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/></url>`).join('\n')}\n</urlset>\n`);
writeFileSync('.nojekyll', '');
console.log('pronto:', PROJETOS.length, 'projetos,', TRECHOS.length, 'trechos de código');
