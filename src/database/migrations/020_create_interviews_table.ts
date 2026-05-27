import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('interviews', (table) => {
    table.increments('id').primary();
    table.integer('application_id').references('id').inTable('applications').onDelete('CASCADE');
    table.integer('job_id').references('id').inTable('jobs').onDelete('CASCADE');
    table.string('candidate_name');
    table.string('candidate_email');
    table.string('interviewer_name');
    table.string('interviewer_email');
    table.timestamp('scheduled_at');
    table.integer('duration_minutes').defaultTo(60);
    table.string('meeting_link');
    table.string('calendar_event_id');
    table.enum('status', ['scheduled', 'completed', 'cancelled', 'rescheduled']).defaultTo('scheduled');
    table.text('notes');
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('interviews');
}
