import { createClient } from 'pg';

const DB_URL = process.env.USER_DB_URL || 'postgresql://postgres:postgres@localhost:5434/user_db';

async function seed() {
  const client = createClient({ connectionString: DB_URL });
  await client.connect();

  try {
    await client.query(`
      INSERT INTO users (id, email, is_active, created_at, updated_at)
      VALUES (gen_random_uuid(), 'admin@example.com', true, NOW(), NOW())
      ON CONFLICT (email) DO NOTHING;
    `);

    console.log('User database seeded successfully');
  } finally {
    await client.end();
  }
}

seed().catch(console.error);
