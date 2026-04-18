import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('recruiter_companies', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('created_by').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Company info
    table.string('company_name', 255).notNullable();
    table.string('industry', 100);
    table.string('website', 255);
    table.string('email', 255);
    table.string('phone', 50);
    table.string('headquarters', 255);
    table.string('size', 50);          // e.g. "50-200"
    table.integer('founded_year');
    table.text('description');
    table.string('logo_url', 500);
    table.string('linkedin_url', 500);
    table.string('twitter_handle', 100);

    // Recruitment details
    table.integer('open_roles').defaultTo(0);
    table.decimal('avg_salary_lpa', 6, 2);          // in LPA
    table.specificType('tech_stack', 'text[]');      // technologies they hire for
    table.specificType('benefits', 'text[]');

    // Status
    table.enum('status', ['active', 'inactive', 'blacklisted', 'pending_verification']).defaultTo('pending_verification');
    table.boolean('is_verified').defaultTo(false);
    table.timestamp('verified_at');

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index(['company_name']);
    table.index(['status']);
    table.index(['industry']);
    table.index(['created_by']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('recruiter_companies');
}
