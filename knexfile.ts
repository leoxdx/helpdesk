export default {
  client: "sqlite3",
  connection: {
    filename: "./src/database/database.db",
  },
  useNullAsDefault: true,
  migrations: {
    extension: "ts",
    directory: "./src/database/migrations",
  },
  seeds: {
    extension: "ts",
    directory: "./src/database/seeds",
  },
  pool: {
    afterCreate: (connection: any, done: (error: Error | null, connection?: any) => void) => {
      connection.run("PRAGMA foreign_keys = ON", (error: Error | null) => {
        done(error, connection);
      });
    },
  },
};
