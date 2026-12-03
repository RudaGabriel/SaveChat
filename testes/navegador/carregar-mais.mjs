// SaveChat — testes/navegador/carregar-mais.mjs
// Versão 1.7.2 (2026-12-03): cenários de histórico local esgotado com o botão do celular no topo (um <div>
// sem role="button") e de fim real do histórico.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Monta no Chromium uma página que imita a estrutura do WhatsApp Web (lista
// lateral de conversas, painel #main com linhas [data-id], aviso de
// criptografia e botão de histórico do celular), injeta o inpage/app.js em modo
// de teste e confere as três estratégias de carregamento.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  console.error('O Playwright não está instalado. Execute: npm install && npx playwright install chromium');
  process.exit(1);
}

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CONVERSA = '5500000000000-1600000000@g.us';

const PAGINA = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
  body { margin: 0; display: flex; height: 600px; font: 14px sans-serif; }
  #pane-side { width: 300px; height: 600px; overflow-y: auto; }
  #pane-side div { height: 60px; }
  #main { flex: 1; height: 600px; display: flex; flex-direction: column; }
  #lista { flex: 1; overflow-y: auto; }
  #lista [data-id] { height: 40px; }
</style></head><body>
  <div id="pane-side"></div>
  <div id="main"><header>Celular do Caixa 1</header><div id="lista">
    <div role="button" id="aviso">As mensagens e as ligações são protegidas com a criptografia de ponta a ponta e ficam somente entre você e os participantes desta conversa.</div>
  </div></div>
</body></html>`;

// Prepara a página: lista lateral longa, mensagens iniciais e contadores.
function prepararPagina({ conversa, modo, abreDevagar = false, jaAberta = false, idLid = false }) {
  const lateral = document.getElementById('pane-side');
  for (let i = 0; i < 200; i++) lateral.appendChild(Object.assign(document.createElement('div'), { textContent: `Conversa ${i}` }));
  lateral.scrollTop = 500;

  const lista = document.getElementById('lista');
  const aviso = document.getElementById('aviso');
  window.__cliquesAviso = 0;
  window.__cliquesCelular = 0;
  aviso.addEventListener('click', () => { window.__cliquesAviso++; });

  const modelos = [];
  let base = 1758652245;
  let seq = 0;
  const novaLinha = () => {
    const d = document.createElement('div');
    // Com idLid, as linhas usam outro formato de id da mesma conversa, como no WhatsApp Web atual.
    d.setAttribute('data-id', `false_${idLid ? '123456789@lid' : conversa}_ID${++seq}`);
    d.textContent = `Mensagem ${seq}`;
    return d;
  };
  const acrescentarAntigas = (n) => {
    for (let i = 0; i < n; i++) {
      base -= 60;
      modelos.unshift({ id: { _serialized: `false_${conversa}_A${modelos.length}` }, t: base });
      aviso.after(novaLinha());
    }
  };
  const desenharIniciais = () => {
    for (let i = 0; i < 20; i++) { modelos.push({ id: { _serialized: `false_${conversa}_I${i}` }, t: base + i * 60 }); lista.appendChild(novaLinha()); }
    lista.scrollTop = lista.scrollHeight;
  };
  // Primeiro clique: a conversa ainda não está aberta e o WhatsApp leva 1,5 s para desenhá-la.
  let aberta = !abreDevagar;
  if (aberta) desenharIniciais();

  // Rolagem: ao chegar ao topo, o "WhatsApp" acrescenta 30 mensagens (até 3 vezes).
  let cargasRolagem = 0;
  if (modo === 'rolagem') {
    lista.addEventListener('scroll', () => {
      if (lista.scrollTop === 0 && cargasRolagem < 3) {
        cargasRolagem++;
        setTimeout(() => { acrescentarAntigas(30); lista.scrollTop = 200; }, 300);
      }
    });
  }

  // Botão de histórico do celular.
  if (modo === 'celular') {
    lista.style.overflowY = 'hidden';
    const botao = document.createElement('div');
    botao.setAttribute('role', 'button');
    botao.textContent = 'Clique aqui para obter mensagens mais antigas do seu celular.';
    botao.addEventListener('click', () => { window.__cliquesCelular++; setTimeout(() => acrescentarAntigas(25), 400); });
    aviso.after(botao);
  }

  // Histórico local esgotado (noEarlierMsgs), como no relato: o WhatsApp só desenha o
  // botão do celular no topo da conversa, e ele é um <div> sem role="button".
  // No modo "fim", o histórico acabou de verdade e não há botão.
  const estadoCarga = { noEarlierMsgs: modo === 'esgotado' || modo === 'fim' };
  if (modo === 'esgotado') {
    let desenhado = false;
    lista.addEventListener('scroll', () => {
      if (lista.scrollTop !== 0 || desenhado) return;
      desenhado = true;
      const botao = document.createElement('div');
      const texto = document.createElement('span');
      texto.textContent = 'Clique aqui para obter mensagens mais antigas do seu celular.';
      botao.appendChild(texto);
      botao.addEventListener('click', () => { window.__cliquesCelular++; setTimeout(() => acrescentarAntigas(25), 400); });
      aviso.after(botao);
    });
  }

  const chat = { id: conversa, msgs: { get models() { return modelos; }, msgLoadState: estadoCarga } };
  window.__aberturas = 0;
  const abrir = async () => {
    window.__aberturas++;
    if (aberta) return;
    aberta = true;
    setTimeout(desenharIniciais, 1500);
  };
  window.WPP = {
    chat: { list: async () => [], getMessages: async () => [], openChatBottom: abrir, openChatAt: abrir, ...(jaAberta ? { getActiveChat: () => chat } : {}) },
    whatsapp: { ChatStore: { get: (id) => (id === conversa ? chat : undefined) } },
    webpack: {
      search: (predicado) => {
        if (modo !== 'api') return null;
        const modulo = { loadEarlierMsgs: async () => { if (modelos.length < 120) acrescentarAntigas(50); return []; } };
        return predicado(modulo) ? modulo : null;
      }
    }
  };
  window.__WAMD_MODO_TESTE__ = true;
}

async function cenario(navegador, modo, abreDevagar = false, jaAberta = false, idLid = false) {
  const pagina = await navegador.newPage({ viewport: { width: 1000, height: 600 } });
  const erros = [];
  pagina.on('pageerror', e => erros.push(e.message));
  await pagina.setContent(PAGINA);
  await pagina.evaluate(prepararPagina, { conversa: CONVERSA, modo, abreDevagar, jaAberta, idLid });
  // Dicionário de textos antes do app.js, como o popup faz na injeção real.
  await pagina.addScriptTag({ path: join(raiz, 'inpage', 'i18n.js') });
  await pagina.addScriptTag({ path: join(raiz, 'inpage', 'app.js') });

  const inicio = Date.now();
  const r = await pagina.evaluate((c) => window.__WAMD_INTERNO__.loadMoreMessages(c), CONVERSA);
  const duracao = Date.now() - inicio;
  const aberturas = await pagina.evaluate(() => window.__aberturas);
  const estado = await pagina.evaluate(() => ({
    lateral: document.getElementById('pane-side').scrollTop,
    aviso: window.__cliquesAviso,
    celular: window.__cliquesCelular,
    lista: window.__WAMD_INTERNO__.localizarListaMensagens()?.id || null
  }));
  await pagina.close();

  assert.deepEqual(erros, [], `${modo}: erros de JavaScript`);
  assert.equal(r.ok, true, `${modo}: ${r.error}`);
  if (modo === 'fim') {
    assert.equal(r.fim, true, 'fim: histórico encerrado sem o botão do celular');
    assert.equal(r.carregadas, 0, 'fim: nada carregado');
    assert.equal(estado.celular, 0, 'fim: nenhum clique');
    console.log(`Carregar mais mensagens aprovado (fim do histórico): encerrado em ${duracao} ms.`);
    return;
  }
  const esperado = modo === 'esgotado' ? 'celular' : modo;
  assert.equal(r.metodo, esperado, `${modo}: método`);
  assert.ok(r.carregadas > 0, `${modo}: nenhuma mensagem carregada`);
  assert.ok(r.maisAntiga > 0, `${modo}: horário da mais antiga ausente`);
  if (modo === 'esgotado') {
    assert.equal(r.fim, false, 'esgotado: com o botão do celular, não é o fim do histórico');
    assert.equal(r.celular, true, 'esgotado: botão do celular informado');
    assert.equal(estado.celular, 1, 'esgotado: botão do celular (sem role) clicado');
  }
  assert.equal(estado.lateral, 500, `${modo}: a lista lateral foi rolada`);
  assert.equal(estado.aviso, 0, `${modo}: o aviso de criptografia foi clicado`);
  if (modo === 'rolagem') assert.equal(estado.lista, 'lista', 'painel errado escolhido');
  if (modo === 'celular') assert.equal(estado.celular, 1, 'botão do celular não clicado');
  if (idLid) assert.ok(duracao < 5000, `ids em outro formato: demorou ${duracao} ms (a espera não pode ir até o limite)`);
  if (jaAberta) {
    assert.equal(aberturas, 0, 'conversa já aberta não é aberta novamente');
    assert.ok(duracao < 1500, `conversa já aberta: demorou ${duracao} ms`);
  }
  const detalhe = (abreDevagar ? ', conversa abrindo no primeiro clique' : (jaAberta ? ', conversa já aberta' : '')) + (idLid ? ', ids em outro formato' : '');
  console.log(`Carregar mais mensagens aprovado (${modo}${detalhe}): ${r.carregadas} mensagem(ns) em ${duracao} ms.`);
}

const navegador = await playwright.chromium.launch();
try {
  for (const modo of ['api', 'rolagem', 'celular']) await cenario(navegador, modo);
  // Primeiro clique com a conversa ainda fechada: precisa funcionar já na primeira vez.
  await cenario(navegador, 'rolagem', true);
  // Conversa já aberta na tela: sem nova abertura e sem espera.
  await cenario(navegador, 'api', false, true);
  // Primeiro clique com as linhas em outro formato de id (@lid): a espera não pode ir até o limite.
  await cenario(navegador, 'api', true, false, true);
  // Histórico local esgotado, mas com o botão do celular no topo: não pode ser tratado como fim.
  await cenario(navegador, 'esgotado');
  // Histórico realmente encerrado: fim, sem cliques.
  await cenario(navegador, 'fim');
} finally {
  await navegador.close();
}
