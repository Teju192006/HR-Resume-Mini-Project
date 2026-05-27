import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('applications', (table) => {
    table.string('last_approval_flow');
    table.integer('last_approval_by').unsigned().references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('last_approval_at', { useTz: true }).nullable();
    table.text('approval_notes').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('applications', (table) => {
    table.dropColumn('last_approval_flow');
    table.dropColumn('last_approval_by');
    table.dropColumn('last_approval_at');
    table.dropColumn('approval_notes');
  });
}
