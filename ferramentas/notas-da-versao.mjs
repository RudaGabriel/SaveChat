// SaveChat — ferramentas/notas-da-versao.mjs
// Versão 1.7.0 (2026-12-02): instruções de instalação com o nome do pacote conforme a versão
// (SaveChat a partir da 1.7.0); cabeçalho sem linha de autor.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Uso: node ferramentas/notas-da-versao.mjs <versao> [--changelog <arquivo>] [--saida <arquivo>]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { nomeDoProduto, versaoComFirefox } from './pacote.mjs';

const RAIZ_PROJETO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Devolve a seção "## Extensão <versão> ..." do CHANGELOG (sem a seção seguinte),
// ou null quando a versão não tem entrada.
export function extrairSecaoChangelog(texto, versao) {
  const cabecalho = `## Extensão ${versao}`;
  const linhas = String(texto).split('\n');
  const inicio = linhas.findIndex((linha) => linha === cabecalho
    || (linha.startsWith(`${cabecalho} `)));
  if (inicio < 0) return null;
  let fim = linhas.length;
  for (let i = inicio + 1; i < linhas.length; i++) {
    if (linhas[i].startsWith('## ')) {
      fim = i;
      break;
    }
  }
  return linhas.slice(inicio, fim).join('\n').trimEnd() + '\n';
}

// Texto da release: a seção do CHANGELOG da versão, instruções de instalação e o
// link para o histórico completo.
export function montarNotasDaRelease({ secao, versao }) {
  const nome = nomeDoProduto(versao);
  const linhas = [
    secao.trimEnd(),
    '',
    '---',
    '',
    '### Como instalar',
    '',
    `1. Baixe \`${nome}-${versao}.zip\` nesta página e extraia a pasta.`,
    '2. No Chrome ou no Edge, abra `chrome://extensions` (ou `edge://extensions`), ative o **Modo do desenvolvedor** e clique em **Carregar sem compactação**.',
    '3. Selecione a pasta extraída.'
  ];
  if (versaoComFirefox(versao)) {
    linhas.push(
      '',
      `Para testar no Firefox 140 ou superior (computador), baixe \`${nome}-${versao}-firefox.zip\`, extraia-o e carregue o \`manifest.json\` em \`about:debugging\` como extensão temporária. Ela é removida ao fechar o navegador.`
    );
  }
  linhas.push(
    '',
    'Histórico completo das versões: [CHANGELOG.md](https://github.com/RudaGabriel/WhatSave/blob/main/CHANGELOG.md).'
  );
  return linhas.join('\n') + '\n';
}

function lerOpcoes(argv) {
  const opcoes = { versao: argv[0] };
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--changelog') opcoes.changelog = argv[++i];
    else if (argv[i] === '--saida') opcoes.saida = argv[++i];
  }
  return opcoes;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const opcoes = lerOpcoes(process.argv.slice(2));
  if (!opcoes.versao) {
    console.error('Uso: node ferramentas/notas-da-versao.mjs <versao> [--changelog <arquivo>] [--saida <arquivo>]');
    process.exit(2);
  }
  const caminhoChangelog = opcoes.changelog || join(RAIZ_PROJETO, 'CHANGELOG.md');
  const secao = extrairSecaoChangelog(readFileSync(caminhoChangelog, 'utf8'), opcoes.versao);
  if (!secao) {
    console.error(`O CHANGELOG não tem a seção "## Extensão ${opcoes.versao}".`);
    process.exit(1);
  }
  const notas = montarNotasDaRelease({ secao, versao: opcoes.versao });
  if (opcoes.saida) writeFileSync(opcoes.saida, notas, 'utf8');
  else process.stdout.write(notas);
}
