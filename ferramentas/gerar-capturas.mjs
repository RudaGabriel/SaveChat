// WhatSave — ferramentas/gerar-capturas.mjs
// Versão 1.6.1 (2026-12-01): gera as capturas do popup usadas no README (docs/capturas),
// em pt-BR e en-US, no computador e no celular, com dados de exemplo neutros.
// Autor: Ruda Gabriel.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Uso: npm run capturas
// Abre o popup verdadeiro com uma API "chrome" simulada: nenhuma conversa real é lida.
// As mensagens do registro vêm do próprio dicionário de textos (inpage/i18n.js).
import { mkdirSync } from 'node:fs';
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

mkdirSync(saida, { recursive: true });
const navegador = await playwright.chromium.launch();
try {
  const computador = { viewport: { width: 420, height: 900 }, deviceScaleFactor: 2 };

  const pt = await prepararPopup(navegador, 'pt-BR', computador);
  await pt.pagina.screenshot({ path: join(saida, 'popup-visao-geral.png'), fullPage: true });
  console.log('Captura gerada: docs/capturas/popup-visao-geral.png');
  await capturarTrecho(pt.pagina, ['header', '#statsSection'], 'popup-conversas.png');
  await capturarTrecho(pt.pagina, ['h2[data-i18n="popup.tiposItem"]', 'h2[data-i18n="popup.opcoes"]'], 'popup-tipos-periodo.png');
  await capturarTrecho(pt.pagina, ['h2[data-i18n="popup.opcoes"]', '#start'], 'popup-opcoes.png');
  await capturarTrecho(pt.pagina, ['label[for="log"]', '#log'], 'popup-atividade.png');
  await pt.contexto.close();

  const en = await prepararPopup(navegador, 'en-US', computador);
  await en.pagina.evaluate(() => window.scrollTo(0, 0));
  await en.pagina.waitForTimeout(100);
  await en.pagina.screenshot({ path: join(saida, 'popup-en-US.png'), fullPage: false });
  console.log('Captura gerada: docs/capturas/popup-en-US.png');
  await en.contexto.close();

  const celular = await prepararPopup(navegador, 'pt-BR', { ...playwright.devices['Pixel 7'] });
  await celular.pagina.evaluate(() => window.scrollTo(0, 0));
  await celular.pagina.waitForTimeout(100);
  await celular.pagina.screenshot({ path: join(saida, 'popup-celular.png'), fullPage: false });
  console.log('Captura gerada: docs/capturas/popup-celular.png');
  await celular.contexto.close();
} finally {
  await navegador.close();
}
