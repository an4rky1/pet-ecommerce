import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.AUTH_DB_URL || 'postgresql://postgres:postgres@localhost:5433/auth_db',
    entities: [__dirname + '/../../infrastructure/entities/*.entity{.ts,.js}'],
    synchronize: false,
  });

  await dataSource.initialize();

  const credentialsRepo = dataSource.getRepository('UserCredentialsEntity');

  const passwordHash = await bcrypt.hash('password123', 12);

  const existing = await credentialsRepo.findOne({ where: { email: 'admin@example.com' } });
  if (!existing) {
    await credentialsRepo.save({
      email: 'admin@example.com',
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('Seeded admin user: admin@example.com');
  }

  await credentialsRepo.save({
    email: 'user@example.com',
    passwordHash,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  console.log('Seeded test user: user@example.com');

  await dataSource.destroy();
  console.log('Auth database seeded successfully');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
