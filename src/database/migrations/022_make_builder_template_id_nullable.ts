import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('builder_documents', (table) => {
    table.uuid('template_id').nullable().alter();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('builder_documents', (table) => {
    table.uuid('template_id').notNullable().alter();
  });
}
