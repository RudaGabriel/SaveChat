// SaveChat — testes/i18n.test.js
// Versão 1.7.0 (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor
// (os créditos ficam somente na documentação).
// Histórico completo das versões: CHANGELOG.md no repositório.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

// Em Node, o dicionário grava em globalThis (não há window).
require(path.join(__dirname, '..', 'inpage', 'i18n.js'));
const I18N = globalThis.WAMD_I18N;

test('os dois idiomas têm exatamente as mesmas chaves', () => {
  const pt = Object.keys(I18N.DICIONARIOS['pt-BR']).sort();
  const en = Object.keys(I18N.DICIONARIOS['en-US']).sort();
  assert.deepEqual(en, pt);
});

test('cada texto traz os mesmos marcadores {x} nos dois idiomas', () => {
  const marcadores = (texto) => (texto.match(/\{\w+\}/g) || []).sort().join(',');
  for (const chave of Object.keys(I18N.DICIONARIOS['pt-BR'])) {
    assert.equal(
      marcadores(I18N.DICIONARIOS['en-US'][chave]),
      marcadores(I18N.DICIONARIOS['pt-BR'][chave]),
      `marcadores diferentes em ${chave}`
    );
  }
});

test('nenhum texto em inglês contém acentos do português', () => {
  for (const [chave, texto] of Object.entries(I18N.DICIONARIOS['en-US'])) {
    assert.doesNotMatch(texto, /[ãõçáéíóúâêôàÃÕÇÁÉÍÓÚÂÊÔÀ]/, `acento em ${chave}`);
  }
});

test('português em qualquer variante escolhe pt-BR', () => {
  for (const preferencias of [['pt-BR'], ['pt-PT'], ['pt'], ['pt_BR'], ['pt-br', 'en-US']]) {
    assert.equal(I18N.idiomaDoUsuario(preferencias), 'pt-BR', JSON.stringify(preferencias));
  }
});

test('os demais idiomas e a ausência de dados escolhem en-US', () => {
  const casos = [['en-GB'], ['es-MX'], ['fr'], ['ptx'], [], [''], undefined, null, ['en-US', 'pt-BR']];
  for (const preferencias of casos) {
    assert.equal(I18N.idiomaDoUsuario(preferencias), 'en-US', JSON.stringify(preferencias));
  }
});

test('o tradutor preenche os marcadores no idioma pedido', () => {
  assert.equal(I18N.criarTradutor('pt-BR')('log.conversasEncontradas', { n: 3 }), '3 conversa(s) encontrada(s).');
  assert.equal(I18N.criarTradutor('en-US')('log.conversasEncontradas', { n: 3 }), '3 chat(s) found.');
});

test('chave desconhecida volta como está e idioma inválido usa en-US', () => {
  assert.equal(I18N.criarTradutor('pt-BR')('chave.inexistente'), 'chave.inexistente');
  assert.equal(I18N.criarTradutor('xx-YY')('popup.exportar'), 'Export selected items');
  assert.equal(I18N.idiomaValido('xx-YY'), 'en-US');
  assert.equal(I18N.idiomaValido('pt-BR'), 'pt-BR');
});

test('marcador sem valor continua visível', () => {
  assert.equal(I18N.criarTradutor('pt-BR')('popup.exemploNome', {}), 'Exemplo: {nome}');
});

test('toda chave do dicionário é usada pela interface ou pela página', () => {
  const fs = require('node:fs');
  const raiz = path.join(__dirname, '..');
  const codigo = ['popup.js', 'popup.html', path.join('inpage', 'app.js')]
    .map((arquivo) => fs.readFileSync(path.join(raiz, arquivo), 'utf8'))
    .join('\n');
  for (const chave of Object.keys(I18N.DICIONARIOS['pt-BR'])) {
    const usada = codigo.includes(`'${chave}'`) || codigo.includes(`"${chave}"`);
    assert.ok(usada, `chave sem uso no código: ${chave}`);
  }
});
