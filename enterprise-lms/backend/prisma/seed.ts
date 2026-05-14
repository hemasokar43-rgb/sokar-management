import bcrypt from 'bcryptjs';
import prisma from '../src/prisma';

async function main() {
  const passwordHash = await bcrypt.hash('SecurePass123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@lms.com' },
    update: {
      name: 'Super Admin',
      password: passwordHash,
      role: 'SUPER_ADMIN'
    },
    create: {
      email: 'admin@lms.com',
      name: 'Super Admin',
      password: passwordHash,
      role: 'SUPER_ADMIN'
    }
  });

  console.log('Seed complete');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
