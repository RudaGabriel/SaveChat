// SaveChat — testes/ambiente.js
// Versão 1.7.0 (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor
// (os créditos ficam somente na documentação).
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Executa o inpage/app.js dentro de um contexto `vm` do Node com uma janela
// simulada e devolve as funções internas expostas para teste.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.resolve(__dirname, '..');
const CAMINHO_APP = path.join(RAIZ, 'inpage', 'app.js');
const CAMINHO_FFLATE = path.join(RAIZ, 'inpage', 'vendor', 'fflate.js');
const CAMINHO_I18N = path.join(RAIZ, 'inpage', 'i18n.js');
const CODIGO_APP = fs.readFileSync(CAMINHO_APP, 'utf8');

// Idiomas de navegador usados nos testes: pt-BR por padrão (como o desenvolvedor).
function carregarApp({ comFflate = false, idiomas = ['pt-BR'] } = {}) {

  const mensagens = [];
  const ouvintesMensagem = [];
  const janela = {
    __WAMD_MODO_TESTE__: true,
    postMessage: (dados) => { mensagens.push(dados); },
    addEventListener: (tipo, fn) => { if (tipo === 'message') ouvintesMensagem.push(fn); },
    __ouvintesMensagem: ouvintesMensagem,
    location: { href: 'https://web.whatsapp.com/' }
  };
  const contexto = vm.createContext({
    window: janela,
    self: janela, // No navegador, self === window.
    navigator: { languages: idiomas, language: idiomas[0] },
    console,
    setTimeout,
    clearTimeout,
    TextEncoder,
    Blob,
    URL,
    btoa,
    Uint8Array,
    Uint32Array,
    DataView,
    ArrayBuffer
  });
  // Dicionário de textos antes do app.js, como o popup faz na injeção real.
  vm.runInContext(fs.readFileSync(CAMINHO_I18N, 'utf8'), contexto, { filename: CAMINHO_I18N });
  if (!janela.WAMD_I18N) throw new Error('O dicionário de textos não foi carregado.');
  if (comFflate) {
    vm.runInContext(fs.readFileSync(CAMINHO_FFLATE, 'utf8'), contexto, { filename: CAMINHO_FFLATE });
    if (!janela.fflate) throw new Error('O fflate não foi registrado em window.fflate.');
  }
  // Caminho absoluto: permite que a cobertura (c8) associe o código ao arquivo.
  vm.runInContext(CODIGO_APP, contexto, { filename: CAMINHO_APP });
  if (!janela.__WAMD_INTERNO__) throw new Error('As funções internas não foram expostas.');
  return { interno: janela.__WAMD_INTERNO__, mensagens, janela };
}

module.exports = { carregarApp, RAIZ };
