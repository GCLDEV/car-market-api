import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@Injectable()
export class FavoritesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(createFavoriteDto: CreateFavoriteDto) {
    try {
      const favorite = await this.prisma.favorite.create({
        data: createFavoriteDto,
        include: {
          car: {
            select: {
              id: true,
              title: true,
              brand: true,
              model: true,
              price: true,
              imageUrl: true,
            },
          },
        },
      });

      const car = await this.prisma.car.findUnique({
        where: { id: favorite.carId },
        select: { userId: true, title: true },
      });
      const favoriter = await this.prisma.user.findUnique({
        where: { id: createFavoriteDto.userId },
        select: { name: true },
      });
      if (car && favoriter && car.userId !== createFavoriteDto.userId) {
        await this.notificationsService.create({
          userId: car.userId,
          title: 'Carro favoritado',
          message: `${favoriter.name} adicionou seu ${car.title} aos favoritos.`,
          type: NotificationType.FAVORITE,
          data: { carId: favorite.carId },
        });
      }

      return favorite;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Este carro já está nos favoritos');
      }
      throw error;
    }
  }

  async findAllByUser(userId: string, pagination: PaginationQueryDto) {
    const where = { userId };

    const [data, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where,
        include: {
          car: {
            select: {
              id: true,
              title: true,
              brand: true,
              model: true,
              year: true,
              price: true,
              mileage: true,
              imageUrl: true,
              status: true,
            },
          },
        },
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.favorite.count({ where }),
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

  async remove(id: string) {
    const favorite = await this.prisma.favorite.findUnique({
      where: { id },
    });

    if (!favorite) {
      throw new NotFoundException(
        `Favorito com ID "${id}" não encontrado`,
      );
    }

    return this.prisma.favorite.delete({ where: { id } });
  }
}
