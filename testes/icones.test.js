// WhatSave — testes/icones.test.js
// Versão 1.6.0 (2026-12-01): confere os ícones da extensão (tamanhos reais e transparência)
// e a regra de não usar a cor da marca de terceiros.
// Autor: Ruda Gabriel.
// Histórico completo das versões: CHANGELOG.md no repositório.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RAIZ } = require('./ambiente');

// Lê largura, altura e tipo de cor do cabeçalho IHDR de um PNG.
function dimensoesPng(caminho) {
  const bytes = fs.readFileSync(caminho);
  assert.equal(bytes.readUInt32BE(0), 0x89504e47, 'assinatura PNG');
  assert.equal(bytes.toString('ascii', 12, 16), 'IHDR', 'cabeçalho IHDR');
  return { largura: bytes.readUInt32BE(16), altura: bytes.readUInt32BE(20), tipoCor: bytes[25] };
}

test('cada ícone tem o tamanho do nome e canal alfa (cantos transparentes)', () => {
  for (const tamanho of [16, 32, 48, 128, 256, 512]) {
    const { largura, altura, tipoCor } = dimensoesPng(path.join(RAIZ, 'icons', `${tamanho}.png`));
    assert.equal(largura, tamanho, `largura de ${tamanho}.png`);
    assert.equal(altura, tamanho, `altura de ${tamanho}.png`);
    assert.equal(tipoCor, 6, `${tamanho}.png precisa ser RGBA`);
  }
});

test('os desenhos fonte existem e não usam o verde da marca do WhatsApp', () => {
  for (const arquivo of ['icone.svg', 'icone-pequeno.svg']) {
    const caminho = path.join(RAIZ, 'design', 'icone', arquivo);
    const svg = fs.readFileSync(caminho, 'utf8');
    assert.match(svg, /<svg[^>]*viewBox="0 0 512 512"/, arquivo);
    assert.doesNotMatch(svg.toLowerCase(), /#25d366/, `${arquivo} usa a cor da marca de terceiros`);
  }
});

test('o logotipo do popup é o desenho simplificado', () => {
  const logo = fs.readFileSync(path.join(RAIZ, 'assets', 'logo.svg'), 'utf8');
  const pequeno = fs.readFileSync(path.join(RAIZ, 'design', 'icone', 'icone-pequeno.svg'), 'utf8');
  assert.equal(logo, pequeno);
});
