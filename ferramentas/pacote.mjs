// WhatSave — ferramentas/pacote.mjs
// Versão 1.6.0 (2026-12-01): regras compartilhadas dos pacotes de instalação (quais
// arquivos entram e como o manifesto muda para o Firefox).
// Autor original: Jstarzz. Edição, análise e manutenção: Ruda Gabriel.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Usado pelo gerador de pacotes, pelo gerador do Firefox e pelo workflow de releases.
// Não contém nenhum arquivo de desenvolvimento (testes, documentação, ferramentas).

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
