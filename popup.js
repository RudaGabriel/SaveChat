// SaveChat — popup.js
// Versão 1.7.3 (2026-12-03): versão do app (APP_VERSION) 1.7.3; dica personalizada, no visual do popup, no
// lugar do title nativo (mouse e teclado, sempre dentro da janela); ao reabrir o popup durante uma exportação,
// pede o estado à página e retoma a barra de progresso e o registro recente.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Liga a interface do popup ao script da página, por meio do content.js.
const D = (sel) => document.querySelector(sel);

// Idioma da interface: a primeira preferência do navegador decide (português resulta em
// pt-BR; os demais idiomas, en-US). O mesmo idioma segue em cada comando à página.
const IDIOMA = window.WAMD_I18N.idiomaDoUsuario(
  Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language]
);
const T = window.WAMD_I18N.criarTradutor(IDIOMA);

const logEl = D('#log');
const progWrap = D('#progressWrap');
const bar = D('#bar');
const chatSel = D('#chatSelect');
const chatFilter = D('#chatFilter');
const statsSection = D('#statsSection');
const statDateRange = D('#statDateRange');
const statMediaCount = D('#statMediaCount');
const statImages = D('#statImages');
const statVideos = D('#statVideos');
const statAudio = D('#statAudio');
const statDocuments = D('#statDocuments');
const statLinks = D('#statLinks');
const loadMoreBtn = D('#loadMoreBtn');
// Estado do carregamento de mensagens antigas. Declarado no topo porque o interruptor
// "Manter ao fechar" o consulta já na inicialização.
let carregandoHistorico = false;
let pararHistorico = false;
const closeStatsBtn = D('#closeStatsBtn');

const WHATSAPP_URL = 'https://web.whatsapp.com/';
const FORMATO_DATA_PADRAO = 'YYYY-MM-DD_HH-mm-ss';
const FORMATOS_DATA = ['YYYY-MM-DD_HH-mm-ss', 'YYYY-MM-DD', 'DD-MM-YYYY_HH-mm-ss', 'DD-MM-YYYY', 'YYYYMMDD_HHmmss', 'YYYYMMDD', 'YYMMDD_HHmmss'];
const CONCORRENCIAS = [2, 4, 6, 8];

// --- Textos fixos e opções que dependem do idioma ---
function formatDateExample(pattern, d = new Date(2026, 8, 23, 15, 30, 45)) {
  const pad = (n) => String(n).padStart(2, '0');
  const YYYY = String(d.getFullYear());
  const YY = YYYY.slice(-2);
  const MM = pad(d.getMonth() + 1);
  const DD = pad(d.getDate());
  const HH = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  const formats = {
    'YYYY-MM-DD_HH-mm-ss': `${YYYY}-${MM}-${DD}_${HH}-${mm}-${ss}`,
    'YYYY-MM-DD': `${YYYY}-${MM}-${DD}`,
    'DD-MM-YYYY_HH-mm-ss': `${DD}-${MM}-${YYYY}_${HH}-${mm}-${ss}`,
    'DD-MM-YYYY': `${DD}-${MM}-${YYYY}`,
    'YYYYMMDD_HHmmss': `${YYYY}${MM}${DD}_${HH}${mm}${ss}`,
    'YYYYMMDD': `${YYYY}${MM}${DD}`,
    'YYMMDD_HHmmss': `${YY}${MM}${DD}_${HH}${mm}${ss}`
  };
  return formats[pattern] || formats[FORMATO_DATA_PADRAO];
}

// Em português, o ano aparece como AAAA; em inglês, como YYYY.
function rotuloFormato(pattern) {
  return IDIOMA === 'pt-BR' ? pattern.replace(/YYYY/g, 'AAAA').replace(/YY/g, 'AA') : pattern;
}

function preencherFormatosData() {
  const sel = D('#dateFormat');
  if (!sel) return;
  const atual = sel.value || FORMATO_DATA_PADRAO;
  sel.innerHTML = '';
  for (const formato of FORMATOS_DATA) {
    const opt = document.createElement('option');
    opt.value = formato;
    opt.textContent = `${formatDateExample(formato)}  —  ${rotuloFormato(formato)}`;
    sel.appendChild(opt);
  }
  sel.value = FORMATOS_DATA.includes(atual) ? atual : FORMATO_DATA_PADRAO;
}

function preencherConcorrencia() {
  const sel = D('#concurrency');
  if (!sel) return;
  const atual = sel.value || '4';
  sel.innerHTML = '';
  for (const n of CONCORRENCIAS) {
    const opt = document.createElement('option');
    opt.value = String(n);
    opt.textContent = T('popup.arquivosPorVez', { n });
    sel.appendChild(opt);
  }
  sel.value = CONCORRENCIAS.includes(Number(atual)) ? atual : '4';
}

// Aplica o idioma aos textos fixos (data-i18n) e recria as opções dinâmicas.
function aplicarIdioma() {
  document.documentElement.lang = IDIOMA;
  document.title = 'SaveChat';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = T(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) el.placeholder = T(el.dataset.i18nPlaceholder);
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', T(el.dataset.i18nAria));
  for (const el of document.querySelectorAll('[data-i18n-dica]')) el.dataset.dica = T(el.dataset.i18nDica);
  preencherFormatosData();
  preencherConcorrencia();
  syncDateFormatVisibility();
  if (loadMoreBtn && !loadMoreBtn.disabled && !carregandoHistorico) loadMoreBtn.textContent = T('popup.carregarMais');
  if (typeof atualizarManter === 'function') atualizarManter();
}

// --- Preferências da interface mantidas entre aberturas do popup ---
const PREFS_KEY = 'wamd_prefs';
const prefSelectors = {
  useDate: '#useDate',
  dateFormat: '#dateFormat',
  includeSenderName: '#includeSenderName',
  captionSuffix: '#useCaptionSuffix',
  captureNextMessageCaption: '#captureNextMessageCaption',
  captureReplyCaption: '#captureReplyCaption',
  appendOrigNameAll: '#appendOrigNameAll',
  saveAsZip: '#saveAsZip',
  preserveChatOrder: '#preserveChatOrder',
  byYearMonth: '#byYearMonth',
  indexCsv: '#indexCsv',
  skipDuplicates: '#skipDuplicates',
  minKb: '#minKb',
  maxMb: '#maxMb',
  deepScan: '#deepScan',
  manterAtividades: '#keepRunning',
  concurrency: '#concurrency'
};

function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    if (!saved || typeof saved !== 'object') return;
    for (const [key, selector] of Object.entries(prefSelectors)) {
      const el = D(selector);
      if (!el || !(key in saved)) continue;
      if (el.type === 'checkbox') el.checked = !!saved[key];
      else {
        const fallback = el.value;
        el.value = String(saved[key]);
        // Um valor salvo que não existe mais na lista deixaria o campo vazio.
        if (el.tagName === 'SELECT' && el.selectedIndex === -1) el.value = fallback;
      }
    }
  } catch (_) {
    // Preferências corrompidas ou armazenamento indisponível: mantém os padrões.
  }
}

function savePrefs() {
  try {
    const values = {};
    for (const [key, selector] of Object.entries(prefSelectors)) {
      const el = D(selector);
      if (!el) continue;
      values[key] = el.type === 'checkbox' ? !!el.checked : el.value;
    }
    localStorage.setItem(PREFS_KEY, JSON.stringify(values));
  } catch (_) {
    // Armazenamento indisponível (por exemplo, janela anônima restrita).
  }
}

function bindPrefPersistence() {
  loadPrefs();
  // As preferências podem trocar o formato da data: sincroniza depois de carregá-las.
  syncDateFormatVisibility();
  for (const selector of Object.values(prefSelectors)) {
    D(selector)?.addEventListener('change', savePrefs);
  }
}

function syncDateFormatVisibility() {
  const enabled = D('#useDate')?.checked === true;
  const group = D('#dateFormatGroup');
  const select = D('#dateFormat');
  const preview = D('#dateFormatPreview');
  if (group) group.style.display = enabled ? 'block' : 'none';
  if (select) select.disabled = !enabled;
  if (preview) preview.textContent = T('popup.exemploNome', {
    nome: `0001_${T('popup.conversaExemplo')}_${formatDateExample(select?.value || FORMATO_DATA_PADRAO)}.jpg`
  });
}

D('#useDate')?.addEventListener('change', syncDateFormatVisibility);
// A escolha de "Manter atividades" vale também para a atividade que já está rodando.
D('#keepRunning')?.addEventListener('change', () => {
  sendToPage({
    __from: 'wamd:inpage', type: 'popup:cmd', cmd: 'manterAtividades',
    payload: { valor: !!D('#keepRunning')?.checked, idioma: IDIOMA }
  }).catch(() => {});
});
D('#dateFormat')?.addEventListener('change', syncDateFormatVisibility);

// Interruptor inteligente "Manter ao fechar" (cabeçalho). Mostra o estado em palavras e
// reage ao que está acontecendo: com uma exportação ou um carregamento de mensagens em
// andamento, avisa que fechar o popup interrompe a tarefa (desligado) ou confirma que o
// popup pode ser fechado (ligado). "Em andamento" vem da barra de progresso visível ou do
// carregamento de mensagens antigas em curso.
function tarefaEmAndamento() {
  const barraVisivel = !!progWrap && progWrap.style.display !== 'none' && progWrap.style.display !== '';
  return barraVisivel || carregandoHistorico === true;
}

function atualizarManter() {
  const caixa = D('#manterBox');
  const entrada = D('#keepRunning');
  const estado = D('#manterEstado');
  if (!caixa || !entrada || !estado) return;
  const ligado = entrada.checked === true;
  const andamento = tarefaEmAndamento();
  let chave = 'popup.manterDesligado';
  let situacao = 'desligado';
  if (ligado && andamento) { chave = 'popup.manterLigadoAtivo'; situacao = 'ligado-ativo'; }
  else if (ligado) { chave = 'popup.manterLigado'; situacao = 'ligado'; }
  else if (andamento) { chave = 'popup.manterAlerta'; situacao = 'alerta'; }
  estado.textContent = T(chave);
  caixa.dataset.estado = situacao;
  caixa.dataset.dica = T('popup.ajudaManter');
}

// Dica personalizada, no visual do popup, no lugar do title nativo do navegador.
// Qualquer elemento com data-dica a exibe: ao passar o mouse (após uma pequena espera) ou ao
// receber o foco pelo teclado. Some ao sair, ao clicar, ao rolar, ao trocar de janela e com Esc.
// Fica sempre dentro do popup: abaixo do elemento ou, sem espaço, acima dele.
(() => {
  const balao = document.createElement('div');
  balao.className = 'dica';
  balao.setAttribute('role', 'tooltip');
  // Os leitores de tela já recebem o texto pelo aria-describedby de cada controle.
  balao.setAttribute('aria-hidden', 'true');
  document.body.appendChild(balao);
  const ATRASO_MOUSE = 350;
  const MARGEM = 8;
  let alvo = null;
  let espera = 0;
  // Posição horizontal do mouse: a dica aponta para onde o usuário está olhando, e não para
  // o centro de elementos largos (por exemplo, um rótulo que ocupa a coluna inteira).
  let ancoraX = null;

  const esconder = () => {
    clearTimeout(espera);
    espera = 0;
    alvo = null;
    balao.classList.remove('visivel');
  };

  const posicionar = (el) => {
    const r = el.getBoundingClientRect();
    const largura = balao.offsetWidth;
    const altura = balao.offsetHeight;
    const larguraTela = document.documentElement.clientWidth || window.innerWidth;
    const alturaTela = document.documentElement.clientHeight || window.innerHeight;
    let topo = r.bottom + MARGEM;
    let lado = 'abaixo';
    if (topo + altura > alturaTela - MARGEM && r.top - altura - MARGEM >= MARGEM) {
      topo = r.top - altura - MARGEM;
      lado = 'acima';
    }
    topo = Math.max(MARGEM, Math.min(topo, alturaTela - altura - MARGEM));
    const centro = ancoraX !== null ? Math.max(r.left, Math.min(ancoraX, r.right)) : r.left + r.width / 2;
    const esquerda = Math.max(MARGEM, Math.min(centro - largura / 2, larguraTela - largura - MARGEM));
    const seta = Math.max(14, Math.min(centro - esquerda, largura - 14));
    balao.style.left = `${Math.round(esquerda)}px`;
    balao.style.top = `${Math.round(topo)}px`;
    balao.style.setProperty('--seta-x', `${Math.round(seta)}px`);
    balao.dataset.lado = lado;
  };

  const mostrar = (el, atraso, x = null) => {
    clearTimeout(espera);
    alvo = el;
    ancoraX = x;
    espera = setTimeout(() => {
      espera = 0;
      const texto = (el.dataset.dica || '').trim();
      if (alvo !== el || !el.isConnected || !texto) return;
      balao.textContent = texto;
      balao.classList.remove('visivel');
      posicionar(el);
      // Força o recálculo para a animação de entrada partir da posição nova.
      void balao.offsetWidth;
      balao.classList.add('visivel');
    }, atraso);
  };

  const alvoDe = (no) => (no && no.closest ? no.closest('[data-dica]') : null);

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const el = alvoDe(e.target);
    if (el === alvo) return;
    if (el) mostrar(el, ATRASO_MOUSE, e.clientX); else esconder();
  });
  document.addEventListener('pointerout', (e) => { if (!e.relatedTarget) esconder(); });
  document.addEventListener('pointerdown', esconder, true);
  document.addEventListener('focusin', (e) => {
    const el = alvoDe(e.target);
    let teclado = false;
    try { teclado = e.target.matches(':focus-visible'); } catch (_) { teclado = false; }
    if (el && teclado) mostrar(el, 0);
  });
  document.addEventListener('focusout', esconder);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && alvo) esconder(); });
  document.addEventListener('scroll', esconder, true);
  window.addEventListener('blur', esconder);
  window.addEventListener('resize', esconder);
})();

// Ordem: textos e opções primeiro, depois as preferências salvas.
aplicarIdioma();
bindPrefPersistence();
atualizarManter();
D('#keepRunning')?.addEventListener('change', atualizarManter);
try {
  const observador = new MutationObserver(atualizarManter);
  if (progWrap) observador.observe(progWrap, { attributes: true, attributeFilter: ['style'] });
} catch (_) {}

function log(msg, quando) {
  const data = quando instanceof Date && !Number.isNaN(quando.getTime()) ? quando : new Date();
  const line = `[${data.toLocaleTimeString(IDIOMA)}] ${msg}`;
  logEl.textContent = (logEl.textContent + '\n' + line).trim();

  // Limita o registro para que um lote muito grande (centenas de arquivos)
  // não transforme o <pre> em um nó com milhares de linhas, deixando o popup lento.
  const lines = logEl.textContent.split('\n');
  const MAX_LINES = 500;
  if (lines.length > MAX_LINES) {
    logEl.textContent = lines.slice(lines.length - MAX_LINES).join('\n');
  }

  logEl.scrollTop = logEl.scrollHeight;
}

// --- Conversas: lista em memória, filtro e seleção que sobrevive ao filtro ---
let conversas = [];            // [{ id, name }]
const escolhidas = new Set();  // ids selecionados, mesmo quando o filtro os esconde

function getSelectedChatIds() {
  return conversas.filter((c) => escolhidas.has(c.id)).map((c) => c.id);
}

function desenharConversas() {
  const termo = (chatFilter?.value || '').trim().toLowerCase();
  chatSel.innerHTML = '';
  let visiveis = 0;
  for (const c of conversas) {
    const texto = `${c.name} (${c.id})`;
    if (termo && !texto.toLowerCase().includes(termo)) continue;
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = texto;
    opt.selected = escolhidas.has(c.id);
    chatSel.appendChild(opt);
    visiveis++;
  }
  return visiveis;
}

// Mantém na seleção apenas as conversas que ainda existem na lista.
function sincronizarEscolhas() {
  const existentes = new Set(conversas.map((c) => c.id));
  for (const id of [...escolhidas]) if (!existentes.has(id)) escolhidas.delete(id);
}

function atualizarEscolhasPelaTela() {
  for (const opt of chatSel.options) {
    if (!opt.value) continue;
    if (opt.selected) escolhidas.add(opt.value);
    else escolhidas.delete(opt.value);
  }
}

chatFilter?.addEventListener('input', () => {
  const visiveis = desenharConversas();
  if ((chatFilter.value || '').trim()) log(T('log.filtroConversas', { n: visiveis }));
});

D('#selectAll')?.addEventListener('click', () => {
  const termo = (chatFilter?.value || '').trim().toLowerCase();
  for (const c of conversas) {
    const texto = `${c.name} (${c.id})`.toLowerCase();
    if (!termo || texto.includes(termo)) escolhidas.add(c.id);
  }
  desenharConversas();
  log(T('log.todasSelecionadas', { n: escolhidas.size }));
  loadChatStats().catch((e) => log(T('log.erro', { erro: e.message })));
});

// --- Caminho da comunicação com a aba do WhatsApp Web ---
function logErro(e) {
  log(T('log.erro', { erro: e?.message || String(e) }));
}

async function getActiveTab() {
  // Prefere uma aba do WhatsApp Web já aberta e totalmente carregada.
  const waTabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
  if (waTabs && waTabs.length > 0) {
    return waTabs.find(t => t.status === 'complete') || waTabs[0];
  }

  // Nenhuma aba do WhatsApp Web aberta: abre uma nova aba, sem substituir a
  // página que o usuário estava usando.
  await chrome.tabs.create({ url: WHATSAPP_URL, active: true });

  // Fecha o popup enquanto a página carrega; o usuário o reabre em seguida.
  setTimeout(() => {
    try { window.close(); } catch (_) {}
  }, 50);

  throw new Error(T('log.abaNova'));
}

async function runInMain(tabId, func, ...args) {
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    func,
    args,
    world: 'MAIN'
  });
  // executeScript pode devolver lista vazia se a aba fechar ou navegar no meio.
  return Array.isArray(results) && results.length ? results[0]?.result : undefined;
}

async function injectFile(tabId, file) {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: [file],
    world: 'MAIN'
  });
}

// Precisa ser igual a APP_VERSION em inpage/app.js.
const APP_VERSION = '1.7.3';

function waitForTabComplete(tabId, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const poll = async () => {
      try {
        const tab = await chrome.tabs.get(tabId);
        if (tab.status === 'complete') return resolve(true);
      } catch (_) {
        return resolve(false);
      }
      if (Date.now() > deadline) return resolve(false);
      setTimeout(poll, 250);
    };
    setTimeout(poll, 300);
  });
}

async function ensureInjected(tabId) {
  // Uma aba aberta antes de uma atualização da extensão ainda contém o app.js
  // anterior, e a proteção de carregamento do app.js torna uma nova injeção
  // inócua. O popup enviaria então o formato atual de comandos a um código
  // antigo, com falhas difíceis de entender. Por isso, a aba é recarregada para
  // receber a versão atual de forma limpa.
  const injected = await runInMain(tabId, () => ({
    loaded: !!window.__WAMD_APP_LOADED__,
    version: window.__WAMD_APP_VERSION__ || null
  }));

  if (injected?.loaded && injected.version !== APP_VERSION) {
    log(T('log.versaoAnterior'));
    await chrome.tabs.reload(tabId);
    await waitForTabComplete(tabId);
  }

  const hasWpp = await runInMain(tabId, () => !!window.WPP);
  if (!hasWpp) {
    await injectFile(tabId, 'inpage/vendor/wppconnect-wa-wrapped.js').catch(e => log(T('log.erroWaJs', { erro: e.message })));
  }

  // Biblioteca de compactação do ZIP (opcional: sem ela, o ZIP sai sem compressão).
  const hasFflate = await runInMain(tabId, () => !!(window.fflate && window.fflate.Zip));
  if (!hasFflate) {
    await injectFile(tabId, 'inpage/vendor/fflate.js').catch(e => log(T('log.erroFflate', { erro: e.message })));
  }

  // Textos do idioma (usados pelo app.js para o registro e as mensagens).
  const hasI18n = await runInMain(tabId, () => !!window.WAMD_I18N);
  if (!hasI18n) {
    await injectFile(tabId, 'inpage/i18n.js').catch(e => log(T('log.erroI18n', { erro: e.message })));
  }

  const appLoaded = await runInMain(tabId, () => !!window.__WAMD_APP_LOADED__);
  if (!appLoaded) {
    log(T('log.carregandoPagina'));
    await injectFile(tabId, 'inpage/app.js').catch(e => log(T('log.erroAppJs', { erro: e.message })));
  }
}

// Garante que o content.js está presente antes de tabs.sendMessage, evitando o
// erro "Could not establish connection. Receiving end does not exist.".
async function ensureContentScript(tabId) {
  const ping = async () => chrome.tabs.sendMessage(tabId, { __to: 'wamd:content', payload: { type: 'ping' } });

  try {
    await ping();
    return true;
  } catch (_) {
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
    } catch (_) {}

    await new Promise(r => setTimeout(r, 150));

    try {
      await ping();
      return true;
    } catch (_) {
      return false;
    }
  }
}

// Conexão aberta com o content.js enquanto o popup estiver aberto. Quando o popup fecha, a
// conexão é encerrada e a página interrompe as atividades iniciadas por ele (a menos que "Manter
// atividades" esteja marcado).
let conexaoComPagina = null;
function conectarAoContent(tabId) {
  if (conexaoComPagina || typeof chrome.tabs?.connect !== 'function') return;
  try {
    conexaoComPagina = chrome.tabs.connect(tabId, { name: 'wamd-popup' });
    conexaoComPagina.onDisconnect.addListener(() => {
      if (chrome.runtime.lastError) { /* aba recarregada ou fechada: reconecta no próximo envio */ }
      conexaoComPagina = null;
    });
  } catch (_) {
    conexaoComPagina = null;
  }
}

async function sendToPage(message) {
  const tab = await getActiveTab();
  await ensureInjected(tab.id);

  const ok = await ensureContentScript(tab.id);
  if (!ok) {
    log(T('log.semComunicacao'));
    return false;
  }
  conectarAoContent(tab.id);

  try {
    await chrome.tabs.sendMessage(tab.id, { __to: 'wamd:content', payload: message });
    return true;
  } catch (err) {
    const ok2 = await ensureContentScript(tab.id);
    if (ok2) {
      await chrome.tabs.sendMessage(tab.id, { __to: 'wamd:content', payload: message });
      return true;
    }
    log(T('log.erroEnvio', { erro: err?.message || String(err) }));
    return false;
  }
}

// Respostas aguardadas por comando (ex.: loadMore). Cada espera é resolvida pela
// resposta ou pelo erro daquele comando, ou pelo tempo limite.
const respostasPendentes = new Map();

function aguardarResposta(cmd, limiteMs = 60000) {
  return new Promise((resolve) => {
    const anterior = respostasPendentes.get(cmd);
    if (anterior) anterior({ ok: false, error: T('log.respostaSubstituida') });
    const timer = setTimeout(() => {
      respostasPendentes.delete(cmd);
      resolve({ ok: false, error: T('log.paginaSemResposta'), timeout: true });
    }, limiteMs);
    respostasPendentes.set(cmd, (resposta) => {
      clearTimeout(timer);
      respostasPendentes.delete(cmd);
      resolve(resposta);
    });
  });
}

// Encerra a espera de um comando que não chegou à página, sem esperar o tempo limite.
function cancelarResposta(cmd, motivo) {
  const pendente = respostasPendentes.get(cmd);
  if (pendente) pendente({ ok: false, error: motivo });
}

// Popup reaberto durante uma exportação (com "Manter ao fechar" ligado ou iniciada pelo console):
// reabre a barra no ponto atual e mostra o registro recente que o popup fechado não recebeu.
function retomarAcompanhamento(estado) {
  if (!estado || estado.exportando !== true) return;
  // O próprio popup já acompanha (por exemplo, a exportação foi iniciada agora): nada a retomar.
  if (progWrap.style.display === 'block') return;
  log(T('log.acompanhamentoRetomado'));
  const registro = Array.isArray(estado.registro) ? estado.registro : [];
  for (const item of registro) {
    if (!item || typeof item.m !== 'string') continue;
    log(item.m, Number.isFinite(item.t) ? new Date(item.t) : undefined);
  }
  const p = estado.progresso;
  const total = Number(p?.total);
  const feito = Number(p?.done);
  bar.style.width = Number.isFinite(total) && total > 0 && Number.isFinite(feito)
    ? `${Math.min(100, Math.max(0, Math.round((feito / total) * 100)))}%`
    : '0%';
  progWrap.style.display = 'block';
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.__from !== 'wamd:content') return;
  const data = msg.payload || {};

  const pendente = data.cmd ? respostasPendentes.get(data.cmd) : null;
  if (pendente && data.type === 'inpage:resp') pendente(data.payload || {});
  else if (pendente && data.type === 'inpage:error') pendente({ ok: false, error: data.error });
  else if (pendente && data.type === 'inpage:ack') pendente({ ok: true, ack: true });

  if (data.type === 'wa:log') {
    log(data.message);
  } else if (data.type === 'wa:progress') {
    const { done, total } = data;
    if (total > 0) {
      const pct = Math.min(100, Math.round((done / total) * 100));
      bar.style.width = pct + '%';
    }
  } else if (data.type === 'inpage:resp' && data.cmd === 'listChats') {
    const chats = Array.isArray(data.payload) ? data.payload : [];
    conversas = chats.map((c) => ({ id: c.id, name: c.name }));
    sincronizarEscolhas();
    desenharConversas();
    chatSel.disabled = false;
    log(T('log.conversasEncontradas', { n: chats.length }));
  } else if (data.type === 'inpage:resp' && data.cmd === 'estado') {
    retomarAcompanhamento(data.payload);
  } else if (data.type === 'inpage:resp' && data.cmd === 'getStats') {
    displayStats(data.payload || {});
  } else if (data.type === 'inpage:ack' && !pendente) {
    // Confirmação que chegou depois do prazo: a exportação está rodando, então a barra volta.
    progWrap.style.display = 'block';
    log(T('log.exportacaoConfirmadaDepois'));
  } else if (data.type === 'inpage:error') {
    log(T('log.erro', { erro: data.error }));
    // Uma exportação já em andamento não encerra a barra de progresso que está rodando.
    if (data.cmd === 'download' && !data.ocupado) progWrap.style.display = 'none';
  } else if (data.type === 'inpage:resp' && data.cmd === 'download') {
    const { count, chats } = data.payload || { count: 0, chats: 0 };
    log(T('log.concluidoExportacao', { n: count, c: chats || 1 }));
    bar.style.width = '100%';
    setTimeout(() => { progWrap.style.display = 'none'; bar.style.width = '0%'; }, 700);
  }

  sendResponse?.({ ok: true });
});

function getTypes() {
  return Array.from(document.querySelectorAll('.t:checked')).map(x => x.value);
}

D('#filterAll')?.addEventListener('click', () => {
  document.querySelectorAll('.t').forEach(cb => { cb.checked = true; });
});
D('#filterVideosOnly')?.addEventListener('click', () => {
  document.querySelectorAll('.t').forEach(cb => { cb.checked = (cb.value === 'video'); });
});

// Atalhos de período: preenchem os campos De e Até com a data local de hoje.
function formatarDataCampo(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Atalhos em dias contando hoje: 7, 30 e 365 (os "últimos 12 meses"). A contagem é
// sempre de dias, para que o intervalo tenha o mesmo tamanho em qualquer ano, inclusive
// nos que têm 29 de fevereiro.
function intervaloRapido(dias) {
  const fim = new Date();
  const inicio = new Date(fim.getFullYear(), fim.getMonth(), fim.getDate());
  inicio.setDate(inicio.getDate() - (dias - 1));
  return { de: formatarDataCampo(inicio), ate: formatarDataCampo(fim) };
}

function aplicarPeriodo(dias) {
  const { de, ate } = intervaloRapido(dias);
  D('#dateFrom').value = de;
  D('#dateTo').value = ate;
  log(T('log.periodoPreenchido'));
}

D('#preset7')?.addEventListener('click', () => aplicarPeriodo(7));
D('#preset30')?.addEventListener('click', () => aplicarPeriodo(30));
D('#preset365')?.addEventListener('click', () => aplicarPeriodo(365));
D('#presetClear')?.addEventListener('click', () => {
  D('#dateFrom').value = '';
  D('#dateTo').value = '';
  log(T('log.periodoLimpo'));
});

function displayStats(stats) {
  if (!stats || !stats.dateRange) {
    statsSection.style.display = 'none';
    return;
  }

  statsSection.style.display = 'block';
  statDateRange.textContent = stats.dateRange;
  statMediaCount.textContent = stats.totalMedia || 0;
  statImages.textContent = stats.images || 0;
  statVideos.textContent = stats.videos || 0;
  statAudio.textContent = stats.audio || 0;
  statDocuments.textContent = stats.documents || 0;
  if (statLinks) statLinks.textContent = stats.links || 0;

  log(T('log.estatisticasCarregadas', { m: stats.totalMedia || 0, l: stats.links || 0 }));
}

async function loadChatStats() {
  const ids = getSelectedChatIds();
  if (ids.length !== 1) {
    // As estatísticas detalhadas só fazem sentido para uma conversa por vez.
    statsSection.style.display = 'none';
    return;
  }

  // Nome da conversa ao lado do título (o nome completo fica na dica, para nomes longos).
  const nomeConversa = conversas.find((c) => c.id === ids[0])?.name || '';
  const campoNome = D('#statsChatName');
  if (campoNome) {
    campoNome.textContent = nomeConversa;
    campoNome.dataset.dica = nomeConversa;
  }
  const separador = document.querySelector('.stats-separador');
  if (separador) separador.style.display = nomeConversa ? '' : 'none';

  log(T('log.carregandoEstatisticas'));
  await sendToPage({
    __from: 'wamd:inpage',
    type: 'popup:cmd',
    cmd: 'getStats',
    payload: { selectedChatId: ids[0], idioma: IDIOMA }
  });
}

chatSel.addEventListener('change', () => {
  atualizarEscolhasPelaTela();
  loadChatStats().catch(logErro);
});

closeStatsBtn?.addEventListener('click', () => {
  statsSection.style.display = 'none';
  log(T('log.estatisticasOcultadas'));
});

// "Carregar mais mensagens": pede ao WhatsApp Web o histórico mais antigo, rodada após
// rodada, até o início da conversa. Antes eram só 5 rodadas, e o carregamento parava no
// meio do histórico. Agora ele continua até que:
//   - a página informe o fim do histórico (sem o botão do celular no topo da conversa);
//   - 3 rodadas seguidas não tragam nada (por exemplo, o celular ainda não respondeu);
//   - o usuário clique novamente no botão, que vira "Parar" durante o carregamento;
//   - ocorra um erro ou se atinja o limite de segurança de 500 rodadas.
// Funciona com uma conversa por vez.
const MAX_RODADAS_HISTORICO = 500;
const MAX_RODADAS_VAZIAS = 3;

loadMoreBtn?.addEventListener('click', async () => {
  if (carregandoHistorico) {
    // Segundo clique: para depois da rodada atual.
    pararHistorico = true;
    loadMoreBtn.disabled = true;
    return;
  }
  const ids = getSelectedChatIds();
  if (ids.length !== 1) {
    log(T('log.selecioneApenasUma'));
    return;
  }
  const selectedChatId = ids[0];

  log(T('log.carregandoAnteriores'));
  carregandoHistorico = true;
  pararHistorico = false;
  atualizarManter();
  let total = 0;
  loadMoreBtn.textContent = T('popup.carregandoMais', { c: total });

  try {
    let vazias = 0;
    let pediuCelular = false;
    for (let i = 1; i <= MAX_RODADAS_HISTORICO; i++) {
      if (pararHistorico) {
        log(T('log.carregamentoInterrompido'));
        break;
      }

      const resposta = aguardarResposta('loadMore');
      const enviado = await sendToPage({
        __from: 'wamd:inpage',
        type: 'popup:cmd',
        cmd: 'loadMore',
        payload: { selectedChatId, idioma: IDIOMA, manterAtividades: !!D('#keepRunning')?.checked }
      });
      if (!enviado) {
        cancelarResposta('loadMore', T('log.semComunicacao'));
        break;
      }

      const r = await resposta;
      if (!r || r.ok === false) {
        log(T('log.erroHistorico', { erro: r?.error || T('log.respostaInvalida') }));
        break;
      }

      const carregadas = Number(r.carregadas) || 0;
      total += carregadas;
      loadMoreBtn.textContent = T('popup.carregandoMais', { c: total });
      const desde = r.maisAntiga
        ? T('log.desde', { data: new Date(r.maisAntiga * 1000).toLocaleDateString(IDIOMA) })
        : '';
      if (r.celular) {
        pediuCelular = true;
        log(T('log.pedidoCelular'));
      }
      if (carregadas > 0) {
        log(T('log.rodadaCarregou', { i, c: carregadas, desde }));
      } else if (r.metodo === 'rolagem' || r.metodo === 'api') {
        log(T('log.rodadaAnteriores', { i, desde }));
      }

      if (r.fim) {
        log(T('log.semAnteriores'));
        break;
      }
      vazias = carregadas > 0 ? 0 : vazias + 1;
      if (vazias >= MAX_RODADAS_VAZIAS) {
        log(T(pediuCelular ? 'log.celularSemResposta' : 'log.semAnteriores'));
        break;
      }
    }
    if (total > 0) log(T('log.totalCarregado', { n: total }));
    await loadChatStats();
  } catch (e) {
    // Erro inesperado (por exemplo, a aba foi fechada no meio): registra e segue.
    cancelarResposta('loadMore', String(e?.message || e));
    log(T('log.erroHistorico', { erro: e?.message || String(e) }));
  } finally {
    // O botão sempre volta ao estado normal, mesmo se algo falhar.
    carregandoHistorico = false;
    pararHistorico = false;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = T('popup.carregarMais');
    atualizarManter();
  }
});

async function refreshChats() {
  chatSel.disabled = true;
  chatSel.innerHTML = '';
  const carregando = document.createElement('option');
  carregando.value = '';
  carregando.textContent = T('popup.carregandoConversas');
  chatSel.appendChild(carregando);
  await sendToPage({ __from: 'wamd:inpage', type: 'popup:ready?' });
  await sendToPage({ __from: 'wamd:inpage', type: 'popup:cmd', cmd: 'listChats', payload: { idioma: IDIOMA } });
}

D('#refresh').addEventListener('click', () => { refreshChats().catch(logErro); });

// Lê e valida os limites de tamanho. O campo mínimo é em KB e o máximo, em MB.
function lerLimitesTamanho() {
  const campoMin = D('#minKb');
  const campoMax = D('#maxMb');
  // Campo numérico com texto que não é número devolve "" (sem valor): avisa, em vez de
  // ignorar o limite em silêncio.
  if (campoMin?.validity?.badInput || campoMax?.validity?.badInput) return { erro: T('log.tamanhoNaoNumerico') };
  const minTxt = (campoMin?.value || '').trim();
  const maxTxt = (campoMax?.value || '').trim();
  const min = minTxt === '' ? null : Number(minTxt);
  const max = maxTxt === '' ? null : Number(maxTxt);
  const negativo = (v) => v !== null && (!Number.isFinite(v) || v < 0);
  if (negativo(min) || negativo(max)) return { erro: T('log.tamanhoNegativo') };
  // KB e MB são unidades diferentes: a comparação é feita em bytes, depois da conversão.
  const minBytes = min === null ? null : Math.round(min * 1024);
  const maxBytes = max === null ? null : Math.round(max * 1024 * 1024);
  // Um máximo que arredonda para 0 byte descartaria todas as mídias em silêncio.
  if (maxBytes === 0) return { erro: T('log.tamanhoMaximoZero') };
  if (minBytes !== null && maxBytes !== null && minBytes > maxBytes) return { erro: T('log.tamanhoInvalido') };
  return { minBytes, maxBytes };
}

D('#start').addEventListener('click', async () => {
  const chatIds = getSelectedChatIds();

  if (!chatIds.length) {
    log(T('log.selecioneUma'));
    chatSel.scrollIntoView({ block: 'center', behavior: 'smooth' });
    chatSel.focus({ preventScroll: true });
    chatSel.classList.add('attn');
    setTimeout(() => chatSel.classList.remove('attn'), 1200);
    return;
  }

  const types = getTypes();
  if (!types.length) {
    log(T('log.selecioneTipo'));
    return;
  }

  const dateFrom = D('#dateFrom').value || '';
  const dateTo = D('#dateTo').value || '';
  // Datas no formato AAAA-MM-DD podem ser comparadas como texto.
  if (dateFrom && dateTo && dateFrom > dateTo) {
    log(T('log.periodoInvalido'));
    D('#dateFrom').focus();
    return;
  }

  const limites = lerLimitesTamanho();
  if (limites.erro) {
    log(limites.erro);
    return;
  }

  const naming = {
    useDate: D('#useDate').checked,
    dateFormat: D('#dateFormat')?.value || FORMATO_DATA_PADRAO,
    includeSenderName: D('#includeSenderName')?.checked ?? false,
    captionSuffix: D('#useCaptionSuffix').checked,
    appendOrigNameAll: D('#appendOrigNameAll')?.checked ?? true
  };

  const pack = {
    saveAsZip: D('#saveAsZip').checked,
    preserveChatOrder: D('#preserveChatOrder')?.checked !== false,
    deepScan: !!D('#deepScan')?.checked,
    concurrency: Number(D('#concurrency')?.value) || 4,
    captureNextMessageCaption: D('#captureNextMessageCaption')?.checked !== false,
    captureReplyCaption: D('#captureReplyCaption')?.checked !== false,
    byYearMonth: !!D('#byYearMonth')?.checked,
    indexCsv: !!D('#indexCsv')?.checked,
    skipDuplicates: !!D('#skipDuplicates')?.checked,
    minBytes: limites.minBytes,
    maxBytes: limites.maxBytes
  };

  log(T('log.exportando', { n: chatIds.length }));
  progWrap.style.display = 'block';
  bar.style.width = '4%';

  // A espera pela confirmação da página é registrada antes do envio (a confirmação pode
  // chegar logo), mas o prazo de 5 s só começa depois que o comando foi entregue. Assim, a
  // injeção do app.js (que pode recarregar a aba) não conta como página sem resposta.
  const confirmacao = aguardarResposta('download', 60000);
  try {
    const enviado = await sendToPage({
      __from: 'wamd:inpage',
      type: 'popup:cmd',
      cmd: 'download',
      payload: { chatIds, types, dateFrom, dateTo, naming, pack, idioma: IDIOMA, manterAtividades: !!D('#keepRunning')?.checked }
    });
    if (!enviado) {
      cancelarResposta('download', T('log.semComunicacao'));
      progWrap.style.display = 'none';
      return;
    }
    let prazo = null;
    const esperaDoPrazo = new Promise((resolve) => {
      prazo = setTimeout(() => resolve({ timeout: true }), 5000);
    });
    const resposta = await Promise.race([confirmacao, esperaDoPrazo]);
    clearTimeout(prazo);
    if (resposta.timeout) {
      cancelarResposta('download', T('log.semRespostaExportacao'));
      log(T('log.semRespostaExportacao'));
      progWrap.style.display = 'none';
    }
  } catch (e) {
    cancelarResposta('download', String(e?.message || e));
    log(T('log.erroExportar', { erro: e?.message || e }));
    progWrap.style.display = 'none';
  }
});

(async () => {
  try {
    const tab = await getActiveTab();
    await ensureInjected(tab.id);
    await refreshChats();
    // Exportação que continuou com o popup fechado: retoma a barra de progresso e o registro.
    await sendToPage({ __from: 'wamd:inpage', type: 'popup:cmd', cmd: 'estado', payload: { idioma: IDIOMA } });
  } catch (e) {
    log(e?.message || String(e));
  }
})();
