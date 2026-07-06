import { assert, assertEquals, assertThrows } from "@std/assert";
import { FlagService } from "../src/application/service.ts";
import { InMemoryFlagRepository } from "../src/infrastructure/memory_repository.ts";
import { FlagNotFoundError } from "../src/domain/errors.ts";

function newService(): FlagService {
  return new FlagService(new InMemoryFlagRepository());
}

Deno.test("cria e consulta", () => {
  const service = newService();
  const created = service.create("k", true, 50);
  assertEquals(service.get(created.key).key, "k");
});

Deno.test("lista flags", () => {
  const service = newService();
  service.create("a", true, 10);
  service.create("b", false, 20);
  assertEquals(service.list().length, 2);
});

Deno.test("get inexistente lanca", () => {
  assertThrows(() => newService().get("nada"), FlagNotFoundError);
});

Deno.test("update altera a flag", () => {
  const service = newService();
  service.create("k", false, 0);
  const updated = service.update("k", true, 75);
  assertEquals(updated.enabled, true);
  assertEquals(updated.rolloutPercentage, 75);
});

Deno.test("remove flag", () => {
  const service = newService();
  service.create("k", true, 50);
  service.remove("k");
  assertThrows(() => service.get("k"), FlagNotFoundError);
});

Deno.test("remove inexistente lanca", () => {
  assertThrows(() => newService().remove("nada"), FlagNotFoundError);
});

Deno.test("evaluate via service", () => {
  const service = newService();
  service.create("k", true, 100);
  assert(service.evaluate("k", "usuario"));
});
