// Start a portable PostgreSQL server for the MonoStore runtime test.
import EmbeddedPostgres from "embedded-postgres";

const pg = new EmbeddedPostgres({
  databaseDir: "/home/z/my-project/scripts/pgtest/pgdata",
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: true,
});

await pg.initialise();
await pg.start();
await pg.createDatabase("monostore");
console.log("POSTGRES_READY");
