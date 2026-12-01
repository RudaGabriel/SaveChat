// WhatSave — testes/releases.test.js
// Versão 1.6.0 (2026-12-01): notas das releases, plano de publicação e workflow do GitHub Actions.
// Autor: Ruda Gabriel.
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
  const yaml = require('node:child_process').execFileSync('python3', ['-c',
    'import yaml,json,sys;print(json.dumps(yaml.safe_load(open(sys.argv[1]))))',
    path.join(RAIZ, '.github', 'workflows', 'release.yml')], { encoding: 'utf8' });
  const fluxo = JSON.parse(yaml);
  const gatilhos = fluxo[true] || fluxo.on;
  assert.ok(gatilhos.push, 'gatilho push');
  assert.ok(gatilhos.workflow_dispatch, 'gatilho manual');
  assert.deepEqual(gatilhos.push.branches, ['main']);
  assert.deepEqual(fluxo.permissions, { contents: 'write' });
  const passos = fluxo.jobs.publicar.steps.map((s) => s.run || '').join('\n');
  assert.match(passos, /ferramentas\/publicar-releases\.mjs/);
});
