// Starts an embedded PostgreSQL (PGlite) server for local development on port 54329.
// Data persists in .data/pglite. Production uses a real PostgreSQL via DATABASE_URL.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { mkdirSync } from "node:fs";

const port = Number(process.env.PGLITE_PORT ?? 54329);
const dir = process.argv.includes("--memory") ? "memory://" : ".data/pglite";
if (dir !== "memory://") mkdirSync(".data", { recursive: true });
const db = await PGlite.create(dir);
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 16 });
await server.start();
console.log(`PGlite listening on postgres://postgres@127.0.0.1:${port}/postgres (${dir})`);
const stop = async () => { await server.stop(); await db.close(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
