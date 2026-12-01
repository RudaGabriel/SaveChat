<p align="center">
  <img src="icons/128.png" width="112" height="112" alt="Ícone do WhatSave: balão de conversa com seta de download" />
</p>

<h1 align="center">WhatSave</h1>

<p align="center">
  <strong>Exportação em massa de mídias, legendas e links do WhatsApp Web, na ordem da conversa.</strong><br />
  Extensão de navegador gratuita e de código aberto. Tudo acontece no seu computador.
</p>

<p align="center">
  <a href="https://github.com/RudaGabriel/WhatSave/releases/latest"><strong>Baixar a versão mais recente</strong></a>
  ·
  <a href="#instalação">Instalação</a>
  ·
  <a href="#guia-de-uso">Guia de uso</a>
  ·
  <a href="#solução-de-problemas">Solução de problemas</a>
  ·
  <a href="CHANGELOG.md">Histórico de versões</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/vers%C3%A3o-1.6.4-e8a33d" alt="Versão 1.6.4" />
  <img src="https://img.shields.io/badge/testes-144%20aprovados-2ea043" alt="144 testes aprovados" />
  <img src="https://github.com/RudaGabriel/WhatSave/actions/workflows/release.yml/badge.svg" alt="Releases" />
  <img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT" />
  <br />
  <img src="https://img.shields.io/badge/Manifest-V3-4285F4" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Chrome-compat%C3%ADvel-4285F4?logo=googlechrome&logoColor=white" alt="Chrome" />
  <img src="https://img.shields.io/badge/Edge-compat%C3%ADvel-0078D7?logo=microsoftedge&logoColor=white" alt="Edge" />
  <img src="https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white" alt="Firefox 140 ou superior" />
  <br />
  <img src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript ES2022" />
  <img src="https://img.shields.io/badge/Node.js-18%2B%20(testes)-339933?logo=nodedotjs&logoColor=white" alt="Node.js 18 ou superior" />
  <img src="https://img.shields.io/badge/GitHub%20Actions-releases-2088FF?logo=githubactions&logoColor=white" alt="GitHub Actions" />
  <img src="https://img.shields.io/badge/wa--js-4.8.0-555555" alt="wa-js 4.8.0" />
  <img src="https://img.shields.io/badge/fflate-0.8.3-6E4AFF" alt="fflate 0.8.3" />
  <img src="https://img.shields.io/badge/ESLint-9.39.5-4B32C3?logo=eslint&logoColor=white" alt="ESLint 9.39.5" />
  <img src="https://img.shields.io/badge/Playwright-1.63.0-2EAD33?logo=playwright&logoColor=white" alt="Playwright 1.63.0" />
  <img src="https://img.shields.io/badge/c8-12.0.0-F7B93E" alt="c8 12.0.0" />
  <img src="https://img.shields.io/badge/web--ext-10.8.0-FF7139?logo=firefoxbrowser&logoColor=white" alt="web-ext 10.8.0" />
</p>

---

## Sumário

- [Visão geral](#visão-geral)
- [Capturas de tela](#capturas-de-tela)
- [Recursos](#recursos)
- [Privacidade e segurança](#privacidade-e-segurança)
- [Compatibilidade](#compatibilidade)
- [Instalação](#instalação)
- [Guia de uso](#guia-de-uso)
- [Opções de exportação](#opções-de-exportação)
- [Resultado da exportação](#resultado-da-exportação)
- [Idioma](#idioma)
- [Como funciona](#como-funciona)
- [Tecnologias e bibliotecas](#tecnologias-e-bibliotecas)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Desenvolvimento e testes](#desenvolvimento-e-testes)
- [Versões e releases](#versões-e-releases)
- [Solução de problemas](#solução-de-problemas)
- [Limitações conhecidas](#limitações-conhecidas)
- [Créditos e licença](#créditos-e-licença)

---

## Visão geral

O **WhatSave** salva, de uma só vez, as **imagens, vídeos, áudios, documentos,
legendas e links** de uma ou mais conversas do WhatsApp Web. Os arquivos são
numerados na **ordem cronológica da conversa** (0001, 0002…) e podem ser salvos
soltos, em pastas por data ou em um arquivo ZIP, com um índice em planilha (CSV)
para cada conversa.

É indicado para quem precisa arquivar comprovantes, fotos de pedidos, documentos
recebidos ou o histórico de atendimento de um número comercial, sem baixar
arquivo por arquivo.

## Capturas de tela

<table>
  <tr>
    <td align="center" width="34%"><img src="docs/capturas/popup-visao-geral.png" width="250" alt="Popup completo em português, com uma conversa selecionada e uma exportação em andamento" /><br /><sub>Popup completo (português)</sub></td>
    <td align="center" width="33%"><img src="docs/capturas/popup-en-US.png" width="250" alt="Popup em inglês, com a lista de conversas e as estatísticas" /><br /><sub>Interface em inglês</sub></td>
    <td align="center" width="33%"><img src="docs/capturas/popup-celular.png" width="250" alt="Popup na largura de um celular" /><br /><sub>Tela de celular</sub></td>
  </tr>
</table>

As capturas usam conversas de exemplo e são geradas pelo comando `npm run capturas`,
a partir do popup real.

## Recursos

| Recurso | Descrição |
|---|---|
| Exportação em massa | Várias conversas de uma vez, com filtro por nome e o botão **Selecionar visíveis**. |
| Ordem garantida | Os arquivos são numerados da mensagem mais antiga para a mais recente. |
| Qualidade original | Cada mídia é buscada novamente no WhatsApp, e não copiada de uma prévia reduzida. |
| Legendas reais | A legenda vem da própria mídia, de uma resposta direta a ela ou da mensagem imediatamente seguinte, nunca de mensagens sem relação. |
| Links | Cada mensagem com endereço da internet vira um arquivo `.txt`. |
| Índice CSV | Uma planilha por conversa, com número, arquivo, tipo, data, legenda e tamanho, pronta para o Excel. |
| Período | Datas De/Até ou atalhos de 7 dias, 30 dias e 12 meses. |
| Organização | Pastas por ano e mês (`AAAA/MM`), opcionais. |
| Filtros de volume | Tamanho mínimo e máximo e opção para pular arquivos duplicados. |
| ZIP eficiente | Textos e documentos comprimidos, mídias apenas armazenadas, data da mensagem em cada arquivo e divisão em partes para conversas grandes. |
| Histórico antigo | O botão **Carregar mais mensagens** busca mensagens anteriores, inclusive pedindo o histórico ao celular. |
| Bilíngue | Interface em português ou em inglês, conforme o idioma do navegador. |
| Sem limites | Gratuito, sem chave de licença e sem recursos bloqueados. |

## Privacidade e segurança

- **Nada sai do seu computador.** Não há servidor, telemetria nem análise de uso.
  Os arquivos vão direto para a pasta **Downloads**.
- **Somente leitura.** A extensão nunca envia, apaga, edita nem encaminha mensagens.
  Ela lê apenas o que o WhatsApp Web já carregou na sua própria sessão.
- **Abertura de conversas.** Para buscar o histórico antigo, o **Carregar mais mensagens**
  abre a conversa no WhatsApp Web, como você faria manualmente, e isso pode marcar as
  mensagens dela como lidas. A exportação e as estatísticas fazem antes uma checagem rápida
  (menos de 1 segundo) e só abrem a conversa se o WhatsApp Web ainda não a tiver carregado.
- **Você no controle.** Fechar o popup interrompe a exportação e o carregamento de mensagens,
  a menos que a opção **Manter atividades ao fechar o popup** esteja marcada.
- **Código aberto.** Todo o código pode ser auditado neste repositório; as bibliotecas de
  terceiros são os arquivos oficiais publicados, sem alterações.

A política completa está em [PRIVACY.md](PRIVACY.md).

## Compatibilidade

| Navegador | Situação | Pacote |
|---|---|---|
| Google Chrome (computador) | Compatível | `WhatSave-<versão>.zip` |
| Microsoft Edge (computador) | Compatível | `WhatSave-<versão>.zip` |
| Firefox para computador 140+ | Compatível, como extensão temporária | `WhatSave-<versão>-firefox.zip` |
| Firefox para Android | Não instalável pelo pacote (exige extensão assinada pela Mozilla) | — |

O popup se adapta a telas estreitas, e os testes automáticos o conferem no tamanho de
computador e de celular.

## Instalação

Os pacotes prontos ficam na página de
[Releases](https://github.com/RudaGabriel/WhatSave/releases/latest). Cada release traz
somente os arquivos necessários para instalar e as notas daquela versão.

### Chrome ou Edge

1. Baixe `WhatSave-<versão>.zip` e extraia a pasta.
2. Abra `chrome://extensions` (no Edge, `edge://extensions`).
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** (no Edge, pode aparecer como
   **Carregar desempacotada**) e selecione a pasta extraída.
5. Fixe o ícone do WhatSave na barra de extensões para acessá-lo com um clique.

### Firefox para computador (140 ou superior)

1. Baixe `WhatSave-<versão>-firefox.zip` e extraia a pasta.
2. Abra `about:debugging#/runtime/this-firefox`.
3. Clique em **Carregar extensão temporária** e selecione o `manifest.json` da pasta extraída.

A extensão temporária é removida ao fechar o Firefox e precisa ser carregada novamente
na próxima vez.

### Atualização

Baixe o pacote da versão nova, substitua a pasta extraída e clique em **Atualizar**
(ou no ícone de recarregar) em `chrome://extensions`. Se o WhatsApp Web já estiver
aberto, a extensão recarrega a aba automaticamente para usar a versão nova.

### A partir do código-fonte

Também é possível carregar a extensão diretamente da pasta do repositório. O pacote
do Firefox é gerado com `npm run firefox` (veja [Desenvolvimento e testes](#desenvolvimento-e-testes)).

## Guia de uso

### Exportar conversas

1. Abra o [WhatsApp Web](https://web.whatsapp.com) e entre na sua conta. Se ele não
   estiver aberto, a extensão abre uma aba nova; reabra a extensão quando a página
   terminar de carregar.
2. Clique no ícone do **WhatSave**.
3. Em **Conversas**, selecione uma ou mais conversas (Ctrl ou Shift para várias). Use o
   filtro para encontrar pelo nome, ou **Selecionar visíveis** para marcar todas as
   conversas exibidas pelo filtro. Se a lista estiver vazia, clique em **Atualizar lista**.

   <img src="docs/capturas/popup-conversas.png" width="380" alt="Lista de conversas com uma selecionada e as estatísticas da conversa" />
4. Escolha os **Tipos de item**: imagens, vídeos, áudios, documentos e links.
5. Se quiser, defina um **Período** (De/Até) ou use um atalho: **Últimos 7 dias**,
   **Últimos 30 dias** ou **Últimos 12 meses** (365 dias, contando hoje). Com os dois
   campos vazios, todas as datas entram.

   <img src="docs/capturas/popup-tipos-periodo.png" width="380" alt="Tipos de item e período, com os atalhos de 7 dias, 30 dias e 12 meses" />
6. Ajuste as [opções](#opções-de-exportação) e clique em **Exportar itens selecionados**.
7. Acompanhe o andamento na barra de progresso e no quadro **Atividade**.

   <img src="docs/capturas/popup-atividade.png" width="380" alt="Barra de progresso e registro de atividade durante uma exportação" />

Ao selecionar uma única conversa, o popup mostra as **estatísticas** dela, com o nome da
conversa ao lado do título: período carregado e quantidade de imagens, vídeos, áudios,
documentos e links.

### Exportar o histórico antigo

O WhatsApp Web mantém carregada apenas uma parte do histórico. Para incluir mensagens
mais antigas:

1. Selecione **somente** a conversa desejada.
2. Clique em **Carregar mais mensagens**. A cada clique, a extensão busca mensagens
   anteriores em até 5 rodadas e informa quantas vieram e a data da mais antiga.
3. Repita até chegar ao período desejado e então exporte.

Quando o WhatsApp precisa pedir o histórico ao celular, a extensão faz o pedido; o
celular deve estar ligado e conectado à internet. A extensão espera a conversa terminar
de abrir antes de buscar, para que o primeiro clique já traga mensagens; se a conversa já
estiver aberta na tela, a busca começa na hora.

## Opções de exportação

| Opção | O que faz |
|---|---|
| Salvar em ZIP | Junta tudo em um arquivo ZIP. Conversas grandes viram `_parte01`, `_parte02`… |
| Manter a ordem do chat | Salva um arquivo por vez, do mais antigo para o mais recente. |
| Manter o nome original | Acrescenta o nome original (por exemplo, de um PDF) ao nome final. |
| Data e hora no nome | Acrescenta a data da mensagem no formato escolhido. |
| Organizar em pastas por ano e mês | Separa os arquivos em pastas `AAAA/MM`, por exemplo `2026/09`. |
| Remetente no nome | Acrescenta quem enviou (por exemplo, `VENDEDOR A`). |
| Legenda no nome | Acrescenta a legenda recuperada ao nome. |
| Legenda por resposta direta | Usa como legenda a resposta de texto que cita exatamente aquela mídia. |
| Legenda pela mensagem seguinte | Usa somente a mensagem imediatamente seguinte: texto simples, do mesmo remetente e enviado em até 15 segundos. |
| Pular arquivos duplicados | Mantém somente a primeira cópia de cada mídia, por conversa, quando o WhatsApp informa a impressão digital do arquivo. |
| Tamanho mínimo (KB) e máximo (MB) | Salva somente as mídias dentro do intervalo. Campo vazio não aplica limite. Os valores são comparados em bytes. |
| Criar um índice CSV para cada conversa | Gera uma planilha com número, arquivo, tipo, data, legenda e tamanho. |
| Análise profunda | Lê mais mensagens antigas (mais lento). |
| Downloads simultâneos | Quantos arquivos são buscados ao mesmo tempo: 2, 4, 6 ou 8. |
| Manter atividades ao fechar o popup | Desmarcada (padrão), fechar o popup interrompe a exportação e o **Carregar mais mensagens**. Marcada, elas continuam com o popup fechado. Vale também para a atividade em andamento. |

As escolhas ficam salvas e voltam na próxima vez que o popup for aberto.

<p align="center">
  <img src="docs/capturas/popup-opcoes.png" width="380" alt="Seção de opções do popup, com ZIP, data no nome, pastas por data e índice CSV marcados" />
</p>

## Resultado da exportação

### Nomes dos arquivos

```
0001_<Conversa>[_<Remetente>][_<Data>][_<Legenda>][_<Nome original>].<extensão>
```

Exemplo: `0001_Celular do Caixa 1_2026-09-23_15-30-45_Pedido 12.jpg`

- O número sequencial fica sempre no início, para que o Explorador do Windows mostre
  os arquivos na ordem da conversa.
- Caracteres proibidos no Windows viram `_`, e nomes reservados (como `CON`) são evitados.
- Cada nome tem no máximo 200 bytes. Quando é longo demais, a parte do meio é encurtada;
  o número do item e a extensão são mantidos, e o corte nunca divide um caractere
  visível, como uma letra acentuada, um emoji ou uma bandeira.

Formatos de data: `AAAA-MM-DD_HH-mm-ss`, `AAAA-MM-DD`, `DD-MM-AAAA_HH-mm-ss`,
`DD-MM-AAAA`, `AAAAMMDD_HHmmss`, `AAAAMMDD` e `AAMMDD_HHmmss` (em inglês, `YYYY`).

### Onde os arquivos ficam

| Modo | Local |
|---|---|
| Arquivos soltos | `Downloads/WhatSave/<Conversa>/` (ou `.../<Conversa>/AAAA/MM/` com pastas por data). |
| ZIP | Raiz de `Downloads`, como `<Conversa>_WhatSave.zip` (ou `_parte01`, `_parte02`…). Cada parte tem até 1 GB; com pastas por data, os arquivos ficam em `AAAA/MM/` dentro do ZIP. |
| Índice CSV | `<Conversa>_indice.csv` na pasta da conversa; no ZIP, dentro da última parte. Abre no Excel com acentos corretos (UTF-8 com BOM); separador `;` em português e `,` em inglês. |
| Arquivos soltos acima de 40 MB | Raiz de `Downloads`, com o nome da conversa no início, porque a comunicação interna da extensão aceita no máximo 64 MB por mensagem. No ZIP, esse limite não se aplica. |

### Numeração e itens ignorados

- **Descartados antes do download** (tamanho informado pelo WhatsApp e duplicados): não
  recebem número, então não deixam lacunas.
- **Descartados depois do download** (tamanho que só se conhece ao baixar): o número
  fica reservado e aparece como lacuna, preservando a ordem real da conversa.

### Legendas

Uma mídia recebe legenda somente destas fontes, nesta ordem:

1. **Legenda própria:** o texto escrito junto com a mídia.
2. **Resposta direta:** uma mensagem de texto que cita exatamente aquela mídia.
3. **Mensagem imediatamente seguinte:** somente a próxima mensagem, se for texto simples,
   do mesmo remetente e enviada em até 15 segundos.

Se nenhuma condição for comprovada, a mídia fica sem legenda. Em documentos, o nome do
arquivo nunca é tratado como legenda.

### Links

Cada mensagem com endereço da internet vira um arquivo `.txt` (UTF-8) com todos os
endereços encontrados; o primeiro também aparece no nome do arquivo. Uma mídia cuja
legenda contém um link continua sendo exportada como mídia.

## Idioma

A extensão escolhe o idioma pela primeira preferência do navegador:

- **Português**, em qualquer variante (pt-BR, pt-PT etc.): interface em português do Brasil.
- **Qualquer outro idioma:** interface em inglês (en-US).

O nome e a descrição na lista de extensões seguem o mesmo idioma. A documentação, os
commits e os pull requests do repositório permanecem em português.

## Como funciona

```
 Popup (popup.js)          Content script (content.js)        Página do WhatsApp Web (inpage/app.js + wa-js)
 ───────────────           ───────────────────────────        ─────────────────────────────────────────────
 comando popup:cmd  ───▶   repassa para a página       ───▶   lê conversas e mensagens já carregadas,
                                                              recupera legendas, filtra, baixa as mídias
 barra e Atividade  ◀───   repassa respostas e logs    ◀───   confirma (inpage:ack), informa progresso
                                                              e envia cada arquivo pronto
                           Service worker (background.js) ◀── chrome.downloads salva em Downloads/WhatSave
```

- O popup injeta na aba do WhatsApp Web a biblioteca wa-js, o fflate, o dicionário de
  textos e o `inpage/app.js`. Se a aba tiver uma versão anterior do app, ela é recarregada.
- A página confirma cada exportação logo no início (`inpage:ack`). Sem confirmação em
  5 segundos após a entrega do comando, a barra de progresso fecha com um aviso; se a
  confirmação chegar depois, a barra volta a aparecer.
- Somente uma exportação roda por vez. Um segundo pedido recebe a resposta `ocupado: true`.
- Enquanto está aberto, o popup mantém uma conexão com o `content.js`. Quando o popup fecha, a conexão
  cai, o `content.js` avisa a página e ela interrompe as atividades iniciadas pelo popup, a menos que
  **Manter atividades ao fechar o popup** esteja marcado. Exportações iniciadas pelo console não são afetadas.

### Comandos internos (popup → página)

Todo comando traz o `idioma` da interface (`pt-BR` ou `en-US`).

| Comando | Dados enviados | Resposta |
|---|---|---|
| `listChats` | `idioma` | Lista de conversas (`id`, `name`). |
| `getStats` | `selectedChatId`, `idioma` | Período e quantidade de mídias e links carregados. |
| `loadMore` | `selectedChatId`, `idioma` | Busca mensagens mais antigas no WhatsApp Web. |
| `download` | `chatIds`, `types`, `dateFrom`, `dateTo`, `naming`, `pack`, `idioma` | Quantidade de itens exportados. |

Para uso técnico, o console da página também aceita `window.__WAMD_DIRECT_CMD(cmd, payload)`;
nesse caso, o popup também recebe o resultado.

## Tecnologias e bibliotecas

### Na extensão (vão para o navegador do usuário)

| Tecnologia / biblioteca | Versão | Para que serve | Licença |
|---|---|---|---|
| JavaScript (ES2022) | — | Todo o código da extensão, sem etapa de compilação. | — |
| WebExtensions — Manifest V3 | — | Estrutura da extensão para Chrome, Edge e Firefox. | — |
| `chrome.downloads` / `chrome.scripting` | — | Salvar os arquivos em Downloads e injetar os scripts na página do WhatsApp Web. | — |
| [wa-js](https://www.npmjs.com/package/@wppconnect/wa-js) (`inpage/vendor/wppconnect-wa-wrapped.js`) | 4.8.0 | Ler as conversas e mensagens já carregadas no WhatsApp Web e baixar as mídias. Arquivo oficial, sem alterações. | Apache-2.0 |
| [fflate](https://www.npmjs.com/package/fflate) (`inpage/vendor/fflate.js`) | 0.8.3 | Compactar o ZIP. Se não carregar, a extensão usa um gerador de ZIP próprio, sem compressão. | MIT |

As licenças das bibliotecas de terceiros ficam em `inpage/vendor/` (`LICENSE-wa-js.txt`,
`wppconnect-wa.js.LICENSE.txt` e `LICENSE-fflate.txt`).

### No desenvolvimento (não vão para a extensão)

| Ferramenta | Versão | Para que serve | Comando |
|---|---|---|---|
| Node.js — `node:test` | 18+ | Testes automatizados. | `npm test` |
| [ESLint](https://eslint.org) + `@eslint/js` + `globals` | 9.39.5 / 17.14.0 | Análise estática do código. | `npm run lint` |
| [Playwright](https://playwright.dev) | 1.63.0 | Testes em navegador real: popup em português e inglês, no computador e no celular, e "Carregar mais mensagens" em página simulada. | `npm run test:navegador` |
| [c8](https://www.npmjs.com/package/c8) | 12.0.0 | Cobertura dos testes (relatório em `coverage/`). | `npm run cobertura` |
| [web-ext](https://www.npmjs.com/package/web-ext) | 10.8.0 | Ferramenta oficial da Mozilla: valida e empacota a versão do Firefox. | `npm run firefox:validar` |
| [GitHub Actions](https://docs.github.com/actions) | — | Criação automática das releases. | `.github/workflows/release.yml` |

## Estrutura do projeto

| Caminho | Função |
|---|---|
| `manifest.json` | Configuração da extensão (permissões, scripts, ícones e idioma padrão). |
| `_locales/` | Nome e descrição da extensão em inglês e em português (pt, pt_BR e pt_PT). |
| `background.js` | Service worker: único ponto que chama `chrome.downloads.download()`. |
| `content.js` | Ponte entre a página do WhatsApp Web e a extensão. |
| `inpage/app.js` | Lógica principal: conversas, mensagens, legendas, filtros, downloads e ZIP. |
| `inpage/i18n.js` | Dicionário de textos (pt-BR e en-US) e escolha do idioma. |
| `inpage/vendor/` | Bibliotecas de terceiros (wa-js e fflate) e suas licenças. |
| `popup.html`, `popup.js`, `popup.css` | Janela da extensão. |
| `assets/`, `icons/` | Logotipo e ícones. |
| `design/icone/` | Desenhos-fonte do ícone (os PNG são gerados por `npm run icones`). |
| `docs/capturas/` | Capturas de tela do README (geradas por `npm run capturas`). |
| `testes/` | Testes automatizados e testes de navegador. |
| `ferramentas/` | Geradores de pacotes, de ícones, de capturas e do Firefox, e o script das releases. |
| `.github/workflows/release.yml` | Workflow que cria as releases. |
| `.github/historico-versoes.json` | Commit de cada versão antiga, para as releases históricas. |
| `CHANGELOG.md` | Histórico completo das versões de cada arquivo. |
| `PRIVACY.md` | Política de privacidade. |
| `CLAUDE.md`, `.claude/` | Regras do projeto e agentes usados no desenvolvimento. |
| `eslint.config.mjs`, `package.json`, `package-lock.json` | Configuração do ESLint, comandos e versões exatas das dependências. |

## Desenvolvimento e testes

Requisito: [Node.js](https://nodejs.org) 18 ou superior.

```bash
npm install
```

Instala as ferramentas de desenvolvimento nas versões exatas do `package-lock.json`.

```bash
npm run qualidade
```

Executa a verificação completa exigida antes de cada entrega: ESLint, os 144 testes
automatizados, os testes de navegador e a validação do pacote do Firefox.

```bash
npm test
```

Verifica a sintaxe dos scripts e executa os 144 testes automatizados: textos nos dois
idiomas, legendas, links, nomes de arquivo, datas, ordem, ZIP, índice CSV, filtros,
pacotes, releases, ícones, carregamento de mensagens antigas e consistência do projeto.

| Comando | O que faz |
|---|---|
| `npm run lint` | Análise estática com o ESLint. |
| `npm run test:navegador` | Testes no Chromium com o Playwright. |
| `npm run cobertura` | Testes com medição de cobertura (`coverage/index.html`). |
| `npm run pacote` | Gera os pacotes de instalação em `dist/pacotes`. |
| `npm run icones` | Gera os PNG de `icons/` a partir de `design/icone/`. |
| `npm run capturas` | Gera as capturas de tela do README em `docs/capturas/`. |
| `npm run firefox` | Gera a pasta do Firefox em `dist/firefox`. |
| `npm run firefox:validar` | Gera e valida o pacote do Firefox com o web-ext. |
| `npm run firefox:empacotar` | Gera o `.zip` do Firefox em `dist/`. |
| `npm run atualizar:fflate` | Atualiza `inpage/vendor/fflate.js` a partir do pacote instalado. |

Se o navegador do Playwright ainda não estiver instalado:

```bash
npx playwright install chromium
```

As regras de contribuição (idioma, tom formal, exemplos neutros, versionamento por
arquivo e ciclo de verificação) estão em [CLAUDE.md](CLAUDE.md).

## Versões e releases

- Cada arquivo tem a própria versão no cabeçalho, e o [CHANGELOG.md](CHANGELOG.md) guarda
  o histórico completo e a tabela de versões atuais.
- As releases são criadas automaticamente pelo GitHub Actions quando uma versão nova
  chega à branch principal. Cada release traz `WhatSave-<versão>.zip` (Chrome/Edge),
  `WhatSave-<versão>-firefox.zip` (a partir da 1.5.0) e as notas tiradas do CHANGELOG.
- As versões antigas são publicadas pelo modo **historico** do mesmo workflow
  (**Actions → Releases → Run workflow**), que cria somente as releases que ainda não existem.

## Solução de problemas

| Situação | O que fazer |
|---|---|
| A lista de conversas não aparece | Aguarde o WhatsApp Web carregar por completo e clique em **Atualizar lista**. |
| "Sem comunicação com a página" | Recarregue a aba do WhatsApp Web (F5) e reabra a extensão. |
| "Versão anterior na aba" | A extensão recarrega o WhatsApp Web automaticamente; aguarde e reabra. |
| A interface aparece em outro idioma | O idioma segue a primeira preferência do navegador. Altere-a e reabra a extensão. |
| Faltam mídias antigas | Selecione a conversa, use **Carregar mais mensagens** e exporte novamente. Mídias muito antigas podem ter sido removidas dos servidores do WhatsApp. |
| "Não há mensagens anteriores disponíveis" | Todo o histórico disponível no WhatsApp Web já foi carregado. O restante só existe no celular; mantenha-o conectado e tente mais tarde. |
| "Pedido enviado ao celular" | O WhatsApp está buscando o histórico no celular. Aguarde alguns instantes e clique novamente em **Carregar mais mensagens**. |
| Há lacunas na numeração | Itens descartados por tamanho depois do download deixam lacunas, o que preserva a ordem real da conversa. |
| O índice CSV mostra acentos errados | O arquivo está em UTF-8 com BOM. Se o Excel não o abrir corretamente, use **Dados → De Texto/CSV** e escolha UTF-8. |
| Uma mídia foi "ignorada" | A mídia não está disponível por completo no WhatsApp (por exemplo, expirou). Abra-a no WhatsApp Web e tente novamente. |
| O navegador pergunta se o site pode baixar vários arquivos | Ocorre com arquivos acima de 40 MB ou com ZIP em várias partes. Clique em **Permitir**. |
| "Período inválido" | A data inicial deve ser anterior ou igual à final. |
| "Tamanho inválido" | O tamanho mínimo não pode ser maior que o máximo (a comparação é feita em bytes). |
| "O tamanho máximo precisa ser maior que zero (ao menos 1 byte)." | Informe um máximo de pelo menos 1 byte (valores muito pequenos em MB contam como zero) ou deixe o campo vazio. |
| "Informe apenas números iguais ou maiores que zero" | Os limites de tamanho não aceitam números negativos. |
| "Informe apenas números nos limites de tamanho." | O campo aceita somente números. Corrija o valor digitado. |
| "Exportação em andamento. Aguarde." | Já há uma exportação em curso. Espere a barra de progresso terminar. |
| "A página não confirmou o início da exportação." | Recarregue o WhatsApp Web e tente novamente. Se continuar, reinstale a extensão pelo pacote mais recente. |
| Não aparece a release nova | Confira a aba **Actions**: o workflow "Releases" precisa ter terminado com sucesso. |
| A exportação parou ao fechar o popup | É o comportamento padrão. Para continuar com o popup fechado, marque **Manter atividades ao fechar o popup** antes de exportar (ou durante a exportação). |
| Exportação lenta | Ajuste **Downloads simultâneos** conforme a conexão; vídeos grandes levam mais tempo. |

## Limitações conhecidas

- A extensão só acessa conversas que você já vê no seu próprio WhatsApp Web.
- O WhatsApp Web mantém localmente cerca de um ano de histórico; mensagens mais antigas
  precisam ser carregadas antes da exportação.
- A qualidade é a do arquivo original enviado ao WhatsApp; não existe uma cópia "HD" separada.
- O filtro de duplicados depende da impressão digital informada pelo WhatsApp.
- O **Carregar mais mensagens** abre a conversa, o que pode marcar as mensagens como lidas.
- No Firefox, a extensão é carregada como temporária e não é instalável no Firefox para Android.

## Créditos e licença

- **Autor original:** [Jstarzz](https://github.com/Jstarzz), criador do WhatSave.
- **Edição, análise e manutenção desta versão:** Ruda Gabriel.

Código sob a licença MIT (veja [LICENSE](LICENSE)). A biblioteca wa-js em `inpage/vendor`
segue a própria licença (Apache-2.0), e o fflate, a licença MIT.
