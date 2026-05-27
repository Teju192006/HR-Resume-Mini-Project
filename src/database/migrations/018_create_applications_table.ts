import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('applications', (table) => {
    table.increments('id').primary();
    table.integer('job_id').references('id').inTable('jobs').onDelete('CASCADE');
    table.integer('candidate_profile_id').references('id').inTable('candidate_profiles').onDelete('CASCADE');
    table.string('candidate_name').notNullable();
    table.string('candidate_email').notNullable();
    table.string('candidate_phone');
    table.text('cover_letter');
    table.string('resume_file_name');
    table.string('resume_drive_file_id');
    table.string('resume_drive_view_link');
    table.string('resume_drive_download_link');
    table.enum('status', ['applied', 'review', 'shortlisted', 'interview', 'offer', 'hired', 'rejected']).defaultTo('applied');
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('applications');
}
