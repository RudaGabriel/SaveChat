// SaveChat — ferramentas/gerar-pacote.mjs
// Versão 1.7.0 (2026-12-02): pacotes SaveChat-<versão>.zip (versões anteriores à 1.7.0 mantêm
// WhatSave-<versão>.zip); cabeçalho sem linha de autor.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Uso: npm run pacote -- [--origem <pasta>] [--saida <pasta>] [--versao <X.Y.Z>]
// Sem --origem, usa a própria raiz do projeto; sem --saida, usa dist/pacotes.
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { zipSync } from 'fflate';
import {
  faltandoArquivos, listarArquivosDeInstalacao, manifestoFirefox, versaoComFirefox, nomeDoProduto
} from './pacote.mjs';

const RAIZ_PROJETO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Imagens já são comprimidas: entram no ZIP sem nova compressão.
const JA_COMPRIMIDO = /\.(png|jpe?g|gif|webp|zip)$/i;

function listarRecursivo(origem) {
  const encontrados = [];
  const percorrer = (pasta) => {
    for (const nome of readdirSync(pasta)) {
      const completo = join(pasta, nome);
      if (statSync(completo).isDirectory()) percorrer(completo);
      else encontrados.push(relative(origem, completo).split(sep).join('/'));
    }
  };
  percorrer(origem);
  return encontrados;
}

function montarZip(origem, arquivos, manifestoSubstituto = null) {
  const entradas = {};
  for (const caminho of arquivos) {
    const dados = caminho === 'manifest.json' && manifestoSubstituto
      ? new TextEncoder().encode(`${JSON.stringify(manifestoSubstituto, null, 2)}\n`)
      : new Uint8Array(readFileSync(join(origem, caminho)));
    entradas[caminho] = [dados, { level: JA_COMPRIMIDO.test(caminho) ? 0 : 9 }];
  }
  return zipSync(entradas, { level: 9 });
}

// Monta os pacotes de uma pasta com a extensão. Retorna os arquivos gerados.
export function montarPacotes({ origem, saida, versao = null }) {
  const raiz = resolve(origem);
  const manifesto = JSON.parse(readFileSync(join(raiz, 'manifest.json'), 'utf8'));
  if (versao && manifesto.version !== versao) {
    throw new Error(`A versão do manifesto (${manifesto.version}) não é ${versao}.`);
  }
  const alvo = manifesto.version;
  const arquivos = listarArquivosDeInstalacao(listarRecursivo(raiz));
  const faltam = faltandoArquivos(arquivos, alvo);
  if (faltam.length) throw new Error(`Arquivos obrigatórios ausentes: ${faltam.join(', ')}`);

  mkdirSync(saida, { recursive: true });
  const gerados = [];
  const chrome = join(saida, `${nomeDoProduto(alvo)}-${alvo}.zip`);
  writeFileSync(chrome, montarZip(raiz, arquivos));
  gerados.push({ nome: `${nomeDoProduto(alvo)}-${alvo}.zip`, caminho: chrome, arquivos: arquivos.length });

  if (versaoComFirefox(alvo)) {
    const firefox = join(saida, `${nomeDoProduto(alvo)}-${alvo}-firefox.zip`);
    writeFileSync(firefox, montarZip(raiz, arquivos, manifestoFirefox(manifesto)));
    gerados.push({ nome: `${nomeDoProduto(alvo)}-${alvo}-firefox.zip`, caminho: firefox, arquivos: arquivos.length });
  }
  return { versao: alvo, pacotes: gerados };
}

function lerOpcoes(argv) {
  const opcoes = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--origem') opcoes.origem = argv[++i];
    else if (argv[i] === '--saida') opcoes.saida = argv[++i];
    else if (argv[i] === '--versao') opcoes.versao = argv[++i];
  }
  return opcoes;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opcoes = lerOpcoes(process.argv.slice(2));
  const resultado = montarPacotes({
    origem: opcoes.origem || RAIZ_PROJETO,
    saida: opcoes.saida || join(RAIZ_PROJETO, 'dist', 'pacotes'),
    versao: opcoes.versao || null
  });
  for (const p of resultado.pacotes) {
    console.log(`${p.nome} (${p.arquivos} arquivos) -> ${p.caminho}`);
  }
}
