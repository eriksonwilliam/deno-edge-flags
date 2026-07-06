import { assert, assertEquals } from "@std/assert";
import { createApp } from "../src/infrastructure/http/app.ts";
import { FlagService } from "../src/application/service.ts";
import { InMemoryFlagRepository } from "../src/infrastructure/memory_repository.ts";
import type { FlagRepository } from "../src/application/ports.ts";

function newApp() {
  return createApp(new FlagService(new InMemoryFlagRepository()));
}

async function createFlag(
  app: ReturnType<typeof newApp>,
  body: Record<string, unknown>,
): Promise<Response> {
  return await app.request("/flags", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

Deno.test("GET /health", async () => {
  const res = await newApp().request("/health");
  assertEquals(res.status, 200);
  assertEquals((await res.json()).status, "ok");
});

Deno.test("GET /openapi.json e /docs", async () => {
  const app = newApp();
  const spec = await app.request("/openapi.json");
  assertEquals(spec.status, 200);
  assertEquals((await spec.json()).openapi, "3.0.3");

  const docs = await app.request("/docs");
  assertEquals(docs.status, 200);
  assert((await docs.text()).includes("swagger-ui"));
});

Deno.test("POST /flags cria (201) com defaults", async () => {
  const app = newApp();
  const res = await createFlag(app, { key: "minima" });
  assertEquals(res.status, 201);
  const body = await res.json();
  assertEquals(body.enabled, false);
  assertEquals(body.rolloutPercentage, 0);
});

Deno.test("POST /flags cria com valores explicitos", async () => {
  const res = await createFlag(newApp(), { key: "k", enabled: true, rolloutPercentage: 30 });
  assertEquals(res.status, 201);
  assertEquals((await res.json()).rolloutPercentage, 30);
});

Deno.test("POST /flags invalida retorna 400", async () => {
  const res = await createFlag(newApp(), { key: "chave invalida" });
  assertEquals(res.status, 400);
  assertEquals((await res.json()).error, "ValidationError");
});

Deno.test("fluxo completo list/get/put/evaluate/delete", async () => {
  const app = newApp();
  await createFlag(app, { key: "k", enabled: true, rolloutPercentage: 100 });

  assertEquals((await app.request("/flags")).status, 200);

  const get = await app.request("/flags/k");
  assertEquals(get.status, 200);
  assertEquals((await get.json()).key, "k");

  const put = await app.request("/flags/k", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ enabled: true, rolloutPercentage: 50 }),
  });
  assertEquals(put.status, 200);
  assertEquals((await put.json()).rolloutPercentage, 50);

  const evalOn = await app.request("/flags/k/evaluate?subject=usuario");
  assertEquals(evalOn.status, 200);
  const evalBody = await evalOn.json();
  assertEquals(evalBody.key, "k");
  assertEquals(typeof evalBody.enabled, "boolean");

  const del = await app.request("/flags/k", { method: "DELETE" });
  assertEquals(del.status, 204);
  assertEquals((await app.request("/flags/k")).status, 404);
});

Deno.test("evaluate sem subject usa string vazia", async () => {
  const app = newApp();
  await createFlag(app, { key: "k", enabled: true, rolloutPercentage: 100 });
  const res = await app.request("/flags/k/evaluate");
  assertEquals(res.status, 200);
  assertEquals((await res.json()).subject, "");
});

Deno.test("GET inexistente retorna 404", async () => {
  const res = await newApp().request("/flags/nada");
  assertEquals(res.status, 404);
  assertEquals((await res.json()).error, "FlagNotFoundError");
});

Deno.test("erro inesperado retorna 500", async () => {
  const faulty: FlagRepository = {
    save() {},
    findByKey: () => undefined,
    findAll: () => {
      throw new Error("falha de infraestrutura");
    },
    deleteByKey: () => false,
  };
  const app = createApp(new FlagService(faulty));
  const res = await app.request("/flags");
  assertEquals(res.status, 500);
  assertEquals((await res.json()).error, "InternalServerError");
});
