import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('blog_posts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('candidate_id').notNullable();
    table.string('title', 500).notNullable();
    table.text('content').notNullable();
    table.enum('category', [
      'certification',
      'award',
      'project',
      'publication',
      'presentation',
      'volunteer'
    ]);
    table.specificType('tags', 'text[]').defaultTo('{}');
    table.specificType('images', 'text[]').defaultTo('{}');
    table.specificType('attached_documents', 'text[]').defaultTo('{}');
    table.specificType('external_links', 'text[]').defaultTo('{}');
    table.enum('visibility', ['public', 'private', 'hr_only']).defaultTo('public');
    table.enum('status', ['draft', 'published']).defaultTo('draft');
    table.boolean('is_featured').defaultTo(false);
    table.timestamp('published_at');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.integer('view_count').defaultTo(0);
    table.integer('comment_count').defaultTo(0);

    table.foreign('candidate_id').references('id').inTable('users').onDelete('CASCADE');
    
    table.index(['candidate_id']);
    table.index(['status']);
    table.index(['visibility']);
    table.index(['category']);
    table.index(['is_featured']);
    table.index(['published_at']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('blog_posts');
}
