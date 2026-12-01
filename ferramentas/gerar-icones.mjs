// WhatSave — ferramentas/gerar-icones.mjs
// Versão 1.6.0 (2026-12-01): gera os PNG da extensão (icons/) a partir dos desenhos em
// design/icone/, com o Chromium do Playwright. Os tamanhos 16 e 32 usam o desenho
// simplificado, com traços mais grossos.
// Autor original: Jstarzz. Edição, análise e manutenção: Ruda Gabriel.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Uso: npm run icones   (requer o Playwright instalado: npm install)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TAMANHOS = [16, 32, 48, 128, 256, 512];
const DESENHO_PEQUENO_ATE = 32;

// Rótulos das saídas: cada tamanho vira icons/<tamanho>.png.
export function desenhoPara(tamanho) {
  return tamanho <= DESENHO_PEQUENO_ATE ? 'icone-pequeno.svg' : 'icone.svg';
}

export async function gerarIcones() {
  const playwright = require('playwright');
  const navegador = await playwright.chromium.launch();
  try {
    const pagina = await navegador.newPage({ deviceScaleFactor: 1 });
    for (const tamanho of TAMANHOS) {
      const svg = readFileSync(join(RAIZ, 'design', 'icone', desenhoPara(tamanho)));
      const uri = `data:image/svg+xml;base64,${svg.toString('base64')}`;
      await pagina.setViewportSize({ width: tamanho, height: tamanho });
      await pagina.setContent(
        `<!doctype html><html><body style="margin:0;background:transparent">` +
        `<img src="${uri}" width="${tamanho}" height="${tamanho}" style="display:block"></body></html>`
      );
      await pagina.screenshot({
        path: join(RAIZ, 'icons', `${tamanho}.png`),
        omitBackground: true,
        clip: { x: 0, y: 0, width: tamanho, height: tamanho }
      });
      console.log(`icons/${tamanho}.png (${desenhoPara(tamanho)})`);
    }
  } finally {
    await navegador.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  gerarIcones().catch((erro) => {
    console.error(erro.message);
    process.exit(1);
  });
}
