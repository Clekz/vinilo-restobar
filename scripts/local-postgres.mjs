import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "node:path";

const dataDir = path.resolve(process.cwd(), ".local-pgdata");
const port = Number(process.env.LOCAL_PG_PORT || 5432);
const host = process.env.LOCAL_PG_HOST || "127.0.0.1";

async function main() {
  console.log(`[local-postgres] Inicializando PostgreSQL local (PGlite) en ${dataDir}...`);
  const db = new PGlite(dataDir);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    port,
    host,
    maxConnections: 25,
  });

  await server.start();
  console.log(`[local-postgres] PostgreSQL escuchando en ${host}:${port}`);
  console.log(
    `[local-postgres] URL -> postgresql://postgres:vinilo_dev_password@${host}:${port}/postgres?schema=public&pgbouncer=true&connection_limit=5`
  );

  const shutdown = async () => {
    console.log("\n[local-postgres] Cerrando servidor PostgreSQL local...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[local-postgres] Error fatal:", err);
  process.exit(1);
});
