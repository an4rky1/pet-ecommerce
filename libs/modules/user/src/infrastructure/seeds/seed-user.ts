import { DataSource } from 'typeorm';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.USER_DB_URL || 'postgresql://postgres:postgres@localhost:5434/user_db',
    entities: [__dirname + '/../../infrastructure/entities/*.entity{.ts,.js}'],
    synchronize: false,
  });

  await dataSource.initialize();

  const userRepo = dataSource.getRepository('UserEntity');
  const profileRepo = dataSource.getRepository('ProfileEntity');
  const settingsRepo = dataSource.getRepository('UserSettingsEntity');

  const existingUser = await userRepo.findOne({ where: { email: 'admin@example.com' } });
  let userId: string;

  if (!existingUser) {
    const user = await userRepo.save({
      email: 'admin@example.com',
      name: 'Admin User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    userId = user.id;
    console.log('Seeded admin user profile');
  } else {
    userId = existingUser.id;
  }

  const existingTest = await userRepo.findOne({ where: { email: 'user@example.com' } });
  let testUserId: string;

  if (!existingTest) {
    const testUser = await userRepo.save({
      email: 'user@example.com',
      name: 'Test User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    testUserId = testUser.id;
    console.log('Seeded test user profile');
  } else {
    testUserId = existingTest.id;
  }

  const existingProfile = await profileRepo.findOne({ where: { userId } });
  if (!existingProfile) {
    await profileRepo.save({
      userId,
      bio: 'Platform administrator',
      website: 'https://example.com',
      location: 'Remote',
      avatar: null,
    });
    console.log('Seeded admin profile');
  }

  const existingSettings = await settingsRepo.findOne({ where: { userId } });
  if (!existingSettings) {
    await settingsRepo.save({
      userId,
      emailNotifications: true,
      twoFactorEnabled: true,
      language: 'en',
      timezone: 'UTC',
    });
    console.log('Seeded admin settings');
  }

  await dataSource.destroy();
  console.log('User database seeded successfully');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
