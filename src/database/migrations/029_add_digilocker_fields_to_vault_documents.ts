import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('vault_documents', (table) => {
    table.string('digilocker_verification_id').nullable();
    table.string('digilocker_status').nullable(); // 'verified' | 'pending_review' | 'failed'
    table.timestamp('digilocker_submitted_at').nullable();
    table.text('digilocker_note').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('vault_documents', (table) => {
    table.dropColumn('digilocker_verification_id');
    table.dropColumn('digilocker_status');
    table.dropColumn('digilocker_submitted_at');
    table.dropColumn('digilocker_note');
  });
}
