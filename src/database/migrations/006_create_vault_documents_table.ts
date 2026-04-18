import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('vault_documents', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable();
    table.string('file_name', 255).notNullable();
    table.string('file_url', 500).notNullable();
    table.string('file_type', 50).notNullable();
    table.integer('file_size').notNullable();
    table.uuid('folder_id');
    table.specificType('tags', 'text[]').defaultTo('{}');
    table.text('description');
    table.timestamp('uploaded_at').defaultTo(knex.fn.now());
    table.timestamp('last_accessed_at');

    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('folder_id').references('id').inTable('vault_folders').onDelete('SET NULL');
    
    table.index(['user_id']);
    table.index(['folder_id']);
    table.index(['file_type']);
    table.index(['tags']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('vault_documents');
}
