# Histórico de versões — SaveChat (antigo WhatSave)

Todas as mudanças relevantes do projeto ficam registradas aqui. A entrada mais
recente fica sempre no topo de cada seção. O cabeçalho de cada arquivo traz
somente a entrada da versão atual.

Autor original: Jstarzz. Edição, análise e manutenção: Ruda Gabriel.

## Versões atuais dos arquivos

| Arquivo | Versão | Data |
|---|---|---|
| `manifest.json` | 1.7.3 | 2026-12-03 |
| `package.json` | 1.7.3 | 2026-12-03 |
| `background.js` | 1.7.0 | 2026-12-02 |
| `content.js` | 1.7.0 | 2026-12-02 |
| `popup.html` | 1.7.3 | 2026-12-03 |
| `popup.js` | 1.7.3 | 2026-12-03 |
| `popup.css` | 1.7.3 | 2026-12-03 |
| `inpage/app.js` | 1.7.3 | 2026-12-03 |
| `testes/ambiente.js` | 1.7.0 | 2026-12-02 |
| `testes/fabrica.js` | 1.7.0 | 2026-12-02 |
| `testes/executar.mjs` | 1.7.0 | 2026-12-02 |
| `testes/verificar-sintaxe.mjs` | 1.7.0 | 2026-12-02 |
| `testes/datas.test.js` | 1.7.0 | 2026-12-02 |
| `testes/legendas.test.js` | 1.7.1 | 2026-12-03 |
| `testes/links.test.js` | 1.7.0 | 2026-12-02 |
| `testes/nomes.test.js` | 1.7.0 | 2026-12-02 |
| `testes/ordem.test.js` | 1.7.0 | 2026-12-02 |
| `testes/projeto.test.js` | 1.7.1 | 2026-12-03 |
| `testes/zip.test.js` | 1.7.0 | 2026-12-02 |
| `testes/navegador/popup.mjs` | 1.7.3 | 2026-12-03 |
| `testes/carregar-mais.test.js` | 1.7.0 | 2026-12-02 |
| `testes/navegador/carregar-mais.mjs` | 1.7.2 | 2026-12-03 |
| `ferramentas/gerar-firefox.mjs` | 1.7.0 | 2026-12-02 |
| `ferramentas/atualizar-fflate.mjs` | 1.7.0 | 2026-12-02 |
| `eslint.config.mjs` | 1.7.0 | 2026-12-02 |
| `CLAUDE.md` | 1.4.0 | 2026-12-02 |
| `.claude/agents/executor.md` | 1.0.0 | 2026-11-30 |
| `.claude/agents/revisor.md` | 1.0.0 | 2026-11-30 |
| `.claude/skills/verificar/SKILL.md` | 1.0.0 | 2026-11-30 |
| `inpage/i18n.js` | 1.7.3 | 2026-12-03 |
| `testes/i18n.test.js` | 1.7.0 | 2026-12-02 |
| `testes/opcoes.test.js` | 1.7.0 | 2026-12-02 |
| `testes/pacote.test.js` | 1.7.2 | 2026-12-03 |
| `testes/releases.test.js` | 1.7.0 | 2026-12-02 |
| `testes/icones.test.js` | 1.7.0 | 2026-12-02 |
| `ferramentas/pacote.mjs` | 1.7.2 | 2026-12-03 |
| `ferramentas/gerar-pacote.mjs` | 1.7.0 | 2026-12-02 |
| `ferramentas/notas-da-versao.mjs` | 1.7.1 | 2026-12-03 |
| `ferramentas/publicar-releases.mjs` | 1.7.0 | 2026-12-02 |
| `ferramentas/gerar-icones.mjs` | 1.7.0 | 2026-12-02 |
| `ferramentas/gerar-capturas.mjs` | 1.7.2 | 2026-12-03 |
| `.github/workflows/release.yml` | 1.7.0 | 2026-12-02 |
| `.github/historico-versoes.json` | 1.0.0 | 2026-12-01 |
| `_locales/en/messages.json` | 1.7.0 | 2026-12-02 |
| `_locales/pt_BR/messages.json` | 1.7.0 | 2026-12-02 |
| `_locales/pt/messages.json` | 1.7.0 | 2026-12-02 |
| `_locales/pt_PT/messages.json` | 1.7.0 | 2026-12-02 |
| `design/icone/icone.svg` | 1.7.0 | 2026-12-02 |
| `design/icone/icone-pequeno.svg` | 1.7.0 | 2026-12-02 |
| `assets/logo.svg` | 1.7.0 | 2026-12-02 |

## Extensão 1.7.3 (2026-12-03)

- **Barra de progresso ao reabrir o popup:** com "Manter ao fechar" ligado, a exportação continuava com o popup fechado, mas, ao reabri-lo, a barra de progresso não aparecia. Agora o popup pergunta à página se há uma exportação em andamento e retoma a barra no ponto atual, junto com as últimas linhas do registro de atividade (com o horário original de cada uma).
- **Opções da exportação lado a lado:** o seletor de Downloads simultâneos e a caixa de Análise profunda ficam na mesma linha, acima do botão Exportar.
- **Dicas no visual do app:** as explicações que aparecem ao passar o mouse (Downloads simultâneos, Análise profunda, o interruptor "Manter ao fechar" e o nome da conversa nas estatísticas) deixam de usar a caixa padrão do navegador e ganham um balão próprio, escuro, com uma faixa na cor principal, seta e entrada suave. A dica também aparece ao navegar pelo teclado, some com Esc e nunca sai da janela do popup.

## Extensão 1.7.2 (2026-12-03)

- **Popup em duas colunas:** o popup passa a ter 800 × 600 px (o tamanho máximo permitido pelos navegadores). À esquerda ficam as configurações, a única área com rolagem; à direita, sempre visíveis, ficam os downloads simultâneos, a análise profunda, o botão Exportar e a atividade, acompanhada em tempo real. As explicações das duas opções aparecem ao passar o mouse sobre elas.
- **Interruptor "Manter ao fechar":** a opção de manter as atividades ao fechar o popup sai das opções e vira um interruptor no cabeçalho, do lado oposto ao nome. Ele mostra o estado atual e alerta, em vermelho, quando há uma tarefa em andamento que seria interrompida ao fechar o popup.
- **"Carregar mais mensagens" até o fim:** o carregamento deixa de parar após 5 rodadas e segue até o início real da conversa. Um novo clique no botão interrompe o carregamento. Quando o computador não tem mais mensagens guardadas, a extensão rola a conversa ao topo, encontra o aviso "Clique aqui para obter mensagens mais antigas do seu celular" e pede o restante ao celular; se o celular não responder, o registro explica o que fazer.
- **Somente computador:** a adaptação para celulares e tablets foi removida. O SaveChat é feito para navegadores de computador.

## Desenvolvimento (2026-12-03, sem nova versão da extensão)

- **Prévia social do repositório:** `npm run capturas` passa a gerar `docs/branding/previa-social.png` (1280 × 640), a imagem exibida quando o link do repositório é compartilhado. O envio é manual, em Settings → General → Social preview, pois o GitHub não oferece API para isso.

## Extensão 1.7.1 (2026-12-03)

- **Nomes de arquivo sem a miniatura da mídia:** em imagens, vídeos e figurinhas sem legenda, o WhatsApp Web guarda uma miniatura da mídia, codificada em base64, no corpo da mensagem. Com a opção de acrescentar a legenda ao nome ativada, esse conteúdo era confundido com uma legenda e gerava nomes enormes, como `0001_Conversa_9j_4AAQSkZJRg...jpg`. Agora ele é ignorado: o nome fica apenas com o número, a conversa e a data, e a coluna de legenda do índice CSV fica vazia.
- **Barras de rolagem redesenhadas:** a página do popup, a lista de conversas e o registro de atividade ganham barras em forma de cápsula, discretas, que se destacam ao passar o mouse e ficam na cor principal ao serem arrastadas.
- **Endereço novo do repositório:** o projeto passa a ficar em github.com/RudaGabriel/SaveChat. O link do rodapé do popup, a página inicial da extensão, o README, a política de privacidade e as notas das releases apontam para o endereço novo; o endereço antigo continua redirecionando para o novo. O identificador da extensão no Firefox não muda, para que a atualização funcione normalmente.

## Extensão 1.7.0 (2026-12-02)

- **Novo nome: SaveChat.** A extensão passa a se chamar SaveChat (antes WhatSave), um nome que não usa a marca de terceiros. Mudam o nome na lista de extensões, o título do popup, a pasta `Downloads/SaveChat/`, o ZIP `<Conversa>_SaveChat.zip` e os pacotes `SaveChat-<versão>.zip` e `SaveChat-<versão>-firefox.zip`. As releases das versões anteriores mantêm o nome WhatSave, com que foram publicadas. O identificador da extensão no Firefox não muda, para que a atualização funcione normalmente.
- **Ícone novo:** um balão de conversa claro com uma seta de download sobre um fundo âmbar, com balões translúcidos ao fundo que representam a exportação de várias mensagens de uma vez. O desenho é original, sem logotipos nem cores de marcas de terceiros, e tem uma versão simplificada para os tamanhos pequenos (16 e 32 pixels).
- **Créditos somente na documentação:** o aplicativo deixa de exibir nomes de autores (rodapé do popup, manifesto e cabeçalhos dos arquivos). Os créditos ao autor original, Jstarzz, e a Ruda Gabriel, responsável pela edição, análise e manutenção, ficam no README, nos demais documentos do projeto e no `LICENSE`.

## Desenvolvimento (2026-12-02, sem nova versão da extensão)

- O `CLAUDE.md` passa a distribuir as tarefas em três níveis: as simples vão ao agente `executor` com o modelo mais econômico ou com o intermediário; as de análise moderada, com o modelo intermediário; e as que exigem mais raciocínio ficam com o modelo mais capaz, que também coordena os agentes e revisa todo o trabalho.

## Extensão 1.6.6 (2026-12-01)

- **Textos formais:** os textos da interface em português, o README, o CHANGELOG, as regras do projeto e os comentários do código foram revisados para o tom formal, sem expressões coloquiais ("vira", "de novo", "na hora", "direto", "cai"). Na interface, a opção passa a se chamar "Manter a ordem da conversa", e as ajudas ficaram mais claras (por exemplo, "Cada mensagem com link é salva como um arquivo .txt." e "Para incluir itens antigos, use “Carregar mais mensagens”."). O exemplo de nome de arquivo usa "Conversa" em português (e "Chat" em inglês).

## Extensão 1.6.5 (2026-12-01)

- **README no novo formato:** banner no topo, título com o ícone, frase de apresentação, badges principais e uma imagem do popup aberto sobre a aba do navegador. As capturas ficam em tabelas lado a lado; os recursos, as limitações e a solução de problemas passam a ser listas com destaque em negrito; o uso no dia a dia ganha a tabela "Para… | Faça isto"; e há seções novas de Permissões (o motivo de cada permissão) e Contribuição. A tabela de comandos internos passa a incluir o comando `manterAtividades`.
- **Banner e cena do navegador gerados automaticamente:** o `npm run capturas` também gera `docs/branding/banner.png` e `docs/capturas/popup-no-navegador.png` a partir do popup real, com fundo neutro e conversas de exemplo.
- **Teste novo:** todas as imagens locais citadas no README precisam existir.

## Extensão 1.6.4 (2026-12-01)

- **"Carregar mais mensagens" mais rápido:** a espera depois de abrir a conversa podia ir até o limite de 8 segundos quando o WhatsApp Web identificava a conversa em outro formato (por exemplo, `@lid`). Agora a conversa pronta é reconhecida pelo próprio objeto da conversa, as medições são a cada 200 ms (no máximo 3 segundos), a conversa que já está aberta na tela não é reaberta e a rolagem segue assim que chegam mensagens. Na página de teste, o primeiro clique com ids nesse formato foi reduzido de 8,9 para 2,9 segundos.
- **Exportação e estatísticas sem espera inútil:** a espera antes de abrir a conversa foi reduzida de até 3 segundos para até 0,6 segundo e termina imediatamente quando o WhatsApp Web já tem as mensagens da conversa. Mensagens da mesma conversa em outro formato de id deixam de ser tratadas como de outra conversa.

## Extensão 1.6.3 (2026-12-01)

- **Fechar o popup interrompe as atividades:** ao fechar o popup, a exportação e o "Carregar mais mensagens" iniciados por ele param (a busca de mídias, os downloads em fila, a parte do ZIP em montagem e o índice). Para que continuem com o popup fechado, marque a nova opção **Manter atividades ao fechar o popup**. A opção fica salva e vale também para a atividade em andamento. Exportações iniciadas pelo console da página não são afetadas.
- **Barras de rolagem no tema do popup:** finas e escuras, no lugar das barras nativas do sistema.

## Extensão 1.6.2 (2026-12-01)

- **Estatísticas da conversa:** o nome da conversa selecionada aparece ao lado do título ("Estatísticas da conversa · nome"), em cor mais apagada. Nomes longos terminam em reticências, e o nome completo aparece ao passar o mouse.

## Extensão 1.6.1 (2026-12-01)

- **"Carregar mais mensagens" no primeiro clique:** quando a conversa ainda não estava aberta, o primeiro clique podia terminar sem trazer mensagens, e só o segundo funcionava. Agora a extensão espera a conversa terminar de abrir (ativa, desenhada na tela e com a contagem de mensagens estável) antes de buscar o histórico.
- **README:** ícone no topo, sumário, capturas de tela do popup (em português, em inglês e no celular), guia de uso passo a passo, arquitetura e referência completa das opções.

## Extensão 1.6.0 (2026-12-01)

- **Idioma da extensão:** a interface, o registro de atividade e as mensagens seguem o idioma do navegador. Português, em qualquer variante, usa pt-BR; os demais idiomas usam en-US. Nome e descrição na lista de extensões também seguem o idioma.
- **Novos recursos de exportação em massa:**
  - filtro de conversas por nome e botão "Selecionar visíveis", que marca só as conversas exibidas;
  - atalhos de período: últimos 7 dias, últimos 30 dias e últimos 12 meses;
  - organização em pastas por ano e mês (AAAA/MM);
  - índice CSV de cada conversa, com número, arquivo, tipo, data, legenda e tamanho, pronto para abrir no Excel (separador ";" em português e "," em inglês; UTF-8 com BOM);
  - limites de tamanho mínimo (KB) e máximo (MB), que valem somente para mídias;
  - pular arquivos duplicados, por conversa, pela impressão digital que o WhatsApp informa.
- **Numeração:** os itens descartados antes do download (tamanho declarado e duplicados) não deixam lacunas. Os descartados só depois do download, por falta de tamanho declarado, deixam lacunas, que refletem a ordem real da conversa.
- **Ícone novo:** balão de conversa com seta de download, desenhado para o projeto e sem o logotipo de terceiros.
- **Releases automáticas:** o GitHub Actions cria a release de cada versão publicada na main, com os pacotes de instalação (Chrome/Edge e Firefox) e as notas desta seção.
- **Leitura sem abrir a conversa:** a exportação e as estatísticas esperam até 3 segundos o WhatsApp Web carregar a conversa antes de abri-la, o que reduz a marcação de mensagens como lidas. O botão "Carregar mais mensagens" continua abrindo a conversa, porque precisa dela para mostrar o histórico antigo.
- **Segurança da exportação:** uma exportação não começa enquanto outra roda; a barra de progresso fecha com aviso se a página não confirmar o comando em 5 segundos; os nomes de arquivo são limitados a 200 bytes, sem dividir caracteres visíveis.

## Desenvolvimento (2026-11-30, sem nova versão da extensão)

- Ciclo de verificação e papéis dos agentes adicionados ao `CLAUDE.md`; a regra "Antes de entregar" foi incorporada ao ciclo.
- Agentes `executor` e `revisor` e a skill `verificar` criados em `.claude/`.
- Dois testes novos validam os agentes e a ausência de nomes de modelo nos arquivos do repositório (total de 66 testes).

## Extensão 1.5.0 (2026-11-16)

- Biblioteca wa-js atualizada de 4.4.3 para 4.8.0 (arquivo oficial, sem alterações), compatível com o WhatsApp Web atual. Isso elimina os avisos "Module … was not found" e "func is not a function" da versão antiga. Licenças incluídas em `inpage/vendor`.
- ZIP com compressão pelo fflate 0.8.3: textos e documentos ficam menores, mídias são apenas armazenadas e cada arquivo mantém a data da mensagem.
- Novas ferramentas de desenvolvimento: ESLint 9 (análise estática), Playwright 1.63 (testes de navegador), c8 12 (cobertura) e web-ext 10 (validação e empacotamento do Firefox).
- Pacote do Firefox validado pelo web-ext: declara que nenhum dado é coletado; Firefox mínimo 140 (Android 142).

## Extensão 1.4.3 (2026-11-16)

- "Carregar mais mensagens" corrigido: antes, a extensão rolava a lista lateral de conversas em vez do painel da conversa e podia clicar no aviso de criptografia. Agora usa a função interna do WhatsApp Web, a rolagem do painel correto e o botão de histórico do celular, e informa quantas mensagens foram carregadas.
- O aviso "'background.scripts' requires manifest version 2 or lower" não aparece mais no Chrome: o `manifest.json` é exclusivo do Chrome/Edge, e o pacote do Firefox é gerado com `npm run firefox`.

## Extensão 1.4.2 (2026-11-13)

- Subtítulo, rótulos das opções e mensagens do registro de atividade resumidos.

## Extensão 1.4.1 (2026-11-13)

- Textos de ajuda do popup resumidos, mais claros e diretos.

## Extensão 1.4.0 (2026-11-13)

- Interface, mensagens, comentários e documentação em português do Brasil.
- ZIP dividido automaticamente em partes de até 1 GB e 65.000 itens.
- Arquivos acima de 40 MB salvos diretamente pela página (limite de mensagens da extensão).
- Salvamento em ordem com memória limitada; período invertido corrigido automaticamente.
- O WhatsApp Web passa a abrir em uma nova aba; a aba atual não é mais substituída.
- Arquivos salvos em `Downloads/WhatSave/<Conversa>/`.
- Popup adaptado a celulares e tablets.
- Novos testes automatizados (`npm test`) e teste de navegador (`npm run test:navegador`).
- Removido o arquivo sem uso `inpage/wa-injector.js`.

## Extensão 1.3.9 (2026-09-24)

- Recuperação estrita de legendas (própria mídia, resposta direta e mensagem imediatamente seguinte).
- Linha do tempo canônica antes da numeração; número sequencial no início do nome.
- Opção "Preservar a ordem do chat", formatos de data configuráveis e exportação de links em `.txt`.

## Extensão 1.2.0

- Versão original do autor (Jstarzz).

## Histórico por arquivo

### `manifest.json`

- **1.7.3** (2026-12-03): versão 1.7.3.
- **1.7.2** (2026-12-03): versão 1.7.2.
- **1.7.1** (2026-12-03): versão 1.7.1; `homepage_url` aponta para github.com/RudaGabriel/SaveChat.
- **1.7.0** (2026-12-02): versão 1.7.0; título do botão SaveChat; campo "author" removido (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): versão 1.6.6.
- **1.6.5** (2026-12-01): versão 1.6.5.
- **1.6.4** (2026-12-01): versão 1.6.4.
- **1.6.3** (2026-12-01): versão 1.6.3.
- **1.6.2** (2026-12-01): versão 1.6.2.
- **1.6.1** (2026-12-01): versão 1.6.1.
- **1.6.0** (2026-12-01): versão 1.6.0; `default_locale` en; nome e descrição vindos de `_locales`; `inpage/i18n.js` em `web_accessible_resources`.
- **1.5.0** (2026-11-16): versão 1.5.0; `inpage/vendor/fflate.js` em `web_accessible_resources`; Firefox mínimo 140.
- **1.4.3** (2026-11-16): versão 1.4.3; `background` somente com `service_worker` (fim do aviso do Chrome).
- **1.4.2** (2026-11-13): versão 1.4.2.
- **1.4.1** (2026-11-13): versão 1.4.1.
- **1.4.0** (2026-11-13): descrição em português; versão 1.4.0; campos `author` e `homepage_url`; identificador do Firefox próprio deste repositório (`whatsave@rudagabriel.github.io`); título do botão da barra.
- **1.3.9** (2026-09-24): descrição atualizada para legendas e links; versão 1.3.9.
- **1.2.0**: versão original.

### `package.json`

- **1.7.3** (2026-12-03): versão 1.7.3.
- **1.7.2** (2026-12-03): versão 1.7.2.
- **1.7.1** (2026-12-03): versão 1.7.1; `homepage` e `repository` apontam para o repositório SaveChat.
- **1.7.0** (2026-12-02): versão 1.7.0; nome do pacote "savechat"; campos "author" e "contributors" removidos (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): versão 1.6.6.
- **1.6.5** (2026-12-01): versão 1.6.5.
- **1.6.4** (2026-12-01): versão 1.6.4.
- **1.6.3** (2026-12-01): versão 1.6.3.
- **1.6.2** (2026-12-01): versão 1.6.2.
- **1.6.1** (2026-12-01): versão 1.6.1; comando `capturas`.
- **1.6.0** (2026-12-01): versão 1.6.0; comandos `pacote` e `icones`.
- **1.5.0** (2026-11-16): versão 1.5.0; bibliotecas com versões exatas (fflate, ESLint, Playwright, c8 e web-ext); comandos `lint`, `cobertura`, `firefox:validar`, `firefox:empacotar`, `atualizar:fflate` e `qualidade`.
- **1.4.3** (2026-11-16): versão 1.4.3; comando `npm run firefox`; `test:navegador` executa também o teste de carregamento de mensagens.
- **1.4.2** (2026-11-13): versão 1.4.2.
- **1.4.1** (2026-11-13): versão 1.4.1.
- **1.4.0** (2026-11-13): criado, com os comandos `npm test`, `npm run verificar` e `npm run test:navegador`; sem dependências.

### `background.js`

- **1.7.0** (2026-12-02): registro com o prefixo [SaveChat]; cabeçalho sem linha de autor.
- **1.4.0** (2026-11-13): textos e comentários em português; nome de arquivo normalizado (sem `..`, sem barras invertidas ou segmentos vazios); registro com o prefixo `[WhatSave]`.
- **1.2.0**: versão original.

### `content.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): textos e comentários revisados para o tom formal.
- **1.6.3** (2026-12-01): avisa a página quando o popup é fechado (fim da conexão `wamd-popup`), para que as atividades iniciadas por ele sejam interrompidas.
- **1.4.0** (2026-11-13): textos e comentários em português; aceita somente mensagens da própria janela.
- **1.2.0**: versão original.

### `popup.html`

- **1.7.3** (2026-12-03): explicações de Downloads simultâneos e Análise profunda na dica personalizada (data-i18n-dica), no lugar do title nativo; seletor de downloads simultâneos e "Análise profunda" lado a lado, na mesma linha.
- **1.7.2** (2026-12-03): popup em duas colunas: configurações com rolagem à esquerda; opções da exportação (downloads simultâneos e análise profunda, com as explicações no title), botão Exportar e atividade fixos à direita; "Manter atividades" vira o interruptor inteligente "Manter ao fechar" no cabeçalho, do lado oposto ao nome.
- **1.7.1** (2026-12-03): link do rodapé para o endereço novo do repositório (github.com/RudaGabriel/SaveChat).
- **1.7.0** (2026-12-02): nome SaveChat no título e no topo; rodapé sem créditos de autoria (os créditos ficam somente na documentação); logotipo novo.
- **1.6.6** (2026-12-01): textos de ajuda revisados para o tom formal e "Manter a ordem da conversa".
- **1.6.3** (2026-12-01): caixa "Manter atividades ao fechar o popup" (`keepRunning`), com texto de ajuda.
- **1.6.2** (2026-12-01): nome da conversa ao lado do título das estatísticas (`statsChatName`).
- **1.6.0** (2026-12-01): textos com `data-i18n` (pt-BR ou en-US); "Selecionar visíveis"; controles de filtro, atalhos de período, pastas por data, índice CSV, limites de tamanho e pular duplicados; textos de ajuda em tom formal.
- **1.4.2** (2026-11-13): subtítulo e rótulos das opções resumidos.
- **1.4.1** (2026-11-13): textos de ajuda resumidos, mais claros e diretos.
- **1.4.0** (2026-11-13): interface em português; textos de ajuda revisados e fiéis ao funcionamento atual; datas com limite mínimo; créditos no rodapé.
- **1.3.9** (2026-09-24): opções de legenda, ordem do chat, formato de data e links.
- **1.2.0**: versão original.

### `popup.js`

- **1.7.3** (2026-12-03): versão do app (APP_VERSION) 1.7.3; dica personalizada no lugar do title nativo (aparece ao passar o mouse, após uma pequena espera, ou ao receber o foco pelo teclado; some ao sair, clicar, rolar ou com Esc; nunca sai da janela); ao reabrir o popup durante uma exportação, pede o estado à página e retoma a barra de progresso e o registro recente, com o horário original de cada linha.
- **1.7.2** (2026-12-03): versão do app (APP_VERSION) 1.7.2; "Carregar mais mensagens" segue até o fim do histórico (sem o limite de 5 rodadas), pode ser interrompido com um novo clique e avisa quando o celular não responde após 3 rodadas sem novidades; interruptor inteligente "Manter ao fechar" com quatro estados; atributo data-i18n-title; detecção de celular removida.
- **1.7.1** (2026-12-03): versão do app (APP_VERSION) 1.7.1 (endereço novo do repositório).
- **1.7.0** (2026-12-02): título da janela SaveChat; versão do app (APP_VERSION) 1.7.0; cabeçalho sem linha de autor.
- **1.6.6** (2026-12-01): comentários revisados para o tom formal; exemplo de nome de arquivo com "Conversa" (pt-BR) ou "Chat" (en-US); versão do app (APP_VERSION) 1.6.6.
- **1.6.5** (2026-12-01): versão do app (APP_VERSION) 1.6.5.
- **1.6.4** (2026-12-01): versão do app (APP_VERSION) 1.6.4.
- **1.6.3** (2026-12-01): opção "Manter atividades" (salva nas preferências, enviada em cada exportação e em cada "Carregar mais" e avisada à página quando muda); conexão aberta com o content script enquanto o popup estiver aberto; versão do app 1.6.3.
- **1.6.2** (2026-12-01): preenche o nome da conversa ao lado do título das estatísticas, com o nome completo no `title`; versão do app 1.6.2.
- **1.6.1** (2026-12-01): versão do app (APP_VERSION) 1.6.1.
- **1.6.0** (2026-12-01): textos em pt-BR ou en-US conforme o idioma do navegador; idioma enviado a cada comando; filtro e "Selecionar visíveis"; atalhos de 7, 30 e 365 dias contados em dias; limites de tamanho comparados em bytes, com aviso para máximo equivalente a zero byte e para texto não numérico; formato de data sincronizado após carregar as preferências; "Carregar mais mensagens" registra erros e cancela a espera; prazo de 5 s para a confirmação da página, contado a partir da entrega do comando, com a barra reaberta se a confirmação chegar depois.
- **1.5.0** (2026-11-16): injeta o fflate antes do app.js.
- **1.4.3** (2026-11-16): "Carregar mais mensagens" aguarda a resposta real da página, informa quantas mensagens vieram e para quando não há mais histórico.
- **1.4.2** (2026-11-13): mensagens do registro de atividade resumidas; `APP_VERSION` 1.4.2.
- **1.4.1** (2026-11-13): `APP_VERSION` atualizada para 1.4.1.
- **1.4.0** (2026-11-13): mensagens em português; WhatsApp Web aberto em nova aba; proteção contra resposta vazia de `executeScript`; validação do período; botão "Carregar mais mensagens" sempre restaurado; preferência inválida volta ao padrão; ajuste para celulares e tablets.
- **1.3.9** (2026-09-24): novas preferências e pré-visualização do nome do arquivo.
- **1.2.0**: versão original.

### `popup.css`

- **1.7.3** (2026-12-03): estilo da dica personalizada: balão escuro com borda sutil, faixa na cor principal, seta apontando para o elemento e entrada suave (sem animação quando o sistema pede menos movimento); seletor de downloads simultâneos e "Análise profunda" lado a lado (o texto pode quebrar em duas linhas sem empurrar o seletor).
- **1.7.2** (2026-12-03): popup de 800 × 600 px em duas colunas, com rolagem somente nas configurações; registro de atividade ocupa a altura que sobra; estilos do interruptor "Manter ao fechar"; rodapé em uma linha; adaptação para celulares removida.
- **1.7.1** (2026-12-03): barras de rolagem redesenhadas em toda área rolável: cápsula com trilho discreto e realce ao passar o mouse e na cor principal ao arrastar (Chrome e Edge); barra fina com realce no Firefox, onde ficam as propriedades padrão para não desativar o estilo no Chrome.
- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.3** (2026-12-01): barras de rolagem finas e escuras (`scrollbar-color` e `::-webkit-scrollbar`), com a cor `--scroll`.
- **1.6.2** (2026-12-01): título das estatísticas em linha com o nome da conversa, apagado e com reticências quando não cabe.
- **1.6.0** (2026-12-01): botões de período e de seleção sem quebra de linha; linha de filtro de conversas; cabeçalhos de seção que quebram em telas estreitas.
- **1.4.0** (2026-11-13): comentários em português; rodapé em coluna; ajuste para celulares e tablets.
- **1.3.9** (2026-09-24): estilos das novas opções.
- **1.2.0**: versão original.

### `inpage/app.js`

- **1.7.3** (2026-12-03): versão do app (APP_VERSION) 1.7.3; comando "estado", que informa ao popup reaberto se há uma exportação em andamento, o último progresso e as últimas 80 linhas do registro.
- **1.7.2** (2026-12-03): versão do app (APP_VERSION) 1.7.2; o botão de mensagens antigas do celular é encontrado também quando é um <div> sem role="button" e quando o histórico local se esgotou (a conversa é rolada ao topo para que ele apareça); o fim do histórico só é informado quando esse botão não existe; o resultado informa se o celular foi consultado.
- **1.7.1** (2026-12-03): versão do app (APP_VERSION) 1.7.1; a miniatura em base64 que o WhatsApp Web guarda no corpo de imagens, vídeos e figurinhas sem legenda deixa de ser usada como legenda (ela gerava nomes de arquivo enormes, como "0001_Conversa_9j_4AAQSkZJRg...jpg"), com a nova função pareceDadosBase64.
- **1.7.0** (2026-12-02): pasta Downloads/SaveChat e ZIP <Conversa>_SaveChat.zip; versão do app (APP_VERSION) 1.7.0; cabeçalho sem linha de autor.
- **1.6.6** (2026-12-01): comentários revisados para o tom formal ("ordem da conversa", sem expressões coloquiais); versão do app (APP_VERSION) 1.6.6.
- **1.6.5** (2026-12-01): versão do app (APP_VERSION) 1.6.5.
- **1.6.4** (2026-12-01): `mesmaConversa` reconhece a mesma conversa em formatos de id diferentes; `conversaEstaAtiva` compara o objeto da conversa ativa; `aguardarConversaAberta` mede a cada 200 ms (até 3 s) sem exigir o id no `data-id`; a conversa já aberta não é reaberta; a rolagem segue assim que chegam mensagens; `aguardarConversaCarregada` espera até 0,6 s e termina imediatamente quando o armazenamento tem a conversa.
- **1.6.3** (2026-12-01): interrupção das atividades iniciadas pelo popup quando ele é fechado (exportação, busca de mídias, downloads em fila, ZIP, índice e "Carregar mais mensagens"), a menos que "Manter atividades" esteja marcado; o processamento em ordem para sem travar; comando `manterAtividades`; versão do app 1.6.3.
- **1.6.2** (2026-12-01): versão do app (APP_VERSION) 1.6.2.
- **1.6.1** (2026-12-01): "Carregar mais mensagens" espera a conversa aberta ficar pronta (`aguardarConversaAberta`) antes de buscar o histórico, para que o primeiro clique funcione.
- **1.6.0** (2026-12-01): exportação em massa (filtros, pastas por data, índice CSV, limites de tamanho e duplicados); nomes limitados a 200 bytes sem dividir caracteres visíveis (`limitarNomeArquivo`); contagem de itens do ZIP sem o índice CSV (`itensDeMidia`); exportação única (`executarExportacao`) para o popup e para o console, com a guarda de execução antes da validação e o idioma fixo durante a exportação; confirmação ao popup (`inpage:ack`); espera, sem abrir a conversa, antes das estatísticas e da busca de mídias (`aguardarConversaCarregada`); tempo limite traduzido; data das estatísticas pelo idioma; índice ordenado por número.
- **1.5.0** (2026-11-16): ZIP com compressão pelo fflate (texto e documentos comprimidos, mídias apenas armazenadas, data da mensagem em cada arquivo), com o gerador próprio (`makeZipStore`) como alternativa automática; ajustes apontados pelo ESLint (variável sem uso, bloco vazio e escapes desnecessários).
- **1.4.3** (2026-11-16): `loadMoreMessages` reescrito (função interna do WhatsApp, rolagem somente de `#main`, botão do celular reconhecido pelo texto); removidas `findScrollContainer` e `findLoadEarlierButton`.
- **1.4.2** (2026-11-13): mensagens do registro de atividade resumidas; `APP_VERSION` 1.4.2.
- **1.4.1** (2026-11-13): `APP_VERSION` atualizada para 1.4.1.
- **1.4.0** (2026-11-13): textos e comentários em português; função `processarEmOrdem` (busca paralela, salvamento em ordem e memória limitada); ZIP em partes, montado como Blob sem cópias extras; arquivos acima de 40 MB salvos pela página; índice único de respostas; varreduras do DOM limitadas a uma por segundo; leitura de links em listas; nomes seguros para emoji e para o Windows; datas inválidas ignoradas e período invertido corrigido; trava de rolagem sempre liberada; mensagens aceitas somente da própria janela; pasta de destino `WhatSave`; funções internas expostas apenas no modo de teste.
- **1.3.9** (2026-09-24): recuperação estrita de legendas, ordem canônica do chat, formatos de data, exportação de links e ZIP com nomes em UTF-8.
- **1.2.0**: versão original.

### `testes/ambiente.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): carrega o dicionário de textos e simula o idioma do navegador; devolve a janela simulada.
- **1.5.0** (2026-11-16): opção de carregar o fflate; caminho absoluto para a cobertura.
- **1.4.0** (2026-11-13): criado; carrega o `inpage/app.js` em contexto isolado do Node.

### `testes/fabrica.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.4.0** (2026-11-13): criado; fábrica de mensagens simuladas.

### `testes/executar.mjs`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.4.0** (2026-11-13): criado; executor portátil dos testes.

### `testes/verificar-sintaxe.mjs`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): inclui `inpage/i18n.js` na verificação de sintaxe.
- **1.4.0** (2026-11-13): criado; verificação de sintaxe dos scripts.

### `testes/datas.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.4.0** (2026-11-13): criado; 4 testes do filtro de período.

### `testes/legendas.test.js`

- **1.7.1** (2026-12-03): 3 testes novos: a miniatura em base64 no corpo ou no campo de legenda é ignorada, e a função pareceDadosBase64 não confunde legendas, links e textos curtos.
- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): nomes de testes revisados para o tom formal.
- **1.4.0** (2026-11-13): criado; 13 testes da recuperação de legendas.

### `testes/links.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.4.0** (2026-11-13): criado; 8 testes da extração de links.

### `testes/nomes.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): nomes de testes revisados para o tom formal.
- **1.6.0** (2026-12-01): exemplo neutro ("Celular do Caixa 2"); testes do limite de 200 bytes e do corte que não divide emojis, bandeiras e sequências com ZWJ.
- **1.4.0** (2026-11-13): criado; 11 testes dos nomes de arquivo.

### `testes/ordem.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.4.0** (2026-11-13): criado; 6 testes de ordenação e processamento em ordem.

### `testes/projeto.test.js`

- **1.7.1** (2026-12-03): confere o endereço novo do repositório (github.com/RudaGabriel/SaveChat) no popup e no manifesto.
- **1.7.0** (2026-12-02): confere que os créditos ficam somente na documentação (sem autor no manifesto, no package.json, no popup e nos cabeçalhos); cabeçalho sem linha de autor.
- **1.6.5** (2026-12-01): confere se todas as imagens locais citadas no README existem, incluindo o banner e o popup aberto no navegador.
- **1.6.0** (2026-12-01): confere o idioma `pt` genérico em `_locales`, o badge de testes e a consistência das versões.
- **1.5.1** (2026-11-30): 2 testes novos (agentes e skill de verificação; ausência de nomes de modelo); total de 13.
- **1.5.0** (2026-11-16): 2 testes novos (versões exatas das bibliotecas e licenças de terceiros); total de 11.
- **1.4.3** (2026-11-16): 2 testes novos (manifesto sem `background.scripts` e geração do pacote do Firefox); total de 9.
- **1.4.0** (2026-11-13): criado; 7 testes de consistência de versões, cabeçalhos, CHANGELOG e README.

### `testes/zip.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.5.0** (2026-11-16): 2 testes novos (ZIP com o fflate e alternativa sem compressão); total de 6.
- **1.4.0** (2026-11-13): criado; 4 testes do gerador de ZIP.

### `testes/navegador/popup.mjs`

- **1.7.3** (2026-12-03): dica personalizada (nenhum title nativo, texto do idioma, dentro do popup, fecha com Esc) e retomada da barra de progresso e do registro ao reabrir o popup durante uma exportação.
- **1.7.2** (2026-12-03): popup de 800 × 600 px em duas colunas (somente as configurações rolam; opções da exportação, botão Exportar e atividade visíveis); interruptor com os quatro estados; "Carregar mais mensagens" até o fim, com parada e celular sem resposta; cenários de celular removidos.
- **1.7.1** (2026-12-03): confere as barras de rolagem redesenhadas: no Chromium, `::-webkit-scrollbar` de 10 px, sem as propriedades padrão que o desativariam.
- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): comentários revisados para o tom formal; exemplo de nome de arquivo com "Conversa" em português.
- **1.6.3** (2026-12-01): confere a conexão com o content script, a opção "Manter atividades" e as barras de rolagem estilizadas.
- **1.6.2** (2026-12-01): confere o nome da conversa nas estatísticas, o estilo apagado e as reticências em nomes longos.
- **1.6.0** (2026-12-01): valida o popup em pt-BR e en-US (computador e celular): textos, filtro e "Selecionar visíveis", atalhos de 7, 30 e 365 dias, limites de tamanho (KB e MB, texto não numérico e máximo equivalente a zero byte), preferências de data, confirmação da exportação (com prazo e confirmação tardia) e "Carregar mais mensagens".
- **1.5.0** (2026-11-16): o Playwright passa a ser instalado com `npm install`.
- **1.4.2** (2026-11-13): verificação da nova mensagem de período inválido.
- **1.4.0** (2026-11-13): criado; valida o popup no Chromium, no computador e no celular.

### `testes/carregar-mais.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.4.3** (2026-11-16): criado; 5 testes do reconhecimento do botão de mensagens antigas e da medição.

### `testes/navegador/carregar-mais.mjs`

- **1.7.2** (2026-12-03): cenários de histórico local esgotado com o botão do celular no topo (um <div> sem role="button") e de fim real do histórico.
- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): mensagens revisadas para o tom formal.
- **1.6.4** (2026-12-01): mede o tempo de cada cenário; conversa já aberta (sem nova abertura) e ids em outro formato (`@lid`), em que a espera não pode ir até o limite.
- **1.6.1** (2026-12-01): cenário de primeiro clique, com a conversa ainda abrindo (falha sem a correção).
- **1.6.0** (2026-12-01): carrega o dicionário de textos antes do app.js.
- **1.5.0** (2026-11-16): o Playwright passa a ser instalado com `npm install`.
- **1.4.3** (2026-11-16): criado; valida as três estratégias de "Carregar mais mensagens" em uma página que simula o WhatsApp Web.

### `ferramentas/gerar-firefox.mjs`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): a pasta de saída é avaliada por `avaliarPastaDeSaida` antes de ser apagada e recriada: recusa a raiz do disco, o projeto, pastas que o contêm e pastas do usuário que não são saídas deste pacote.
- **1.5.0** (2026-11-16): declara `data_collection_permissions` (nenhuma coleta) e Firefox mínimo 140 (Android 142), conforme o web-ext.
- **1.4.3** (2026-11-16): criado; gera o pacote do Firefox em `dist/firefox`.

### `ferramentas/atualizar-fflate.mjs`

- **1.7.0** (2026-12-02): invólucro com o nome SaveChat; cabeçalho sem linha de autor.
- **1.5.0** (2026-11-16): criado; gera `inpage/vendor/fflate.js` a partir do pacote npm, com invólucro que garante `window.fflate`.

### `eslint.config.mjs`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.1** (2026-12-01): o gerador de capturas usa as variáveis globais do navegador.
- **1.6.0** (2026-12-01): inclui `inpage/i18n.js` nas regras de navegador.
- **1.5.0** (2026-11-16): criado; regras recomendadas do ESLint para cada ambiente do projeto.

### `CLAUDE.md`

- **1.4.0** (2026-12-02): nome SaveChat (antigo WhatSave); formato do cabeçalho dos arquivos sem linha de autor; créditos somente nos arquivos `.md` e no `LICENSE`.
- **1.3.0** (2026-12-02): distribuição das tarefas em três níveis: simples (modelo mais econômico ou intermediário), análise moderada (modelo intermediário) e mais raciocínio (modelo mais capaz, que também coordena e revisa).
- **1.2.0** (2026-12-01): regra de idioma (extensão bilíngue, repositório em pt-BR), ciclo de verificação e agentes.
- **1.1.0** (2026-11-30): ciclo de verificação e papéis dos agentes adicionados; a regra "Antes de entregar" foi incorporada ao ciclo; título "Regras gerais" separa as regras do restante.

### `.claude/agents/executor.md`

- **1.0.0** (2026-11-30): criado; agente para tarefas pequenas e bem definidas, com effort máximo.

### `.claude/agents/revisor.md`

- **1.0.0** (2026-11-30): criado; agente de revisão somente leitura (ferramentas Read, Grep e Glob), com effort máximo.

### `.claude/skills/verificar/SKILL.md`

- **1.0.0** (2026-11-30): criada; ciclo de verificação obrigatório antes de entregar qualquer tarefa.

### `inpage/i18n.js`

- **1.7.3** (2026-12-03): aviso de acompanhamento retomado ao reabrir o popup durante uma exportação, nos dois idiomas.
- **1.7.2** (2026-12-03): textos do interruptor "Manter ao fechar" e de seus estados, ajuda da análise profunda, botão "Parar" do carregamento e avisos de carregamento interrompido e de celular sem resposta, nos dois idiomas.
- **1.7.0** (2026-12-02): nome SaveChat no título dos arquivos de link; chave popup.rodape2 (créditos no rodapé) removida nos dois idiomas; cabeçalho sem linha de autor.
- **1.6.6** (2026-12-01): textos em português revisados para o tom formal (ajudas do popup, "Manter a ordem da conversa" e "Nenhum item encontrado com esses filtros"); chave nova `popup.conversaExemplo`.
- **1.6.3** (2026-12-01): textos da opção "Manter atividades" e da interrupção ao fechar o popup.
- **1.6.0** (2026-12-01): criado; dicionário de textos (pt-BR e en-US) e escolha automática do idioma pelo navegador; chaves sem uso removidas; textos de ajuda em tom formal.

### `testes/i18n.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): criado; testes de paridade entre os idiomas, de marcadores e de chaves usadas no código.

### `testes/opcoes.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.6** (2026-12-01): nomes de testes e mensagens revisados para o tom formal.
- **1.6.4** (2026-12-01): testes da mesma conversa em formatos de id diferentes e das esperas curtas.
- **1.6.3** (2026-12-01): testes da interrupção ao fechar o popup (processamento em ordem, exportação pelo popup, "Manter atividades" e exportação pelo console).
- **1.6.0** (2026-12-01): criado; testes do CSV, da contagem de itens do ZIP, da guarda de exportação, da espera pela conversa, da confirmação e do resultado publicado pelo console.

### `testes/pacote.test.js`

- **1.7.2** (2026-12-03): confere que o pacote do Firefox não declara suporte ao Firefox para Android.
- **1.7.0** (2026-12-02): pacotes SaveChat-<versão>.zip; versões antigas mantêm o nome WhatSave; cabeçalho sem linha de autor.
- **1.6.1** (2026-12-01): o teste do gerador lê a versão do manifesto, em vez de fixá-la.
- **1.6.0** (2026-12-01): criado; testes da lista de arquivos obrigatórios por versão, da pasta de saída do Firefox (posix e Windows), da identificação de saída anterior e do gerador.

### `testes/releases.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): criado; checagem do workflow pelo texto do YAML (sem Python), notas das releases, plano de publicação e opções do publicador.

### `testes/icones.test.js`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): criado; 3 testes dos ícones (tamanhos, transparência e cor da marca).

### `ferramentas/pacote.mjs`

- **1.7.2** (2026-12-03): pacote do Firefox sem gecko_android (projeto somente para computador).
- **1.7.0** (2026-12-02): nomeDoProduto(versao): SaveChat a partir da 1.7.0 e WhatSave nas versões anteriores; cabeçalho sem linha de autor.
- **1.6.6** (2026-12-01): textos e comentários revisados para o tom formal.
- **1.6.0** (2026-12-01): criado; lista de arquivos de instalação e obrigatórios por versão (`arquivosObrigatorios`), manifesto do Firefox, `avaliarPastaDeSaida` e `ehSaidaDoPacoteFirefox`, que decidem se a pasta de saída pode ser apagada.

### `ferramentas/gerar-pacote.mjs`

- **1.7.0** (2026-12-02): pacotes SaveChat-<versão>.zip (versões anteriores à 1.7.0 mantêm WhatSave-<versão>.zip); cabeçalho sem linha de autor.
- **1.6.0** (2026-12-01): criado; gera os pacotes de instalação (Chrome/Edge e, a partir da 1.5.0, Firefox) e confere os arquivos obrigatórios da própria versão.

### `ferramentas/notas-da-versao.mjs`

- **1.7.1** (2026-12-03): link do CHANGELOG nas notas da release aponta para o repositório SaveChat.
- **1.7.0** (2026-12-02): instruções de instalação com o nome do pacote conforme a versão (SaveChat a partir da 1.7.0); cabeçalho sem linha de autor.
- **1.6.0** (2026-12-01): criado; monta o texto de cada release a partir do CHANGELOG (seção da versão, instruções de instalação e, a partir da 1.5.0, o pacote do Firefox para o computador).

### `ferramentas/publicar-releases.mjs`

- **1.7.0** (2026-12-02): título da release com o nome do produto conforme a versão; cabeçalho sem linha de autor.
- **1.6.6** (2026-12-01): textos e comentários revisados para o tom formal.
- **1.6.0** (2026-12-01): criado; publica as releases que ainda não existem, com os pacotes e as notas; remove as pastas temporárias mesmo quando algo falha; `lerOpcoes` recusa opções desconhecidas e valores ausentes.

### `ferramentas/gerar-capturas.mjs`

- **1.7.2** (2026-12-03): popup de 800 × 600 px em duas colunas; recortes do README ajustados (coluna da exportação inteira e configurações expandidas); captura de celular removida.
- **1.7.1** (2026-12-03): gera a prévia social do repositório (`docs/branding/previa-social.png`, 1280 × 640, fundo opaco e menos de 1 MB), exibida quando o link do repositório é compartilhado.
- **1.7.0** (2026-12-02): banner com o nome SaveChat e o ícone novo; cabeçalho sem linha de autor.
- **1.6.5** (2026-12-01): também gera o banner do README (`docs/branding/banner.png`), a cena do popup aberto no navegador (`docs/capturas/popup-no-navegador.png`, com fundo neutro) e a captura do topo do popup usada nas duas imagens (`docs/capturas/popup-topo.png`).
- **1.6.1** (2026-12-01): criado; gera as capturas de tela do README em `docs/capturas/`, com dados de exemplo neutros.

### `ferramentas/gerar-icones.mjs`

- **1.7.0** (2026-12-02): gera os PNG do ícone novo do SaveChat; cabeçalho sem linha de autor.
- **1.6.6** (2026-12-01): textos e comentários revisados para o tom formal.
- **1.6.0** (2026-12-01): criado; gera os PNG de `icons/` a partir de `design/icone/` (`npm run icones`).

### `.github/workflows/release.yml`

- **1.7.0** (2026-12-02): nome do produto SaveChat no cabeçalho; cabeçalho sem linha de autor (os créditos ficam somente na documentação).
- **1.6.0** (2026-12-01): releases automáticas pela main e modo manual `historico` para as versões antigas; cabeçalho na versão atual.
- **1.0.0** (2026-12-01): criado; workflow do GitHub Actions que cria as releases automaticamente.

### `.github/historico-versoes.json`

- **1.0.0** (2026-12-01): criado; commit de cada versão antiga, usado para publicar as releases históricas.

### `_locales/en/messages.json`

- **1.7.0** (2026-12-02): nome da extensão: SaveChat.
- **1.0.0** (2026-12-01): criado; nome e descrição da extensão em inglês (idioma padrão).

### `_locales/pt/messages.json`

- **1.7.0** (2026-12-02): nome da extensão: SaveChat.
- **1.6.0** (2026-12-01): criado; nome e descrição da extensão para qualquer variante do português (pt), com o mesmo texto do pt-BR.

### `_locales/pt_BR/messages.json`

- **1.7.0** (2026-12-02): nome da extensão: SaveChat.
- **1.0.0** (2026-12-01): criado; nome e descrição da extensão em português do Brasil.

### `_locales/pt_PT/messages.json`

- **1.7.0** (2026-12-02): nome da extensão: SaveChat.
- **1.0.0** (2026-12-01): criado; nome e descrição da extensão em português (variante pt-PT, com o mesmo texto do pt-BR).

### `design/icone/icone.svg`

- **1.7.0** (2026-12-02): ícone novo: balão de conversa claro com uma seta de download sobre fundo âmbar em degradê, com dois balões translúcidos ao fundo (a exportação de várias mensagens de uma vez).
- **1.0.0** (2026-12-01): criado; desenho do ícone (balão com seta de download).

### `design/icone/icone-pequeno.svg`

- **1.7.0** (2026-12-02): versão simplificada do ícone novo para 16 e 32 pixels e para o logotipo do popup: um só balão, maior, com a seta de download mais espessa.
- **1.0.0** (2026-12-01): criado; desenho simplificado do ícone para 16 e 32 px e para o logotipo do popup.

### `assets/logo.svg`

- **1.7.0** (2026-12-02): logotipo do popup igual ao desenho simplificado do ícone novo.
- **1.1.0** (2026-12-01): logotipo redesenhado com o desenho simplificado do ícone.
