import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable("ticket_services", (table) => {
        table.increments("id").primary();
        table.integer("ticket_id").notNullable().references("id").inTable("tickets").onDelete("CASCADE");
        table.integer("service_id").notNullable().references("id").inTable("services");
        table.decimal("price", 10, 2).notNullable(); // preço na hora da contratação
        table.timestamp("created_at").defaultTo(knex.fn.now());
    });
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable("ticket_services");
}
