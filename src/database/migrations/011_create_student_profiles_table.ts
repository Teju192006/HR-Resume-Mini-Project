import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('student_profiles', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');

    // Personal
    table.string('full_name', 255).notNullable();
    table.string('email', 255).notNullable();
    table.string('phone', 50);
    table.date('date_of_birth');
    table.string('gender', 20);
    table.string('address', 500);

    // Education - 10th
    table.decimal('marks_10', 5, 2);
    table.string('scholarship_10', 255);
    table.integer('year_10');

    // Education - 12th
    table.decimal('marks_12', 5, 2);
    table.string('scholarship_12', 255);
    table.integer('year_12');

    // College
    table.string('college_name', 255);
    table.string('degree', 255);
    table.string('department', 100);
    table.string('current_year', 20);
    table.decimal('cgpa', 4, 2);
    table.integer('year_of_completion');
    table.integer('arrears').defaultTo(0);

    // Status
    table.enum('status', ['active', 'graduated', 'dropped', 'suspended']).defaultTo('active');
    table.boolean('is_placed').defaultTo(false);
    table.uuid('placed_company_id').nullable();

    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    table.index(['user_id']);
    table.index(['cgpa']);
    table.index(['status']);
    table.index(['is_placed']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('student_profiles');
}
