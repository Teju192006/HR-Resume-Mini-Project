import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('resume_scores', (table) => {
    table.increments('id').primary();
    table.integer('application_id').references('id').inTable('applications').onDelete('CASCADE');
    table.integer('job_id').references('id').inTable('jobs').onDelete('CASCADE');
    table.integer('candidate_profile_id').references('id').inTable('candidate_profiles').onDelete('CASCADE');
    table.string('candidate_name');
    table.string('candidate_email');
    table.string('job_title');
    table.decimal('fit_score', 5, 2);   // 0.00 – 100.00
    table.text('strengths');
    table.text('gaps');
    table.enum('decision', ['Shortlist', 'Consider', 'Reject']).notNullable();
    table.text('ai_summary');
    table.string('ai_model_used');      // e.g. gpt-4, gemini-pro
    table.boolean('notification_sent').defaultTo(false);
    table.boolean('sheets_logged').defaultTo(false);
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('resume_scores');
}
