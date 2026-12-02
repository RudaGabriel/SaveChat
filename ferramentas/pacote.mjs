// SaveChat — ferramentas/pacote.mjs
// Versão 1.7.0 (2026-12-02): nomeDoProduto(versao): SaveChat a partir da 1.7.0 e WhatSave nas
// versões anteriores; cabeçalho sem linha de autor.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Usado pelo gerador de pacotes, pelo gerador do Firefox e pelo workflow de releases.
// Não contém nenhum arquivo de desenvolvimento (testes, documentação, ferramentas).

import path from 'node:path';

// Arquivos da raiz que a extensão precisa para rodar.
export const ARQUIVOS_NA_RAIZ = Object.freeze([
  'manifest.json', 'background.js', 'content.js', 'popup.html', 'popup.css', 'popup.js', 'LICENSE'
]);

// Pastas inteiras necessárias: ícones, logotipo, scripts da página (com as bibliotecas
// de terceiros e suas licenças) e textos do idioma.
export const PASTAS_DE_INSTALACAO = Object.freeze(['icons/', 'assets/', 'inpage/', '_locales/']);

// Arquivos que todo pacote precisa ter, por versão. A partir da 1.6.0 a extensão traz os
// textos de idioma (inpage/i18n.js e _locales), o logotipo e a licença. As versões
// anteriores não têm esses arquivos, por isso não podem ser recusadas por causa deles.
const OBRIGATORIOS_BASE = Object.freeze([
  'manifest.json', 'background.js', 'content.js', 'popup.html', 'popup.js', 'popup.css',
  'inpage/app.js', 'inpage/vendor/wppconnect-wa-wrapped.js', 'icons/16.png', 'icons/128.png'
]);
const OBRIGATORIOS_DESDE = Object.freeze([
  Object.freeze({
    versao: '1.6.0',
    arquivos: Object.freeze([
      'LICENSE', 'assets/logo.svg', 'inpage/i18n.js',
      '_locales/en/messages.json', '_locales/pt/messages.json', '_locales/pt_BR/messages.json'
    ])
  })
]);

// Lista de arquivos obrigatórios de uma versão. Sem versão, vale a lista mais recente.
export function arquivosObrigatorios(versao = null) {
  const extras = OBRIGATORIOS_DESDE
    .filter((regra) => versao === null || compararVersoes(versao, regra.versao) >= 0)
    .flatMap((regra) => regra.arquivos);
  return [...OBRIGATORIOS_BASE, ...extras];
}

// Pacote do Firefox: gerado a partir da versão em que o manifesto foi validado.
export const FIREFOX_DESDE = Object.freeze([1, 5, 0]);

// Mantém apenas os caminhos de instalação, em ordem alfabética.
export function listarArquivosDeInstalacao(caminhos) {
  const aceitos = (caminhos || []).map((c) => String(c).replace(/\\/g, '/')).filter((c) => (
    ARQUIVOS_NA_RAIZ.includes(c) || PASTAS_DE_INSTALACAO.some((pasta) => c.startsWith(pasta))
  ));
  return [...new Set(aceitos)].sort();
}

// Compara versões no formato X.Y.Z. Retorna -1, 0 ou 1.
export function compararVersoes(a, b) {
  const pa = String(a).split('.').map((n) => Number(n) || 0);
  const pb = String(b).split('.').map((n) => Number(n) || 0);
  for (let i = 0; i < 3; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

// Nome do produto nos pacotes e nas releases: a extensão passou a se chamar SaveChat na
// versão 1.7.0; as versões anteriores mantêm o nome WhatSave, com que foram publicadas.
export const NOME_DO_PRODUTO = 'SaveChat';
export const NOME_ANTERIOR = 'WhatSave';
const NOME_NOVO_DESDE = '1.7.0';

export function nomeDoProduto(versao) {
  return compararVersoes(versao, NOME_NOVO_DESDE) >= 0 ? NOME_DO_PRODUTO : NOME_ANTERIOR;
}

export function versaoComFirefox(versao) {
  return compararVersoes(versao, FIREFOX_DESDE.join('.')) >= 0;
}

// Manifesto do Firefox: o Firefox usa background.scripts (o Chrome usa service_worker),
// exige a declaração de coleta de dados e a versão mínima em que o manifesto é válido.
export function manifestoFirefox(manifesto) {
  const servico = manifesto?.background?.service_worker;
  if (!servico) throw new Error('O manifesto não define background.service_worker.');
  const bss = manifesto.browser_specific_settings || {};
  return {
    ...manifesto,
    background: { scripts: [servico] },
    browser_specific_settings: {
      ...bss,
      gecko: {
        ...(bss.gecko || {}),
        // data_collection_permissions é reconhecido a partir do Firefox 140 (Android: 142).
        strict_min_version: '140.0',
        data_collection_permissions: { required: ['none'] }
      },
      gecko_android: { strict_min_version: '142.0' }
    }
  };
}

// Verifica se a lista de arquivos tem tudo o que a versão pedida exige.
export function faltandoArquivos(caminhos, versao = null) {
  const conjunto = new Set((caminhos || []).map((c) => String(c).replace(/\\/g, '/')));
  return arquivosObrigatorios(versao).filter((arquivo) => !conjunto.has(arquivo));
}

// Decide se a pasta de saída do pacote do Firefox pode ser apagada e recriada. Não toca no
// disco: recebe os fatos e o módulo de caminhos (posix ou win32). Recusa a raiz do disco, o
// projeto e as pastas que o contêm; quando o chamador detecta, por inode, que a pasta é o
// projeto ou uma pasta que o contém (link, junção ou outro nome), também recusa. Dentro do
// projeto, só dist/; fora dele, só pasta vazia, inexistente ou saída anterior deste pacote.
export function avaliarPastaDeSaida({
  destino, raiz, saidaPadrao, existe = false, ehPasta = true, vazia = false,
  saidaAnterior = false, mesmoQueProjetoOuAncestral = false, caminho = path
}) {
  const dentro = (filho, pai) => {
    const relativo = caminho.relative(pai, filho);
    return relativo !== '' && relativo !== '..' && !relativo.startsWith('..' + caminho.sep) && !caminho.isAbsolute(relativo);
  };
  if (existe && !ehPasta) return { ok: false, motivo: 'o caminho é um arquivo' };
  if (mesmoQueProjetoOuAncestral) return { ok: false, motivo: 'a pasta é o projeto ou uma pasta que o contém' };
  if (caminho.relative(destino, raiz) === '' || dentro(raiz, destino)) {
    return { ok: false, motivo: 'a pasta contém o projeto' };
  }
  if (dentro(destino, raiz)) {
    return dentro(destino, saidaPadrao) ? { ok: true } : { ok: false, motivo: 'dentro do projeto, só é permitido dentro de dist/' };
  }
  if (!existe || vazia || saidaAnterior) return { ok: true };
  return { ok: false, motivo: 'a pasta não está vazia e não é uma saída anterior deste pacote' };
}

// Diz se um manifesto é de uma saída deste pacote do Firefox: tem background.scripts (e não
// service_worker, que é o do Chrome), o mesmo id e nenhum arquivo do projeto (package.json ou
// .git). O manifesto de origem tem o mesmo id, por isso o id, isoladamente, não basta.
export function ehSaidaDoPacoteFirefox({ manifestoDestino, idEsperado, temPackageJson = false, temGit = false }) {
  if (!manifestoDestino || typeof manifestoDestino !== 'object' || !idEsperado) return false;
  const background = manifestoDestino.background || {};
  if (!Array.isArray(background.scripts) || background.service_worker) return false;
  if (manifestoDestino.browser_specific_settings?.gecko?.id !== idEsperado) return false;
  return !temPackageJson && !temGit;
}
