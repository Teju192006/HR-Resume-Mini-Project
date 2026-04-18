import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('document_templates', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.enum('type', ['resume', 'cover_letter', 'cv']).notNullable();
    table.string('name', 255).notNullable();
    table.text('description');
    table.string('preview_image_url', 500);
    table.jsonb('structure').notNullable();
    table.string('industry', 100);
    table.boolean('is_active').defaultTo(true);
    table.integer('usage_count').defaultTo(0);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index(['type']);
    table.index(['industry']);
    table.index(['is_active']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('document_templates');
}
