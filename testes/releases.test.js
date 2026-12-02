// SaveChat — testes/releases.test.js
// Versão 1.7.0 (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor
// (os créditos ficam somente na documentação).
// Histórico completo das versões: CHANGELOG.md no repositório.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { RAIZ } = require('./ambiente');

const importar = (rel) => import(pathToFileURL(path.join(RAIZ, rel)).href);

const CHANGELOG_EXEMPLO = [
  '# Histórico', '',
  '## Versões atuais dos arquivos', '',
  '| Arquivo | Versão |', '',
  '## Extensão 1.5.0 (2026-11-16)', '',
  '- Primeira entrada da 1.5.0.', '',
  '### `manifest.json`', '',
  '- **1.5.0**: versão.', '',
  '## Extensão 1.4.3 (2026-11-16)', '',
  '- Entrada da 1.4.3.', ''
].join('\n');

test('a nota traz só a seção da versão pedida', async () => {
  const { extrairSecaoChangelog } = await importar('ferramentas/notas-da-versao.mjs');
  const secao = extrairSecaoChangelog(CHANGELOG_EXEMPLO, '1.5.0');
  assert.match(secao, /^## Extensão 1\.5\.0 \(2026-11-16\)/);
  assert.match(secao, /Primeira entrada da 1\.5\.0/);
  assert.doesNotMatch(secao, /1\.4\.3/);
  assert.doesNotMatch(secao, /Versões atuais/);
});

test('versão sem entrada devolve null, e a versão não casa como prefixo', async () => {
  const { extrairSecaoChangelog } = await importar('ferramentas/notas-da-versao.mjs');
  assert.equal(extrairSecaoChangelog(CHANGELOG_EXEMPLO, '9.9.9'), null);
  assert.equal(extrairSecaoChangelog(CHANGELOG_EXEMPLO, '1.5'), null);
});

test('a nota de instalação cita o pacote do Firefox só a partir da 1.5.0', async () => {
  const { montarNotasDaRelease } = await importar('ferramentas/notas-da-versao.mjs');
  const nova = montarNotasDaRelease({ secao: '## Extensão 1.5.0\n', versao: '1.5.0' });
  assert.match(nova, /WhatSave-1\.5\.0-firefox\.zip/);
  assert.match(nova, /Como instalar/);
  assert.match(nova, /CHANGELOG\.md/);
  const antiga = montarNotasDaRelease({ secao: '## Extensão 1.4.3\n', versao: '1.4.3' });
  assert.doesNotMatch(antiga, /firefox/i);
});

test('planejar: modo atual só publica a versão que ainda não tem release', async () => {
  const { planejarPublicacoes } = await importar('ferramentas/publicar-releases.mjs');
  const nova = planejarPublicacoes({ modo: 'atual', versaoAtual: '1.6.0', commitAtual: 'abc', existentes: ['1.5.0'] });
  assert.deepEqual(nova.map((i) => ({ ...i })), [{ versao: '1.6.0', commit: 'abc', ultima: true }]);
  const pronta = planejarPublicacoes({ modo: 'atual', versaoAtual: '1.5.0', commitAtual: 'abc', existentes: ['1.5.0'] });
  assert.deepEqual([...pronta], []);
});

test('planejar: modo histórico publica as versões que faltam, em ordem de versão', async () => {
  const { planejarPublicacoes } = await importar('ferramentas/publicar-releases.mjs');
  const historico = { '1.10.0': 'c10', '1.4.3': 'c43', '1.2.0': 'c12', '1.5.0': 'c15' };
  const plano = planejarPublicacoes({ modo: 'historico', versaoAtual: '1.6.0', commitAtual: 'x', historico, existentes: ['1.5.0'] });
  assert.deepEqual(plano.map((i) => i.versao), ['1.2.0', '1.4.3', '1.10.0']);
  assert.ok(plano.every((i) => i.ultima === false));
});

test('planejar: modo desconhecido é recusado', async () => {
  const { planejarPublicacoes } = await importar('ferramentas/publicar-releases.mjs');
  assert.throws(() => planejarPublicacoes({ modo: 'outro', versaoAtual: '1.6.0', commitAtual: 'x' }), /Modo desconhecido/);
});

test('o mapa de versões antigas aponta só para commits com 40 caracteres', () => {
  const mapa = JSON.parse(fs.readFileSync(path.join(RAIZ, '.github', 'historico-versoes.json'), 'utf8'));
  assert.ok(Object.keys(mapa).length >= 7);
  for (const [versao, commit] of Object.entries(mapa)) {
    assert.match(commit, /^[0-9a-f]{40}$/, `commit inválido para ${versao}`);
  }
});

test('o workflow de releases tem gatilhos, permissão de escrita e o script certo', () => {
  // Confere o texto do YAML sem depender de Python ou de outro interpretador.
  const yaml = fs.readFileSync(path.join(RAIZ, '.github', 'workflows', 'release.yml'), 'utf8');
  assert.match(yaml, /^on:\n/m, 'bloco de gatilhos');
  assert.match(yaml, /^ {2}push:\n {4}branches: \[main\]$/m, 'gatilho de push na main');
  assert.match(yaml, /^ {2}workflow_dispatch:$/m, 'gatilho manual');
  assert.match(yaml, /^permissions:\n {2}contents: write$/m, 'permissão de escrita');
  assert.match(yaml, /ferramentas\/publicar-releases\.mjs/, 'script de publicação');
});

test('opções do publicador: uma opção não engole outra no lugar do valor', async () => {
  const { lerOpcoes } = await importar('ferramentas/publicar-releases.mjs');
  assert.throws(() => lerOpcoes(['--existentes', '--simular']), /--existentes/);
  assert.throws(() => lerOpcoes(['--modo']), /--modo/);
  assert.throws(() => lerOpcoes(['--repositorio', '--simular']), /--repositorio/);
  const ok = lerOpcoes(['--modo', 'historico', '--simular', '--existentes', '1.5.0, 1.4.3']);
  assert.equal(ok.modo, 'historico');
  assert.equal(ok.simular, true, 'a simulação continua ligada');
  assert.deepEqual(ok.existentes, ['1.5.0', '1.4.3']);
  assert.deepEqual(lerOpcoes(['--existentes', '']).existentes, [], 'lista vazia é aceita');
});

test('opções do publicador: argumento desconhecido é recusado, para que um erro de digitação não publique', async () => {
  const { lerOpcoes } = await importar('ferramentas/publicar-releases.mjs');
  assert.throws(() => lerOpcoes(['--simulr']), /Opção desconhecida/);
  assert.throws(() => lerOpcoes(['--existentes=1.5.0']), /Opção desconhecida/);
  assert.throws(() => lerOpcoes(['historico']), /Opção desconhecida/);
});
