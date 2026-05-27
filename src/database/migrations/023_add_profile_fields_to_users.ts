import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.string('address', 500);
    table.string('linkedin_url', 500);
    table.string('github_url', 500);
    table.string('portfolio_url', 500);
    table.string('professional_title', 255);
    table.text('professional_summary');
    // Education
    table.string('marks_10_percentage', 20);
    table.string('marks_10_year', 10);
    table.string('marks_10_scholarship', 255);
    table.string('marks_12_percentage', 20);
    table.string('marks_12_year', 10);
    table.string('marks_12_scholarship', 255);
    table.string('college_name', 255);
    table.string('college_current_year', 50);
    table.string('college_cgpa', 20);
    table.string('college_completion_year', 10);
    table.string('college_arrears', 10);
    // Skills stored as JSONB
    table.jsonb('skills_profile').defaultTo('[]');
    // Notification preferences
    table.boolean('email_notifications').defaultTo(true);
    table.boolean('profile_visible').defaultTo(true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.dropColumn('address');
    table.dropColumn('linkedin_url');
    table.dropColumn('github_url');
    table.dropColumn('portfolio_url');
    table.dropColumn('professional_title');
    table.dropColumn('professional_summary');
    table.dropColumn('marks_10_percentage');
    table.dropColumn('marks_10_year');
    table.dropColumn('marks_10_scholarship');
    table.dropColumn('marks_12_percentage');
    table.dropColumn('marks_12_year');
    table.dropColumn('marks_12_scholarship');
    table.dropColumn('college_name');
    table.dropColumn('college_current_year');
    table.dropColumn('college_cgpa');
    table.dropColumn('college_completion_year');
    table.dropColumn('college_arrears');
    table.dropColumn('skills_profile');
    table.dropColumn('email_notifications');
    table.dropColumn('profile_visible');
  });
}
