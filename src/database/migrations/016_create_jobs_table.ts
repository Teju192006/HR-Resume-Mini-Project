import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('jobs', (table) => {
    table.increments('id').primary();
    table.string('title').notNullable();
    table.string('company').notNullable();
    table.string('department');
    table.string('location');
    table.enum('type', ['Full-time', 'Part-time', 'Contract', 'Internship']).defaultTo('Full-time');
    table.enum('work_mode', ['remote', 'onsite', 'hybrid']).defaultTo('onsite');
    table.string('salary_range');
    table.integer('salary_min');
    table.integer('salary_max');
    table.text('description');
    table.text('responsibilities');   // JSON array stored as text
    table.text('requirements');       // JSON array stored as text
    table.text('nice_to_have');       // JSON array stored as text
    table.text('benefits');           // JSON array stored as text
    table.string('experience_required');
    table.date('deadline');
    table.enum('status', ['active', 'paused', 'closed']).defaultTo('active');
    table.boolean('featured').defaultTo(false);
    table.integer('posted_by').nullable();
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('jobs');
}
