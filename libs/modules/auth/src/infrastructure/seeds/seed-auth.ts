import { createClient } from 'pg';

const DB_URL = process.env.AUTH_DB_URL || 'postgresql://postgres:postgres@localhost:5433/auth_db';

async function seed() {
  const client = createClient({ connectionString: DB_URL });
  await client.connect();

  try {
    await client.query(`
      INSERT INTO user_accounts (id, email, password_hash, status, created_at, updated_at)
      VALUES (
        gen_random_uuid(),
        'admin@example.com',
        '$2b$10$dummy_hash_for_seeding_purposes_abc123',
        'active',
        NOW(),
        NOW()
      )
      ON CONFLICT (email) DO NOTHING;
    `);

    console.log('Auth database seeded successfully');
  } finally {
    await client.end();
  }
}

seed().catch(console.error);
