import setupKnex from "knex";

export const knex = setupKnex({
  client: "sqlite3",
  connection: {
    filename: "./src/database/database.db",
  },
  useNullAsDefault: true,
  pool: {
    afterCreate: (connection: any, done: (error: Error | null, connection?: any) => void) => {
      connection.run("PRAGMA foreign_keys = ON", (error: Error | null) => {
        done(error, connection);
      });
    },
  },
});
