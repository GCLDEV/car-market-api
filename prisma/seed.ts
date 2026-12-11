import { PrismaClient, Role, CarStatus, NotificationType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const BCRYPT_SALT_ROUNDS = 12;
const DEFAULT_PASSWORD = 'Senha@123';


// URLs de imagens reais para seed (avatares e carros)
const AVATAR_BASE = 'https://api.dicebear.com/7.x/avataaars/png';
const CAR_IMAGES: Record<string, string> = {
  civic:
    'https://cdn.motor1.com/images/mgl/W81RXg/s3/honda-civic-sedan-e-hev-2023.webp',
  corolla:
    'https://revistacarro.com.br/wp-content/uploads/2019/12/Toyota-Corolla-XEi_4.jpg',
  tracker:
    'https://s2-autoesporte.glbimg.com/RKcFglbvVNF3Sr2KJJLpiK5tHQ4=/0x0:2441x1531/888x0/smart/filters:strip_icc()/i.s3.glbimg.com/v1/AUTH_cf9d035bf26b4646b105bd958f32089d/internal_photos/bs/2023/e/Z/ABtwQ3QFaoo0TQ4zelUw/chevrolet-tracker-rs-8-1-.jpg',
  hb20:
    'https://s2-autoesporte.glbimg.com/VHp8UEwve35cuiLKWXHxackBoro=/0x0:2929x1946/888x0/smart/filters:strip_icc()/i.s3.glbimg.com/v1/AUTH_cf9d035bf26b4646b105bd958f32089d/internal_photos/bs/2021/J/l/hrJchjTGmmxpNL5qOC0Q/hyundai-hb20-diamond-plus-2020-grey-metallic-594050-3840x2160.jpg',
  gol: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEit4w2wcntIJreTiei0xwXs7PN_GWVcPjd3QEFAiKPClXJ9-KXeGpvf0TtkJjbHvvQQZm-vT2Jdlh1IEaEuJGy5J2v5qY_vlHx_UFSznrG1x0C4CTRLTLVXB-zmCWVhZbXMn1WXLgvtEn4/s640-rw/VW-Gol-2019+%25287%2529.JPG',
};

// Vídeos públicos de carros (Mixkit, uso livre) para demonstração
const CAR_VIDEOS: Record<string, string> = {
  civic: 'https://assets.mixkit.co/videos/7915/7915-720.mp4',
  corolla: 'https://assets.mixkit.co/videos/8059/8059-720.mp4',
  tracker: 'https://assets.mixkit.co/videos/8099/8099-720.mp4',
  hb20: 'https://assets.mixkit.co/videos/2022/2022-720.mp4',
  gol: 'https://assets.mixkit.co/videos/7920/7920-720.mp4',
};

function avatarUrl(seed: string): string {
  return `${AVATAR_BASE}?seed=${encodeURIComponent(seed)}&size=200`;
}

async function main() {
  console.log('Limpando banco de dados...');
  await prisma.notification.deleteMany();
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
      avatarUrl: avatarUrl('admin'),
      role: Role.ADMIN,
    },
  });

  const seller1 = await prisma.user.create({
    data: {
      name: 'Carlos Vendedor',
      email: 'carlos@email.com',
      password: hashedPassword,
      phone: '(11) 91111-1111',
      avatarUrl: avatarUrl('carlos'),
      role: Role.SELLER,
    },
  });

  const seller2 = await prisma.user.create({
    data: {
      name: 'Maria Vendedora',
      email: 'maria@email.com',
      password: hashedPassword,
      phone: '(21) 92222-2222',
      avatarUrl: avatarUrl('maria'),
      role: Role.SELLER,
    },
  });

  const buyer1 = await prisma.user.create({
    data: {
      name: 'João Comprador',
      email: 'joao@email.com',
      password: hashedPassword,
      phone: '(31) 93333-3333',
      avatarUrl: avatarUrl('joao'),
      role: Role.BUYER,
    },
  });

  const buyer2 = await prisma.user.create({
    data: {
      name: 'Ana Compradora',
      email: 'ana@email.com',
      password: hashedPassword,
      phone: '(41) 94444-4444',
      avatarUrl: avatarUrl('ana'),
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
      imageUrl: CAR_IMAGES.civic,
      videoUrl: CAR_VIDEOS.civic,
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
      imageUrl: CAR_IMAGES.corolla,
      videoUrl: CAR_VIDEOS.corolla,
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
      imageUrl: CAR_IMAGES.tracker,
      videoUrl: CAR_VIDEOS.tracker,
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
      imageUrl: CAR_IMAGES.hb20,
      videoUrl: CAR_VIDEOS.hb20,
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
      imageUrl: CAR_IMAGES.gol,
      videoUrl: CAR_VIDEOS.gol,
      status: CarStatus.SOLD,
      userId: seller1.id,
    },
  });

  const argo = await prisma.car.create({
    data: {
      title: 'Fiat Argo Drive 2020 - Pausado',
      brand: 'Fiat',
      model: 'Argo',
      year: 2020,
      price: 62000.0,
      mileage: 47000,
      color: 'Vermelho',
      description: 'Argo Drive 1.3, ar condicionado, central multimídia. Anúncio pausado.',
      imageUrl:
        'https://images.pexels.com/photos/210019/pexels-photo-210019.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
      videoUrl: 'https://assets.mixkit.co/videos/17262/17262-720.mp4',
      status: CarStatus.PAUSED,
      userId: seller2.id,
    },
  });

  const onix = await prisma.car.create({
    data: {
      title: 'Chevrolet Onix LT 2018',
      brand: 'Chevrolet',
      model: 'Onix',
      year: 2018,
      price: 52000.0,
      mileage: 89000,
      color: 'Branco',
      status: CarStatus.INACTIVE,
      userId: seller2.id,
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
      { userId: admin.id, carId: corolla.id },
      { userId: admin.id, carId: gol.id },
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

  await prisma.message.create({
    data: {
      content: 'Olá Carlos, o Civic ainda está com o vídeo atualizado?',
      senderId: admin.id,
      receiverId: seller1.id,
      carId: civic.id,
      readAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      content: 'Sim, atualizei o anúncio hoje. Pode conferir!',
      senderId: seller1.id,
      receiverId: admin.id,
      carId: civic.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Maria, o Tracker tem laudo cautelar?',
      senderId: admin.id,
      receiverId: seller2.id,
      carId: tracker.id,
      readAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      content: 'Tem sim, envio o documento por aqui.',
      senderId: seller2.id,
      receiverId: admin.id,
      carId: tracker.id,
    },
  });

  console.log('Criando notificações...');

  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);

  await prisma.notification.createMany({
    data: [
      {
        userId: seller1.id,
        title: 'Nova mensagem',
        message: 'João Comprador enviou uma mensagem sobre o Honda Civic EXL 2023.',
        type: NotificationType.MESSAGE,
        readAt: null,
        data: { carId: civic.id, senderId: buyer1.id },
        createdAt: hoursAgo(2),
      },
      {
        userId: buyer1.id,
        title: 'Nova mensagem',
        message: 'Carlos Vendedor enviou uma mensagem sobre o Honda Civic EXL 2023.',
        type: NotificationType.MESSAGE,
        readAt: hoursAgo(1),
        data: { carId: civic.id, senderId: seller1.id },
        createdAt: hoursAgo(3),
      },
      {
        userId: seller1.id,
        title: 'Carro favoritado',
        message: 'João Comprador adicionou seu Honda Civic EXL 2023 aos favoritos.',
        type: NotificationType.FAVORITE,
        readAt: null,
        data: { carId: civic.id },
        createdAt: hoursAgo(5),
      },
      {
        userId: seller2.id,
        title: 'Carro favoritado',
        message: 'Ana Compradora adicionou seu Hyundai HB20 Sense 2021 aos favoritos.',
        type: NotificationType.FAVORITE,
        readAt: hoursAgo(12),
        data: { carId: hb20.id },
        createdAt: hoursAgo(24),
      },
      {
        userId: seller2.id,
        title: 'Nova mensagem',
        message: 'João Comprador enviou uma mensagem sobre o Chevrolet Tracker Premier 2024.',
        type: NotificationType.MESSAGE,
        readAt: null,
        data: { carId: tracker.id, senderId: buyer1.id },
        createdAt: hoursAgo(1),
      },
      {
        userId: buyer1.id,
        title: 'Lembrete',
        message: 'Você tem conversas sem resposta. Responda para não perder vendas!',
        type: NotificationType.OTHER,
        readAt: null,
        createdAt: hoursAgo(48),
      },
      {
        userId: seller1.id,
        title: 'Anúncio atualizado',
        message: 'Seu anúncio do Honda Civic EXL 2023 foi atualizado com sucesso.',
        type: NotificationType.CAR_UPDATE,
        readAt: null,
        data: { carId: civic.id },
        createdAt: hoursAgo(6),
      },
      {
        userId: admin.id,
        title: 'Carro favoritado',
        message: 'Você adicionou o Toyota Corolla XEi 2022 aos favoritos.',
        type: NotificationType.FAVORITE,
        readAt: hoursAgo(4),
        data: { carId: corolla.id },
        createdAt: hoursAgo(8),
      },
      {
        userId: admin.id,
        title: 'Bem-vindo',
        message: 'Use o painel administrativo para gerenciar usuários e anúncios.',
        type: NotificationType.OTHER,
        readAt: null,
        createdAt: hoursAgo(72),
      },
    ],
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
  console.log(
    `Carros: ${[civic.id, corolla.id, tracker.id, hb20.id, gol.id, argo.id, onix.id].length} criados`,
  );
  console.log('Notificações: 9 criadas');
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
