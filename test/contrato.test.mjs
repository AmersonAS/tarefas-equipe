import { test } from "node:test";
import assert from "node:assert/strict";
import { validarTitulo, concluir, pendentes, podeVer, decidirCanario } from "../src/regras.mjs";
import { criarServico } from "../src/servico.mjs";

test("validarTitulo aceita e apara o texto", () => assert.deepEqual(validarTitulo("  Estudar TDD  "), { ok: true, titulo: "Estudar TDD" }));
test("validarTitulo recusa vazio e só espaços", () => { assert.equal(validarTitulo("").ok, false); assert.equal(validarTitulo("   ").ok, false); });
test("validarTitulo aceita 80 e recusa 81 caracteres", () => { assert.equal(validarTitulo("a".repeat(80)).ok, true); const r = validarTitulo("a".repeat(81)); assert.equal(r.ok, false); assert.equal(typeof r.erro, "string"); });
test("validarTitulo recusa o que não é texto", () => { assert.equal(validarTitulo(undefined).ok, false); assert.equal(validarTitulo(42).ok, false); });
test("concluir devolve uma cópia e não muda a original", () => { const t = { id: 1, titulo: "x", feita: false }; const c = concluir(t); assert.equal(c.feita, true); assert.equal(t.feita, false); assert.notEqual(c, t); assert.equal(c.titulo, "x"); });
test("pendentes lista só as não feitas", () => assert.deepEqual(pendentes([{ id: 1, feita: true }, { id: 2, feita: false }, { id: 3 }]).map(t => t.id), [2, 3]));
test("podeVer só deixa entrar quem é da equipe", () => { const eq = { id: "e1", membros: ["ana", "bia"] }; assert.equal(podeVer("ana", eq), true); assert.equal(podeVer("zé", eq), false); assert.equal(podeVer("ana", { id: "e2", membros: [] }), false); });
test("canário: avançar, segurar e rollback", () => {
  assert.equal(decidirCanario({ requisicoes: 1000, erros: 5, limite: 0.01 }), "avancar");
  assert.equal(decidirCanario({ requisicoes: 1000, erros: 15, limite: 0.01 }), "segurar");
  assert.equal(decidirCanario({ requisicoes: 1000, erros: 50, limite: 0.01 }), "rollback");
  assert.equal(decidirCanario({ requisicoes: 0, erros: 0, limite: 0.01 }), "segurar");
});

function repoFalso() { const dados = []; return { dados, salvar: async t => { dados.push(t); return t; }, todas: async id => dados.filter(t => t.equipeId === id) }; }
const equipe = { id: "e1", membros: ["ana"] };
test("serviço: quem não é da equipe recebe 403 e nada é salvo", async () => {
  const repo = repoFalso(), s = criarServico(repo);
  const r = await s.adicionar("intruso", equipe, "Plano secreto");
  assert.equal(r.ok, false); assert.equal(r.status, 403); assert.equal(repo.dados.length, 0);
  assert.deepEqual(await s.listar("intruso", equipe), { ok: false, status: 403 });
});
test("serviço: título inválido não é salvo", async () => {
  const repo = repoFalso(), s = criarServico(repo);
  const r = await s.adicionar("ana", equipe, "   ");
  assert.equal(r.ok, false); assert.equal(repo.dados.length, 0);
});
test("serviço: adiciona, valida e lista só as pendentes", async () => {
  const repo = repoFalso(), s = criarServico(repo);
  const r = await s.adicionar("ana", equipe, "  Escrever testes ");
  assert.equal(r.ok, true); assert.equal(repo.dados.length, 1); assert.equal(repo.dados[0].titulo, "Escrever testes"); assert.equal(repo.dados[0].equipeId, "e1"); assert.equal(repo.dados[0].feita, false);
  repo.dados.push({ id: 9, titulo: "Já feita", feita: true, equipeId: "e1" });
  const l = await s.listar("ana", equipe);
  assert.equal(l.ok, true); assert.deepEqual(l.tarefas.map(t => t.titulo), ["Escrever testes"]);
});
