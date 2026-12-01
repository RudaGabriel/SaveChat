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
import { avaliarPastaDeSaida, ehSaidaDoPacoteFirefox, manifestoFirefox } from './pacote.mjs';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destino = resolve(process.argv[2] || join(raiz, 'dist', 'firefox'));
const manifesto = JSON.parse(readFileSync(join(raiz, 'manifest.json'), 'utf8'));

// Fatos sobre a pasta de saída. A decisão de apagar e recriar fica em avaliarPastaDeSaida
// (pacote.mjs). Caminho e nome não bastam: um link simbólico, uma junção ou outro nome para o
// projeto aponta para o mesmo diretório, por isso também é comparado o inode (dev e ino) da
// pasta de saída com o da raiz e o de cada pasta acima dela.
const idDoFirefox = (m) => m?.browser_specific_settings?.gecko?.id || null;
const existe = existsSync(destino);
const ehPasta = existe && statSync(destino).isDirectory();
const vazia = ehPasta && readdirSync(destino).length === 0;

const lerManifesto = (caminho) => {
  try {
    return JSON.parse(readFileSync(caminho, 'utf8'));
  } catch (_) {
    return null;
  }
};

let saidaAnterior = false;
if (ehPasta && existsSync(join(destino, 'manifest.json'))) {
  saidaAnterior = ehSaidaDoPacoteFirefox({
    manifestoDestino: lerManifesto(join(destino, 'manifest.json')),
    idEsperado: idDoFirefox(manifesto),
    temPackageJson: existsSync(join(destino, 'package.json')),
    temGit: existsSync(join(destino, '.git'))
  });
}

// Verdadeiro quando a pasta de saída é, pelo inode, o projeto ou uma pasta que o contém.
// Na dúvida (uma pasta acima do projeto não pode ser lida), recusa.
function ehOProjetoOuAncestral() {
  if (!existe) return false;
  try {
    const alvo = statSync(destino);
    if (!alvo.ino) return false; // alguns sistemas de arquivos não informam o inode
    let atual = raiz;
    for (;;) {
      const s = statSync(atual);
      if (s.dev === alvo.dev && s.ino === alvo.ino) return true;
      const pai = dirname(atual);
      if (pai === atual) return false;
      atual = pai;
    }
  } catch (_) {
    return true;
  }
}

const avaliacao = avaliarPastaDeSaida({
  destino,
  raiz,
  saidaPadrao: join(raiz, 'dist'),
  existe,
  ehPasta,
  vazia,
  saidaAnterior,
  mesmoQueProjetoOuAncestral: ehOProjetoOuAncestral()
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
