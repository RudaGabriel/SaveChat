// WhatSave — ferramentas/publicar-releases.mjs
// Versão 1.6.0 (2026-12-01): publica as releases que ainda não existem, com os pacotes
// de instalação e as notas do CHANGELOG de cada versão. Usado pelo workflow
// .github/workflows/release.yml, que roda no GitHub Actions.
// Autor original: Jstarzz. Edição, análise e manutenção: Ruda Gabriel.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Modos:
//   atual     publica a versão do manifest.json (commit atual), se ainda não existir.
//   historico publica as versões de .github/historico-versoes.json que faltarem.
// Opções: --repositorio <dono/repo> (padrão: GITHUB_REPOSITORY) e --simular (não cria
// releases; só monta os pacotes e mostra o que seria publicado).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { montarPacotes } from './gerar-pacote.mjs';
import { extrairSecaoChangelog, montarNotasDaRelease } from './notas-da-versao.mjs';
import { compararVersoes } from './pacote.mjs';

const RAIZ_PROJETO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ARQUIVO_HISTORICO = join(RAIZ_PROJETO, '.github', 'historico-versoes.json');

// Decide quais versões publicar. Releases que já existem nunca são recriadas.
export function planejarPublicacoes({ modo, versaoAtual, commitAtual, historico = {}, existentes = [] }) {
  const publicadas = new Set(existentes);
  if (modo === 'atual') {
    return publicadas.has(versaoAtual) ? [] : [{ versao: versaoAtual, commit: commitAtual, ultima: true }];
  }
  if (modo === 'historico') {
    return Object.entries(historico)
      .sort(([a], [b]) => compararVersoes(a, b))
      .filter(([versao]) => !publicadas.has(versao))
      .map(([versao, commit]) => ({ versao, commit, ultima: false }));
  }
  throw new Error(`Modo desconhecido: ${modo}`);
}

function git(args, opcoes = {}) {
  return execFileSync('git', args, { cwd: RAIZ_PROJETO, maxBuffer: 512 * 1024 * 1024, encoding: 'utf8', ...opcoes });
}

function gh(args, opcoes = {}) {
  return execFileSync('gh', args, { cwd: RAIZ_PROJETO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opcoes });
}

// Versões que já têm release no repositório (tags no formato vX.Y.Z).
export function listarVersoesPublicadas(repositorio) {
  const saida = gh(['api', '--paginate', `repos/${repositorio}/releases`, '--jq', '.[].tag_name']);
  return saida.split('\n').map((tag) => tag.trim()).filter(Boolean).map((tag) => tag.replace(/^v/, ''));
}

// Extrai a árvore do commit numa pasta temporária, sem depender do checkout atual.
// Se a extração falhar, a pasta criada é removida antes de o erro subir.
function extrairCommit(commit) {
  const pasta = mkdtempSync(join(tmpdir(), 'whatsave-release-'));
  try {
    const tar = execFileSync('git', ['archive', commit], { cwd: RAIZ_PROJETO, maxBuffer: 512 * 1024 * 1024 });
    execFileSync('tar', ['-x', '-f', '-', '-C', pasta], { input: tar });
    return pasta;
  } catch (erro) {
    rmSync(pasta, { recursive: true, force: true });
    throw erro;
  }
}

// Monta os pacotes e as notas de uma versão e, se não for simulação, cria a release.
// As pastas temporárias são removidas ao final, mesmo quando algo falha.
export function publicarVersao({ versao, commit, ultima, repositorio, changelog, simular = false }) {
  const temporarios = [];
  try {
    const pasta = extrairCommit(commit);
    temporarios.push(pasta);
    const manifesto = JSON.parse(readFileSync(join(pasta, 'manifest.json'), 'utf8'));
    if (manifesto.version !== versao) {
      throw new Error(`O commit ${commit} tem a versão ${manifesto.version}, e não ${versao}.`);
    }
    const secao = extrairSecaoChangelog(readFileSync(changelog, 'utf8'), versao);
    if (!secao) throw new Error(`O CHANGELOG não tem a seção "## Extensão ${versao}".`);

    const saida = mkdtempSync(join(tmpdir(), `whatsave-pacotes-${versao}-`));
    temporarios.push(saida);
    const { pacotes } = montarPacotes({ origem: pasta, saida, versao });
    const notas = join(saida, 'NOTAS.md');
    writeFileSync(notas, montarNotasDaRelease({ secao, versao }), 'utf8');

    const nomes = pacotes.map((p) => p.nome);
    if (simular) return { versao, pacotes: nomes, comando: null };

    const argumentos = [
      'release', 'create', `v${versao}`,
      '--repo', repositorio,
      '--target', commit,
      '--title', `WhatSave ${versao}`,
      '--notes-file', notas,
      `--latest=${ultima ? 'true' : 'false'}`,
      ...pacotes.map((p) => p.caminho)
    ];
    gh(argumentos, { stdio: 'inherit' });
    return { versao, pacotes: nomes, comando: 'gh' };
  } finally {
    for (const pasta of temporarios) rmSync(pasta, { recursive: true, force: true });
  }
}

// Lê as opções da linha de comando. Uma opção que pede valor não aceita outra opção no
// lugar do valor (por exemplo, "--existentes --simular" não pode desligar a simulação).
export function lerOpcoes(argv) {
  const opcoes = {
    modo: 'atual',
    repositorio: process.env.GITHUB_REPOSITORY || '',
    simular: false,
    existentes: null
  };
  const valorDe = (i, nome) => {
    const valor = argv[i + 1];
    if (valor === undefined || valor.startsWith('--')) throw new Error(`Informe um valor para ${nome}.`);
    return valor;
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--modo') { opcoes.modo = valorDe(i, '--modo'); i++; }
    else if (argv[i] === '--repositorio') { opcoes.repositorio = valorDe(i, '--repositorio'); i++; }
    else if (argv[i] === '--simular') opcoes.simular = true;
    else if (argv[i] === '--existentes') {
      opcoes.existentes = valorDe(i, '--existentes').split(',').map((v) => v.trim()).filter(Boolean);
      i++;
    } else {
      throw new Error(`Opção desconhecida: ${argv[i]}.`);
    }
  }
  return opcoes;
}

export function executarPublicacao(argv = process.argv.slice(2)) {
  const opcoes = lerOpcoes(argv);
  if (!opcoes.repositorio) throw new Error('Informe --repositorio <dono/repo> ou defina GITHUB_REPOSITORY.');
  const manifesto = JSON.parse(readFileSync(join(RAIZ_PROJETO, 'manifest.json'), 'utf8'));
  const commitAtual = git(['rev-parse', 'HEAD']).trim();
  const historico = opcoes.modo === 'historico' ? JSON.parse(readFileSync(ARQUIVO_HISTORICO, 'utf8')) : {};
  const existentes = opcoes.existentes ?? listarVersoesPublicadas(opcoes.repositorio);
  const plano = planejarPublicacoes({
    modo: opcoes.modo, versaoAtual: manifesto.version, commitAtual, historico, existentes
  });

  if (!plano.length) {
    console.log('Nenhuma release nova para publicar.');
    return 0;
  }
  let falhas = 0;
  for (const item of plano) {
    try {
      const resultado = publicarVersao({
        ...item,
        repositorio: opcoes.repositorio,
        changelog: join(RAIZ_PROJETO, 'CHANGELOG.md'),
        simular: opcoes.simular
      });
      const acao = opcoes.simular ? 'Simulada' : 'Publicada';
      console.log(`${acao}: v${resultado.versao} (${resultado.pacotes.join(', ')})`);
    } catch (erro) {
      falhas++;
      console.error(`Falhou: v${item.versao}: ${erro.message}`);
    }
  }
  return falhas ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = executarPublicacao();
}
