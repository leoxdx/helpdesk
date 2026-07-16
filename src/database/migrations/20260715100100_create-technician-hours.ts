import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("technician_hours", (table) => {
        table.increments("id").primary();
        table.integer("technician_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
        table.text("hour").notNullable(); // formato "HH:MM", ex: "08:00"
    });
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable("technician_hours");
}
