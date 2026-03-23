import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PushService } from '../push/push.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pushService: PushService,
  ) {}

  async create(createNotificationDto: CreateNotificationDto) {
    const { data: jsonData, ...rest } = createNotificationDto;
    const notification = await this.prisma.notification.create({
      data: {
        ...rest,
        data: (jsonData as Prisma.InputJsonValue) ?? undefined,
      },
    });

    if (rest.type === NotificationType.MESSAGE && rest.userId) {
      this.pushService
        .sendToUser(rest.userId, {
          title: rest.title,
          body: rest.message,
          data: (jsonData as Record<string, unknown>) ?? {},
        })
        .catch(() => {
          // Log já tratado no PushService
        });
    }

    return notification;
  }

  async findAllByUser(userId: string, pagination: PaginationQueryDto) {
    const where = { userId };

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      this.prisma.notification.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException(
        `Notificação com ID "${id}" não encontrada`,
      );
    }

    return this.prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { success: true };
  }
}
