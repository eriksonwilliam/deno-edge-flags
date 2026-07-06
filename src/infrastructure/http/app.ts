import { Hono } from "@hono/hono";
import type { FlagService } from "../../application/service.ts";
import type { FeatureFlag } from "../../domain/feature_flag.ts";
import { DomainError } from "../../domain/errors.ts";
import { openApiSpec, swaggerHtml } from "./openapi.ts";

function toResponse(flag: FeatureFlag) {
  return {
    key: flag.key,
    enabled: flag.enabled,
    rolloutPercentage: flag.rolloutPercentage,
  };
}

/** Monta a aplicacao Hono (adapter de entrada). */
export function createApp(service: FlagService): Hono {
  const app = new Hono();

  app.get("/health", (c) => c.json({ status: "ok" }));
  app.get("/openapi.json", (c) => c.json(openApiSpec));
  app.get("/docs", (c) => c.html(swaggerHtml));

  app.post("/flags", async (c) => {
    const body = await c.req.json();
    const flag = service.create(body.key, body.enabled ?? false, body.rolloutPercentage ?? 0);
    return c.json(toResponse(flag), 201);
  });

  app.get("/flags", (c) => c.json(service.list().map(toResponse)));

  app.get("/flags/:key", (c) => c.json(toResponse(service.get(c.req.param("key")))));

  app.put("/flags/:key", async (c) => {
    const body = await c.req.json();
    const flag = service.update(c.req.param("key"), body.enabled, body.rolloutPercentage);
    return c.json(toResponse(flag));
  });

  app.delete("/flags/:key", (c) => {
    service.remove(c.req.param("key"));
    return c.body(null, 204);
  });

  app.get("/flags/:key/evaluate", (c) => {
    const key = c.req.param("key");
    const subject = c.req.query("subject") ?? "";
    return c.json({ key, subject, enabled: service.evaluate(key, subject) });
  });

  app.onError((err, c) => {
    if (err instanceof DomainError) {
      return c.json({ error: err.name, message: err.message }, err.status);
    }
    return c.json({ error: "InternalServerError", message: "erro interno" }, 500);
  });

  return app;
}
