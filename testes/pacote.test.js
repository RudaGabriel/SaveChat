// SaveChat — testes/pacote.test.js
// Versão 1.7.0 (2026-12-02): pacotes SaveChat-<versão>.zip; versões antigas mantêm o nome WhatSave;
// cabeçalho sem linha de autor.
// Histórico completo das versões: CHANGELOG.md no repositório.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { unzipSync, strFromU8 } = require('fflate');
const { RAIZ } = require('./ambiente');

const importar = (rel) => import(pathToFileURL(path.join(RAIZ, rel)).href);

test('só entram no pacote os arquivos de instalação, em ordem alfabética', async () => {
  const { listarArquivosDeInstalacao } = await importar('ferramentas/pacote.mjs');
  const lista = listarArquivosDeInstalacao([
    'manifest.json', 'README.md', 'inpage/app.js', 'inpage/vendor/x.js', 'testes/a.js',
    'icons/16.png', 'assets/logo.svg', '_locales/en/messages.json', 'design/icone/icone.svg',
    '.github/workflows/release.yml', 'LICENSE', 'CHANGELOG.md', 'ferramentas/pacote.mjs'
  ]);
  assert.deepEqual([...lista], [
    'LICENSE', '_locales/en/messages.json', 'assets/logo.svg', 'icons/16.png',
    'inpage/app.js', 'inpage/vendor/x.js', 'manifest.json'
  ]);
});

test('compara versões numericamente, não como texto', async () => {
  const { compararVersoes } = await importar('ferramentas/pacote.mjs');
  assert.equal(compararVersoes('1.10.0', '1.9.9'), 1);
  assert.equal(compararVersoes('1.5.0', '1.5.0'), 0);
  assert.equal(compararVersoes('1.4.3', '1.5.0'), -1);
});

test('o pacote do Firefox começa na versão 1.5.0', async () => {
  const { versaoComFirefox } = await importar('ferramentas/pacote.mjs');
  assert.equal(versaoComFirefox('1.4.3'), false);
  assert.equal(versaoComFirefox('1.5.0'), true);
  assert.equal(versaoComFirefox('1.6.0'), true);
});

test('o manifesto do Firefox usa background.scripts e declara a coleta de dados', async () => {
  const { manifestoFirefox } = await importar('ferramentas/pacote.mjs');
  const chrome = {
    manifest_version: 3,
    version: '1.6.0',
    background: { service_worker: 'background.js' },
    browser_specific_settings: { gecko: { id: 'whatsave@rudagabriel.github.io' } }
  };
  const firefox = manifestoFirefox(chrome);
  assert.deepEqual(firefox.background, { scripts: ['background.js'] });
  assert.equal(firefox.browser_specific_settings.gecko.strict_min_version, '140.0');
  assert.deepEqual(firefox.browser_specific_settings.gecko.data_collection_permissions, { required: ['none'] });
  assert.equal(firefox.browser_specific_settings.gecko_android, undefined, 'somente computador');
  assert.equal(firefox.browser_specific_settings.gecko.id, 'whatsave@rudagabriel.github.io', 'mantém o id');
  assert.equal(chrome.background.scripts, undefined, 'não altera o original');
});

test('o manifesto do Firefox exige service_worker de origem', async () => {
  const { manifestoFirefox } = await importar('ferramentas/pacote.mjs');
  assert.throws(() => manifestoFirefox({ version: '1.6.0' }), /service_worker/);
});

test('faltandoArquivos aponta o que não pode faltar num pacote', async () => {
  const { faltandoArquivos } = await importar('ferramentas/pacote.mjs');
  const faltam = faltandoArquivos(['manifest.json', 'background.js']);
  assert.ok(faltam.includes('inpage/app.js'));
  assert.ok(!faltam.includes('manifest.json'));
});

test('o gerador monta o pacote do Chrome e o do Firefox, sem arquivos de desenvolvimento', async () => {
  const { montarPacotes } = await importar('ferramentas/gerar-pacote.mjs');
  const saida = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-teste-pacote-'));
  try {
    const VERSAO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'manifest.json'), 'utf8')).version;
    const { versao, pacotes } = montarPacotes({ origem: RAIZ, saida, versao: VERSAO });
    assert.equal(versao, VERSAO);
    assert.deepEqual(pacotes.map((p) => p.nome), [`SaveChat-${VERSAO}.zip`, `SaveChat-${VERSAO}-firefox.zip`]);

    const chrome = unzipSync(new Uint8Array(fs.readFileSync(path.join(saida, `SaveChat-${VERSAO}.zip`))));
    const nomes = Object.keys(chrome);
    assert.ok(nomes.includes('manifest.json'));
    assert.ok(nomes.includes('inpage/i18n.js'));
    assert.ok(nomes.includes('_locales/en/messages.json'));
    assert.equal(nomes.filter((n) => /^(README|CHANGELOG|PRIVACY|CLAUDE|package|testes\/|ferramentas\/|design\/|\.github\/)/.test(n)).length, 0);
    assert.equal(JSON.parse(strFromU8(chrome['manifest.json'])).background.service_worker, 'background.js');

    const firefox = unzipSync(new Uint8Array(fs.readFileSync(path.join(saida, `SaveChat-${VERSAO}-firefox.zip`))));
    assert.deepEqual(JSON.parse(strFromU8(firefox['manifest.json'])).background, { scripts: ['background.js'] });
  } finally {
    fs.rmSync(saida, { recursive: true, force: true });
  }
});

test('versões anteriores à 1.5.0 não geram pacote do Firefox', async () => {
  const { montarPacotes } = await importar('ferramentas/gerar-pacote.mjs');
  const origem = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-teste-antigo-'));
  const saida = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-teste-saida-'));
  try {
    for (const item of ['background.js', 'content.js', 'popup.html', 'popup.js', 'popup.css', 'icons', 'assets', 'inpage', 'LICENSE']) {
      fs.cpSync(path.join(RAIZ, item), path.join(origem, item), { recursive: true });
    }
    const manifesto = JSON.parse(fs.readFileSync(path.join(RAIZ, 'manifest.json'), 'utf8'));
    manifesto.version = '1.4.3';
    fs.writeFileSync(path.join(origem, 'manifest.json'), JSON.stringify(manifesto));
    const { pacotes } = montarPacotes({ origem, saida, versao: '1.4.3' });
    assert.deepEqual(pacotes.map((p) => p.nome), ['WhatSave-1.4.3.zip']);
  } finally {
    fs.rmSync(origem, { recursive: true, force: true });
    fs.rmSync(saida, { recursive: true, force: true });
  }
});

test('o gerador recusa pacote com versão diferente da pedida', async () => {
  const { montarPacotes } = await importar('ferramentas/gerar-pacote.mjs');
  const saida = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-teste-erro-'));
  try {
    assert.throws(() => montarPacotes({ origem: RAIZ, saida, versao: '9.9.9' }), /não é 9\.9\.9/);
  } finally {
    fs.rmSync(saida, { recursive: true, force: true });
  }
});

test('versões anteriores à 1.6.0 não exigem os arquivos de idioma nem o logotipo', async () => {
  const { faltandoArquivos, arquivosObrigatorios } = await importar('ferramentas/pacote.mjs');
  const base = arquivosObrigatorios('1.4.3');
  assert.ok(!base.includes('inpage/i18n.js'));
  assert.deepEqual(faltandoArquivos(base, '1.4.3'), []);
  assert.deepEqual(faltandoArquivos(base, '1.5.0'), []);
  assert.ok(faltandoArquivos(base, '1.6.0').includes('inpage/i18n.js'), 'a 1.6.0 exige o dicionário de textos');
});

test('a 1.6.0 exige os textos de idioma, o logotipo e a licença', async () => {
  const { arquivosObrigatorios } = await importar('ferramentas/pacote.mjs');
  const lista = arquivosObrigatorios('1.6.0');
  for (const arquivo of ['LICENSE', 'assets/logo.svg', 'inpage/i18n.js', '_locales/en/messages.json', '_locales/pt/messages.json', '_locales/pt_BR/messages.json']) {
    assert.ok(lista.includes(arquivo), arquivo);
  }
});

test('pasta de saída do Firefox: recusa a raiz do disco, o projeto e as pastas que o contêm (posix)', async () => {
  const { avaliarPastaDeSaida } = await importar('ferramentas/pacote.mjs');
  const raiz = '/home/dev/SaveChat';
  const avalia = (destino, extra = {}) => avaliarPastaDeSaida({
    destino, raiz, saidaPadrao: `${raiz}/dist`, caminho: path.posix, ...extra
  });
  assert.equal(avalia('/').ok, false, 'raiz do disco');
  assert.equal(avalia('/home').ok, false, 'pasta que contém o projeto');
  assert.equal(avalia(raiz).ok, false, 'o próprio projeto');
  assert.equal(avalia(`${raiz}/src`).ok, false, 'pasta do projeto fora de dist');
  assert.equal(avalia(`${raiz}/dist`).ok, false, 'dist inteira não é a saída');
  assert.equal(avalia(`${raiz}/dist/firefox`).ok, true, 'dentro de dist');
});

test('pasta de saída externa: só quando não existe, está vazia ou é saída anterior', async () => {
  const { avaliarPastaDeSaida } = await importar('ferramentas/pacote.mjs');
  const avalia = (destino, extra = {}) => avaliarPastaDeSaida({
    destino, raiz: '/home/dev/SaveChat', saidaPadrao: '/home/dev/SaveChat/dist', caminho: path.posix, ...extra
  });
  assert.equal(avalia('/tmp/saida').ok, true, 'inexistente');
  assert.equal(avalia('/tmp/saida', { existe: true, vazia: true }).ok, true, 'vazia');
  assert.equal(avalia('/home/dev/Documentos', { existe: true, vazia: false }).ok, false, 'pasta do usuário');
  assert.equal(avalia('/tmp/saida', { existe: true, vazia: false, saidaAnterior: true }).ok, true, 'saída anterior');
  assert.equal(avalia('/tmp/arquivo.txt', { existe: true, ehPasta: false }).ok, false, 'arquivo');
});

test('pasta de saída no Windows: compara sem diferenciar maiúsculas e aceita pastas dentro de dist', async () => {
  const { avaliarPastaDeSaida } = await importar('ferramentas/pacote.mjs');
  const raiz = 'C:\\Users\\dev\\SaveChat';
  const avalia = (destino, extra = {}) => avaliarPastaDeSaida({
    destino, raiz, saidaPadrao: `${raiz}\\dist`, caminho: path.win32, ...extra
  });
  assert.equal(avalia('C:\\').ok, false, 'raiz da unidade');
  assert.equal(avalia('c:\\users\\dev\\savechat').ok, false, 'o mesmo projeto, com outras maiúsculas');
  assert.equal(avalia('C:\\Users\\dev').ok, false, 'pasta que contém o projeto');
  assert.equal(avalia('C:\\Users\\dev\\SaveChat\\dist\\firefox').ok, true, 'dentro de dist');
  assert.equal(avalia('D:\\saida', { existe: false }).ok, true, 'outra unidade, inexistente');
});

test('pasta de saída: um nome que começa com dois pontos continua dentro do projeto', async () => {
  const { avaliarPastaDeSaida } = await importar('ferramentas/pacote.mjs');
  const raiz = '/home/dev/SaveChat';
  const resultado = avaliarPastaDeSaida({ destino: `${raiz}/..saida`, raiz, saidaPadrao: `${raiz}/dist`, caminho: path.posix });
  assert.equal(resultado.ok, false, 'fora de dist, mesmo sem existir');
});

test('pasta de saída: o mesmo diretório do projeto por link ou outro nome é recusado', async () => {
  const { avaliarPastaDeSaida } = await importar('ferramentas/pacote.mjs');
  const resultado = avaliarPastaDeSaida({
    destino: '/tmp/atalho', raiz: '/home/dev/SaveChat', saidaPadrao: '/home/dev/SaveChat/dist',
    existe: true, vazia: true, mesmoQueProjetoOuAncestral: true, caminho: path.posix
  });
  assert.equal(resultado.ok, false, 'mesmo com pasta vazia');
});

test('identifica uma saída anterior: manifesto do Firefox sem arquivos do projeto', async () => {
  const { ehSaidaDoPacoteFirefox } = await importar('ferramentas/pacote.mjs');
  const id = 'whatsave@rudagabriel.github.io';
  const origem = { background: { service_worker: 'background.js' }, browser_specific_settings: { gecko: { id } } };
  const saida = { background: { scripts: ['background.js'] }, browser_specific_settings: { gecko: { id } } };
  assert.equal(ehSaidaDoPacoteFirefox({ manifestoDestino: origem, idEsperado: id }), false, 'o manifesto de origem não é saída');
  assert.equal(ehSaidaDoPacoteFirefox({ manifestoDestino: saida, idEsperado: id }), true);
  assert.equal(ehSaidaDoPacoteFirefox({ manifestoDestino: saida, idEsperado: id, temPackageJson: true }), false, 'com package.json é o projeto');
  assert.equal(ehSaidaDoPacoteFirefox({ manifestoDestino: saida, idEsperado: id, temGit: true }), false, 'com .git é o projeto');
  assert.equal(ehSaidaDoPacoteFirefox({ manifestoDestino: { ...saida, browser_specific_settings: { gecko: { id: 'outro@x' } } }, idEsperado: id }), false, 'outro id');
  assert.equal(ehSaidaDoPacoteFirefox({ manifestoDestino: null, idEsperado: id }), false, 'manifesto ilegível');
});

test('o gerador recusa, com status 1 e sem apagar nada, uma pasta com conteúdo que não é saída', async () => {
  const { spawnSync } = require('node:child_process');
  const os = require('node:os');
  const fs = require('node:fs');
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-teste-firefox-'));
  try {
    fs.writeFileSync(path.join(pasta, 'arquivo-do-usuario.txt'), 'não apagar');
    const r = spawnSync(process.execPath, [path.join(RAIZ, 'ferramentas', 'gerar-firefox.mjs'), pasta], { encoding: 'utf8' });
    assert.equal(r.status, 1, r.stderr);
    assert.equal(fs.readFileSync(path.join(pasta, 'arquivo-do-usuario.txt'), 'utf8'), 'não apagar');
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true });
  }
});

test('o gerador recusa uma cópia do projeto (mesmo id) como se fosse saída anterior', async () => {
  const { spawnSync } = require('node:child_process');
  const os = require('node:os');
  const fs = require('node:fs');
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-teste-copia-'));
  try {
    fs.copyFileSync(path.join(RAIZ, 'manifest.json'), path.join(pasta, 'manifest.json'));
    const r = spawnSync(process.execPath, [path.join(RAIZ, 'ferramentas', 'gerar-firefox.mjs'), pasta], { encoding: 'utf8' });
    assert.equal(r.status, 1, r.stderr);
    assert.ok(fs.existsSync(path.join(pasta, 'manifest.json')), 'a cópia continua intacta');
  } finally {
    fs.rmSync(pasta, { recursive: true, force: true });
  }
});
