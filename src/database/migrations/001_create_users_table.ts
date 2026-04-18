import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.enum('role', ['Candidate', 'HR_Manager', 'Admin']).notNullable();
    table.string('email', 255).notNullable().unique();
    table.boolean('email_verified').defaultTo(false);
    table.string('username', 100).unique();
    table.string('password_hash', 255).notNullable();
    table.string('name', 255).notNullable();
    table.string('phone', 50).notNullable();
    table.string('department', 100);
    table.string('company_name', 255);
    table.string('company_website', 255);
    table.string('profile_picture_url', 500);
    table.boolean('mfa_enabled').defaultTo(false);
    table.string('mfa_secret', 255);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('last_login_at');
    table.boolean('account_locked').defaultTo(false);
    table.timestamp('lockout_until');
    table.integer('failed_login_attempts').defaultTo(0);

    table.index(['email']);
    table.index(['role']);
    table.index(['company_name']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
}
