// SaveChat — testes/opcoes.test.js
// Versão 1.7.0 (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor
// (os créditos ficam somente na documentação).
// Histórico completo das versões: CHANGELOG.md no repositório.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { carregarApp } = require('./ambiente');

require(path.join(__dirname, '..', 'inpage', 'i18n.js'));
const I18N = globalThis.WAMD_I18N;

const { interno } = carregarApp();
const tPt = I18N.criarTradutor('pt-BR');
const tEn = I18N.criarTradutor('en-US');
const ts = (ano, mes, dia, h = 12, min = 0, s = 0) => Math.floor(new Date(ano, mes - 1, dia, h, min, s).getTime() / 1000);

test('escapa campos do CSV: aspas, separador, quebra de linha e fórmulas', () => {
  assert.equal(interno.escaparCampoCsv('a;b', ';'), '"a;b"');
  assert.equal(interno.escaparCampoCsv('diz "oi"', ';'), '"diz ""oi"""');
  assert.equal(interno.escaparCampoCsv('linha\nnova', ';'), '"linha\nnova"');
  assert.equal(interno.escaparCampoCsv('=SOMA(A1)', ';'), "'=SOMA(A1)");
  assert.equal(interno.escaparCampoCsv('+1', ','), "'+1");
  assert.equal(interno.escaparCampoCsv('-2', ','), "'-2");
  assert.equal(interno.escaparCampoCsv('@x', ','), "'@x");
  assert.equal(interno.escaparCampoCsv(null, ';'), '');
  assert.equal(interno.escaparCampoCsv(42, ';'), '42');
});

test('o índice em português usa ";", cabeçalho traduzido, BOM e CRLF', () => {
  const linhas = [{ numero: 1, arquivo: '0001_Chat.jpg', tipo: 'Imagem', data: '2026-01-02 03:04:05', legenda: 'Legenda; com ponto e vírgula', tamanho: 1234 }];
  const csv = interno.montarIndiceCsv(linhas, tPt, 'pt-BR');
  assert.equal(csv.charCodeAt(0), 0xFEFF, 'BOM UTF-8');
  const corpo = csv.slice(1);
  assert.equal(corpo, 'Número;Arquivo;Tipo;Data;Legenda;Tamanho (bytes)\r\n'
    + '1;0001_Chat.jpg;Imagem;2026-01-02 03:04:05;"Legenda; com ponto e vírgula";1234\r\n');
});

test('o índice em inglês usa "," e cabeçalho em inglês', () => {
  const linhas = [{ numero: 2, arquivo: 'a.txt', tipo: 'Link', data: '2026-02-03 04:05:06', legenda: '', tamanho: 99 }];
  const csv = interno.montarIndiceCsv(linhas, tEn, 'en-US');
  assert.equal(csv.slice(1), 'Number,File,Type,Date,Caption,Size (bytes)\r\n2,a.txt,Link,2026-02-03 04:05:06,,99\r\n');
});

test('pasta por data usa AAAA/MM no horário local', () => {
  assert.equal(interno.pastaDaData(ts(2026, 9, 23)), '2026/09');
  assert.equal(interno.pastaDaData(ts(2025, 12, 31, 23, 59)), '2025/12');
});

test('data do índice usa AAAA-MM-DD HH:mm:ss no horário local', () => {
  assert.equal(interno.dataDoIndice(ts(2026, 9, 23, 15, 30, 45)), '2026-09-23 15:30:45');
});

test('tamanho declarado vem só de fileLength em bytes (ou null)', () => {
  assert.equal(interno.tamanhoDeclarado({ mediaData: { fileLength: 2048 } }), 2048);
  assert.equal(interno.tamanhoDeclarado({ fileLength: '512' }), 512);
  assert.equal(interno.tamanhoDeclarado({ mediaData: { fileLength: 0 } }), null);
  assert.equal(interno.tamanhoDeclarado({}), null);
  assert.equal(interno.tamanhoDeclarado({ size: 99999 }), null, 'size não é usado');
});

test('limites de tamanho são inclusivos e aceitam ausência de limite', () => {
  assert.equal(interno.dentroDoTamanho(100, 50, 200), true);
  assert.equal(interno.dentroDoTamanho(50, 50, 50), true);
  assert.equal(interno.dentroDoTamanho(40, 50, null), false);
  assert.equal(interno.dentroDoTamanho(300, null, 200), false);
  assert.equal(interno.dentroDoTamanho(100, null, null), true);
  assert.equal(interno.dentroDoTamanho(NaN, 50, 200), true, 'tamanho desconhecido não é descartado');
});

test('impressão digital do arquivo vem do filehash, sem espaços', () => {
  assert.equal(interno.impressaoDoArquivo({ mediaData: { filehash: ' ABC= ' } }), 'ABC=');
  assert.equal(interno.impressaoDoArquivo({ filehash: 'X' }), 'X');
  assert.equal(interno.impressaoDoArquivo({}), '');
});

test('rótulos de tipo seguem o idioma', () => {
  assert.equal(interno.rotuloTipo('image', tEn), 'Image');
  assert.equal(interno.rotuloTipo('ptt', tPt), 'Áudio');
  assert.equal(interno.rotuloTipo('sticker', tPt), 'Figurinha');
  assert.equal(interno.rotuloTipo('link', tEn), 'Link');
  assert.equal(interno.rotuloTipo('qualquer', tEn), 'Media');
});

test('o tamanho usa vírgula em português e ponto em inglês', () => {
  assert.equal(interno.formatarTamanho(5.5 * 1024 * 1024), '5,5 MB');
  const en = carregarApp({ idiomas: ['en-US'] }).interno;
  assert.equal(en.getIdioma(), 'en-US');
  assert.equal(en.formatarTamanho(5.5 * 1024 * 1024), '5.5 MB');
  assert.equal(en.formatarTamanho(1.25 * 1024 * 1024 * 1024), '1.25 GB');
});

test('o idioma muda quando o popup envia outro idioma no comando', () => {
  const app = carregarApp();
  assert.equal(app.interno.getIdioma(), 'pt-BR');
  app.interno.definirIdioma('en-US');
  assert.equal(app.interno.getIdioma(), 'en-US');
  app.interno.definirIdioma('xx-YY');
  assert.equal(app.interno.getIdioma(), 'en-US', 'idioma inválido resulta em en-US');
});

// --- Filtros aplicados pela busca de mídias (antes da numeração) ----------------

function conversaFalsa(chatId, mensagens) {
  const ordenadas = [...mensagens].sort((a, b) => a.t - b.t);
  return {
    async getMessages(_chat, opts = {}) {
      const fim = opts.id ? ordenadas.findIndex((m) => m.id._serialized === opts.id) : ordenadas.length;
      if (fim <= 0) return [];
      const inicio = Math.max(0, fim - (opts.count || 50));
      return ordenadas.slice(inicio, fim).reverse();
    }
  };
}

function imagem(id, t, { fileLength = null, filehash = null } = {}) {
  const md = {};
  if (fileLength !== null) md.fileLength = fileLength;
  if (filehash !== null) md.filehash = filehash;
  return {
    id: { _serialized: `false_chat_${id}`, id, remote: { _serialized: 'chat' } },
    t,
    type: 'image',
    mediaData: md
  };
}

const TIPOS = ['image', 'video', 'audio', 'document'];

test('sem filtros, todas as mídias recebem números sequenciais', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: conversaFalsa('chat', [imagem('A', 100), imagem('B', 101), imagem('C', 102)]) };
  const itens = await app.interno.fetchMediaMessages({ chatId: 'chat', types: TIPOS, filtros: {} });
  // Arrays criados no contexto vm não são iguais aos do Node: convertemos antes de comparar.
  assert.deepEqual(Array.from(itens, (m) => m.__wamdExportIndex), [1, 2, 3]);
});

test('duplicados pelo filehash ficam só na primeira ocorrência, sem lacunas', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: conversaFalsa('chat', [
    imagem('A', 100, { filehash: 'H1' }),
    imagem('B', 101, { filehash: 'H1' }),
    imagem('C', 102, { filehash: 'H2' }),
    imagem('D', 103)
  ]) };
  const itens = await app.interno.fetchMediaMessages({
    chatId: 'chat', types: TIPOS, filtros: { skipDuplicates: true }
  });
  assert.deepEqual(Array.from(itens, (m) => m.id.id), ['A', 'C', 'D']);
  // Arrays criados no contexto vm não são iguais aos do Node: convertemos antes de comparar.
  assert.deepEqual(Array.from(itens, (m) => m.__wamdExportIndex), [1, 2, 3]);
});

test('o filtro de tamanho declarado descarta antes da numeração e mantém quem não declara', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: conversaFalsa('chat', [
    imagem('A', 100, { fileLength: 100 }),
    imagem('B', 101, { fileLength: 5000 }),
    imagem('C', 102, { fileLength: 200 }),
    imagem('D', 103)
  ]) };
  const itens = await app.interno.fetchMediaMessages({
    chatId: 'chat', types: TIPOS, filtros: { minBytes: 150, maxBytes: 1000 }
  });
  assert.deepEqual(Array.from(itens, (m) => m.id.id), ['C', 'D']);
  assert.deepEqual(Array.from(itens, (m) => m.__wamdExportIndex), [1, 2]);
});

test('o índice sai em ordem de número, mesmo quando os itens foram registrados fora de ordem', () => {
  const linhas = [
    { numero: 3, arquivo: 'c.jpg', tipo: 'Imagem', data: 'x', legenda: '', tamanho: 3 },
    { numero: 1, arquivo: 'a.jpg', tipo: 'Imagem', data: 'x', legenda: '', tamanho: 1 }
  ];
  const linhasCsv = interno.montarIndiceCsv(linhas, tEn, 'en-US').split('\r\n');
  assert.match(linhasCsv[1], /^1,a\.jpg,/);
  assert.match(linhasCsv[2], /^3,c\.jpg,/);
  assert.equal(linhas[0].numero, 3, 'a lista original não é reordenada');
});

test('a contagem de itens do ZIP ignora o índice CSV', () => {
  const parte = [{ name: 'a.jpg' }, { name: 'b.jpg' }, { name: 'Chat_indice.csv', ehIndice: true }];
  assert.equal(interno.itensDeMidia(parte), 2);
  assert.equal(interno.itensDeMidia([]), 0);
});

// --- Espera antes de abrir a conversa (abrir marca as mensagens como lidas) -------

function leituraEmSequencia(sequencia) {
  const chamadas = [];
  return {
    chamadas,
    async getMessages(chatId, opts) {
      chamadas.push({ chatId, opts });
      return sequencia[Math.min(chamadas.length - 1, sequencia.length - 1)];
    }
  };
}

const daConversa = (id) => ({ id: { _serialized: `m${id}`, remote: { _serialized: 'CHAT@c.us' } } });
const deOutra = (id) => ({ id: { _serialized: `o${id}`, remote: { _serialized: 'OUTRA@c.us' } } });

test('espera o wa-js carregar a conversa, sem abri-la', async () => {
  const abertas = [];
  const leitura = leituraEmSequencia([[deOutra(1), deOutra(2)], [deOutra(3)], [daConversa(4), daConversa(5)]]);
  const app = carregarApp();
  app.janela.WPP = {
    chat: {
      getMessages: (id, opts) => leitura.getMessages(id, opts),
      openChatBottom: async (id) => { abertas.push(id); }
    }
  };
  await app.interno.aguardarConversaCarregada('CHAT@c.us', { limiteMs: 5000, intervaloMs: 1 });
  assert.equal(leitura.chamadas.length, 3, 'relê até a conversa aparecer');
  assert.equal(abertas.length, 0, 'não abre a conversa');
});

test('no prazo esgotado, devolve sem abrir (a abertura é decidida por quem chama)', async () => {
  const abertas = [];
  const leitura = leituraEmSequencia([[deOutra(1), deOutra(2)]]);
  const app = carregarApp();
  app.janela.WPP = {
    chat: {
      getMessages: (id, opts) => leitura.getMessages(id, opts),
      openChatBottom: async () => { abertas.push(1); }
    }
  };
  await app.interno.aguardarConversaCarregada('CHAT@c.us', { limiteMs: 30, intervaloMs: 5 });
  assert.ok(leitura.chamadas.length >= 2, 'tenta mais de uma vez dentro do prazo');
  assert.equal(abertas.length, 0);
});

test('conversa sem mensagens não gera espera', async () => {
  const leitura = leituraEmSequencia([[]]);
  const app = carregarApp();
  app.janela.WPP = { chat: { getMessages: (id, opts) => leitura.getMessages(id, opts) } };
  await app.interno.aguardarConversaCarregada('CHAT@c.us', { limiteMs: 5000, intervaloMs: 1000 });
  assert.equal(leitura.chamadas.length, 1);
});

test('erro ao ler mensagens encerra a espera sem lançar exceção', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: { getMessages: async () => { throw new Error('indisponível'); } } };
  await assert.doesNotReject(app.interno.aguardarConversaCarregada('CHAT@c.us', { limiteMs: 50, intervaloMs: 5 }));
});

test('uma exportação em andamento recusa outra, e o idioma não muda enquanto ela roda', async () => {
  const app = carregarApp();
  let liberar = () => {};
  app.janela.WPP = {
    chat: {
      list: () => new Promise((resolver) => { liberar = () => resolver([]); }),
      getMessages: async () => []
    }
  };
  const primeira = app.janela.__WAMD_DIRECT_CMD('download', { chatIds: ['CHAT@c.us'], idioma: 'pt-BR' });
  await new Promise((r) => setTimeout(r, 20));
  const segunda = await app.janela.__WAMD_DIRECT_CMD('download', { chatIds: ['CHAT@c.us'], idioma: 'en-US' });
  assert.equal(segunda.ok, false);
  assert.equal(segunda.ocupado, true, 'a segunda exportação é recusada como ocupada');
  assert.equal(app.interno.getIdioma(), 'pt-BR', 'o idioma pedido pela segunda não muda o da primeira');
  liberar();
  const concluida = await primeira;
  assert.equal(concluida.ok, true);
});

// --- Confirmação, espera e abertura (conferidas pelas mensagens publicadas) ----------

const propriaDaConversa = (id) => ({ id: { _serialized: `p${id}`, remote: { _serialized: 'CHAT@c.us' } } });
const deOutraConversa = (id) => ({ id: { _serialized: `o${id}`, remote: { _serialized: 'OUTRA@c.us' } } });

test('estatísticas esperam a conversa carregar e só a abrem se ela não carregar', async () => {
  // Caso 1: a primeira leitura traz outra conversa; depois, a conversa certa aparece. Não abre.
  const app1 = carregarApp();
  let leituras1 = 0;
  let abertas1 = 0;
  app1.janela.WPP = {
    chat: {
      list: async () => [],
      getMessages: async () => {
        leituras1++;
        return leituras1 === 1 ? [deOutraConversa(1), deOutraConversa(2)] : [propriaDaConversa(1), propriaDaConversa(2)];
      },
      openChatBottom: async () => { abertas1++; }
    }
  };
  await app1.interno.getChatStats('CHAT@c.us', { limiteMs: 200, intervaloMs: 1 });
  assert.equal(abertas1, 0, 'não abre quando a espera basta');

  // Caso 2: a conversa nunca carrega. Depois do prazo, abre uma vez, como último recurso.
  const app2 = carregarApp();
  let abertas2 = 0;
  app2.janela.WPP = {
    chat: {
      list: async () => [],
      getMessages: async () => [deOutraConversa(1), deOutraConversa(2)],
      openChatBottom: async () => { abertas2++; }
    }
  };
  await app2.interno.getChatStats('CHAT@c.us', { limiteMs: 20, intervaloMs: 1 });
  assert.equal(abertas2, 1, 'abre uma vez, como último recurso');
});

test('a página confirma o comando de exportação logo no início', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: { list: async () => [], getMessages: async () => [] } };
  for (const ouvinte of app.janela.__ouvintesMensagem) {
    ouvinte({ data: { __from: 'wamd:inpage', type: 'popup:cmd', cmd: 'download', payload: { chatIds: [] } } });
  }
  await new Promise((r) => setTimeout(r, 30));
  const confirmacao = app.mensagens.find((m) => m.type === 'inpage:ack' && m.cmd === 'download');
  assert.ok(confirmacao, 'o popup recebe a confirmação');
});

test('a exportação pelo console informa o resultado também ao popup, mesmo sem conversas', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: { list: async () => [], getMessages: async () => [] } };
  const resultado = await app.janela.__WAMD_DIRECT_CMD('download', { chatIds: [] });
  assert.equal(resultado.ok, false);
  assert.ok(app.mensagens.some((m) => m.type === 'inpage:error' && m.cmd === 'download'), 'o popup recebe o erro');
});

test('com uma exportação em andamento, uma chamada sem conversas é recusada como ocupada', async () => {
  const app = carregarApp();
  let liberar = () => {};
  app.janela.WPP = {
    chat: {
      list: () => new Promise((resolver) => { liberar = () => resolver([]); }),
      getMessages: async () => []
    }
  };
  const primeira = app.janela.__WAMD_DIRECT_CMD('download', { chatIds: ['CHAT@c.us'] });
  await new Promise((r) => setTimeout(r, 20));
  const segunda = await app.janela.__WAMD_DIRECT_CMD('download', {});
  assert.equal(segunda.ocupado, true, 'a guarda vem antes da validação');
  liberar();
  await primeira;
});

// --- Interrupção ao fechar o popup ("Manter atividades") ---------------------------

test('processarEmOrdem para quando a atividade é interrompida, sem travar', async () => {
  const app = carregarApp();
  const consumidos = [];
  await app.interno.processarEmOrdem(
    Array.from({ length: 20 }, (_, i) => i),
    async (x) => x,
    async (x) => { consumidos.push(x); if (consumidos.length === 3) app.interno.definirInterrupcao(true); },
    2
  );
  assert.ok(consumidos.length <= 4, `consumiu ${consumidos.length} itens depois da interrupção`);
  app.interno.definirInterrupcao(false);
});

async function exportarEFecharPopup({ manter }) {
  const app = carregarApp();
  let liberar = () => {};
  app.janela.WPP = {
    chat: {
      list: () => new Promise((resolver) => { liberar = () => resolver([]); }),
      getMessages: async () => []
    }
  };
  const enviar = (dados) => { for (const f of app.janela.__ouvintesMensagem) f({ data: dados }); };
  enviar({ __from: 'wamd:inpage', type: 'popup:cmd', cmd: 'download', payload: { chatIds: ['A@c.us', 'B@c.us'], manterAtividades: manter } });
  await new Promise((r) => setTimeout(r, 20));
  enviar({ __from: 'wamd:content', type: 'popup:fechado' });
  liberar();
  await new Promise((r) => setTimeout(r, 60));
  return app.mensagens.find((m) => m.cmd === 'download' && (m.type === 'inpage:resp' || m.type === 'inpage:error'));
}

test('fechar o popup interrompe a exportação iniciada por ele', async () => {
  const fim = await exportarEFecharPopup({ manter: false });
  assert.equal(fim?.type, 'inpage:error');
  assert.equal(fim.error, tPt('app.atividadeInterrompida'));
});

test('com "Manter atividades", a exportação continua depois de fechar o popup', async () => {
  const fim = await exportarEFecharPopup({ manter: true });
  assert.equal(fim?.type, 'inpage:resp', 'a exportação termina normalmente');
});

test('fechar o popup não interrompe uma exportação iniciada pelo console', async () => {
  const app = carregarApp();
  let liberar = () => {};
  app.janela.WPP = {
    chat: {
      list: () => new Promise((resolver) => { liberar = () => resolver([]); }),
      getMessages: async () => []
    }
  };
  const pendente = app.janela.__WAMD_DIRECT_CMD('download', { chatIds: ['A@c.us'] });
  await new Promise((r) => setTimeout(r, 20));
  for (const f of app.janela.__ouvintesMensagem) f({ data: { __from: 'wamd:content', type: 'popup:fechado' } });
  liberar();
  const resultado = await pendente;
  assert.equal(resultado.ok, true);
});

// --- Mesma conversa em formatos diferentes e esperas curtas ------------------------

test('a mesma conversa é reconhecida em formatos diferentes de id', () => {
  const app = carregarApp();
  const conversa = { id: 'x' };
  app.janela.WPP = { whatsapp: { ChatStore: { get: (id) => (id === '5500000000001@c.us' || id === '123456789@lid' ? conversa : undefined) } } };
  assert.equal(app.interno.mesmaConversa('5500000000001@c.us', '5500000000001@c.us'), true);
  assert.equal(app.interno.mesmaConversa('123456789@lid', '5500000000001@c.us'), true, 'mesmo objeto no armazenamento');
  assert.equal(app.interno.mesmaConversa('5500000000001@s.whatsapp.net', '5500000000001@c.us'), true, 'mesmo número');
  assert.equal(app.interno.mesmaConversa('5500000000002@c.us', '5500000000001@c.us'), false, 'outra conversa');
  assert.equal(app.interno.mesmaConversa('', '5500000000001@c.us'), true, 'mensagem sem id de conversa');
});

test('a espera termina imediatamente quando o armazenamento já tem mensagens da conversa', async () => {
  const app = carregarApp();
  let leituras = 0;
  app.janela.WPP = {
    whatsapp: { ChatStore: { get: () => ({ msgs: { models: [{ t: 1 }] } }) } },
    chat: { getMessages: async () => { leituras++; return []; } }
  };
  const inicio = Date.now();
  await app.interno.aguardarConversaCarregada('CHAT@c.us');
  assert.equal(leituras, 0, 'não precisa ler para saber');
  assert.ok(Date.now() - inicio < 100);
});

test('sem mensagens no armazenamento, a espera padrão dura no máximo cerca de 0,6 s', async () => {
  const app = carregarApp();
  app.janela.WPP = { chat: { getMessages: async () => [{ id: { _serialized: 'o1', remote: { _serialized: 'OUTRA@c.us' } } }] } };
  const inicio = Date.now();
  await app.interno.aguardarConversaCarregada('CHAT@c.us');
  assert.ok(Date.now() - inicio < 1200, `demorou ${Date.now() - inicio} ms`);
});
