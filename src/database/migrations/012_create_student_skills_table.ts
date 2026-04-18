import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('student_skills', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('student_id').notNullable().references('id').inTable('student_profiles').onDelete('CASCADE');
    table.string('skill_name', 100).notNullable();
    table.enum('proficiency', ['L1', 'L2', 'L3', 'L4', 'L5']).notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.index(['student_id']);
    table.index(['skill_name']);
    table.index(['proficiency']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('student_skills');
}
