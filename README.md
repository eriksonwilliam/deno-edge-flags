# deno-edge-flags

API de **feature flags** com rollout percentual determinístico, escrita em
**Deno + Hono** — pensada para rodar na **edge / serverless** (Deno Deploy,
Cloudflare, etc.). Template de um serviço TypeScript moderno, com arquitetura
em camadas e **cobertura de testes 100%**.

O diferencial de uma feature flag com rollout: o mesmo `subject` (ex.: um id de
usuário) **sempre** recebe o mesmo resultado para um dado percentual. Isso
permite liberar um recurso para, digamos, 25% da base de forma estável — sem o
usuário "piscar" entre ligado e desligado.

## Destaques

- **Deno nativo** — sem `node_modules`, dependências por URL/JSR, TypeScript
  direto (sem passo de build).
- **Hono** — framework web minimalista, ideal para edge, testável em memória
  (sem subir socket) via `app.request()`.
- **Rollout determinístico** — hash FNV-1a estável do par `flag:subject`.
- **Arquitetura em camadas** — domínio → aplicação (ports) → infraestrutura.
- **Cobertura 100%** — linha, branch e função (`deno coverage`), com um gate
  que falha abaixo disso na CI.
- **OpenAPI/Swagger** — documentação interativa em `/docs`.

## Stack

- **Runtime:** Deno 2
- **Framework:** Hono 4
- **Testes:** `Deno.test` + `@std/assert`, cobertura 100% (`deno coverage`)
- **Qualidade:** `deno fmt` + `deno lint`

## Arquitetura

```
src/
├── domain/                 # FeatureFlag (rollout/hash), erros
├── application/            # FlagService + FlagRepository (port)
├── infrastructure/
│   ├── memory_repository.ts
│   └── http/               # Hono: app (rotas + erros), OpenAPI
└── main.ts                 # Bootstrap (Deno.serve)
```

## Como rodar

```bash
deno task dev     # modo watch
# ou
deno task start
# http://localhost:8080  (Swagger UI em /docs)
```

### Docker

```bash
docker compose up --build
```

## Endpoints

| Método | Rota                          | Descrição                            |
| ------ | ----------------------------- | ------------------------------------ |
| POST   | `/flags`                      | Cria uma flag                        |
| GET    | `/flags`                      | Lista as flags                       |
| GET    | `/flags/{key}`                | Busca uma flag                       |
| PUT    | `/flags/{key}`                | Atualiza (enabled + rollout)         |
| DELETE | `/flags/{key}`                | Remove uma flag                      |
| GET    | `/flags/{key}/evaluate?subject=` | Avalia a flag para um subject     |
| GET    | `/docs`                       | Swagger UI                           |
| GET    | `/health`                     | Health check                         |

Exemplo:

```bash
# libera "novo-checkout" para 25% da base
curl -X POST localhost:8080/flags \
  -H "Content-Type: application/json" \
  -d '{"key":"novo-checkout","enabled":true,"rolloutPercentage":25}'

# avalia para um usuário específico (resultado estável)
curl "localhost:8080/flags/novo-checkout/evaluate?subject=user-42"
```

## Testes e cobertura

```bash
deno task test
deno task coverage   # roda os testes e exige 100% (linha e branch)
```

O bootstrap (`main.ts`) fica fora da métrica (não é carregado nos testes).

## Licença

MIT.
