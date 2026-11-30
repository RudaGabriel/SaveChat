---
name: verificar
description: Ciclo de verificação obrigatório antes de entregar qualquer tarefa
---

# Verificar antes de entregar

Use esta skill antes de dar qualquer tarefa por concluída.

## Passos

1. Rode os testes do projeto: `npm install` (quando necessário) e depois `npm test` e `npm run test:navegador`. Se não houver testes, diga isso explicitamente.
2. Rode o lint do projeto com `npm run lint`. Se não houver lint, diga isso explicitamente.
3. Para conferir tudo de uma vez, rode `npm run qualidade`, que reúne lint, testes, testes de navegador e validação do pacote do Firefox.
4. Releia cada arquivo alterado e compare com o pedido original, ponto por ponto.
5. Se algo falhar, corrija a causa (não só o sintoma) e volte ao passo 1.
6. Só entregue quando tudo passar. Inclua um resumo do que foi conferido e do que ficou pendente.

## Checagens extras

- Procure erros de sintaxe, variáveis não definidas, caminhos errados e casos de borda (vazio, nulo, zero, valor muito grande).
- Não declare sucesso sem ter executado a verificação.

## Manutenção

Se um mesmo erro se repetir, atualize esta skill com a verificação que teria evitado o erro.
