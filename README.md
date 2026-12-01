# WhatSave

![Versão](https://img.shields.io/badge/vers%C3%A3o-1.6.0-e8a33d)
![Testes](https://img.shields.io/badge/testes-137%20aprovados-2ea043)
![Releases](https://github.com/RudaGabriel/WhatSave/actions/workflows/release.yml/badge.svg)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4)
![Chrome](https://img.shields.io/badge/Chrome-compat%C3%ADvel-4285F4?logo=googlechrome&logoColor=white)
![Edge](https://img.shields.io/badge/Edge-compat%C3%ADvel-0078D7?logo=microsoftedge&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B%20(testes)-339933?logo=nodedotjs&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-releases-2088FF?logo=githubactions&logoColor=white)
![wa-js](https://img.shields.io/badge/wa--js-4.8.0-555555)
![fflate](https://img.shields.io/badge/fflate-0.8.3-6E4AFF)
![ESLint](https://img.shields.io/badge/ESLint-9.39.5-4B32C3?logo=eslint&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.63.0-2EAD33?logo=playwright&logoColor=white)
![c8](https://img.shields.io/badge/c8-12.0.0-F7B93E)
![web-ext](https://img.shields.io/badge/web--ext-10.8.0-FF7139?logo=firefoxbrowser&logoColor=white)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

Extensão de navegador gratuita e de código aberto que exporta, de uma só vez,
as **imagens, vídeos, áudios, documentos, legendas e links** de uma ou mais
conversas do WhatsApp Web — sempre na **ordem cronológica da conversa**, em
arquivos soltos ou em ZIP, com índice CSV opcional.

Tudo acontece no seu próprio computador: nada é enviado para servidores.

## Créditos

- **Autor original:** [Jstarzz](https://github.com/Jstarzz) — criador do WhatSave.
- **Edição, análise e manutenção desta versão:** Ruda Gabriel.

## Recursos

- **Sem limites e sem chave de licença:** todos os recursos liberados.
- **Idioma automático:** a interface aparece em português ou em inglês, conforme o idioma do navegador (veja [Idioma](#idioma)).
- **Várias conversas de uma vez:** selecione quantas quiser, filtre a lista pelo nome ou use **Selecionar visíveis** (marca só as conversas exibidas pelo filtro).
- **Ordem do chat garantida:** os arquivos são numerados (0001, 0002…) da mensagem mais antiga para a mais recente.
- **Qualidade original:** cada mídia é buscada novamente no WhatsApp, e não copiada de uma prévia em baixa resolução.
- **Legendas reais:** a legenda pode vir da própria mídia, de uma resposta direta à mídia ou da mensagem imediatamente seguinte — nunca de mensagens sem relação.
- **Links:** cada mensagem com endereço da internet vira um arquivo `.txt`.
- **Índice CSV:** uma planilha por conversa, com número, arquivo, tipo, data, legenda e tamanho.
- **Organização por data:** pastas por ano e mês, se você quiser.
- **Filtros de volume:** limites de tamanho mínimo e máximo, e opção para pular arquivos duplicados.
- **ZIP inteligente:** textos e documentos são comprimidos, mídias são apenas armazenadas (já são comprimidas), cada arquivo mantém a data da mensagem e conversas grandes são divididas em partes, sem esgotar a memória.
- **Downloads paralelos:** 2, 4, 6 ou 8 arquivos por vez.
- **Funciona no computador e no celular** (navegadores que aceitam extensões).

## Instalação

A forma mais simples é baixar o pacote pronto na página de
[Releases](https://github.com/RudaGabriel/WhatSave/releases), na versão mais recente.
Cada release tem os arquivos necessários para instalar a extensão e as notas da versão.

**Chrome ou Edge**

1. Na página de Releases, baixe `WhatSave-<versão>.zip` e extraia a pasta.
2. Abra `chrome://extensions` (no Edge, `edge://extensions`).
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** (no Edge, pode aparecer como **Carregar desempacotada**) e selecione a pasta extraída.

**Firefox para computador (140 ou superior)**

1. Na página de Releases, baixe `WhatSave-<versão>-firefox.zip` e extraia a pasta.
2. Abra `about:debugging#/runtime/this-firefox`.
3. Clique em **Carregar extensão temporária** e selecione o arquivo `manifest.json` da pasta extraída.

A extensão temporária é removida ao fechar o Firefox. No **Firefox para Android** este passo não se aplica: lá, a extensão só pode ser instalada se estiver assinada pela Mozilla, e o pacote gerado pelo projeto não é assinado.

Para quem desenvolve, a extensão também pode ser carregada direto do código-fonte
(pasta do repositório), e o pacote do Firefox pode ser gerado com `npm run firefox`.

## Idioma

A extensão escolhe o idioma pela primeira preferência do navegador:

- **Português** (qualquer variante: pt-BR, pt-PT etc.): interface e mensagens em português.
- **Qualquer outro idioma:** interface e mensagens em inglês (en-US).

O nome e a descrição na lista de extensões também seguem esse idioma. Os textos do
repositório (documentação, commits e pull requests) permanecem em português.

## Uso no dia a dia

1. Abra o [WhatsApp Web](https://web.whatsapp.com) e entre na sua conta.
   Se ele não estiver aberto, a extensão abre o WhatsApp Web em uma nova aba;
   basta reabrir a extensão quando a página terminar de carregar.
2. Clique no ícone do **WhatSave**.
3. Em **Conversas**, selecione uma ou mais conversas (segure Ctrl ou Shift para várias).
   Use o campo de filtro para encontrar uma conversa pelo nome, ou **Selecionar visíveis** (marca só as conversas exibidas pelo filtro).
   Se a lista estiver vazia, clique em **Atualizar lista**.
4. Escolha os **Tipos de item** (imagens, vídeos, áudios, documentos e links).
5. Se quiser, defina um **Período** (De/Até) ou use um atalho: **Últimos 7 dias**,
   **Últimos 30 dias** ou **Últimos 12 meses** (365 dias, contando hoje). Com os dois campos vazios, todas as datas entram.
6. Ajuste as **Opções** (veja abaixo) e clique em **Exportar itens selecionados**.
7. Acompanhe o andamento em **Atividade**.

Para exportar mensagens antigas de uma conversa, selecione somente ela e use
**Carregar mais mensagens** antes de exportar. A cada clique, a extensão busca
mensagens anteriores em até 5 rodadas e informa em **Atividade** quantas vieram
e a data da mais antiga. Quando o WhatsApp precisa pedir o histórico ao
celular, a extensão faz o pedido; o celular deve estar conectado à internet.

**Atenção:** o **Carregar mais mensagens** precisa abrir a conversa no WhatsApp Web, como você faria manualmente, para ler o histórico antigo. Isso pode marcar as mensagens dela como lidas. A exportação e as estatísticas (exibidas ao selecionar uma única conversa) esperam até 3 segundos o WhatsApp Web carregar a conversa; só se ela continuar sem carregar a extensão a abre, o que também pode marcar as mensagens como lidas.

### Opções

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
| Legenda pela mensagem seguinte | Usa somente a mensagem imediatamente seguinte: texto simples, mesmo remetente e até 15 segundos depois. |
| Pular arquivos duplicados | Mantém só a primeira cópia de cada mídia, dentro de cada conversa. Vale quando o WhatsApp informa a impressão digital do arquivo. |
| Tamanho mínimo (KB) e máximo (MB) | Salva só as mídias dentro desse intervalo. Campo vazio não aplica limite. |
| Criar um índice CSV para cada conversa | Gera uma planilha com número, arquivo, tipo, data, legenda e tamanho. |
| Análise profunda | Lê mais mensagens antigas (mais lento). |
| Downloads simultâneos | Quantos arquivos são buscados ao mesmo tempo. |

### Como os arquivos são nomeados

```
0001_<Conversa>[_<Remetente>][_<Data>][_<Legenda>][_<Nome original>].<extensão>
```

Exemplo: `0001_Celular do Caixa 1_2026-09-23_15-30-45_Pedido 12.jpg`

O número sequencial fica sempre no início, para que o Explorador do Windows
mostre os arquivos na ordem da conversa. Caracteres proibidos no Windows são
trocados por `_`, e nomes reservados (como `CON`) são evitados.

Os nomes têm no máximo 200 bytes (letras acentuadas ocupam mais de um byte). Quando o nome é longo demais, a parte do meio é encurtada, mas o número do item e a extensão são mantidos. O corte nunca divide um caractere visível, como um emoji ou uma bandeira.

Formatos de data disponíveis: `AAAA-MM-DD_HH-mm-ss`, `AAAA-MM-DD`,
`DD-MM-AAAA_HH-mm-ss`, `DD-MM-AAAA`, `AAAAMMDD_HHmmss`, `AAAAMMDD` e
`AAMMDD_HHmmss`. Em inglês, o ano aparece como `YYYY`.

### Onde os arquivos ficam

- **Arquivos soltos:** `Downloads/WhatSave/<Conversa>/`, ou `Downloads/WhatSave/<Conversa>/AAAA/MM/`
  quando a opção de pastas por data está marcada.
- **ZIP:** na raiz da pasta `Downloads`, com o nome `<Conversa>_WhatSave.zip`
  (ou `<Conversa>_WhatSave_parte01.zip`, `_parte02`… quando dividido). Com pastas por data,
  os arquivos ficam dentro do ZIP em `AAAA/MM/`. Nesse modo, o limite de 40 MB não se aplica:
  cada parte pode chegar a 1 GB. Em computadores com pouca memória, prefira conversas menores.
- **Índice CSV:** `<Conversa>_indice.csv` dentro da pasta da conversa (ou, no ZIP, dentro da última parte).
  Ele abre no Excel com acentos corretos; o separador é `;` em português e `,` em inglês.
- **Arquivos acima de 40 MB:** na raiz da pasta `Downloads`, com o nome da
  conversa no início, sem as subpastas por data. Isso acontece porque a comunicação
  interna da extensão aceita no máximo 64 MB por mensagem.

### Números e itens ignorados

Os números seguem a ordem da conversa. Itens que a extensão descarta são tratados
de dois jeitos:

- **Antes do download** (tamanho informado pelo WhatsApp e duplicados): não recebem número, então não há lacunas.
- **Depois do download** (tamanho que só se conhece ao baixar): o número fica reservado e aparece como lacuna.

### Como as legendas são escolhidas

Uma mídia só recebe legenda de uma destas fontes, nesta ordem:

1. **Legenda própria** — o texto escrito junto com a mídia.
2. **Resposta direta** — uma mensagem de texto que cita exatamente aquela mídia.
3. **Mensagem imediatamente seguinte** — somente a próxima mensagem, se for
   texto simples, do mesmo remetente e enviada em até 15 segundos.

Se nenhuma condição for comprovada, a mídia fica sem legenda. Em documentos, o
nome do arquivo nunca é tratado como legenda.

### Links

Ao marcar **Links**, cada mensagem que contém um endereço da internet vira um
arquivo `.txt` (UTF-8) com todos os endereços encontrados. O primeiro endereço
também aparece no nome do arquivo. Somente links da conversa selecionada e do
período escolhido são exportados. Uma mídia cuja legenda contém um link
continua sendo exportada como mídia.

## Releases automáticas

As releases são criadas pelo GitHub Actions (arquivo `.github/workflows/release.yml`).
Quando uma versão nova chega à branch principal, com a versão atualizada no
`manifest.json` e a seção correspondente no `CHANGELOG.md`, o workflow:

1. monta o pacote de instalação com somente os arquivos necessários à extensão (`WhatSave-<versão>.zip`
   e, a partir da 1.5.0, `WhatSave-<versão>-firefox.zip`);
2. cria a tag e a release, com as notas da versão tiradas do `CHANGELOG.md`.

Versões antigas podem ser publicadas pelo modo **historico** do mesmo workflow
(em **Actions → Releases → Run workflow**). Ele usa a lista de commits de
`.github/historico-versoes.json` e cria só as releases que ainda não existem.

## Tecnologias e bibliotecas

### Na extensão (vão para o navegador do usuário)

| Tecnologia / biblioteca | Versão | Para que serve | Licença |
|---|---|---|---|
| JavaScript (ES2022) | — | Todo o código da extensão, sem etapa de compilação. | — |
| WebExtensions — Manifest V3 | — | Estrutura da extensão para Chrome, Edge e Firefox. | — |
| `chrome.downloads` / `chrome.scripting` | — | Salvar os arquivos na pasta Downloads e injetar os scripts na página do WhatsApp Web. | — |
| [wa-js](https://www.npmjs.com/package/@wppconnect/wa-js) (`inpage/vendor/wppconnect-wa-wrapped.js`) | 4.8.0 | Ler as conversas e mensagens já carregadas no WhatsApp Web e baixar as mídias. Arquivo oficial, sem alterações. | Apache-2.0 |
| [fflate](https://www.npmjs.com/package/fflate) (`inpage/vendor/fflate.js`) | 0.8.3 | Compactar o ZIP: textos e documentos ficam menores, e mídias são apenas armazenadas. Se não carregar, a extensão usa o gerador de ZIP próprio, sem compressão. | MIT |

### No desenvolvimento (não vão para a extensão)

| Ferramenta | Versão | Para que serve | Comando |
|---|---|---|---|
| Node.js — `node:test` | 18+ | Executar os testes automatizados. | `npm test` |
| [ESLint](https://eslint.org) + `@eslint/js` + `globals` | 9.39.5 / 17.14.0 | Análise estática: aponta erros e código suspeito antes de chegar ao usuário. | `npm run lint` |
| [Playwright](https://playwright.dev) | 1.63.0 | Testes em navegador real: popup em português e inglês, no computador e no celular, e "Carregar mais mensagens" em página simulada. | `npm run test:navegador` |
| [c8](https://www.npmjs.com/package/c8) | 12.0.0 | Medir quanto do código os testes cobrem (relatório em `coverage/`). | `npm run cobertura` |
| [web-ext](https://www.npmjs.com/package/web-ext) | 10.8.0 | Ferramenta oficial da Mozilla: valida e empacota a versão do Firefox. | `npm run firefox:validar` / `npm run firefox:empacotar` |
| [GitHub Actions](https://docs.github.com/actions) | — | Cria as releases automaticamente a partir da branch principal. | `.github/workflows/release.yml` |

As licenças das bibliotecas de terceiros ficam em `inpage/vendor/` (`LICENSE-wa-js.txt`,
`wppconnect-wa.js.LICENSE.txt` e `LICENSE-fflate.txt`).

## Estrutura dos arquivos

| Arquivo | Função |
|---|---|
| `manifest.json` | Configuração da extensão (permissões, scripts, ícones, idioma padrão). |
| `_locales/` | Nome e descrição da extensão em inglês e em português (variantes pt, pt_BR e pt_PT). |
| `background.js` | Service worker: único ponto que chama `chrome.downloads.download()`. |
| `content.js` | Ponte entre a página do WhatsApp Web e a extensão. |
| `inpage/app.js` | Lógica principal: lista conversas, lê mensagens, recupera legendas, filtra, baixa e salva. |
| `inpage/i18n.js` | Dicionário de textos (pt-BR e en-US) e escolha automática do idioma. |
| `inpage/vendor/wppconnect-wa-wrapped.js` | Biblioteca wa-js (terceiros, sem alterações). |
| `inpage/vendor/fflate.js` | Biblioteca fflate (terceiros), gerada por `npm run atualizar:fflate`. |
| `popup.html`, `popup.js`, `popup.css` | Janela da extensão. |
| `assets/`, `icons/` | Logotipo e ícones da extensão. |
| `design/icone/` | Desenhos-fonte do ícone (gerados em `icons/` por `npm run icones`). |
| `testes/` | Testes automatizados e testes de navegador. |
| `ferramentas/` | Geradores de pacotes, de ícones e do Firefox; e o script das releases. |
| `.github/workflows/release.yml` | Workflow que cria as releases no GitHub Actions. |
| `.github/historico-versoes.json` | Commit de cada versão antiga, para as releases históricas. |
| `eslint.config.mjs` | Regras do ESLint. |
| `package.json` / `package-lock.json` | Comandos e versões exatas das bibliotecas. |
| `CHANGELOG.md` | Histórico completo das versões de cada arquivo. |
| `PRIVACY.md` | Política de privacidade. |
| `CLAUDE.md` | Regras do projeto para o assistente de código (ciclo de verificação e agentes). |
| `.claude/` | Agentes `executor` e `revisor` e a skill `verificar`, usados no desenvolvimento. |

## Comandos internos (popup → página)

A extensão não tem servidor nem API externa. O popup conversa com a página por
mensagens internas (`popup:cmd`). Todo comando traz também o `idioma` escolhido
(`pt-BR` ou `en-US`), para que os textos da página acompanhem a interface.

| Comando | Dados enviados | Resposta |
|---|---|---|
| `listChats` | `idioma` | Lista de conversas (`id`, `name`). |
| `getStats` | `selectedChatId`, `idioma` | Período e quantidade de mídias e links carregados. |
| `loadMore` | `selectedChatId`, `idioma` | Pede ao WhatsApp Web mensagens mais antigas. |
| `download` | `chatIds`, `types`, `dateFrom`, `dateTo`, `naming`, `pack`, `idioma` | Quantidade de itens exportados. |

Depois que o comando é entregue à página, ela confirma logo no início (`inpage:ack`). Sem essa confirmação em 5 segundos, a barra de progresso é fechada e o aviso aparece; se a confirmação chegar depois, a barra volta a aparecer. Se já houver uma exportação em andamento, a resposta traz `ocupado: true`. O console da página também aceita `window.__WAMD_DIRECT_CMD(cmd, payload)` para uso técnico; nesse caso, o popup recebe o resultado.

## Desenvolvimento e testes

Requisitos: [Node.js](https://nodejs.org) 18 ou superior.

```bash
npm install
```

Instala as ferramentas de desenvolvimento nas versões exatas do `package-lock.json`.

```bash
npm test
```

Verifica a sintaxe dos scripts e executa os 137 testes automatizados (textos nos dois
idiomas, legendas, links, nomes de arquivo, datas, ordem, ZIP, índice CSV, filtros,
pacotes, releases, ícones, carregamento de mensagens antigas e consistência do projeto).
Antes, rode `npm install`: alguns testes usam as bibliotecas de desenvolvimento.

```bash
npm run qualidade
```

Executa tudo antes de uma entrega: ESLint, testes automatizados, testes de
navegador (popup em português e inglês, no computador e no celular, e
"Carregar mais mensagens" em uma página que simula o WhatsApp Web) e validação do
pacote do Firefox.

Comandos individuais:

| Comando | O que faz |
|---|---|
| `npm run lint` | Análise estática com o ESLint. |
| `npm run test:navegador` | Testes no Chromium com o Playwright. |
| `npm run cobertura` | Testes com medição de cobertura (relatório em `coverage/index.html`). |
| `npm run pacote` | Gera os pacotes de instalação em `dist/pacotes` (Chrome/Edge e, a partir da 1.5.0, Firefox). |
| `npm run icones` | Gera os PNG de `icons/` a partir de `design/icone/`. |
| `npm run firefox` | Gera a pasta do Firefox em `dist/firefox`. |
| `npm run firefox:validar` | Gera e valida o pacote do Firefox com o web-ext. |
| `npm run firefox:empacotar` | Gera o arquivo `.zip` do Firefox em `dist/`. |
| `npm run atualizar:fflate` | Atualiza `inpage/vendor/fflate.js` a partir do pacote instalado. |

Se o navegador do Playwright ainda não estiver instalado na máquina:

```bash
npx playwright install chromium
```

## Solução de problemas

| Situação | O que fazer |
|---|---|
| A lista de conversas não aparece | Aguarde o WhatsApp Web carregar por completo e clique em **Atualizar lista**. |
| "Sem comunicação com a página" | Recarregue a aba do WhatsApp Web (F5) e reabra a extensão. |
| "Versão anterior na aba" | A extensão recarrega o WhatsApp Web automaticamente; aguarde e reabra. |
| A interface aparece em outro idioma | O idioma segue a primeira preferência do navegador. Altere o idioma do navegador e reabra a extensão. |
| Faltam mídias antigas | Selecione a conversa, use **Carregar mais mensagens** e exporte novamente. Mídias muito antigas podem já ter sido removidas dos servidores do WhatsApp. |
| "Não há mensagens anteriores disponíveis" | Todo o histórico disponível no WhatsApp Web já foi carregado. Mensagens mais antigas só existem no celular; mantenha-o conectado e tente novamente mais tarde. |
| "Pedido enviado ao celular" | O WhatsApp está buscando o histórico no celular. Aguarde alguns instantes e clique novamente em **Carregar mais mensagens**. |
| Há lacunas na numeração | Itens descartados por tamanho depois do download deixam lacunas. Isso é esperado e mantém a ordem real da conversa. |
| O índice CSV mostra acentos errados | O arquivo é salvo em UTF-8 com marca de ordem de bytes (BOM), e o Excel deve abri-lo corretamente. Se isso não acontecer, use **Dados → De Texto/CSV** e escolha a codificação UTF-8. |
| Não aparece a release nova | Confira a aba **Actions** do repositório: o workflow "Releases" precisa ter terminado com sucesso. |
| Aviso "'background.scripts' requires manifest version 2 or lower" no Chrome | Ocorria até a versão 1.4.2. Atualize a extensão (botão **Atualizar** em `chrome://extensions`). |
| Uma mídia foi "ignorada" | A mídia não está disponível por completo no WhatsApp (por exemplo, expirou). Abra-a no WhatsApp Web e tente novamente. |
| O navegador pergunta se o site pode baixar vários arquivos | Ocorre com arquivos acima de 40 MB ou com ZIP em várias partes, salvos pela própria página. Clique em **Permitir**. |
| "Período inválido" | Corrija o período: a data inicial deve ser anterior ou igual à final. |
| "Tamanho inválido" | O tamanho mínimo não pode ser maior que o máximo. Ajuste os campos. |
| "O tamanho máximo precisa ser maior que zero (ao menos 1 byte)." | Informe um tamanho máximo de pelo menos 1 byte (valores muito pequenos em MB contam como zero), ou deixe o campo vazio para não aplicar limite. |
| "Informe apenas números iguais ou maiores que zero" | Os limites de tamanho não aceitam números negativos. Ajuste os campos. |
| "Informe apenas números nos limites de tamanho." | O campo de tamanho aceita somente números. Corrija o valor digitado. |
| "Exportação em andamento. Aguarde." | Já há uma exportação em curso. Espere a barra de progresso terminar antes de iniciar outra. |
| "A página não confirmou o início da exportação." | Recarregue o WhatsApp Web e tente novamente. Se o problema continuar, reinstale a extensão pelo pacote mais recente. |
| Exportação lenta | Reduza ou aumente **Downloads simultâneos** conforme a conexão; vídeos grandes levam mais tempo. |

## Limitações

- A extensão só acessa conversas que você já vê no seu próprio WhatsApp Web.
- O WhatsApp Web mantém localmente cerca de um ano de histórico; mensagens mais antigas precisam ser carregadas antes.
- A qualidade é a mesma do arquivo original enviado ao WhatsApp; não existe uma cópia "HD" separada.
- O filtro de duplicados depende da impressão digital que o WhatsApp informa. Quando ela não existe, o arquivo não é tratado como duplicado.

## Privacidade

Consulte [PRIVACY.md](PRIVACY.md). Em resumo: nenhum dado é coletado, enviado
ou vendido.

## Licença

Código sob a licença MIT (veja [LICENSE](LICENSE)). A biblioteca wa-js em
`inpage/vendor` segue a sua própria licença.
