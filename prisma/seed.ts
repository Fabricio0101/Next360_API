import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/hash';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  const existingSystem = await prisma.system.findUnique({
    where: { slug: 'next360-default' },
  });

  if (existingSystem) {
    console.log('✅ Sistema padrão já existe, pulando criação...');
    return;
  }

  const system = await prisma.system.create({
    data: {
      name: 'Next360 - Sistema Padrão',
      slug: 'next360-default',
      description: 'Sistema padrão do Next360 para gerenciamento inicial',
      status: 'ACTIVE',
    },
  });

  console.log('✅ Sistema criado:', system.name);

  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: 'SUPER_ADMIN' },
  });

  if (existingSuperAdmin) {
    console.log('✅ SUPER_ADMIN já existe, pulando criação...');
    return;
  }

  const adminName = process.env.SUPER_ADMIN_NAME || 'Super Administrador';
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'admin@next360.com';
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || 'admin123';

  if (!adminPassword || adminPassword === 'admin123') {
    console.log('⚠️  Usando senha padrão. Configure SUPER_ADMIN_PASSWORD no .env para maior segurança.');
  }

  const hashedPassword = await hashPassword(adminPassword); 
  
  const superAdmin = await prisma.user.create({
    data: {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      systemId: system.id,
    },
  });

  console.log('✅ SUPER_ADMIN criado:', superAdmin.email);

  console.log('🎉 Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante o seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
