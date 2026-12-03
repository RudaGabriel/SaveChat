// SaveChat — testes/navegador/popup.mjs
// Versão 1.7.3 (2026-12-03): dica personalizada (nenhum title nativo, texto do idioma, dentro do popup,
// fecha com Esc) e retomada da barra de progresso e do registro ao reabrir o popup durante uma exportação.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Requer o Playwright instalado (npm install). Usa uma API "chrome" simulada: nenhuma
// aba do WhatsApp Web é aberta. As conversas chegam pela mesma mensagem que o content.js
// enviaria ao popup.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const RAIZ_ROLAGEM = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('O Playwright não está instalado. Execute: npm install && npx playwright install chromium');
  process.exit(1);
}

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const urlPopup = pathToFileURL(join(raiz, 'popup.html')).href;

// API "chrome" mínima. Guarda os ouvintes para que o teste entregue as respostas.
function simularChrome() {
  window.__ouvintes = [];
  window.__abasCriadas = [];
  window.close = () => {};
  window.chrome = {
    runtime: {
      onMessage: { addListener: (f) => window.__ouvintes.push(f), removeListener() {} },
      sendMessage: async () => ({}),
      lastError: null
    },
    tabs: {
      query: async () => [],
      create: async (opcoes) => { window.__abasCriadas.push(opcoes); return { id: 1 }; },
      get: async () => ({ status: 'complete' }),
      reload: async () => {},
      sendMessage: async () => ({ ok: true })
    },
    scripting: { executeScript: async () => [] }
  };
}

// Entrega ao popup uma resposta da página, como o content.js faria.
async function entregar(pagina, payload) {
  await pagina.evaluate((dados) => {
    for (const f of window.__ouvintes) f({ __from: 'wamd:content', payload: dados }, {}, () => {});
  }, payload);
  await pagina.waitForTimeout(50);
}

const dataLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const TEXTOS = {
  'pt-BR': {
    html: 'pt-BR',
    botao: 'Exportar itens selecionados',
    novaAba: /nova aba/,
    exemplo: 'Exemplo: 0001_Conversa_',
    rotuloFormato: 'AAAA-MM-DD_HH-mm-ss',
    conversasEncontradas: '3 conversa(s) encontrada(s).',
    filtro: '1 conversa(s) exibida(s) pelo filtro.',
    todasSelecionadas: '3 conversa(s) selecionada(s).',
    periodoPreenchido: 'Período preenchido.',
    periodoLimpo: 'Período limpo.',
    periodoInvalido: 'Período inválido: "De" é posterior a "Até".',
    tamanhoInvalido: 'Tamanho inválido: o mínimo não pode ser maior que o máximo.',
    tamanhoNegativo: 'Informe apenas números iguais ou maiores que zero nos limites de tamanho.',
    tamanhoMaximoZero: 'O tamanho máximo precisa ser maior que zero (ao menos 1 byte).',
    tamanhoNaoNumerico: 'Informe apenas números nos limites de tamanho.',
    semRespostaExportacao: 'A página não confirmou o início da exportação. Recarregue o WhatsApp Web e tente novamente.',
    exportacaoConfirmadaDepois: 'A página confirmou a exportação depois do prazo. A barra de progresso foi reaberta.',
    manterAtividades: 'Manter atividades ao fechar o popup',
    manterLigado: 'Continua em segundo plano',
    manterLigadoAtivo: 'Pode fechar o popup',
    manterAlerta: 'Fechar agora interrompe',
    manterDesligado: 'Para ao fechar o popup',
    selecionarVisiveis: 'Selecionar visíveis',
    carregarMais: 'Carregar mais mensagens'
  },
  'en-US': {
    html: 'en-US',
    botao: 'Export selected items',
    novaAba: /new tab/,
    exemplo: 'Example: 0001_Chat_',
    rotuloFormato: 'YYYY-MM-DD_HH-mm-ss',
    conversasEncontradas: '3 chat(s) found.',
    filtro: '1 chat(s) shown by the filter.',
    todasSelecionadas: '3 chat(s) selected.',
    periodoPreenchido: 'Date range filled in.',
    periodoLimpo: 'Date range cleared.',
    periodoInvalido: 'Invalid date range: "From" is later than "To".',
    tamanhoInvalido: 'Invalid size: the minimum cannot be larger than the maximum.',
    tamanhoNegativo: 'Enter only numbers equal to or greater than zero for the size limits.',
    tamanhoMaximoZero: 'The maximum size must be greater than zero (at least 1 byte).',
    tamanhoNaoNumerico: 'Enter only numbers in the size limits.',
    semRespostaExportacao: 'The page did not confirm the start of the export. Reload WhatsApp Web and try again.',
    exportacaoConfirmadaDepois: 'The page confirmed the export after the deadline. The progress bar was reopened.',
    manterAtividades: 'Keep running after closing the popup',
    manterLigado: 'Runs in the background',
    manterLigadoAtivo: 'You can close the popup',
    manterAlerta: 'Closing now stops the task',
    manterDesligado: 'Stops when the popup closes',
    selecionarVisiveis: 'Select visible',
    carregarMais: 'Load more messages'
  }
};

// Conversas de exemplo: nomes neutros, sem acentos (o texto em inglês é verificado sem acentos).
const CONVERSAS = [
  { id: '5500000000001-1600000000@g.us', name: 'Celular do Caixa 1' },
  { id: '5500000000002-1600000000@g.us', name: 'Chat de Teste' },
  { id: '5500000000003-1600000000@g.us', name: 'Grupo Equipe' }
];

async function verificarIdioma(navegador, idioma, dispositivo, contextoOpcoes) {
  const T = TEXTOS[idioma];
  const nome = `${idioma} ${dispositivo}`;
  const contexto = await navegador.newContext({ locale: idioma, ...contextoOpcoes });
  const pagina = await contexto.newPage();
  // Quantas vezes um texto aparece no registro (o registro não é limpo entre os passos).
  const contaLog = async (trecho) => (await pagina.textContent('#log')).split(trecho).length - 1;
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  await pagina.addInitScript(simularChrome);
  await pagina.goto(urlPopup);
  await pagina.waitForTimeout(300);

  // Textos fixos, idioma do documento e botão principal.
  assert.equal(await pagina.getAttribute('html', 'lang'), T.html, `${nome}: idioma do documento`);
  assert.equal((await pagina.textContent('#start')).trim(), T.botao, `${nome}: botão principal`);
  assert.equal((await pagina.textContent('#loadMoreBtn')).trim(), T.carregarMais, `${nome}: botão de histórico`);

  // Sem aba do WhatsApp Web, a extensão abre uma nova aba e avisa no registro.
  assert.match(await pagina.textContent('#log'), T.novaAba, `${nome}: aviso de nova aba`);

  // Formato da data: rótulos e exemplo no idioma.
  await pagina.check('#useDate');
  const rotulos = await pagina.$$eval('#dateFormat option', (ops) => ops.map((o) => o.textContent));
  assert.ok(rotulos.some((r) => r.includes(T.rotuloFormato)), `${nome}: rótulo do formato de data`);
  assert.ok((await pagina.textContent('#dateFormatPreview')).startsWith(T.exemplo), `${nome}: exemplo do nome`);

  // Conversas chegam da página: lista, filtro e "Selecionar visíveis".
  await entregar(pagina, { type: 'inpage:resp', cmd: 'listChats', payload: CONVERSAS });
  assert.equal(await pagina.$$eval('#chatSelect option', (ops) => ops.length), 3, `${nome}: conversas listadas`);
  assert.match(await pagina.textContent('#log'), new RegExp(T.conversasEncontradas.replace(/[()]/g, '\\$&')), `${nome}: registro de conversas`);

  // Estatísticas: o nome da conversa aparece ao lado do título, apagado e com reticências se for longo.
  await pagina.selectOption('#chatSelect', CONVERSAS[0].id);
  await entregar(pagina, { type: 'inpage:resp', cmd: 'getStats', payload: { dateRange: '01/01/2026 - 02/01/2026', totalMedia: 1 } });
  assert.equal((await pagina.textContent('#statsChatName')).trim(), CONVERSAS[0].name, `${nome}: nome da conversa nas estatísticas`);
  const estiloNome = await pagina.$eval('#statsChatName', (el) => {
    const css = getComputedStyle(el);
    return { reticencias: css.textOverflow, quebra: css.whiteSpace, dica: el.dataset.dica, titulo: el.title };
  });
  assert.deepEqual(estiloNome, { reticencias: 'ellipsis', quebra: 'nowrap', dica: CONVERSAS[0].name, titulo: '' }, `${nome}: estilo do nome`);
  // Nome longo: termina em reticências sem empurrar o botão de fechar para fora do quadro.
  await pagina.$eval('#statsChatName', (el) => { el.textContent = 'Conversa com um nome muito longo para caber ao lado do título'; });
  const medidas = await pagina.evaluate(() => {
    const el = document.getElementById('statsChatName');
    const quadro = document.querySelector('.stats').getBoundingClientRect();
    const fechar = document.getElementById('closeStatsBtn').getBoundingClientRect();
    return { cortado: el.scrollWidth > el.clientWidth, dentro: fechar.right <= quadro.right + 1 };
  });
  assert.deepEqual(medidas, { cortado: true, dentro: true }, `${nome}: nome longo com reticências`);

  await pagina.fill('#chatFilter', 'Caixa');
  assert.equal(await pagina.$$eval('#chatSelect option', (ops) => ops.length), 1, `${nome}: filtro por nome`);
  assert.match(await pagina.textContent('#log'), new RegExp(T.filtro.replace(/[()]/g, '\\$&').replace(/\./g, '\\.')), `${nome}: registro do filtro`);
  await pagina.fill('#chatFilter', '');
  assert.equal(await pagina.$$eval('#chatSelect option', (ops) => ops.length), 3, `${nome}: filtro limpo`);

  // Selecionar visíveis marca só as conversas exibidas. Com "Caixa", só uma aparece; ao
  // limpar o filtro, as outras precisam continuar sem marca (conferido sem clicar novamente).
  await pagina.fill('#chatFilter', 'Caixa');
  await pagina.click('#selectAll');
  assert.equal(await pagina.$$eval('#chatSelect option', (ops) => ops.length), 1, `${nome}: uma conversa exibida`);
  assert.equal(await pagina.$$eval('#chatSelect option:checked', (ops) => ops.length), 1, `${nome}: selecionar visíveis respeita o filtro`);
  assert.equal((await pagina.textContent('#selectAll')).trim(), T.selecionarVisiveis, `${nome}: rótulo de selecionar visíveis`);
  await pagina.fill('#chatFilter', '');
  assert.equal(await pagina.$$eval('#chatSelect option', (ops) => ops.length), 3, `${nome}: filtro limpo após selecionar visíveis`);
  assert.equal(await pagina.$$eval('#chatSelect option:checked', (ops) => ops.length), 1, `${nome}: conversas ocultas não foram marcadas`);
  await pagina.click('#selectAll');
  assert.equal(await pagina.$$eval('#chatSelect option:checked', (ops) => ops.length), 3, `${nome}: todas selecionadas`);
  assert.match(await pagina.textContent('#log'), new RegExp(T.todasSelecionadas.replace(/[()]/g, '\\$&').replace(/\./g, '\\.')), `${nome}: registro da seleção`);

  // Atalhos de período: preenchem De e Até com a data local.
  const hoje = new Date();
  const seteDiasAtras = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 6);
  await pagina.click('#preset7');
  assert.equal(await pagina.inputValue('#dateFrom'), dataLocal(seteDiasAtras), `${nome}: início dos últimos 7 dias`);
  assert.equal(await pagina.inputValue('#dateTo'), dataLocal(hoje), `${nome}: fim dos últimos 7 dias`);
  assert.match(await pagina.textContent('#log'), new RegExp(T.periodoPreenchido.replace(/\./g, '\\.')), `${nome}: registro do atalho`);
  // Atalhos de 30 e 365 dias: incluem o dia de hoje (30 dias = de hoje - 29).
  for (const [seletor, dias] of [['#preset30', 30], ['#preset365', 365]]) {
    await pagina.click(seletor);
    const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (dias - 1));
    assert.equal(await pagina.inputValue('#dateFrom'), dataLocal(inicio), `${nome}: início do atalho de ${dias} dias`);
    assert.equal(await pagina.inputValue('#dateTo'), dataLocal(hoje), `${nome}: fim do atalho de ${dias} dias`);
  }
  await pagina.click('#presetClear');
  assert.equal(await pagina.inputValue('#dateFrom'), '', `${nome}: período limpo`);
  assert.match(await pagina.textContent('#log'), new RegExp(T.periodoLimpo.replace(/\./g, '\\.')), `${nome}: registro de limpar`);

  // Período invertido é recusado.
  await pagina.fill('#dateFrom', '2026-02-10');
  await pagina.fill('#dateTo', '2026-02-01');
  await pagina.click('#start');
  assert.match(await pagina.textContent('#log'), new RegExp(T.periodoInvalido.replace(/[()"]/g, (c) => '\\' + c).replace(/\./g, '\\.')), `${nome}: período invertido`);
  await pagina.fill('#dateFrom', '');
  await pagina.fill('#dateTo', '');

  // Tamanhos: mínimo maior que o máximo, e valor negativo.
  await pagina.fill('#minKb', '5000');
  await pagina.fill('#maxMb', '1');
  await pagina.click('#start');
  assert.match(await pagina.textContent('#log'), new RegExp(T.tamanhoInvalido.replace(/\./g, '\\.')), `${nome}: tamanho invertido`);
  await pagina.fill('#minKb', '-1');
  await pagina.fill('#maxMb', '');
  await pagina.click('#start');
  assert.match(await pagina.textContent('#log'), new RegExp(T.tamanhoNegativo.replace(/\./g, '\\.')), `${nome}: tamanho negativo`);
  // Máximo igual a zero: recusado, pois nenhum arquivo caberia. O mínimo é limpo antes,
  // para que o valor negativo do teste anterior não apareça primeiro.
  await pagina.fill('#minKb', '');
  await pagina.fill('#maxMb', '0');
  const zerosAntes = await contaLog(T.tamanhoMaximoZero);
  await pagina.click('#start');
  assert.equal(await contaLog(T.tamanhoMaximoZero), zerosAntes + 1, `${nome}: máximo zero`);
  await pagina.fill('#maxMb', '');
  await pagina.fill('#minKb', '');

  // Unidades diferentes: 100 KB de mínimo e 5 MB de máximo são válidos (a comparação é em bytes).
  const invalidosAntes = await contaLog(T.tamanhoInvalido);
  await pagina.fill('#minKb', '100');
  await pagina.fill('#maxMb', '5');
  await pagina.click('#start');
  await pagina.waitForTimeout(100);
  assert.equal(await contaLog(T.tamanhoInvalido), invalidosAntes, `${nome}: 100 KB e 5 MB são aceitos`);
  // 2048 KB é maior que 1 MB: a combinação é recusada.
  await pagina.fill('#minKb', '2048');
  await pagina.fill('#maxMb', '1');
  await pagina.click('#start');
  assert.equal(await contaLog(T.tamanhoInvalido), invalidosAntes + 1, `${nome}: 2048 KB é maior que 1 MB`);
  // Máximo tão pequeno que vale 0 byte: recusado, e não tratado como "sem limite".
  await pagina.fill('#minKb', '');
  await pagina.fill('#maxMb', '0.0000001');
  const zerosBytesAntes = await contaLog(T.tamanhoMaximoZero);
  await pagina.click('#start');
  assert.equal(await contaLog(T.tamanhoMaximoZero), zerosBytesAntes + 1, `${nome}: máximo que vale 0 byte`);
  // Texto que o campo numérico não aceita: aviso, em vez de ignorar o limite.
  await pagina.fill('#maxMb', '');
  await pagina.focus('#maxMb');
  await pagina.keyboard.type('-');
  const naoNumerico = await pagina.evaluate(() => document.querySelector('#maxMb').validity.badInput);
  assert.equal(naoNumerico, true, `${nome}: o navegador marca o texto que não é número`);
  await pagina.click('#start');
  assert.equal(await contaLog(T.tamanhoNaoNumerico), 1, `${nome}: texto não numérico avisado`);
  await pagina.fill('#maxMb', '');

  // Duas colunas no computador: somente as configurações (à esquerda) rolam; à direita,
  // o botão Exportar, os downloads simultâneos e a atividade ficam fixos, sem rolagem,
  // e continuam visíveis com as configurações roladas até o fim.
  if (dispositivo === 'computador') {
    const colunas = await pagina.evaluate(async () => {
      const quadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const controles = document.querySelector('.coluna-controles');
      const direita = document.querySelector('.coluna-atividade');
      const visivel = (sel) => {
        const r = document.querySelector(sel).getBoundingClientRect();
        return r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight + 0.5;
      };
      const pagina = document.scrollingElement;
      const resultado = {
        paginaSemRolagem: pagina.scrollHeight <= pagina.clientHeight + 1,
        direitaSemRolagem: direita.scrollHeight <= direita.clientHeight + 1,
        controlesRolam: controles.scrollHeight > controles.clientHeight,
        simultaneosADireita: direita.contains(document.querySelector('#concurrency')),
        aDireita: direita.getBoundingClientRect().left >= controles.getBoundingClientRect().right - 1
      };
      controles.scrollTop = controles.scrollHeight;
      await quadro();
      resultado.rolouControles = controles.scrollTop > 0;
      resultado.visiveis = ['#start', '#concurrency', '#log'].every(visivel);
      resultado.alturaLog = document.querySelector('#log').getBoundingClientRect().height;
      controles.scrollTop = 0;
      return resultado;
    });
    assert.equal(colunas.paginaSemRolagem, true, `${nome}: a página inteira não rola`);
    assert.equal(colunas.direitaSemRolagem, true, `${nome}: a coluna da atividade não rola`);
    assert.equal(colunas.controlesRolam, true, `${nome}: somente as configurações rolam`);
    assert.equal(colunas.simultaneosADireita, true, `${nome}: downloads simultâneos na coluna da atividade`);
    assert.equal(colunas.aDireita, true, `${nome}: coluna da atividade à direita das configurações`);
    assert.equal(colunas.rolouControles, true, `${nome}: as configurações rolam até o fim`);
    assert.equal(colunas.visiveis, true, `${nome}: Exportar, downloads simultâneos e atividade sempre visíveis`);
    assert.ok(colunas.alturaLog >= 148, `${nome}: registro com altura mínima de 148 px`);
  }

  // Barras de rolagem estilizadas, e não as nativas. No Chromium, o estilo vem do
  // ::-webkit-scrollbar (10 px, em cápsula); para isso, as propriedades padrão
  // scrollbar-width/scrollbar-color não podem estar ativas, pois o desativariam.
  // O Chromium sem interface oculta as barras de rolagem e, em file://, não expõe as
  // regras da folha de estilos; por isso, confere-se o estilo calculado na página e as
  // regras do ::-webkit-scrollbar diretamente no popup.css.
  const rolagem = await pagina.$eval('#log', (el) => {
    const css = getComputedStyle(el);
    return { largura: css.scrollbarWidth, cor: css.scrollbarColor };
  });
  assert.equal(rolagem.largura, 'auto', `${nome}: scrollbar-width padrão não desativa o ::-webkit-scrollbar`);
  assert.equal(rolagem.cor, 'auto', `${nome}: scrollbar-color padrão não desativa o ::-webkit-scrollbar`);
  const folha = readFileSync(join(RAIZ_ROLAGEM, 'popup.css'), 'utf8');
  assert.match(folha, /::-webkit-scrollbar \{ width: 10px; height: 10px; \}/, `${nome}: barra de rolagem com 10 px`);
  assert.match(folha, /::-webkit-scrollbar-thumb \{[^}]*border-radius: 999px/, `${nome}: barra de rolagem em cápsula`);

  // Sem texto acentuado na interface em inglês (texto visível da página).
  if (idioma === 'en-US') {
    const visivel = await pagina.evaluate(() => document.body.innerText);
    assert.doesNotMatch(visivel, /[ãõçáéíóúâêôà]/i, `${nome}: texto acentuado na interface`);
  }

  // Dica personalizada no lugar do title nativo: nenhum elemento usa title; ao passar o mouse
  // sobre a análise profunda, o balão aparece com o texto do idioma, dentro do popup, e some com Esc.
  assert.equal(await pagina.$$eval('[title]', (els) => els.length), 0, `${nome}: nenhum title nativo`);
  await pagina.hover('label[data-i18n-dica="popup.ajudaAnaliseProfunda"]');
  await pagina.waitForSelector('.dica.visivel', { timeout: 2000 });
  await pagina.waitForTimeout(250);
  const balao = await pagina.evaluate((lang) => {
    const el = document.querySelector('.dica');
    const r = el.getBoundingClientRect();
    return {
      texto: el.textContent,
      esperado: window.WAMD_I18N.criarTradutor(lang)('popup.ajudaAnaliseProfunda'),
      dentro: r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight,
      opaco: getComputedStyle(el).opacity === '1'
    };
  }, idioma);
  assert.equal(balao.texto, balao.esperado, `${nome}: texto da dica`);
  assert.ok(balao.dentro, `${nome}: dica dentro do popup`);
  assert.ok(balao.opaco, `${nome}: dica visível`);
  if (dispositivo === 'computador') {
    await pagina.screenshot({ path: join(raiz, 'testes', 'navegador', `captura-${idioma}-dica.png`) });
  }
  await pagina.keyboard.press('Escape');
  assert.equal(await pagina.$$eval('.dica.visivel', (els) => els.length), 0, `${nome}: Esc fecha a dica`);
  // O interruptor do cabeçalho também usa a dica, e ela fica dentro da janela (canto direito).
  await pagina.hover('#manterBox');
  await pagina.waitForSelector('.dica.visivel', { timeout: 2000 });
  const canto = await pagina.evaluate(() => {
    const r = document.querySelector('.dica').getBoundingClientRect();
    return r.right <= window.innerWidth && r.left >= 0;
  });
  assert.ok(canto, `${nome}: dica do interruptor dentro do popup`);
  await pagina.mouse.move(5, 595);
  await pagina.waitForTimeout(50);

  await pagina.screenshot({ path: join(raiz, 'testes', 'navegador', `captura-${idioma}-${dispositivo}.png`), fullPage: true });
  assert.deepEqual(erros, [], `${nome}: erros de JavaScript`);
  await contexto.close();
  console.log(`Popup aprovado (${nome}).`);
}

// Preferências salvas: o formato da data precisa aparecer quando a opção estiver ligada
// (antes da correção, o grupo ficava oculto porque a sincronização ocorria antes de ler as preferências).
async function verificarPreferenciasDeData(navegador, idioma) {
  const nome = `${idioma} preferências`;
  const contexto = await navegador.newContext({ locale: idioma, viewport: { width: 800, height: 600 } });
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  await pagina.addInitScript(simularChrome);
  await pagina.addInitScript(() => {
    try {
      localStorage.setItem('wamd_prefs', JSON.stringify({ useDate: true, dateFormat: 'DD-MM-YYYY_HH-mm-ss' }));
    } catch (_) { /* sem armazenamento: o teste acusa a falta do grupo */ }
  });
  await pagina.goto(urlPopup);
  await pagina.waitForTimeout(300);
  assert.equal(await pagina.isVisible('#dateFormatGroup'), true, `${nome}: formato de data visível com a opção salva`);
  assert.equal(await pagina.isEnabled('#dateFormat'), true, `${nome}: formato de data habilitado`);
  assert.deepEqual(erros, [], `${nome}: erros de JavaScript`);
  await contexto.close();
  console.log(`Preferências aprovadas (${nome}).`);
}

// Confirmação da página: a barra de progresso só continua aberta se a página confirmar o
// comando depois que ele é entregue. Sem confirmação, ela fecha com aviso; uma confirmação
// que chega depois do prazo reabre a barra.
async function verificarConfirmacaoDaExportacao(navegador, idioma) {
  const T = TEXTOS[idioma];
  const nome = `${idioma} confirmação`;
  const contexto = await navegador.newContext({ locale: idioma, viewport: { width: 800, height: 600 } });
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  await pagina.addInitScript(simularChrome);
  await pagina.goto(urlPopup);
  await pagina.waitForTimeout(300);
  await entregar(pagina, { type: 'inpage:resp', cmd: 'listChats', payload: CONVERSAS });
  // Com uma aba do WhatsApp Web ativa, o envio ao content script é feito normalmente.
  await pagina.evaluate(() => {
    window.chrome.tabs.query = async () => [{ id: 1, url: 'https://web.whatsapp.com/' }];
    // Registra as conexões abertas e as mensagens enviadas ao content script.
    window.__conexoes = [];
    window.__enviados = [];
    window.chrome.tabs.connect = (_id, opcoes) => {
      window.__conexoes.push(opcoes?.name);
      return { onDisconnect: { addListener() {} }, disconnect() {} };
    };
    window.chrome.tabs.sendMessage = async (_id, msg) => { window.__enviados.push(msg?.payload); return { ok: true }; };
  });
  await pagina.click('#selectAll');
  const contaAviso = async () => (await pagina.textContent('#log')).split(T.semRespostaExportacao).length - 1;

  // 1) Confirmação antes do prazo: a barra continua aberta depois de 5 s, sem aviso.
  await pagina.click('#start');
  await entregar(pagina, { type: 'inpage:ack', cmd: 'download' });
  await pagina.waitForTimeout(5600);
  assert.equal(await pagina.isVisible('#progressWrap'), true, `${nome}: barra aberta com a confirmação`);
  assert.equal(await contaAviso(), 0, `${nome}: sem aviso quando há confirmação`);

  // Conexão aberta com o content script (ela é encerrada quando o popup fecha) e a escolha de
  // "Manter atividades" no comando de exportação.
  const envio = await pagina.evaluate(() => ({
    conexoes: window.__conexoes,
    manter: window.__enviados.find((m) => m?.cmd === 'download')?.payload?.manterAtividades
  }));
  assert.deepEqual(envio.conexoes, ['wamd-popup'], `${nome}: uma conexão com o content script`);
  assert.equal(envio.manter, false, `${nome}: manter atividades desmarcado por padrão`);
  // Interruptor inteligente no cabeçalho: um clique no interruptor liga a opção.
  const estadoManter = () => pagina.evaluate(() => ({
    texto: document.querySelector('#manterEstado').textContent.trim(),
    situacao: document.querySelector('#manterBox').dataset.estado,
    noCabecalho: !!document.querySelector('.app-header #keepRunning')
  }));
  assert.equal((await estadoManter()).noCabecalho, true, `${nome}: manter atividades no cabeçalho`);
  await pagina.click('#manterBox');
  await pagina.waitForTimeout(100);
  assert.equal(await pagina.isChecked('#keepRunning'), true, `${nome}: o interruptor liga a opção`);
  const aviso = await pagina.evaluate(() => window.__enviados.find((m) => m?.cmd === 'manterAtividades')?.payload?.valor);
  assert.equal(aviso, true, `${nome}: a página é avisada quando a opção muda`);
  assert.equal(await pagina.getAttribute('#keepRunning', 'aria-label'), T.manterAtividades, `${nome}: nome acessível de manter atividades`);
  // Estados: ligado/desligado, com e sem tarefa em andamento (barra de progresso visível).
  const comBarra = async (visivel) => {
    await pagina.evaluate((v) => { document.querySelector('#progressWrap').style.display = v ? 'block' : 'none'; }, visivel);
    await pagina.waitForTimeout(50);
    return estadoManter();
  };
  assert.deepEqual([(await comBarra(false)).texto, (await comBarra(false)).situacao], [T.manterLigado, 'ligado'], `${nome}: ligado sem tarefa`);
  assert.deepEqual([(await comBarra(true)).texto, (await comBarra(true)).situacao], [T.manterLigadoAtivo, 'ligado-ativo'], `${nome}: ligado com tarefa`);
  await pagina.click('#manterBox');
  assert.deepEqual([(await comBarra(true)).texto, (await comBarra(true)).situacao], [T.manterAlerta, 'alerta'], `${nome}: alerta com tarefa e opção desligada`);
  assert.deepEqual([(await comBarra(false)).texto, (await comBarra(false)).situacao], [T.manterDesligado, 'desligado'], `${nome}: desligado sem tarefa`);

  // 2) Sem confirmação: a barra fecha depois de 5 s e o aviso aparece uma vez.
  await pagina.click('#start');
  await pagina.waitForTimeout(5600);
  assert.equal(await pagina.isVisible('#progressWrap'), false, `${nome}: barra fechada sem confirmação`);
  assert.equal(await contaAviso(), 1, `${nome}: aviso uma vez`);

  // 3) Confirmação que chega depois do prazo: a barra volta a aparecer e o registro diz por quê.
  await entregar(pagina, { type: 'inpage:ack', cmd: 'download' });
  assert.equal(await pagina.isVisible('#progressWrap'), true, `${nome}: barra reaberta pela confirmação tardia`);
  assert.ok((await pagina.textContent('#log')).includes(T.exportacaoConfirmadaDepois), `${nome}: aviso da confirmação tardia`);
  assert.deepEqual(erros, [], `${nome}: erros de JavaScript`);
  await contexto.close();
  console.log(`Confirmação aprovada (${nome}).`);
}

// "Carregar mais mensagens" continua rodada após rodada até o fim do histórico (antes
// eram só 5 rodadas), para quando o usuário pede e encerra após 3 rodadas vazias.
// A página é simulada: cada pedido "loadMore" recebe a próxima resposta da fila.
// Popup reaberto durante uma exportação que continuou com ele fechado: pede o estado à página,
// reabre a barra no ponto atual e mostra o registro recente, com o horário original.
async function verificarRetomada(navegador, idioma) {
  const nome = `${idioma} retomada`;
  const contexto = await navegador.newContext({ locale: idioma, viewport: { width: 800, height: 600 } });
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  await pagina.addInitScript(simularChrome);
  // Aba do WhatsApp Web ativa: o popup envia os comandos ao content script logo ao abrir.
  await pagina.addInitScript(() => {
    window.__enviados = [];
    window.chrome.tabs.query = async () => [{ id: 1, url: 'https://web.whatsapp.com/' }];
    window.chrome.tabs.connect = () => ({ onDisconnect: { addListener() {} }, disconnect() {} });
    window.chrome.tabs.sendMessage = async (_id, msg) => { window.__enviados.push(msg?.payload); return { ok: true }; };
  });
  await pagina.goto(urlPopup);
  await pagina.waitForFunction(() => window.__enviados.some((m) => m?.cmd === 'estado'), null, { timeout: 5000 });

  // Sem exportação em andamento: nada muda.
  await entregar(pagina, { type: 'inpage:resp', cmd: 'estado', payload: { exportando: false, progresso: null, registro: [] } });
  assert.equal(await pagina.isVisible('#progressWrap'), false, `${nome}: barra fechada sem exportação`);

  // Exportação em andamento: barra em 25% e registro recente com o horário de cada linha.
  const horario = new Date(2026, 0, 1, 10, 20, 30).getTime();
  await entregar(pagina, {
    type: 'inpage:resp', cmd: 'estado',
    payload: { exportando: true, progresso: { done: 50, total: 200, saved: 48 }, registro: [{ t: horario, m: 'Linha antiga do registro' }] }
  });
  const estado = await pagina.evaluate(() => ({
    visivel: getComputedStyle(document.getElementById('progressWrap')).display !== 'none',
    largura: document.getElementById('bar').style.width,
    registro: document.getElementById('log').textContent,
    esperado: window.WAMD_I18N.criarTradutor(document.documentElement.lang)('log.acompanhamentoRetomado'),
    hora: new Date(2026, 0, 1, 10, 20, 30).toLocaleTimeString(document.documentElement.lang),
    manter: document.getElementById('manterBox').dataset.estado
  }));
  assert.equal(estado.visivel, true, `${nome}: barra reaberta`);
  assert.equal(estado.largura, '25%', `${nome}: progresso retomado`);
  assert.ok(estado.registro.includes(estado.esperado), `${nome}: aviso de acompanhamento retomado`);
  assert.ok(estado.registro.includes(`[${estado.hora}] Linha antiga do registro`), `${nome}: registro com o horário original`);
  assert.notEqual(estado.manter, 'desligado', `${nome}: interruptor reconhece a tarefa em andamento`);

  // A exportação termina: a barra fecha normalmente.
  await entregar(pagina, { type: 'inpage:resp', cmd: 'download', payload: { count: 200, chats: 1 } });
  await pagina.waitForTimeout(900);
  assert.equal(await pagina.isVisible('#progressWrap'), false, `${nome}: barra fechada ao concluir`);
  assert.deepEqual(erros, [], `${nome}: erros de JavaScript`);
  await contexto.close();
  console.log(`Retomada aprovada (${nome}).`);
}

async function verificarHistorico(navegador) {
  const contexto = await navegador.newContext({ locale: 'pt-BR', viewport: { width: 800, height: 600 } });
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  await pagina.addInitScript(simularChrome);
  await pagina.goto(urlPopup);
  await pagina.waitForTimeout(300);
  await entregar(pagina, { type: 'inpage:resp', cmd: 'listChats', payload: CONVERSAS });
  await pagina.evaluate(() => {
    window.chrome.tabs.query = async () => [{ id: 1, url: 'https://web.whatsapp.com/' }];
    window.chrome.tabs.connect = () => ({ onDisconnect: { addListener() {} }, disconnect() {} });
    window.__pedidos = 0;
    window.__fila = [];
    window.__atraso = 30;
    window.chrome.tabs.sendMessage = async (_id, msg) => {
      if (msg?.payload?.cmd === 'loadMore') {
        window.__pedidos++;
        const r = window.__fila.length ? window.__fila.shift() : window.__padrao;
        setTimeout(() => {
          for (const f of window.__ouvintes) f({ __from: 'wamd:content', payload: { type: 'inpage:resp', cmd: 'loadMore', payload: r } }, {}, () => {});
        }, window.__atraso);
      }
      return { ok: true };
    };
  });
  await pagina.selectOption('#chatSelect', CONVERSAS[0].id);
  await entregar(pagina, { type: 'inpage:resp', cmd: 'getStats', payload: { dateRange: '01/01/2026 - 02/01/2026', totalMedia: 1 } });
  const texto = () => pagina.textContent('#log');
  const terminou = () => pagina.waitForFunction(() => document.querySelector('#loadMoreBtn').textContent.trim() === 'Carregar mais mensagens' && !document.querySelector('#loadMoreBtn').disabled, null, { timeout: 15000 });
  const rodada = (c, extra = {}) => ({ ok: true, carregadas: c, metodo: 'api', maisAntiga: 1700000000, fim: false, ...extra });

  // 1) Sete rodadas com mensagens e, depois, o fim: passa das antigas 5 rodadas.
  await pagina.evaluate((fila) => { window.__pedidos = 0; window.__fila = fila; }, [...Array(7)].map(() => rodada(50)).concat([rodada(0, { fim: true, metodo: 'nenhum' })]));
  await pagina.click('#loadMoreBtn');
  await terminou();
  assert.equal(await pagina.evaluate(() => window.__pedidos), 8, 'histórico: rodadas até o fim, sem limite de 5');
  assert.match(await texto(), /Total: 350 mensagem\(ns\) carregada\(s\)\./, 'histórico: total de mensagens');
  assert.match(await texto(), /Não há mensagens anteriores disponíveis\./, 'histórico: fim informado');

  // 2) Segundo clique durante o carregamento: o botão vira "Parar" e interrompe.
  await pagina.evaluate((r) => { window.__pedidos = 0; window.__fila = []; window.__padrao = r; window.__atraso = 150; }, rodada(10));
  await pagina.click('#loadMoreBtn');
  await pagina.waitForTimeout(400);
  assert.match((await pagina.textContent('#loadMoreBtn')).trim(), /^Parar \(\d+ carregada\(s\)\)$/, 'histórico: botão de parar com a contagem');
  await pagina.click('#loadMoreBtn');
  await terminou();
  assert.match(await texto(), /Carregamento de mensagens antigas interrompido\./, 'histórico: interrompido pelo usuário');
  assert.ok(await pagina.evaluate(() => window.__pedidos) < 10, 'histórico: parou logo após o pedido');

  // 3) Celular sem resposta: três rodadas vazias encerram com a orientação.
  await pagina.evaluate((r) => { window.__pedidos = 0; window.__fila = []; window.__padrao = r; window.__atraso = 30; }, rodada(0, { metodo: 'celular', celular: true }));
  await pagina.click('#loadMoreBtn');
  await terminou();
  assert.equal(await pagina.evaluate(() => window.__pedidos), 3, 'histórico: três rodadas vazias');
  assert.match(await texto(), /O celular ainda não enviou as mensagens antigas\./, 'histórico: orientação do celular');

  assert.deepEqual(erros, [], 'histórico: erros de JavaScript');
  await contexto.close();
  console.log('Carregar mais mensagens no popup aprovado (até o fim, parar e celular sem resposta).');
}

const navegador = await playwright.chromium.launch();
try {
  await verificarHistorico(navegador);
  for (const idioma of ['pt-BR', 'en-US']) {
    await verificarPreferenciasDeData(navegador, idioma);
    await verificarConfirmacaoDaExportacao(navegador, idioma);
    await verificarRetomada(navegador, idioma);
    await verificarIdioma(navegador, idioma, 'computador', { viewport: { width: 800, height: 600 } });
  }
} finally {
  await navegador.close();
}
