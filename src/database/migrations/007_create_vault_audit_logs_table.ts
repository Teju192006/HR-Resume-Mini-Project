import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('vault_audit_logs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('document_id').notNullable();
    table.uuid('user_id').notNullable();
    table.enum('action', ['upload', 'download', 'view', 'delete', 'update']).notNullable();
    table.timestamp('timestamp').defaultTo(knex.fn.now());
    table.string('ip_address', 50);

    table.foreign('document_id').references('id').inTable('vault_documents').onDelete('CASCADE');
    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    
    table.index(['document_id']);
    table.index(['user_id']);
    table.index(['timestamp']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('vault_audit_logs');
}
