import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { FilterMessagesDto } from './dto/filter-messages.dto';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(createMessageDto: CreateMessageDto) {
    if (createMessageDto.senderId === createMessageDto.receiverId) {
      throw new BadRequestException(
        'Não é possível enviar mensagem para si mesmo',
      );
    }

    const message = await this.prisma.message.create({
      data: createMessageDto,
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
        car: { select: { id: true, title: true } },
      },
    });

    await this.notificationsService.create({
      userId: message.receiverId,
      title: 'Nova mensagem',
      message: `${message.sender?.name ?? 'Alguém'} enviou uma mensagem sobre o ${message.car?.title ?? 'anúncio'}.`,
      type: NotificationType.MESSAGE,
      data: {
        conversationId: message.id,
        carId: message.carId,
        senderId: message.senderId,
      },
    });

    return message;
  }

  async findConversation(
    userId: string,
    otherUserId: string,
    filters: FilterMessagesDto,
  ) {
    const where: Prisma.MessageWhereInput = {
      OR: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId },
      ],
    };

    if (filters.carId) {
      where.carId = filters.carId;
    }

    const [data, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        include: {
          sender: { select: { id: true, name: true } },
          receiver: { select: { id: true, name: true } },
          car: { select: { id: true, title: true } },
        },
        skip: filters.skip,
        take: filters.limit,
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.message.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  async findUserConversations(userId: string) {
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
        car: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
      distinct: ['senderId', 'receiverId', 'carId'],
    });

    return messages;
  }

  async findOne(id: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        sender: { select: { id: true, name: true } },
        receiver: { select: { id: true, name: true } },
        car: { select: { id: true, title: true } },
      },
    });

    if (!message) {
      throw new NotFoundException(
        `Mensagem com ID "${id}" não encontrada`,
      );
    }

    return message;
  }

  async markAsRead(id: string) {
    await this.findOne(id);

    return this.prisma.message.update({
      where: { id },
      data: { readAt: new Date() },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.message.delete({ where: { id } });
  }
}
