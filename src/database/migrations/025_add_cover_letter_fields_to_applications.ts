import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('applications', (table) => {
    table.string('cover_letter_file_name');
    table.string('cover_letter_drive_file_id');
    table.string('cover_letter_drive_view_link');
    table.string('cover_letter_drive_download_link');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('applications', (table) => {
    table.dropColumn('cover_letter_file_name');
    table.dropColumn('cover_letter_drive_file_id');
    table.dropColumn('cover_letter_drive_view_link');
    table.dropColumn('cover_letter_drive_download_link');
  });
}
