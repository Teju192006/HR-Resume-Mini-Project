import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('builder_documents', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable();
    table.enum('type', ['resume', 'cover_letter', 'cv']).notNullable();
    table.string('title', 255).notNullable();
    table.jsonb('content').notNullable();
    table.uuid('template_id').notNullable();
    table.enum('status', ['draft', 'completed']).defaultTo('draft');
    table.string('file_url', 500);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('template_id').references('id').inTable('document_templates').onDelete('RESTRICT');
    
    table.index(['user_id']);
    table.index(['type']);
    table.index(['status']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('builder_documents');
}
