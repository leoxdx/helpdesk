import { Knex } from "knex";
import { hash } from "bcryptjs";

export async function seed(knex: Knex): Promise<void> {
    const adminExists = await knex("users").where({ email: "admin@helpdesk.com" }).first();

    if (adminExists) {
        return;
    }

    await knex("users").insert({
        name: "Admin",
        email: "admin@helpdesk.com",
        password: await hash("admin123", 8),
        role: "admin",
    });
}
