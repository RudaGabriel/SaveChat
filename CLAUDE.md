# Regras do projeto (para o assistente de código)

Projeto: **SaveChat** (antigo WhatSave), extensão de navegador (Manifest V3) que
exporta mídias, legendas e links do WhatsApp Web. Autor original: Jstarzz. Edição,
análise e manutenção: Ruda Gabriel.

## Ciclo de verificação

Antes de entregar qualquer tarefa:

1. Rode os testes e o lint: `npm install` (quando necessário) e depois `npm run qualidade`, que executa o ESLint, os testes automatizados, os testes de navegador (popup e "Carregar mais mensagens") e a validação do pacote do Firefox. Quando a tela mudar, confira também as capturas geradas em `testes/navegador/`. Se algum desses itens não existir, diga isso explicitamente.
2. Releia o que mudou e compare, ponto por ponto, com o pedido original.
3. Se algo falhar, corrija a causa (não apenas o sintoma) e verifique novamente.
4. Só entregue quando tudo passar, com um resumo do que foi conferido e do que ficou pendente.

Não declare sucesso sem ter executado a verificação. A skill `verificar` (`.claude/skills/verificar/SKILL.md`) reúne estes passos.

## Agentes

O trabalho é distribuído em três níveis, conforme o raciocínio que a tarefa exige:

- **Tarefas simples e bem definidas** (trocas de texto, ajustes pontuais, buscas no código, atualização de versões, cabeçalhos e documentação) vão ao agente `executor` (`.claude/agents/executor.md`) com o modelo mais econômico ou com o modelo intermediário, sempre com effort máximo. Vários executores podem rodar em paralelo.
- **Tarefas que exigem análise moderada** (correções localizadas, testes novos, mudanças em poucos arquivos com regras claras) vão ao agente `executor` com o modelo intermediário.
- **Tarefas que exigem mais raciocínio** (planejamento, arquitetura, depuração difícil, decisões de projeto e mudanças amplas) ficam com o modelo mais capaz, que também coordena os demais agentes.
- A revisão de todo o trabalho é feita pelo agente `revisor` (`.claude/agents/revisor.md`), somente leitura, com o modelo mais capaz.
- O modelo de cada agente é escolhido na chamada, e não gravado nos arquivos do repositório.

## Regras gerais

- **Idioma:** o repositório (código, comentários, documentação, commits e PRs) é
  sempre pt-BR. A extensão é bilíngue: a interface e o registro de atividade têm
  textos em pt-BR e en-US, escolhidos pelo idioma do navegador (dicionário em
  `inpage/i18n.js`). Todo texto novo da extensão entra nos dois idiomas, com a
  mesma chave; o teste `testes/i18n.test.js` confere isso.
- **Somente leitura no WhatsApp:** a extensão nunca envia, apaga, edita, encaminha
  ou marca mensagens. Ela apenas lê o que o WhatsApp Web já carregou e salva
  arquivos na pasta Downloads do usuário. Nenhum dado sai do computador (sem
  servidores, telemetria ou análise de uso).
- **Código à prova de erros:** antes de entregar, procurar bugs e cenários de erro
  no próprio diff (entradas inválidas, rede caindo, aba fechada no meio, arquivos
  grandes, limites do navegador, Windows) e corrigir. O projeto é somente para
  computador (sem suporte a celulares ou tablets).
- **Changelog:** o cabeçalho de cada arquivo traz só a entrada da versão atual, neste
  formato: (1) a primeira linha, `// SaveChat — <caminho do arquivo>` (por exemplo,
  `// SaveChat — inpage/app.js`); (2) a linha da versão atual, no formato
  `Versão X.Y.Z (AAAA-MM-DD): <resumo>`; (3) a linha
  "Histórico completo das versões: CHANGELOG.md no repositório." Não há linha de autor:
  os créditos ficam somente nos arquivos `.md` e no `LICENSE`. Em CSS e HTML, o mesmo
  conteúdo fica dentro do comentário de bloco (`/* ... */` ou `<!-- ... -->`), com
  `SaveChat — <caminho do arquivo>` na primeira linha do comentário. O histórico
  completo fica no `CHANGELOG.md`: nova entrada no topo da seção do arquivo e tabela
  de versões atualizada. Toda mudança de código sobe a versão do arquivo. Arquivos
  JSON (sem comentários) ficam apenas na tabela e na seção do `CHANGELOG.md`.
- **README sempre atualizado:** toda mudança que o usuário perceba (recurso novo,
  tela, opção, comando interno, arquivo, dependência, versão, quantidade de testes)
  atualiza o `README.md` no mesmo PR — badges de versão/testes, badges de
  bibliotecas e tecnologias novas, as seções "Tecnologias e bibliotecas", "Uso no
  dia a dia", "Opções", "Comandos internos" e "Solução de problemas". Tudo explicado
  de forma clara para quem não é técnico.
- **Exemplos neutros:** placeholders, exemplos, testes e documentação sem nomes de
  pessoas, clientes, lojas ou marcas (ex.: "Celular do Caixa 1", VENDEDOR A,
  FULANO). Números de telefone de teste só com zeros (ex.: `5500000000001`).
- **Projeto autônomo:** sem menções a outros projetos nem citações de terceiros.
  Os créditos são do autor original, Jstarzz, e de Ruda Gabriel (edição, análise e
  manutenção) e ficam somente nos arquivos `.md` do projeto (README e demais
  documentos) e no `LICENSE` (exigido pela licença MIT). O aplicativo
  (`manifest.json`, popup, textos da interface e cabeçalhos dos arquivos de código)
  não exibe nomes de autores. A única exceção é a biblioteca wa-js em
  `inpage/vendor`, cuja licença exige manter o aviso de direitos autorais.
- **Informações sempre atuais:** a cada mudança, procurar e corrigir no projeto
  inteiro o que ficou desatualizado — README (badges, versões, contagem de testes,
  lista de arquivos, comandos internos, opções, solução de problemas), tabela e
  seções do `CHANGELOG.md` (todo arquivo versionado tem linha e seção), cabeçalhos
  de versão, `APP_VERSION` (em `inpage/app.js` e `popup.js`, sempre iguais à
  versão do `manifest.json` e do `package.json`), comentários que citem arquivos,
  funções ou comportamentos que não existem mais, textos de ajuda do popup e
  mensagens no registro. Nada pode descrever o sistema como ele era antes. O
  teste `testes/projeto.test.js` confere parte disso automaticamente.
- **Ortografia e tom formal:** em toda mudança, revisar a ortografia, a acentuação,
  a pontuação e a concordância de todos os textos tocados (popup, avisos, mensagens
  de erro, registro, README, CHANGELOG, comentários, commits e PRs). O tom deve ser
  formal, em português do Brasil: sem gírias nem expressões coloquiais ("pra",
  "tá", "dá pra", "de novo", "sozinho" no sentido de "automaticamente"). O que não
  estiver formal é reescrito formalmente no mesmo PR.
- **Arquivos do Windows:** se forem criados scripts `.ps1`, `.bat` ou `.vbs`, eles
  ficam 100% ASCII (acentos exibidos na tela escritos como `\uXXXX`) e preservam
  BOM/CRLF onde existirem.
- **Bibliotecas de terceiros:** os arquivos em `inpage/vendor` nunca são editados
  manualmente. A wa-js (`wppconnect-wa-wrapped.js`) só pode ser substituída pelo
  arquivo `dist/wppconnect-wa.js` de uma versão oficial publicada no npm
  (`@wppconnect/wa-js`), com as licenças atualizadas; o `fflate.js` é gerado por
  `npm run atualizar:fflate`. Toda biblioteca usa versão exata no `package.json`
  e aparece na seção "Tecnologias e bibliotecas" do README.
- **Releases:** são automáticas, criadas pelo GitHub Actions (`.github/workflows/release.yml`)
  quando uma versão nova chega à `main`. Nunca crie release manualmente. Antes de subir
  a versão, escreva a seção da versão no `CHANGELOG.md`: ela se torna o texto da release.
- **Ícone:** os desenhos-fonte ficam em `design/icone/` e os PNG são gerados com
  `npm run icones`. Não use logotipos nem cores de marcas de terceiros.
- **Pull requests:** depois de abrir o PR e com os testes verdes, **fazer o merge
  automaticamente** (autorizado pelo dono do repositório) — não esperar aprovação
  manual.
