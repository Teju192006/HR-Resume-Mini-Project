import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('applications', (table) => {
    table.dropColumn('last_approval_by');
  });

  await knex.schema.alterTable('applications', (table) => {
    table.uuid('last_approval_by').nullable();
  });

  await knex.schema.alterTable('application_approvals', (table) => {
    table.dropColumn('approver_id');
  });

  await knex.schema.alterTable('application_approvals', (table) => {
    table.uuid('approver_id').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('applications', (table) => {
    table.dropColumn('last_approval_by');
  });

  await knex.schema.alterTable('applications', (table) => {
    table.integer('last_approval_by').unsigned().nullable();
  });

  await knex.schema.alterTable('application_approvals', (table) => {
    table.dropColumn('approver_id');
  });

  await knex.schema.alterTable('application_approvals', (table) => {
    table.integer('approver_id').unsigned().nullable();
  });
}
