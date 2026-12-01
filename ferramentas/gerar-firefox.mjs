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
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { avaliarPastaDeSaida, manifestoFirefox } from './pacote.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destino = resolve(process.argv[2] || join(raiz, 'dist', 'firefox'));
const manifesto = JSON.parse(readFileSync(join(raiz, 'manifest.json'), 'utf8'));

// Fatos sobre a pasta de saída. A decisão de apagar e recriar fica em avaliarPastaDeSaida
// (pacote.mjs), que protege a raiz do disco, o projeto e pastas que não são saídas deste pacote.
const idDoFirefox = (m) => m?.browser_specific_settings?.gecko?.id || null;
const existe = existsSync(destino);
const ehPasta = existe && statSync(destino).isDirectory();
const vazia = ehPasta && readdirSync(destino).length === 0;
let saidaAnterior = false;
if (ehPasta && idDoFirefox(manifesto) && existsSync(join(destino, 'manifest.json'))) {
  try {
    saidaAnterior = idDoFirefox(JSON.parse(readFileSync(join(destino, 'manifest.json'), 'utf8'))) === idDoFirefox(manifesto);
  } catch (_) {
    saidaAnterior = false;
  }
}
const avaliacao = avaliarPastaDeSaida({
  destino, raiz, saidaPadrao: join(raiz, 'dist'), existe, ehPasta, vazia, saidaAnterior
});
if (!avaliacao.ok) {
  console.error(`Pasta de saída recusada (${avaliacao.motivo}): ${destino}`);
  process.exit(1);
}

const ITENS = ['background.js', 'content.js', 'popup.html', 'popup.js', 'popup.css', 'LICENSE', 'assets', 'icons', 'inpage', '_locales'];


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
