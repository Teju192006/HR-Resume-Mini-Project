import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('blog_notifications', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('candidate_id').notNullable();
    table.uuid('post_id').notNullable();
    table.enum('type', ['view', 'comment', 'like']).notNullable();
    table.uuid('triggered_by').notNullable();
    table.enum('triggered_by_role', ['Candidate', 'HR_Manager', 'Admin']).notNullable();
    table.boolean('read').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());

    table.foreign('candidate_id').references('id').inTable('users').onDelete('CASCADE');
    table.foreign('post_id').references('id').inTable('blog_posts').onDelete('CASCADE');
    table.foreign('triggered_by').references('id').inTable('users').onDelete('CASCADE');
    
    table.index(['candidate_id']);
    table.index(['post_id']);
    table.index(['read']);
    table.index(['created_at']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('blog_notifications');
}
