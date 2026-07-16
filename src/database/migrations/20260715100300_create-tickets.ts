import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("tickets", (table) => {
        table.increments("id").primary();
        table.integer("client_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.integer("technician_id").notNullable().references("id").inTable("users");
        table.text("description").notNullable();
        table.text("status").notNullable().defaultTo("open"); // open | in_progress | closed
        table.timestamp("created_at").defaultTo(knex.fn.now());
        table.timestamp("updated_at").defaultTo(knex.fn.now());
    });
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable("tickets");
}
