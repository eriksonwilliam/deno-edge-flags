# syntax=docker/dockerfile:1

FROM denoland/deno:2.9.1
WORKDIR /app

COPY deno.json ./
COPY src ./src
RUN deno cache src/main.ts

EXPOSE 8080
USER deno
CMD ["run", "--allow-net", "--allow-env", "src/main.ts"]
