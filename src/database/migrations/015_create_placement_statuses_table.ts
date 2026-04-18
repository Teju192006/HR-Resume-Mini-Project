import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('placement_statuses', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('student_id').notNullable().references('id').inTable('student_profiles').onDelete('CASCADE');
    table.uuid('company_id').notNullable().references('id').inTable('recruiter_companies').onDelete('CASCADE');

    table.enum('status', [
      'applied',
      'shortlisted',
      'aptitude_test',
      'technical_round',
      'hr_round',
      'offer_received',
      'offer_accepted',
      'offer_rejected',
      'not_selected',
    ]).notNullable().defaultTo('applied');

    table.decimal('offered_ctc_lpa', 6, 2);
    table.string('role_offered', 255);
    table.date('offer_date');
    table.date('joining_date');
    table.text('notes');

    table.uuid('updated_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.unique(['student_id', 'company_id']);
    table.index(['student_id']);
    table.index(['company_id']);
    table.index(['status']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('placement_statuses');
}
