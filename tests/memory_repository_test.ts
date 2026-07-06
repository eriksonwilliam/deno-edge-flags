import { assert, assertEquals } from "@std/assert";
import { InMemoryFlagRepository } from "../src/infrastructure/memory_repository.ts";
import { FeatureFlag } from "../src/domain/feature_flag.ts";

Deno.test("salva e busca por chave", () => {
  const repo = new InMemoryFlagRepository();
  const flag = FeatureFlag.create("k", true, 50);
  repo.save(flag);
  assertEquals(repo.findByKey("k")?.key, "k");
});

Deno.test("busca inexistente retorna undefined", () => {
  const repo = new InMemoryFlagRepository();
  assertEquals(repo.findByKey("nada"), undefined);
});

Deno.test("lista todas", () => {
  const repo = new InMemoryFlagRepository();
  repo.save(FeatureFlag.create("a", true, 10));
  repo.save(FeatureFlag.create("b", false, 20));
  assertEquals(repo.findAll().length, 2);
});

Deno.test("remove por chave", () => {
  const repo = new InMemoryFlagRepository();
  repo.save(FeatureFlag.create("k", true, 50));
  assert(repo.deleteByKey("k"));
  assertEquals(repo.deleteByKey("k"), false);
});
