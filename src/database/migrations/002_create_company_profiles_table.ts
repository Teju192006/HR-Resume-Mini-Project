import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('company_profiles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('company_name', 255).notNullable();
    table.string('website', 255).notNullable();
    table.string('industry', 100);
    table.string('size', 50);
    table.string('location', 255);
    table.text('description');
    table.string('logo_url', 500);
    table.boolean('is_public').defaultTo(false);
    table.uuid('created_by').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.foreign('created_by').references('id').inTable('users').onDelete('CASCADE');
    table.index(['company_name']);
    table.index(['created_by']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('company_profiles');
}
