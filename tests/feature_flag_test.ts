import { assert, assertEquals, assertThrows } from "@std/assert";
import { FeatureFlag } from "../src/domain/feature_flag.ts";
import { ValidationError } from "../src/domain/errors.ts";

Deno.test("cria flag valida e normaliza a chave", () => {
  const flag = FeatureFlag.create("  novo-checkout  ", true, 25);
  assertEquals(flag.key, "novo-checkout");
  assertEquals(flag.enabled, true);
  assertEquals(flag.rolloutPercentage, 25);
});

Deno.test("rejeita chave vazia ou invalida", () => {
  assertThrows(() => FeatureFlag.create("   ", true, 10), ValidationError);
  assertThrows(() => FeatureFlag.create("chave invalida", true, 10), ValidationError);
});

Deno.test("rejeita rollout fora de 0..100 ou nao inteiro", () => {
  assertThrows(() => FeatureFlag.create("k", true, -1), ValidationError);
  assertThrows(() => FeatureFlag.create("k", true, 101), ValidationError);
  assertThrows(() => FeatureFlag.create("k", true, 12.5), ValidationError);
});

Deno.test("update altera estado com validacao", () => {
  const flag = FeatureFlag.create("k", false, 0);
  flag.update(true, 100);
  assertEquals(flag.enabled, true);
  assertEquals(flag.rolloutPercentage, 100);
  assertThrows(() => flag.update(true, 200), ValidationError);
});

Deno.test("evaluate: desabilitada sempre retorna false", () => {
  const flag = FeatureFlag.create("k", false, 100);
  assertEquals(flag.evaluate("qualquer"), false);
});

Deno.test("evaluate: 100% habilitada sempre retorna true", () => {
  const flag = FeatureFlag.create("k", true, 100);
  assert(flag.evaluate("usuario-1"));
  assert(flag.evaluate("usuario-2"));
});

Deno.test("evaluate: 0% habilitada sempre retorna false", () => {
  const flag = FeatureFlag.create("k", true, 0);
  assertEquals(flag.evaluate("usuario-1"), false);
});

Deno.test("evaluate e deterministico para o mesmo subject", () => {
  const flag = FeatureFlag.create("k", true, 50);
  assertEquals(flag.evaluate("estavel"), flag.evaluate("estavel"));
});
