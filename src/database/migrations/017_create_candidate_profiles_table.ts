import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('candidate_profiles', (table) => {
    table.increments('id').primary();
    table.integer('user_id').nullable();
    table.string('name').notNullable();
    table.string('email').notNullable();
    table.string('phone');
    table.text('skills');           // JSON array
    table.string('experience');
    table.string('education');
    table.text('certifications');   // JSON array
    table.text('summary');
    table.text('raw_resume_text');
    table.string('resume_drive_file_id');
    table.string('resume_drive_view_link');
    table.string('resume_drive_download_link');
    table.string('resume_file_name');
    table.enum('parse_status', ['pending', 'parsed', 'failed']).defaultTo('pending');
    table.timestamp('parsed_at');
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('candidate_profiles');
}
