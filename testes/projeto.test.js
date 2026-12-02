// SaveChat — testes/projeto.test.js
// Versão 1.7.0 (2026-12-02): confere que os créditos ficam somente na documentação (sem autor no
// manifesto, no package.json, no popup e nos cabeçalhos); cabeçalho sem linha de autor.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Garante que nenhuma informação fique desatualizada: versões iguais em todos
// os lugares, cabeçalhos no padrão, CHANGELOG com uma seção por arquivo e
// README com a versão e a quantidade de testes corretas.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { RAIZ } = require('./ambiente');

const ler = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
const manifesto = JSON.parse(ler('manifest.json'));
const pacote = JSON.parse(ler('package.json'));
const VERSAO = manifesto.version;
const LINHA_HISTORICO = 'Histórico completo das versões: CHANGELOG.md no repositório.';

// Arquivos com cabeçalho de versão próprio.
const VERSIONADOS = [
  'background.js', 'content.js', 'popup.js', 'popup.html', 'popup.css', 'inpage/app.js', 'inpage/i18n.js',
  ...fs.readdirSync(path.join(RAIZ, 'testes')).filter(n => /\.(js|mjs)$/.test(n)).map(n => `testes/${n}`),
  ...fs.readdirSync(path.join(RAIZ, 'testes', 'navegador')).filter(n => /\.(js|mjs)$/.test(n)).map(n => `testes/navegador/${n}`),
  ...fs.readdirSync(path.join(RAIZ, 'ferramentas')).filter(n => /\.(js|mjs)$/.test(n)).map(n => `ferramentas/${n}`),
  'eslint.config.mjs'
];

function versaoDoCabecalho(rel) {
  const inicio = ler(rel).split('\n').slice(0, 12).join('\n');
  const m = inicio.match(/Versão (\d+\.\d+\.\d+) \(\d{4}-\d{2}-\d{2}\)/);
  return m ? m[1] : null;
}

test('manifest, package.json e APP_VERSION têm a mesma versão', () => {
  assert.equal(pacote.version, VERSAO);
  assert.match(ler('inpage/app.js'), new RegExp(`const APP_VERSION = '${VERSAO.replace(/\./g, '\\.')}'`));
  assert.match(ler('popup.js'), new RegExp(`const APP_VERSION = '${VERSAO.replace(/\./g, '\\.')}'`));
});

test('a descrição vem dos idiomas (_locales) e respeita o limite de 132 caracteres', () => {
  assert.equal(manifesto.description, '__MSG_extDescription__');
  assert.equal(manifesto.default_locale, 'en');
  for (const pasta of ['en', 'pt', 'pt_BR', 'pt_PT']) {
    const mensagens = JSON.parse(ler(`_locales/${pasta}/messages.json`));
    assert.ok(mensagens.extDescription.message.length <= 132, `${pasta}: descrição longa demais`);
    assert.ok(mensagens.extName.message, `${pasta}: nome ausente`);
  }
});

test('todos os arquivos citados no manifesto existem', () => {
  const citados = [
    manifesto.background.service_worker,
    manifesto.action.default_popup,
    ...Object.values(manifesto.icons),
    ...manifesto.content_scripts.flatMap(c => c.js),
    ...manifesto.web_accessible_resources.flatMap(w => w.resources)
  ];
  for (const rel of citados) assert.ok(fs.existsSync(path.join(RAIZ, rel)), rel);
});

test('cada arquivo versionado tem cabeçalho com versão e linha do histórico', () => {
  for (const rel of VERSIONADOS) {
    assert.ok(versaoDoCabecalho(rel), `${rel}: cabeçalho de versão ausente`);
    assert.ok(ler(rel).includes(LINHA_HISTORICO), `${rel}: linha do histórico ausente`);
  }
});

test('o CHANGELOG tem linha na tabela e seção para cada arquivo versionado', () => {
  const changelog = ler('CHANGELOG.md');
  for (const rel of VERSIONADOS) {
    const versao = versaoDoCabecalho(rel);
    assert.ok(changelog.includes(`| \`${rel}\` | ${versao} |`), `${rel}: linha da tabela ausente ou com versão diferente`);
    assert.ok(changelog.includes(`### \`${rel}\``), `${rel}: seção ausente`);
    const secao = changelog.split(`### \`${rel}\``)[1].split('\n### ')[0];
    assert.ok(secao.includes(`**${versao}**`), `${rel}: a entrada mais recente da seção não é a ${versao}`);
  }
  assert.ok(changelog.includes(`## Extensão ${VERSAO}`), 'CHANGELOG sem a versão atual da extensão');
});

test('o README mostra a versão e a quantidade de testes atuais', () => {
  const readme = ler('README.md');
  assert.ok(readme.includes(`vers%C3%A3o-${VERSAO}`), 'badge de versão desatualizado');
  const total = fs.readdirSync(path.join(RAIZ, 'testes'))
    .filter(n => n.endsWith('.test.js'))
    .reduce((soma, n) => soma + (ler(`testes/${n}`).match(/^test\(/gm) || []).length, 0);
  assert.ok(readme.includes(`testes-${total}%20aprovados`), `badge de testes deveria indicar ${total}`);
});

test('todas as imagens locais citadas no README existem', () => {
  const readme = ler('README.md');
  const caminhos = new Set();
  for (const m of readme.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) caminhos.add(m[1]);
  for (const m of readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) caminhos.add(m[1]);
  const locais = [...caminhos].filter(c => !/^[a-z]+:/i.test(c));
  assert.ok(locais.includes('docs/branding/banner.png'), 'o README deveria exibir o banner');
  assert.ok(locais.includes('docs/capturas/popup-no-navegador.png'), 'o README deveria exibir o popup no navegador');
  for (const c of locais) assert.ok(fs.existsSync(path.join(RAIZ, c)), `imagem inexistente no README: ${c}`);
});

test('os créditos ficam somente na documentação e o endereço do repositório está correto', () => {
  assert.equal(manifesto.author, undefined, 'o manifesto não exibe autor');
  assert.equal(pacote.author, undefined, 'o package.json não exibe autor');
  for (const rel of [...VERSIONADOS.filter((r) => r !== 'testes/projeto.test.js'), 'manifest.json', '_locales/en/messages.json', '_locales/pt_BR/messages.json']) {
    assert.doesNotMatch(ler(rel), /Jstarzz|Ruda Gabriel/, `${rel}: créditos fora da documentação`);
  }
  assert.match(ler('README.md'), /Jstarzz/);
  assert.match(ler('README.md'), /Ruda Gabriel/);
  assert.match(ler('LICENSE'), /Jstarzz/);
  assert.match(ler('LICENSE'), /Ruda Gabriel/);
  assert.match(ler('popup.html'), /github\.com\/RudaGabriel\/WhatSave/);
  assert.equal(manifesto.homepage_url, 'https://github.com/RudaGabriel/WhatSave');
});

test('o manifesto do Chrome não usa background.scripts', () => {
  assert.equal(manifesto.background.service_worker, 'background.js');
  assert.equal(manifesto.background.scripts, undefined);
});

test('o pacote do Firefox é gerado com background.scripts', () => {
  const os = require('node:os');
  const { spawnSync } = require('node:child_process');
  const destino = fs.mkdtempSync(path.join(os.tmpdir(), 'savechat-firefox-'));
  try {
    const r = spawnSync(process.execPath, [path.join(RAIZ, 'ferramentas', 'gerar-firefox.mjs'), destino], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const gerado = JSON.parse(fs.readFileSync(path.join(destino, 'manifest.json'), 'utf8'));
    assert.deepEqual(gerado.background, { scripts: ['background.js'] });
    assert.equal(gerado.version, VERSAO);
    assert.ok(fs.existsSync(path.join(destino, 'inpage', 'app.js')));
  } finally {
    fs.rmSync(destino, { recursive: true, force: true });
  }
});

test('as bibliotecas têm versões fixas e o fflate está no manifesto', () => {
  for (const [nome, versao] of Object.entries({ ...pacote.dependencies, ...pacote.devDependencies })) {
    assert.match(versao, /^\d+\.\d+\.\d+$/, `${nome} deve ter versão exata`);
  }
  const recursos = manifesto.web_accessible_resources.flatMap(w => w.resources);
  assert.ok(recursos.includes('inpage/vendor/fflate.js'));
  assert.match(ler('popup.js'), /inpage\/vendor\/fflate\.js/);
});

test('as licenças das bibliotecas de terceiros acompanham os arquivos', () => {
  for (const rel of ['inpage/vendor/LICENSE-wa-js.txt', 'inpage/vendor/wppconnect-wa.js.LICENSE.txt', 'inpage/vendor/LICENSE-fflate.txt']) {
    assert.ok(fs.existsSync(path.join(RAIZ, rel)), rel);
  }
  assert.match(ler('inpage/vendor/fflate.js').slice(0, 200), /fflate v\d+\.\d+\.\d+ — MIT License/);
  assert.match(ler('inpage/vendor/wppconnect-wa-wrapped.js').slice(0, 200), /wa-js v\d+\.\d+\.\d+/);
});

test('os agentes e a skill de verificação existem, com as regras do projeto', () => {
  const frontmatter = (rel) => {
    const m = ler(rel).match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(m, `${rel}: frontmatter ausente`);
    const dados = {};
    for (const linha of m[1].split('\n')) {
      const i = linha.indexOf(':');
      if (i > 0) dados[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
    }
    return dados;
  };
  const executor = frontmatter('.claude/agents/executor.md');
  const revisor = frontmatter('.claude/agents/revisor.md');
  const skill = frontmatter('.claude/skills/verificar/SKILL.md');
  assert.equal(executor.name, 'executor');
  assert.equal(executor.effort, 'max');
  assert.equal(executor.tools, undefined, 'o executor não deve restringir as ferramentas');
  assert.equal(revisor.name, 'revisor');
  assert.equal(revisor.effort, 'max');
  assert.equal(revisor.tools, 'Read, Grep, Glob', 'o revisor deve ser somente leitura');
  assert.equal(skill.name, 'verificar');
  assert.ok(skill.description, 'a skill precisa de descrição');
});

test('nenhum nome de modelo aparece no CLAUDE.md nem nos arquivos de .claude/', () => {
  const arquivos = [
    'CLAUDE.md',
    '.claude/agents/executor.md',
    '.claude/agents/revisor.md',
    '.claude/skills/verificar/SKILL.md'
  ];
  for (const rel of arquivos) {
    assert.doesNotMatch(ler(rel), /\b(opus|sonnet|haiku)\b/i, rel);
  }
});
