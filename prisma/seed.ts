import { PrismaClient, Role, CarStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const BCRYPT_SALT_ROUNDS = 12;
const DEFAULT_PASSWORD = 'Senha@123';

async function main() {
  console.log('Limpando banco de dados...');
  await prisma.message.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.car.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, BCRYPT_SALT_ROUNDS);

  console.log('Criando usuários...');
  console.log(`Senha padrão de todos os usuários: ${DEFAULT_PASSWORD}`);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin CarMarket',
      email: 'admin@carmarket.com',
      password: hashedPassword,
      phone: '(11) 90000-0000',
      role: Role.ADMIN,
    },
  });

  const seller1 = await prisma.user.create({
    data: {
      name: 'Carlos Vendedor',
      email: 'carlos@email.com',
      password: hashedPassword,
      phone: '(11) 91111-1111',
      role: Role.SELLER,
    },
  });

  const seller2 = await prisma.user.create({
    data: {
      name: 'Maria Vendedora',
      email: 'maria@email.com',
      password: hashedPassword,
      phone: '(21) 92222-2222',
      role: Role.SELLER,
    },
  });

  const buyer1 = await prisma.user.create({
    data: {
      name: 'João Comprador',
      email: 'joao@email.com',
      password: hashedPassword,
      phone: '(31) 93333-3333',
      role: Role.BUYER,
    },
  });

  const buyer2 = await prisma.user.create({
    data: {
      name: 'Ana Compradora',
      email: 'ana@email.com',
      password: hashedPassword,
      phone: '(41) 94444-4444',
      role: Role.BUYER,
    },
  });

  console.log('Criando carros...');

  const civic = await prisma.car.create({
    data: {
      title: 'Honda Civic EXL 2023 - Único dono',
      brand: 'Honda',
      model: 'Civic',
      year: 2023,
      price: 135000.0,
      mileage: 25000,
      color: 'Preto',
      description:
        'Civic EXL completo, único dono, revisões na concessionária. IPVA pago, sem multas.',
      imageUrl: 'https://example.com/civic.jpg',
      status: CarStatus.ACTIVE,
      userId: seller1.id,
    },
  });

  const corolla = await prisma.car.create({
    data: {
      title: 'Toyota Corolla XEi 2022 - Impecável',
      brand: 'Toyota',
      model: 'Corolla',
      year: 2022,
      price: 125000.0,
      mileage: 38000,
      color: 'Branco Pérola',
      description:
        'Corolla XEi automático, bancos em couro, central multimídia. Pneus novos.',
      imageUrl: 'https://example.com/corolla.jpg',
      status: CarStatus.ACTIVE,
      userId: seller1.id,
    },
  });

  const tracker = await prisma.car.create({
    data: {
      title: 'Chevrolet Tracker Premier 2024',
      brand: 'Chevrolet',
      model: 'Tracker',
      year: 2024,
      price: 155000.0,
      mileage: 8000,
      color: 'Cinza',
      description:
        'Tracker Premier turbo, teto solar, câmera 360°. Ainda na garantia de fábrica.',
      imageUrl: 'https://example.com/tracker.jpg',
      status: CarStatus.ACTIVE,
      userId: seller2.id,
    },
  });

  const hb20 = await prisma.car.create({
    data: {
      title: 'Hyundai HB20 Sense 2021',
      brand: 'Hyundai',
      model: 'HB20',
      year: 2021,
      price: 68000.0,
      mileage: 52000,
      color: 'Vermelho',
      description:
        'HB20 Sense 1.0, direção elétrica, ar condicionado. Ótimo custo-benefício.',
      imageUrl: 'https://example.com/hb20.jpg',
      status: CarStatus.ACTIVE,
      userId: seller2.id,
    },
  });

  const gol = await prisma.car.create({
    data: {
      title: 'Volkswagen Gol 2019 - VENDIDO',
      brand: 'Volkswagen',
      model: 'Gol',
      year: 2019,
      price: 48000.0,
      mileage: 75000,
      color: 'Prata',
      description: 'Gol 1.6 MSI, completo. Carro já vendido.',
      status: CarStatus.SOLD,
      userId: seller1.id,
    },
  });

  console.log('Criando favoritos...');

  await prisma.favorite.createMany({
    data: [
      { userId: buyer1.id, carId: civic.id },
      { userId: buyer1.id, carId: tracker.id },
      { userId: buyer2.id, carId: corolla.id },
      { userId: buyer2.id, carId: hb20.id },
      { userId: buyer2.id, carId: civic.id },
    ],
  });

  console.log('Criando mensagens...');

  await prisma.message.create({
    data: {
      content: 'Olá! O Civic ainda está disponível?',
      senderId: buyer1.id,
      receiverId: seller1.id,
      carId: civic.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Sim, está disponível! Quer agendar uma visita?',
      senderId: seller1.id,
      receiverId: buyer1.id,
      carId: civic.id,
      readAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      content: 'Quero sim! Podemos marcar para sábado?',
      senderId: buyer1.id,
      receiverId: seller1.id,
      carId: civic.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Oi, aceita troca no Corolla?',
      senderId: buyer2.id,
      receiverId: seller1.id,
      carId: corolla.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Depende do veículo. Qual seria?',
      senderId: seller1.id,
      receiverId: buyer2.id,
      carId: corolla.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Boa tarde! Qual a menor valor no Tracker?',
      senderId: buyer1.id,
      receiverId: seller2.id,
      carId: tracker.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Consigo fazer por R$ 150.000 à vista.',
      senderId: seller2.id,
      receiverId: buyer1.id,
      carId: tracker.id,
      readAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      content: 'O HB20 tem parcela? Aceita financiamento?',
      senderId: buyer2.id,
      receiverId: seller2.id,
      carId: hb20.id,
    },
  });

  console.log('\nSeed concluído com sucesso!');
  console.log('\nUsuários criados:');
  console.log('┌──────────────────────┬─────────────────────────┬─────────┐');
  console.log('│ Nome                 │ E-mail                  │ Role    │');
  console.log('├──────────────────────┼─────────────────────────┼─────────┤');
  console.log('│ Admin CarMarket      │ admin@carmarket.com     │ ADMIN   │');
  console.log('│ Carlos Vendedor      │ carlos@email.com        │ SELLER  │');
  console.log('│ Maria Vendedora      │ maria@email.com         │ SELLER  │');
  console.log('│ João Comprador       │ joao@email.com          │ BUYER   │');
  console.log('│ Ana Compradora       │ ana@email.com           │ BUYER   │');
  console.log('└──────────────────────┴─────────────────────────┴─────────┘');
  console.log(`\nSenha de todos: ${DEFAULT_PASSWORD}`);
  console.log(`Carros: ${[civic.id, corolla.id, tracker.id, hb20.id, gol.id].length} criados`);
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
