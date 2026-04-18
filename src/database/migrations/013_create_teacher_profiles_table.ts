import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('teacher_profiles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    table.string('full_name', 255).notNullable();
    table.string('email', 255).notNullable();
    table.string('phone', 50);
    table.string('employee_id', 100).unique();
    table.string('department', 100);
    table.string('designation', 100);
    table.string('institution', 255);
    table.integer('experience_years');
    table.text('bio');
    table.specificType('subjects', 'text[]');       // subjects taught
    table.specificType('expertise_areas', 'text[]'); // domain expertise

    table.enum('status', ['active', 'inactive', 'on_leave']).defaultTo('active');

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index(['user_id']);
    table.index(['department']);
    table.index(['status']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('teacher_profiles');
}
