import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('application_approvals', (table) => {
    table.increments('id').primary();
    table.integer('application_id').unsigned().notNullable().references('id').inTable('applications').onDelete('CASCADE');
    table.integer('approver_id').unsigned().references('id').inTable('users').onDelete('SET NULL');
    table.string('flow'); // 'hr' | 'candidate'
    table.string('status').notNullable();
    table.text('notes').nullable();
    table.jsonb('meta').nullable();
    table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('application_approvals');
}
