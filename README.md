<p align="center">
  <img src="docs/branding/banner.png" alt="SaveChat: exporte em massa as mídias, legendas e links do WhatsApp Web, na ordem da conversa" width="100%">
</p>

<h1 align="center">
  <img src="icons/128.png" alt="" width="40" height="40" align="top">
  SaveChat
</h1>

<p align="center">
  <a href="https://github.com/RudaGabriel/SaveChat/releases/latest"><img src="https://img.shields.io/badge/vers%C3%A3o-1.7.3-e8a33d" alt="Versão 1.7.3"></a>
  <img src="https://img.shields.io/badge/testes-148%20aprovados-2ea043" alt="148 testes aprovados">
  <img src="https://github.com/RudaGabriel/SaveChat/actions/workflows/release.yml/badge.svg" alt="Releases">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT"></a>
  <br>
  <img src="https://img.shields.io/badge/Manifest-V3-4285F4" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Chrome-compat%C3%ADvel-4285F4?logo=googlechrome&logoColor=white" alt="Chrome">
  <img src="https://img.shields.io/badge/Edge-compat%C3%ADvel-0078D7?logo=microsoftedge&logoColor=white" alt="Edge">
  <img src="https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white" alt="Firefox 140 ou superior">
  <br>
  <img src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript ES2022">
  <img src="https://img.shields.io/badge/wa--js-4.8.0-555555" alt="wa-js 4.8.0">
  <img src="https://img.shields.io/badge/fflate-0.8.3-6E4AFF" alt="fflate 0.8.3">
  <img src="https://img.shields.io/badge/Node.js-18%2B%20(testes)-339933?logo=nodedotjs&logoColor=white" alt="Node.js 18 ou superior">
  <img src="https://img.shields.io/badge/ESLint-9.39.5-4B32C3?logo=eslint&logoColor=white" alt="ESLint 9.39.5">
  <img src="https://img.shields.io/badge/Playwright-1.63.0-2EAD33?logo=playwright&logoColor=white" alt="Playwright 1.63.0">
  <img src="https://img.shields.io/badge/c8-12.0.0-F7B93E" alt="c8 12.0.0">
  <img src="https://img.shields.io/badge/web--ext-10.8.0-FF7139?logo=firefoxbrowser&logoColor=white" alt="web-ext 10.8.0">
  <img src="https://img.shields.io/badge/GitHub%20Actions-releases-2088FF?logo=githubactions&logoColor=white" alt="GitHub Actions">
</p>

<p align="center">
  Exportação em massa de mídias, legendas e links do WhatsApp Web, como extensão para Chrome, Edge e Firefox.
</p>

O WhatsApp Web permite baixar as mídias somente uma a uma, e o histórico mais antigo
não é exibido na tela. O **SaveChat** salva de uma só vez as **imagens, vídeos, áudios,
documentos, legendas e links** de uma ou mais conversas, numerados na **ordem da
conversa** (0001, 0002…), soltos, em pastas por data ou em ZIP, com um índice em
planilha para cada conversa. Tudo acontece no seu computador.

<p align="center">
  <img src="docs/capturas/popup-no-navegador.png" alt="Popup do SaveChat aberto pela barra de extensões sobre a aba do WhatsApp Web" width="720">
</p>

## Sumário

- [Capturas de tela](#capturas-de-tela)
- [Recursos](#recursos)
- [Instalação](#instalação)
- [Uso no dia a dia](#uso-no-dia-a-dia)
- [Opções](#opções)
- [Resultado da exportação](#resultado-da-exportação)
- [Permissões](#permissões)
- [Privacidade](#privacidade)
- [Como funciona](#como-funciona)
- [Tecnologias e bibliotecas](#tecnologias-e-bibliotecas)
- [Desenvolvimento e testes](#desenvolvimento-e-testes)
- [Limitações conhecidas](#limitações-conhecidas)
- [Solução de problemas](#solução-de-problemas)
- [Contribuição](#contribuição)
- [Créditos e licença](#créditos-e-licença)

## Capturas de tela

| Conversas e estatísticas | Tipos de item e período |
|---|---|
| ![Lista de conversas com uma selecionada e as estatísticas da conversa](docs/capturas/popup-conversas.png) | ![Tipos de item e período, com os atalhos de 7 dias, 30 dias e 12 meses](docs/capturas/popup-tipos-periodo.png) |

| Opções | Exportação em andamento |
|---|---|
| ![Seção de opções do popup, com ZIP, data no nome, pastas por data e índice CSV marcados](docs/capturas/popup-opcoes.png) | ![Coluna da exportação: downloads simultâneos, análise profunda, botão Exportar e o registro de atividade durante uma exportação](docs/capturas/popup-atividade.png) |

**Popup completo e em inglês:** a interface segue o idioma do navegador.

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/capturas/popup-visao-geral.png" width="380" alt="Popup completo em português, com uma conversa selecionada e uma exportação em andamento"><br><sub>Popup completo (português)</sub></td>
    <td align="center" width="50%"><img src="docs/capturas/popup-en-US.png" width="380" alt="Popup em inglês, com a lista de conversas e as estatísticas"><br><sub>Interface em inglês</sub></td>
  </tr>
</table>

As capturas usam conversas de exemplo e são geradas a partir do popup real pelo comando
`npm run capturas`, que também gera o banner (`docs/branding/banner.png`) e a prévia social do
repositório (`docs/branding/previa-social.png`, 1280 × 640), a imagem exibida quando o link do
repositório é compartilhado. Ela é enviada manualmente em **Settings → General → Social preview**.

## Recursos

- **Exportação em massa.** Várias conversas de uma vez, com filtro por nome e o botão
  **Selecionar visíveis**, que marca todas as conversas exibidas pelo filtro.
- **Ordem garantida.** Os arquivos são numerados da mensagem mais antiga para a mais
  recente, e o Explorador do Windows os mostra nessa ordem.
- **Qualidade original.** Cada mídia é buscada novamente no WhatsApp, e não copiada de
  uma prévia reduzida.
- **Legendas reais.** A legenda vem da própria mídia, de uma resposta direta a ela ou da
  mensagem imediatamente seguinte, nunca de mensagens sem relação.
- **Links.** Cada mensagem com endereço da internet é salva como um arquivo `.txt`.
- **Índice CSV.** Uma planilha por conversa, com número, arquivo, tipo, data, legenda e
  tamanho, pronta para o Excel.
- **Período e organização.** Datas De/Até ou atalhos de 7 dias, 30 dias e 12 meses, e
  pastas opcionais por ano e mês (`AAAA/MM`).
- **Filtros de volume.** Tamanho mínimo e máximo e opção para pular arquivos duplicados.
- **ZIP eficiente.** Textos e documentos comprimidos, mídias apenas armazenadas, a data da
  mensagem em cada arquivo e divisão em partes de até 1 GB para conversas grandes.
- **Histórico antigo.** O botão **Carregar mais mensagens** busca mensagens anteriores até o
  início da conversa, inclusive pedindo o histórico ao celular.
- **Estatísticas.** Com uma conversa selecionada, o popup mostra o período carregado e a
  quantidade de imagens, vídeos, áudios, documentos e links.
- **Você no controle.** Fechar o popup interrompe as atividades, a menos que o interruptor
  **Manter ao fechar**, no topo do popup, esteja ligado.
- **Tudo à vista.** Popup em duas colunas: as configurações à esquerda e, à direita, sempre
  visíveis, o botão **Exportar** e o quadro **Atividade**, acompanhado em tempo real.
- **Bilíngue.** Interface em português ou em inglês, conforme o idioma do navegador.
- **Gratuito e sem limites.** Sem chave de licença, sem cadastro e sem recursos bloqueados.

## Instalação

O SaveChat não está nas lojas de extensões. Os pacotes prontos ficam na página de
[Releases](https://github.com/RudaGabriel/SaveChat/releases/latest); cada release traz
somente os arquivos necessários para instalar e as notas daquela versão.

**Chrome ou Edge**

1. Baixe **SaveChat-X.Y.Z.zip** da [versão mais recente](https://github.com/RudaGabriel/SaveChat/releases/latest)
   e extraia a pasta. Ou clone o repositório:
   ```sh
   git clone https://github.com/RudaGabriel/SaveChat.git
   ```
2. Abra `chrome://extensions` (no Edge, `edge://extensions`).
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** (no Edge, pode aparecer como **Carregar
   desempacotada**) e selecione a pasta que contém o `manifest.json`.
5. Fixe o ícone do SaveChat na barra de extensões para acessá-lo com um clique. O ícone é um
   balão de conversa claro com uma seta de download sobre um fundo âmbar, com balões
   translúcidos ao fundo que representam a exportação de várias mensagens de uma vez.

**Firefox para computador (140 ou superior)**

1. Baixe **SaveChat-X.Y.Z-firefox.zip** e extraia a pasta.
2. Abra `about:debugging#/runtime/this-firefox`.
3. Clique em **Carregar extensão temporária** e selecione o `manifest.json` da pasta extraída.

No Firefox, a extensão temporária é removida ao fechar o navegador e precisa ser carregada
novamente na próxima vez. O SaveChat é feito somente para navegadores de computador.

**Atualização:** baixe o pacote da versão nova (ou execute `git pull`), substitua a pasta
extraída e clique no ícone de recarregar do SaveChat em `chrome://extensions`. Se o WhatsApp
Web já estiver aberto, a extensão recarrega a aba automaticamente para usar a versão nova.

## Uso no dia a dia

Abra o [WhatsApp Web](https://web.whatsapp.com), entre na sua conta e clique no ícone do
SaveChat. Se o WhatsApp Web não estiver aberto, a extensão abre uma aba nova; reabra o
popup quando a página terminar de carregar.

| Para… | Faça isto |
|---|---|
| Exportar uma conversa | Selecione-a em **Conversas**, escolha os **Tipos de item** e clique em **Exportar itens selecionados** |
| Exportar várias conversas | Use Ctrl ou Shift para selecionar várias, ou filtre pelo nome e clique em **Selecionar visíveis** |
| Encontrar uma conversa | Digite parte do nome no filtro. Se a lista estiver vazia, clique em **Atualizar lista** |
| Limitar o período | Preencha **De** e **Até**, ou use **Últimos 7 dias**, **Últimos 30 dias** ou **Últimos 12 meses** (365 dias, contando hoje). Com os dois campos vazios, todas as datas entram |
| Incluir mensagens antigas | Selecione **somente** a conversa e clique em **Carregar mais mensagens**; aguarde até o fim (ou clique novamente no botão para parar) e exporte |
| Ver o que já está carregado | Selecione uma única conversa: as **estatísticas** aparecem com o nome dela ao lado do título |
| Juntar tudo em um arquivo | Marque **Salvar em ZIP** |
| Acompanhar a exportação | Observe a barra de progresso e o quadro **Atividade** |
| Fechar o popup sem interromper | Ligue o interruptor **Manter ao fechar**, no topo do popup (antes ou durante a atividade). Em vermelho, ele avisa que fechar agora interromperia a tarefa |
| Ver a explicação de uma opção da exportação | Passe o mouse sobre **Downloads simultâneos** ou **Análise profunda** (ou chegue a elas com a tecla Tab); a dica aparece em um balão e some com Esc |
| Voltar a acompanhar uma exportação | Com **Manter ao fechar** ligado, reabra o popup: a barra de progresso e as últimas linhas da atividade voltam a aparecer |

O **Carregar mais mensagens** busca mensagens anteriores, rodada após rodada, até o início da
conversa, e informa quantas vieram e a data da mais antiga. Enquanto ele trabalha, o botão
mostra **Parar** e a contagem; um novo clique interrompe a busca. Quando o computador não tem
mais mensagens guardadas, a extensão rola a conversa até o topo e clica no aviso "Clique aqui
para obter mensagens mais antigas do seu celular"; o celular deve estar ligado e conectado à
internet. Se ele não responder depois de três tentativas, o registro avisa e orienta. A
extensão espera a conversa terminar de abrir antes de buscar, para que o primeiro clique já
traga mensagens; se a conversa já estiver aberta na tela, a busca começa imediatamente.

## Opções

| Opção | O que faz |
|---|---|
| Salvar em ZIP | Junta tudo em um arquivo ZIP. Conversas grandes são divididas em `_parte01`, `_parte02`… |
| Manter a ordem da conversa | Salva um arquivo por vez, do mais antigo para o mais recente. |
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
| Downloads simultâneos (coluna da direita) | Quantos arquivos são buscados ao mesmo tempo: 2, 4, 6 ou 8. |
| Análise profunda (coluna da direita) | Na exportação, lê até 200 mil mensagens da conversa, em vez de 56 mil (mais lento). |
| Manter ao fechar (interruptor no topo) | Desligado (padrão), fechar o popup interrompe a exportação e o **Carregar mais mensagens**. Ligado, elas continuam com o popup fechado. Vale também para a atividade em andamento. |

As escolhas ficam salvas e voltam na próxima vez que o popup for aberto.

## Resultado da exportação

**Nome dos arquivos:**

```
0001_<Conversa>[_<Remetente>][_<Data>][_<Legenda>][_<Nome original>].<extensão>
```

Exemplo: `0001_Celular do Caixa 1_2026-09-23_15-30-45_Pedido 12.jpg`

- **O número fica sempre no início,** para que o Explorador do Windows mostre os arquivos
  na ordem da conversa.
- **Nomes compatíveis com o Windows:** caracteres proibidos são substituídos por `_`, e nomes reservados
  (como `CON`) são evitados.
- **No máximo 200 bytes por nome:** quando é longo demais, a parte do meio é encurtada; o
  número do item e a extensão são mantidos, e o corte nunca divide um caractere visível,
  como uma letra acentuada, um emoji ou uma bandeira.
- **Formatos de data:** `AAAA-MM-DD_HH-mm-ss`, `AAAA-MM-DD`, `DD-MM-AAAA_HH-mm-ss`,
  `DD-MM-AAAA`, `AAAAMMDD_HHmmss`, `AAAAMMDD` e `AAMMDD_HHmmss` (em inglês, `YYYY`).

**Onde os arquivos ficam:**

| Modo | Local |
|---|---|
| Arquivos soltos | `Downloads/SaveChat/<Conversa>/` (ou `.../<Conversa>/AAAA/MM/` com pastas por data). |
| ZIP | Raiz de `Downloads`, como `<Conversa>_SaveChat.zip` (ou `_parte01`, `_parte02`…). Cada parte tem até 1 GB; com pastas por data, os arquivos ficam em `AAAA/MM/` dentro do ZIP. |
| Índice CSV | `<Conversa>_indice.csv` na pasta da conversa; no ZIP, dentro da última parte. Pode ser aberto no Excel com acentos corretos (UTF-8 com BOM); separador `;` em português e `,` em inglês. |
| Arquivos soltos acima de 40 MB | Raiz de `Downloads`, com o nome da conversa no início, porque a comunicação interna da extensão aceita no máximo 64 MB por mensagem. No ZIP, esse limite não se aplica. |

**Numeração e itens ignorados:**

- **Descartados antes do download** (pelo tamanho informado pelo WhatsApp ou por serem
  duplicados): não recebem número e, portanto, não deixam lacunas.
- **Descartados depois do download** (pelo tamanho que só se conhece ao baixar): o número
  fica reservado e aparece como lacuna, preservando a ordem real da conversa.

**Legendas:** uma mídia recebe legenda somente destas fontes, nesta ordem:

1. **Legenda própria:** o texto escrito junto com a mídia.
2. **Resposta direta:** uma mensagem de texto que cita exatamente aquela mídia.
3. **Mensagem imediatamente seguinte:** somente a próxima mensagem, se for texto simples,
   do mesmo remetente e enviada em até 15 segundos.

Se nenhuma condição for comprovada, a mídia fica sem legenda. Em documentos, o nome do
arquivo nunca é tratado como legenda.

**Links:** cada mensagem com endereço da internet é salva como um arquivo `.txt` (UTF-8) com todos
os endereços encontrados; o primeiro também aparece no nome do arquivo. Uma mídia cuja
legenda contém um link continua sendo exportada como mídia.

**Idioma:** a extensão escolhe o idioma pela primeira preferência do navegador. Português,
em qualquer variante (pt-BR, pt-PT etc.), usa a interface em português do Brasil; qualquer
outro idioma usa a interface em inglês (en-US). O nome e a descrição na lista de extensões
seguem o mesmo idioma. A documentação, os commits e os pull requests do repositório
permanecem em português.

## Permissões

| Permissão | Por que é necessária |
|---|---|
| `downloads` | Salvar os arquivos exportados na pasta **Downloads** |
| `scripting` | Injetar na aba do WhatsApp Web os scripts que leem as conversas já carregadas |
| `activeTab` | Identificar a aba do WhatsApp Web aberta quando o popup é usado |
| `web.whatsapp.com` | Funcionar somente na página do WhatsApp Web; nenhum outro site é acessado |

As preferências do popup ficam no armazenamento local do próprio navegador.

## Privacidade

O SaveChat não tem servidores, telemetria nem análise de uso.

- **Nada sai do seu computador:** os arquivos são salvos diretamente na pasta **Downloads**. As
  mídias são baixadas do próprio WhatsApp, pela sua sessão do WhatsApp Web, e nenhum dado é
  enviado a outro serviço.
- **Somente leitura:** a extensão nunca envia, apaga, edita nem encaminha mensagens. Ela lê
  apenas o que o WhatsApp Web já carregou na sua própria sessão.
- **Abertura de conversas:** para buscar o histórico antigo, o **Carregar mais mensagens**
  abre a conversa no WhatsApp Web, como você faria manualmente, e isso pode marcar as
  mensagens dela como lidas. A exportação e as estatísticas fazem antes uma checagem rápida
  (menos de 1 segundo) e só abrem a conversa se o WhatsApp Web ainda não a tiver carregado.
- **Código aberto:** todo o código pode ser auditado neste repositório; as bibliotecas de
  terceiros são os arquivos oficiais publicados, sem alterações.

A política completa está em [PRIVACY.md](PRIVACY.md).

## Como funciona

```
manifest.json        Configuração da extensão: permissões, scripts, ícones e idioma padrão.
popup.html           Janela da extensão. Envia os comandos, mostra o progresso e o registro
popup.js             de atividade e mantém uma conexão com a aba enquanto está aberta.
popup.css
content.js           Ponte entre a extensão e a página do WhatsApp Web: repassa comandos,
                     respostas e arquivos prontos, e avisa a página quando o popup fecha.
inpage/app.js        Roda dentro da página: lê conversas e mensagens já carregadas, recupera
                     legendas, aplica os filtros, baixa as mídias e monta o ZIP e o índice CSV.
inpage/i18n.js       Dicionário de textos (pt-BR e en-US) e escolha do idioma.
inpage/vendor/       Bibliotecas de terceiros (wa-js e fflate) e suas licenças.
background.js        Service worker: único ponto que chama chrome.downloads para salvar.
_locales/            Nome e descrição da extensão em inglês e em português.
```

O popup injeta na aba do WhatsApp Web a biblioteca wa-js, o fflate, o dicionário de textos e
o `inpage/app.js`; se a aba tiver uma versão anterior do app, ela é recarregada. A página
confirma cada exportação logo no início (`inpage:ack`). Sem confirmação em 5 segundos após a
entrega do comando, a barra de progresso fecha com um aviso; se a confirmação chegar depois,
a barra volta a aparecer. Somente uma exportação roda por vez: um segundo pedido recebe a
resposta `ocupado: true`. Quando o popup fecha, a conexão com o `content.js` é encerrada, a página é
avisada e interrompe as atividades iniciadas pelo popup, a menos que o interruptor **Manter ao
fechar** esteja ligado. Exportações iniciadas pelo console não são afetadas.

### Comandos internos

O popup envia comandos à página (`popup:cmd`), e todo comando traz o `idioma` da interface
(`pt-BR` ou `en-US`).

| Comando | Dados enviados | Resposta |
|---|---|---|
| `listChats` | `idioma` | Lista de conversas (`id`, `name`). |
| `getStats` | `selectedChatId`, `idioma` | Período e quantidade de mídias e links carregados. |
| `loadMore` | `selectedChatId`, `manterAtividades`, `idioma` | Busca mensagens mais antigas no WhatsApp Web. |
| `download` | `chatIds`, `types`, `dateFrom`, `dateTo`, `naming`, `pack`, `manterAtividades`, `idioma` | Quantidade de itens exportados. |
| `manterAtividades` | `valor`, `idioma` | Ativa ou desativa a continuação das atividades com o popup fechado. |
| `estado` | `idioma` | Se há uma exportação em andamento, o último progresso e as últimas 80 linhas do registro (usado ao reabrir o popup). |

Para uso técnico, o console da página também aceita `window.__WAMD_DIRECT_CMD(cmd, payload)`;
nesse caso, o popup também recebe o resultado.

## Tecnologias e bibliotecas

As versões abaixo também aparecem nos badges do topo desta página.

**Na extensão (vão para o navegador do usuário):**

| Tecnologia / biblioteca | Versão | Para que serve | Licença |
|---|---|---|---|
| JavaScript (ES2022) | — | Todo o código da extensão, sem etapa de compilação. | — |
| WebExtensions — Manifest V3 | — | Estrutura da extensão para Chrome, Edge e Firefox. | — |
| [wa-js](https://www.npmjs.com/package/@wppconnect/wa-js) (`inpage/vendor/wppconnect-wa-wrapped.js`) | 4.8.0 | Ler as conversas e mensagens já carregadas no WhatsApp Web e baixar as mídias. Arquivo oficial, sem alterações. | Apache-2.0 |
| [fflate](https://www.npmjs.com/package/fflate) (`inpage/vendor/fflate.js`) | 0.8.3 | Compactar o ZIP. Se não carregar, a extensão usa um gerador de ZIP próprio, sem compressão. | MIT |

As licenças das bibliotecas de terceiros ficam em `inpage/vendor/` (`LICENSE-wa-js.txt`,
`wppconnect-wa.js.LICENSE.txt` e `LICENSE-fflate.txt`).

**No desenvolvimento (não vão para a extensão):**

| Ferramenta | Versão | Para que serve | Comando |
|---|---|---|---|
| Node.js — `node:test` | 18+ | Testes automatizados. | `npm test` |
| [ESLint](https://eslint.org) + `@eslint/js` + `globals` | 9.39.5 / 17.14.0 | Análise estática do código. | `npm run lint` |
| [Playwright](https://playwright.dev) | 1.63.0 | Testes em navegador real (popup e "Carregar mais mensagens" em página simulada) e geração das capturas e do banner. | `npm run test:navegador` |
| [c8](https://www.npmjs.com/package/c8) | 12.0.0 | Cobertura dos testes (relatório em `coverage/`). | `npm run cobertura` |
| [web-ext](https://www.npmjs.com/package/web-ext) | 10.8.0 | Ferramenta oficial da Mozilla: valida e empacota a versão do Firefox. | `npm run firefox:validar` |
| [GitHub Actions](https://docs.github.com/actions) | — | Criação automática das releases. | `.github/workflows/release.yml` |

## Desenvolvimento e testes

Requisito: [Node.js](https://nodejs.org) 18 ou superior. Não há etapa de compilação: edite os
arquivos e recarregue a extensão para testar.

```sh
npm install
npm run qualidade
```

O primeiro comando instala as ferramentas nas versões exatas do `package-lock.json`. O segundo
executa a verificação completa exigida antes de cada entrega: ESLint, os 148 testes
automatizados (textos nos dois idiomas, legendas, links, nomes de arquivo, datas, ordem, ZIP,
índice CSV, filtros, pacotes, releases, ícones, imagens do README, carregamento de mensagens
antigas e consistência do projeto), os testes de navegador e a validação do pacote do Firefox.

| Comando | O que faz |
|---|---|
| `npm test` | Verifica a sintaxe dos scripts e executa os testes automatizados. |
| `npm run lint` | Análise estática com o ESLint. |
| `npm run test:navegador` | Testes no Chromium com o Playwright. |
| `npm run cobertura` | Testes com medição de cobertura (`coverage/index.html`). |
| `npm run pacote` | Gera os pacotes de instalação em `dist/pacotes`. |
| `npm run icones` | Gera os PNG de `icons/` a partir de `design/icone/`. |
| `npm run capturas` | Gera as capturas de tela (`docs/capturas/`), o banner do README e a prévia social do repositório (`docs/branding/`). |
| `npm run firefox` | Gera a pasta do Firefox em `dist/firefox`. |
| `npm run firefox:validar` | Gera e valida o pacote do Firefox com o web-ext. |
| `npm run firefox:empacotar` | Gera o `.zip` do Firefox em `dist/`. |
| `npm run atualizar:fflate` | Atualiza `inpage/vendor/fflate.js` a partir do pacote instalado. |

Se o navegador do Playwright ainda não estiver instalado, execute `npx playwright install chromium`.

**Outras pastas do repositório:** `assets/` e `icons/` (logotipo e ícones), `design/icone/`
(desenhos-fonte do ícone), `docs/` (capturas, banner e prévia social), `testes/`, `ferramentas/` (geradores
de pacotes, ícones, capturas e Firefox, e o script das releases), `.github/` (workflow das
releases e `historico-versoes.json`, com o commit de cada versão antiga), `CHANGELOG.md`,
`PRIVACY.md` e `CLAUDE.md` com `.claude/` (regras do projeto e agentes usados no desenvolvimento).

**Versões e releases:** cada arquivo tem a própria versão no cabeçalho, e o
[CHANGELOG.md](CHANGELOG.md) guarda o histórico completo e a tabela de versões atuais. As
releases são criadas automaticamente pelo GitHub Actions quando uma versão nova chega à branch
principal; cada uma traz `SaveChat-<versão>.zip` (Chrome/Edge), `SaveChat-<versão>-firefox.zip`
(Firefox) e as notas tiradas do CHANGELOG. As versões antigas são publicadas pelo modo
**historico** do mesmo workflow (**Actions → Releases → Run workflow**), que cria somente as
releases que ainda não existem. As versões anteriores à 1.7.0 foram publicadas com o nome
antigo (WhatSave) e mantêm esse nome nos arquivos das releases (`WhatSave-<versão>.zip` e, a
partir da 1.5.0, `WhatSave-<versão>-firefox.zip`).

## Limitações conhecidas

- **Somente o que já está na sua conta.** A extensão só acessa conversas que você já vê no
  seu próprio WhatsApp Web.
- **Histórico limitado no navegador.** O WhatsApp Web mantém localmente cerca de um ano de
  histórico; mensagens mais antigas precisam ser carregadas antes da exportação, e mídias
  muito antigas podem ter sido removidas dos servidores do WhatsApp.
- **Sem cópia "HD".** A qualidade é a do arquivo original enviado ao WhatsApp.
- **Duplicados.** O filtro depende da impressão digital do arquivo informada pelo WhatsApp.
- **Mensagens lidas.** O **Carregar mais mensagens** abre a conversa, o que pode marcar as
  mensagens como lidas.
- **Somente computador.** O SaveChat funciona apenas em navegadores de computador. No Firefox,
  a extensão é carregada como temporária.
- **Mudanças no WhatsApp Web.** O WhatsApp Web muda com frequência; se algo deixar de
  funcionar, verifique se há uma versão nova do SaveChat.

## Solução de problemas

- **A lista de conversas não aparece:** aguarde o WhatsApp Web carregar por completo e clique
  em **Atualizar lista**.
- **"Sem comunicação com a página":** recarregue a aba do WhatsApp Web (F5) e reabra a extensão.
- **"Versão anterior na aba":** a extensão recarrega o WhatsApp Web automaticamente; aguarde e reabra.
- **A interface aparece em outro idioma:** o idioma segue a primeira preferência do navegador.
  Altere-a e reabra a extensão.
- **Não encontro as exportações antigas:** a partir da versão 1.7.0, os arquivos são salvos em
  `Downloads/SaveChat`. As exportações feitas antes dessa versão continuam em `Downloads/WhatSave`.
- **Nomes de arquivo com uma sequência enorme de letras (como `9j_4AAQSkZJRg...`):** nas versões
  anteriores à 1.7.1, a miniatura que o WhatsApp Web guarda nas imagens sem legenda era confundida
  com a legenda. Atualize para a versão 1.7.1 ou superior e exporte novamente.
- **Faltam mídias antigas:** selecione a conversa, use **Carregar mais mensagens** e exporte
  novamente.
- **"Não há mensagens anteriores disponíveis":** todo o histórico disponível no WhatsApp Web
  já foi carregado. O restante só existe no celular; mantenha-o conectado e tente mais tarde.
- **"Pedido enviado ao celular":** o WhatsApp está buscando o histórico no celular. O
  carregamento continua automaticamente por mais algumas rodadas; não é preciso clicar novamente.
- **"O celular ainda não enviou as mensagens antigas":** o celular não respondeu a tempo.
  Confira se ele está ligado e conectado à internet e clique novamente em **Carregar mais
  mensagens** em alguns instantes.
- **O botão "Carregar mais mensagens" mostra "Parar":** a busca está em andamento. Clique
  nele para interromper; as mensagens já carregadas continuam disponíveis para a exportação.
- **Há lacunas na numeração:** itens descartados por tamanho depois do download deixam
  lacunas, o que preserva a ordem real da conversa.
- **O índice CSV mostra acentos errados:** o arquivo está em UTF-8 com BOM. Se o Excel não o
  abrir corretamente, use **Dados → De Texto/CSV** e escolha UTF-8.
- **Uma mídia foi "ignorada":** a mídia não está disponível por completo no WhatsApp (por
  exemplo, expirou). Abra-a no WhatsApp Web e tente novamente.
- **O navegador pergunta se o site pode baixar vários arquivos:** ocorre com arquivos acima
  de 40 MB ou com ZIP em várias partes. Clique em **Permitir**.
- **"Período inválido":** a data inicial deve ser anterior ou igual à final.
- **"Tamanho inválido":** o tamanho mínimo não pode ser maior que o máximo (a comparação é
  feita em bytes).
- **"O tamanho máximo precisa ser maior que zero (ao menos 1 byte).":** informe um máximo de
  pelo menos 1 byte (valores muito pequenos em MB contam como zero) ou deixe o campo vazio.
- **"Informe apenas números iguais ou maiores que zero":** os limites de tamanho não aceitam
  números negativos.
- **"Informe apenas números nos limites de tamanho.":** o campo aceita somente números.
  Corrija o valor digitado.
- **"Exportação em andamento. Aguarde.":** já há uma exportação em curso. Espere a barra de
  progresso terminar.
- **"A página não confirmou o início da exportação.":** recarregue o WhatsApp Web e tente
  novamente. Se continuar, reinstale a extensão pelo pacote mais recente.
- **Reabri o popup e quero ver o andamento:** com **Manter ao fechar** ligado, a barra de
  progresso e as últimas linhas da atividade reaparecem com a mensagem "Exportação em andamento:
  acompanhamento retomado". Se não reaparecerem, a exportação já terminou ou o WhatsApp Web foi
  recarregado (o que interrompe a exportação).
- **A exportação parou ao fechar o popup:** é o comportamento padrão. Para continuar com o
  popup fechado, ligue o interruptor **Manter ao fechar**, no topo do popup, antes de exportar
  (ou durante a exportação).
- **Exportação lenta:** ajuste **Downloads simultâneos** conforme a conexão; vídeos grandes
  levam mais tempo.
- **Não aparece a release nova:** confira a aba **Actions**; o workflow "Releases" precisa ter
  terminado com sucesso.

## Contribuição

Relatos de problemas (issues) e pull requests são bem-vindos. Ao relatar um problema, informe o navegador e a versão
dele, a versão do SaveChat e a mensagem exibida no quadro **Atividade**. As regras de
contribuição (idioma, tom formal, exemplos neutros, versionamento por arquivo e ciclo de
verificação) estão em [CLAUDE.md](CLAUDE.md); antes de abrir um pull request, execute
`npm run qualidade`.

## Créditos e licença

- **Autor original:** [Jstarzz](https://github.com/Jstarzz), criador do projeto.
- **Edição, análise e manutenção desta versão:** Ruda Gabriel.

Os créditos ficam somente na documentação do projeto (arquivos .md) e no LICENSE; o aplicativo não exibe nomes de autores.

Código sob a licença [MIT](LICENSE). A biblioteca wa-js em `inpage/vendor` segue a própria
licença (Apache-2.0), e o fflate, a licença MIT.
