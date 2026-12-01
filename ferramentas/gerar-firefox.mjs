// WhatSave — ferramentas/gerar-firefox.mjs
// Versão 1.6.0 (2026-12-01): gera a pasta da extensão para o Firefox (dist/firefox),
// com o manifesto ajustado por ferramentas/pacote.mjs.
// Autor original: Jstarzz. Edição, análise e manutenção: Ruda Gabriel.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// O manifest.json do repositório é o do Chrome (background.service_worker). O Firefox
// usa background.scripts e exige a declaração de coleta de dados. Este script copia a
// extensão para uma pasta própria, com o manifesto do Firefox.
//
// Uso: npm run firefox            (gera em dist/firefox)
//      node ferramentas/gerar-firefox.mjs <pasta-de-saida>
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { manifestoFirefox } from './pacote.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destino = resolve(process.argv[2] || join(raiz, 'dist', 'firefox'));

// Proteção: nunca usar a raiz do projeto, uma pasta acima dela ou uma pasta do projeto
// que não esteja dentro de dist/ (onde ficam os arquivos gerados, ignorados pelo git).
const dentro = (caminho, pasta) => caminho.startsWith(pasta + '/') || caminho.startsWith(pasta + '\\');
const pastaDeSaida = join(raiz, 'dist');
const dentroDoProjeto = destino === raiz || dentro(destino, raiz);
const invalido = dentro(raiz, destino) || (dentroDoProjeto && !dentro(destino, pastaDeSaida));
if (invalido) {
  console.error(`Pasta de saída inválida: ${destino}`);
  process.exit(1);
}

const ITENS = ['background.js', 'content.js', 'popup.html', 'popup.js', 'popup.css', 'LICENSE', 'assets', 'icons', 'inpage', '_locales'];

const manifesto = JSON.parse(readFileSync(join(raiz, 'manifest.json'), 'utf8'));

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
for (const item of ITENS) {
  const origem = join(raiz, item);
  if (!existsSync(origem)) {
    console.error(`Arquivo ausente: ${item}`);
    process.exit(1);
  }
  cpSync(origem, join(destino, item), { recursive: true });
}
writeFileSync(join(destino, 'manifest.json'), JSON.stringify(manifestoFirefox(manifesto), null, 2) + '\n', 'utf8');
console.log(`Pacote do Firefox gerado em: ${destino}`);
