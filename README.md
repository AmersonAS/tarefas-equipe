# Tarefas da Equipe (modelo do Bitu · Nível 5)

Complete as funções de `src/` até todos os testes de `test/contrato.test.mjs` passarem. Rode no seu computador:

```
node --test
```

A cada `git push`, o GitHub Actions roda os mesmos testes (aba **Actions** do repositório). O Bitu lê o resultado pela API pública do GitHub.

## O que cada arquivo faz
- `src/regras.mjs`: regras puras (validar título, concluir, listar pendentes, quem pode ver, decisão do canário).
- `src/servico.mjs`: o serviço usa um **repositório** que entra de fora (injeção), para trocar por um falso nos testes.

## Contrato (o que os testes esperam)
1. `validarTitulo(texto)` devolve `{ ok: true, titulo }` com o texto sem espaços nas pontas, ou `{ ok: false, erro }` se estiver vazio ou passar de 80 caracteres.
2. `concluir(tarefa)` devolve uma **cópia** com `feita: true` (sem mudar a original).
3. `pendentes(lista)` devolve só as tarefas com `feita` falso.
4. `podeVer(usuario, equipe)` é `true` só se `equipe.membros` inclui `usuario`.
5. `criarServico(repositorio)` devolve `{ adicionar(usuario, equipe, titulo), listar(usuario, equipe) }`. `adicionar` valida o título e chama `repositorio.salvar(tarefa)`; quem não é da equipe recebe `{ ok: false, status: 403 }`; `listar` devolve as pendentes de `repositorio.todas(equipe.id)`.
6. `decidirCanario({ requisicoes, erros, limite })` devolve `"avancar"` (taxa de erro abaixo do limite), `"segurar"` (até o dobro do limite) ou `"rollback"` (acima do dobro). Sem requisições: `"segurar"`.

## Antes de entregar
- [ ] Os testes passam (Actions verde).
- [ ] O README explica as camadas e como rodar.
- [ ] Nenhuma chave ou senha no repositório.
