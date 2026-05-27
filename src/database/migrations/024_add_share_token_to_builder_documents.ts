import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('builder_documents', (table) => {
    table.string('share_token', 64).unique();
    table.boolean('share_enabled').defaultTo(false);
    table.timestamp('share_expires_at');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('builder_documents', (table) => {
    table.dropColumn('share_token');
    table.dropColumn('share_enabled');
    table.dropColumn('share_expires_at');
  });
}
