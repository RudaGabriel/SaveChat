// SaveChat — ferramentas/gerar-capturas.mjs
// Versão 1.7.2 (2026-12-03): popup de 800 × 600 px em duas colunas; recortes do README ajustados (coluna da
// exportação inteira e configurações expandidas); captura de celular removida.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Uso: npm run capturas
// Abre o popup verdadeiro com uma API "chrome" simulada: nenhuma conversa real é lida.
// As mensagens do registro vêm do próprio dicionário de textos (inpage/i18n.js).
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('O Playwright não está instalado. Execute: npm install && npx playwright install chromium');
  process.exit(1);
}

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const urlPopup = pathToFileURL(join(raiz, 'popup.html')).href;
const saida = join(raiz, 'docs', 'capturas');
const saidaMarca = join(raiz, 'docs', 'branding');

// Conversas de exemplo: nomes neutros e números só com zeros.
const CONVERSAS = [
  { id: '5500000000001@c.us', name: 'Celular do Caixa 1' },
  { id: '5500000000002@c.us', name: 'Celular do Caixa 2' },
  { id: '5500000000003-1600000000@g.us', name: 'Grupo Equipe' },
  { id: '5500000000004@c.us', name: 'Atendimento' }
];

const ESTATISTICAS = {
  'pt-BR': { dateRange: '02/12/2025 - 01/12/2026' },
  'en-US': { dateRange: '12/2/2025 - 12/1/2026' }
};

function simularChrome() {
  window.__ouvintes = [];
  window.close = () => {};
  window.chrome = {
    runtime: {
      onMessage: { addListener: (f) => window.__ouvintes.push(f), removeListener() {} },
      sendMessage: async () => ({}),
      lastError: null
    },
    tabs: {
      query: async () => [{ id: 1, url: 'https://web.whatsapp.com/' }],
      create: async () => ({ id: 1 }),
      get: async () => ({ status: 'complete' }),
      reload: async () => {},
      sendMessage: async () => ({ ok: true })
    },
    scripting: { executeScript: async () => [] }
  };
  // Preferências de exemplo: ZIP, data no nome, pastas por data e índice CSV.
  try {
    localStorage.setItem('wamd_prefs', JSON.stringify({
      saveAsZip: true, useDate: true, byYearMonth: true, indexCsv: true, skipDuplicates: true
    }));
  } catch (_) { /* sem armazenamento: as opções ficam no padrão */ }
}

async function entregar(pagina, payload) {
  await pagina.evaluate((dados) => {
    for (const f of window.__ouvintes) f({ __from: 'wamd:content', payload: dados }, {}, () => {});
  }, payload);
  await pagina.waitForTimeout(80);
}

// Monta o popup no estado de uma exportação em andamento.
async function prepararPopup(navegador, idioma, opcoesContexto) {
  const contexto = await navegador.newContext({ locale: idioma, ...opcoesContexto });
  const pagina = await contexto.newPage();
  await pagina.addInitScript(simularChrome);
  await pagina.goto(urlPopup);
  await pagina.waitForTimeout(300);

  await entregar(pagina, { type: 'inpage:resp', cmd: 'listChats', payload: CONVERSAS });
  await pagina.selectOption('#chatSelect', CONVERSAS[0].id);
  await pagina.waitForTimeout(150);
  await entregar(pagina, {
    type: 'inpage:resp', cmd: 'getStats',
    payload: { ...ESTATISTICAS[idioma], totalMedia: 248, images: 171, videos: 34, audio: 29, documents: 14, links: 12, totalItems: 260 }
  });
  await pagina.click('#preset365');

  // Registro limpo e uma exportação em andamento, com as mensagens reais do dicionário.
  await pagina.evaluate(() => { document.getElementById('log').textContent = ''; });
  await pagina.click('#start');
  await entregar(pagina, { type: 'inpage:ack', cmd: 'download' });
  const textos = await pagina.evaluate((lang) => {
    const t = window.WAMD_I18N.criarTradutor(lang);
    return [t('app.analisando'), t('app.baixando', { n: 260 })];
  }, idioma);
  for (const texto of textos) await entregar(pagina, { type: 'wa:log', message: texto });
  await entregar(pagina, { type: 'wa:progress', done: 163, total: 260, saved: 160 });
  // Os cliques acima rolam a coluna das configurações; a captura começa do topo.
  await pagina.evaluate(() => { const c = document.querySelector('.coluna-controles'); if (c) c.scrollTop = 0; });
  await pagina.waitForTimeout(400);
  return { contexto, pagina };
}

// Captura a área que vai do início do primeiro elemento ao fim do último.
async function capturarTrecho(pagina, seletores, arquivo) {
  const caixas = [];
  for (const s of seletores) {
    const caixa = await pagina.locator(s).first().boundingBox();
    if (caixa) caixas.push(caixa);
  }
  if (!caixas.length) throw new Error(`Nenhum elemento visível para ${arquivo}`);
  // boundingBox é relativo à área visível; a captura da página inteira usa a posição na página.
  const rolagem = await pagina.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
  for (const c of caixas) { c.x += rolagem.x; c.y += rolagem.y; }
  const x = Math.max(0, Math.min(...caixas.map((c) => c.x)) - 8);
  const y = Math.max(0, Math.min(...caixas.map((c) => c.y)) - 8);
  const largura = Math.max(...caixas.map((c) => c.x + c.width)) - x + 8;
  const altura = Math.max(...caixas.map((c) => c.y + c.height)) - y + 8;
  await pagina.screenshot({ path: join(saida, arquivo), clip: { x, y, width: largura, height: altura }, fullPage: true });
  console.log(`Captura gerada: docs/capturas/${arquivo}`);
}

// Remove a altura fixa do popup, para que a coluna das configurações apareça inteira nos recortes.
async function expandirConfiguracoes(pagina) {
  await pagina.addStyleTag({ content: `
    body { height: auto !important; overflow: visible !important; }
    .layout { grid-template-rows: auto !important; align-items: start !important; }
    .coluna-controles, .coluna-atividade { overflow: visible !important; }
  ` });
  await pagina.waitForTimeout(100);
}

// Imagem do disco em data URL, para montar o banner e a cena do navegador sem servidor.
const dataUrl = (caminho, tipo) => `data:${tipo};base64,${readFileSync(caminho).toString('base64')}`;

// Banner do README (2560 × 800): ícone, nome, frase, recursos e o popup inclinado à direita.
async function gerarBanner(navegador) {
  const icone = dataUrl(join(raiz, 'design', 'icone', 'icone.svg'), 'image/svg+xml');
  const popup = dataUrl(join(saida, 'popup-topo.png'), 'image/png');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1280px; height: 400px; overflow: hidden; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(900px 420px at 18% 30%, rgba(232,163,61,.20), transparent 60%),
        linear-gradient(135deg, #16130f 0%, #0c0b0a 55%, #1d160d 100%); color: #fcfcfb; border-radius: 28px; position: relative; }
    body::before { content: ""; position: absolute; inset: 0; opacity: .07;
      background-image: linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px); background-size: 32px 32px; }
    .texto { position: absolute; left: 64px; top: 52px; width: 700px; }
    .marca { display: flex; align-items: center; gap: 28px; }
    .marca img { width: 96px; height: 96px; filter: drop-shadow(0 10px 30px rgba(232,163,61,.35)); }
    .marca h1 { font-size: 88px; font-weight: 800; letter-spacing: -.04em; line-height: 1; }
    .marca h1 span { color: #e8a33d; }
    p { margin-top: 24px; font-size: 27px; line-height: 1.35; color: #c9c6c2; }
    p b { color: #fcfcfb; font-weight: 700; }
    .chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 26px; }
    .chips span { padding: 8px 16px; border: 1px solid #3a3733; border-radius: 999px; background: rgba(255,255,255,.04); font-size: 17px; font-weight: 600; }
    .popup { position: absolute; right: 40px; top: 40px; width: 420px; border-radius: 18px; overflow: hidden;
      box-shadow: 0 30px 80px rgba(0,0,0,.6), 0 0 0 1px #302e2c; transform: perspective(1400px) rotateY(-10deg) rotateZ(2deg); }
    .popup img { display: block; width: 100%; }
  </style></head><body>
    <div class="texto">
      <div class="marca"><img src="${icone}" alt=""><h1>Save<span>Chat</span></h1></div>
      <p>Exporte em massa as <b>mídias, legendas e links</b> do WhatsApp Web, na ordem da conversa.</p>
      <div class="chips"><span>Ordem da conversa</span><span>ZIP e índice CSV</span><span>Pastas por data</span><span>Tudo no seu computador</span></div>
    </div>
    <div class="popup"><img src="${popup}" alt=""></div>
  </body></html>`;
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 400 }, deviceScaleFactor: 2 });
  const pagina = await contexto.newPage();
  await pagina.setContent(html);
  await pagina.waitForTimeout(200);
  await pagina.screenshot({ path: join(saidaMarca, 'banner.png'), omitBackground: true });
  console.log('Imagem gerada: docs/branding/banner.png');
  await contexto.close();
}

// Prévia social do repositório (1280 × 640, fundo opaco e menos de 1 MB, como o GitHub
// recomenda): é a imagem exibida quando o link do repositório é compartilhado. O envio é
// manual, em Settings → General → Social preview, pois o GitHub não oferece API para isso.
async function gerarPreviaSocial(navegador) {
  const icone = dataUrl(join(raiz, 'design', 'icone', 'icone.svg'), 'image/svg+xml');
  const popup = dataUrl(join(saida, 'popup-topo.png'), 'image/png');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1280px; height: 640px; overflow: hidden; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(800px 520px at 20% 35%, rgba(232,163,61,.22), transparent 62%),
        linear-gradient(135deg, #16130f 0%, #0c0b0a 55%, #1d160d 100%); color: #fcfcfb; position: relative; }
    body::before { content: ""; position: absolute; inset: 0; opacity: .07;
      background-image: linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px); background-size: 32px 32px; }
    .texto { position: absolute; left: 80px; top: 50%; transform: translateY(-50%); width: 640px; }
    .marca { display: flex; align-items: center; gap: 26px; }
    .marca img { width: 112px; height: 112px; filter: drop-shadow(0 10px 30px rgba(232,163,61,.35)); }
    .marca h1 { font-size: 96px; font-weight: 800; letter-spacing: -.04em; line-height: 1; }
    .marca h1 span { color: #e8a33d; }
    p { margin-top: 30px; font-size: 32px; line-height: 1.35; color: #c9c6c2; }
    p b { color: #fcfcfb; font-weight: 700; }
    .chips { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
    .chips span { padding: 9px 18px; border: 1px solid #3a3733; border-radius: 999px; background: rgba(255,255,255,.04); font-size: 19px; font-weight: 600; }
    .popup { position: absolute; right: 60px; top: 70px; width: 440px; border-radius: 18px; overflow: hidden;
      box-shadow: 0 30px 80px rgba(0,0,0,.6), 0 0 0 1px #302e2c; transform: perspective(1400px) rotateY(-10deg) rotateZ(2deg); }
    .popup img { display: block; width: 100%; }
  </style></head><body>
    <div class="texto">
      <div class="marca"><img src="${icone}" alt=""><h1>Save<span>Chat</span></h1></div>
      <p>Exporte em massa as <b>mídias, legendas e links</b> do WhatsApp Web, na ordem da conversa.</p>
      <div class="chips"><span>Chrome · Edge · Firefox</span><span>ZIP e índice CSV</span><span>Tudo no seu computador</span></div>
    </div>
    <div class="popup"><img src="${popup}" alt=""></div>
  </body></html>`;
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  const pagina = await contexto.newPage();
  await pagina.setContent(html);
  await pagina.waitForTimeout(200);
  await pagina.screenshot({ path: join(saidaMarca, 'previa-social.png') });
  console.log('Imagem gerada: docs/branding/previa-social.png');
  await contexto.close();
}

// Popup aberto sobre uma janela de navegador. A página de fundo é neutra (sem imitar a
// interface do WhatsApp Web): apenas a barra do navegador e blocos genéricos.
async function gerarCenaNavegador(navegador) {
  const icone = dataUrl(join(raiz, 'design', 'icone', 'icone-pequeno.svg'), 'image/svg+xml');
  const popup = dataUrl(join(saida, 'popup-topo.png'), 'image/png');
  const blocos = Array.from({ length: 8 }, (_, i) => `<div class="linha"><i></i><div><b style="width:${120 + (i * 37) % 110}px"></b><b style="width:${200 + (i * 53) % 160}px"></b></div></div>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; }
    body { width: 1000px; height: 760px; overflow: hidden; background: #1b1a18; font-family: system-ui, sans-serif; color: #cfcac4; border-radius: 14px; }
    .abas { height: 44px; background: #0f0e0d; display: flex; align-items: end; padding: 0 12px; gap: 6px; }
    .aba { background: #24221f; border-radius: 10px 10px 0 0; padding: 10px 16px; font-size: 14px; width: 240px; }
    .barra { height: 50px; background: #24221f; display: flex; align-items: center; gap: 12px; padding: 0 14px; border-bottom: 1px solid #302e2c; }
    .url { flex: 1; height: 34px; border-radius: 17px; background: #151412; display: flex; align-items: center; padding: 0 16px; font-size: 15px; color: #e6e2dd; }
    .url span { color: #8a857f; }
    .ext { width: 34px; height: 34px; border-radius: 9px; background: #3a342a; display: grid; place-items: center; box-shadow: 0 0 0 2px #e8a33d; }
    .ext img { width: 22px; height: 22px; }
    .pagina { display: flex; height: calc(100% - 94px); }
    .lateral { width: 330px; background: #141311; border-right: 1px solid #262421; padding: 14px; }
    .linha { display: flex; gap: 12px; align-items: center; padding: 12px 6px; }
    .linha i { width: 44px; height: 44px; border-radius: 50%; background: #2c2925; flex: none; }
    .linha b { display: block; height: 10px; border-radius: 5px; background: #2c2925; margin: 6px 0; }
    .conteudo { flex: 1; background: #171614; }
    .popup { position: absolute; right: 22px; top: 92px; width: 400px; height: 640px; overflow: hidden; border-radius: 12px; box-shadow: 0 24px 60px rgba(0,0,0,.6), 0 0 0 1px #302e2c; }
    .popup img { width: 100%; display: block; }
  </style></head><body>
    <div class="abas"><div class="aba">WhatsApp Web</div></div>
    <div class="barra"><div class="url">web.whatsapp.com<span>/</span></div><div class="ext"><img src="${icone}" alt=""></div></div>
    <div class="pagina"><div class="lateral">${blocos}</div><div class="conteudo"></div></div>
    <div class="popup"><img src="${popup}" alt=""></div>
  </body></html>`;
  const contexto = await navegador.newContext({ viewport: { width: 1000, height: 760 }, deviceScaleFactor: 2 });
  const pagina = await contexto.newPage();
  await pagina.setContent(html);
  await pagina.waitForTimeout(200);
  await pagina.screenshot({ path: join(saida, 'popup-no-navegador.png'), omitBackground: true });
  console.log('Captura gerada: docs/capturas/popup-no-navegador.png');
  await contexto.close();
}

mkdirSync(saida, { recursive: true });
mkdirSync(saidaMarca, { recursive: true });
const navegador = await playwright.chromium.launch();
try {
  const computador = { viewport: { width: 800, height: 600 }, deviceScaleFactor: 2 };

  const pt = await prepararPopup(navegador, 'pt-BR', computador);
  await pt.pagina.screenshot({ path: join(saida, 'popup-visao-geral.png'), fullPage: true });
  console.log('Captura gerada: docs/capturas/popup-visao-geral.png');
  // Coluna da exportação (opções, botão Exportar e atividade), na altura real do popup.
  await capturarTrecho(pt.pagina, ['.coluna-atividade'], 'popup-atividade.png');
  // A coluna das configurações rola dentro do popup; para os recortes, ela é aberta por
  // inteiro, sem alterar a largura nem o visual das seções.
  await expandirConfiguracoes(pt.pagina);
  await capturarTrecho(pt.pagina, ['.coluna-controles > .section:first-child', '#statsSection'], 'popup-conversas.png');
  await capturarTrecho(pt.pagina, ['h2[data-i18n="popup.tiposItem"]', 'h2[data-i18n="popup.opcoes"]'], 'popup-tipos-periodo.png');
  await capturarTrecho(pt.pagina, ['.coluna-controles > .section:last-child'], 'popup-opcoes.png');
  await pt.pagina.evaluate(() => window.scrollTo(0, 0));
  await pt.pagina.waitForTimeout(100);
  await pt.pagina.screenshot({ path: join(saida, 'popup-topo.png'), fullPage: false });
  console.log('Captura gerada: docs/capturas/popup-topo.png');
  await pt.contexto.close();

  const en = await prepararPopup(navegador, 'en-US', computador);
  await en.pagina.evaluate(() => window.scrollTo(0, 0));
  await en.pagina.waitForTimeout(100);
  await en.pagina.screenshot({ path: join(saida, 'popup-en-US.png'), fullPage: false });
  console.log('Captura gerada: docs/capturas/popup-en-US.png');
  await en.contexto.close();

  await gerarBanner(navegador);
  await gerarPreviaSocial(navegador);
  await gerarCenaNavegador(navegador);
} finally {
  await navegador.close();
}
