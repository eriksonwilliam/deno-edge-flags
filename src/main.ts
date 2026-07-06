import { createApp } from "./infrastructure/http/app.ts";
import { FlagService } from "./application/service.ts";
import { InMemoryFlagRepository } from "./infrastructure/memory_repository.ts";

const service = new FlagService(new InMemoryFlagRepository());
const app = createApp(service);

const port = Number(Deno.env.get("PORT") ?? "8080");
Deno.serve({ port }, app.fetch);
