import { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
    const servicesExist = await knex("services").first();

    if (servicesExist) {
        return;
    }

    await knex("services").insert([
        { title: "Formatação de computador", price: 120.0 },
        { title: "Remoção de vírus", price: 90.0 },
        { title: "Instalação de softwares", price: 60.0 },
        { title: "Troca de peças", price: 150.0 },
        { title: "Configuração de rede", price: 100.0 },
        { title: "Backup e recuperação de dados", price: 130.0 },
    ]);
}
