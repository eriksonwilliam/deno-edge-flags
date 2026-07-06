export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "deno-edge-flags API",
    description: "Feature flags com rollout percentual deterministico (Deno + Hono).",
    version: "0.1.0",
  },
  tags: [{ name: "flags", description: "Operacoes de feature flags" }],
  paths: {
    "/health": {
      get: { summary: "Health check", responses: { "200": { description: "OK" } } },
    },
    "/flags": {
      post: {
        tags: ["flags"],
        summary: "Cria uma flag",
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/CreateFlagRequest" } },
          },
        },
        responses: {
          "201": {
            description: "Flag criada",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Flag" } } },
          },
          "400": { $ref: "#/components/responses/Error" },
        },
      },
      get: {
        tags: ["flags"],
        summary: "Lista as flags",
        responses: {
          "200": {
            description: "Lista de flags",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Flag" } },
              },
            },
          },
        },
      },
    },
    "/flags/{key}": {
      get: {
        tags: ["flags"],
        summary: "Busca uma flag",
        parameters: [{ name: "key", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "200": {
            description: "Flag",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Flag" } } },
          },
          "404": { $ref: "#/components/responses/Error" },
        },
      },
      put: {
        tags: ["flags"],
        summary: "Atualiza uma flag",
        parameters: [{ name: "key", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/UpdateFlagRequest" } },
          },
        },
        responses: {
          "200": {
            description: "Flag atualizada",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Flag" } } },
          },
          "400": { $ref: "#/components/responses/Error" },
          "404": { $ref: "#/components/responses/Error" },
        },
      },
      delete: {
        tags: ["flags"],
        summary: "Remove uma flag",
        parameters: [{ name: "key", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          "204": { description: "Removida" },
          "404": { $ref: "#/components/responses/Error" },
        },
      },
    },
    "/flags/{key}/evaluate": {
      get: {
        tags: ["flags"],
        summary: "Avalia a flag para um subject",
        parameters: [
          { name: "key", in: "path", required: true, schema: { type: "string" } },
          { name: "subject", in: "query", required: false, schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "Resultado da avaliacao",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Evaluation" } },
            },
          },
          "404": { $ref: "#/components/responses/Error" },
        },
      },
    },
  },
  components: {
    responses: {
      Error: {
        description: "Erro",
        content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
      },
    },
    schemas: {
      CreateFlagRequest: {
        type: "object",
        required: ["key"],
        properties: {
          key: { type: "string", example: "novo-checkout" },
          enabled: { type: "boolean", example: true },
          rolloutPercentage: { type: "integer", example: 25 },
        },
      },
      UpdateFlagRequest: {
        type: "object",
        required: ["enabled", "rolloutPercentage"],
        properties: {
          enabled: { type: "boolean", example: true },
          rolloutPercentage: { type: "integer", example: 50 },
        },
      },
      Flag: {
        type: "object",
        properties: {
          key: { type: "string" },
          enabled: { type: "boolean" },
          rolloutPercentage: { type: "integer" },
        },
      },
      Evaluation: {
        type: "object",
        properties: {
          key: { type: "string" },
          subject: { type: "string" },
          enabled: { type: "boolean" },
        },
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" }, message: { type: "string" } },
      },
    },
  },
};

export const swaggerHtml = `<!DOCTYPE html>
<html lang="pt-br">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>deno-edge-flags - API</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist/swagger-ui-bundle.js"></script>
    <script>
      globalThis.onload = () => {
        globalThis.ui = SwaggerUIBundle({ url: "/openapi.json", dom_id: "#swagger-ui" });
      };
    </script>
  </body>
</html>`;
