import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('analytics', (table) => {
    table.increments('id').primary();
    table.date('report_date').notNullable();
    table.enum('report_type', ['daily', 'weekly', 'monthly']).defaultTo('daily');
    table.integer('total_applications').defaultTo(0);
    table.integer('total_shortlisted').defaultTo(0);
    table.integer('total_rejected').defaultTo(0);
    table.integer('total_hired').defaultTo(0);
    table.decimal('average_fit_score', 5, 2).defaultTo(0);
    table.decimal('hiring_rate', 5, 2).defaultTo(0);       // percentage
    table.integer('time_to_hire_days').defaultTo(0);
    table.integer('active_jobs').defaultTo(0);
    table.text('pipeline_breakdown');   // JSON: { applied, review, shortlisted, interview, offer, hired, rejected }
    table.text('top_skills_demanded'); // JSON array
    table.boolean('email_sent').defaultTo(false);
    table.timestamps(true, true);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('analytics');
}
