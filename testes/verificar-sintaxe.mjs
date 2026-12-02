// SaveChat — testes/verificar-sintaxe.mjs
// Versão 1.7.0 (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor
// (os créditos ficam somente na documentação).
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Executa "node --check" em cada script da extensão (a biblioteca de terceiros
// em inpage/vendor não é verificada, pois é distribuída já compilada).
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const scripts = ['background.js', 'content.js', 'popup.js', 'inpage/app.js', 'inpage/i18n.js'];
let falhas = 0;
for (const s of scripts) {
  const r = spawnSync(process.execPath, ['--check', join(raiz, s)], { stdio: 'inherit' });
  if (r.status !== 0) falhas++;
  else console.log(`Sintaxe correta: ${s}`);
}
process.exit(falhas ? 1 : 0);
