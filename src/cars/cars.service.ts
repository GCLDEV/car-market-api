import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { FilterCarsDto } from './dto/filter-cars.dto';

@Injectable()
export class CarsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCarDto: CreateCarDto & { userId: string }) {
    const { userId, ...dto } = createCarDto;
    return this.prisma.car.create({
      data: {
        ...dto,
        userId,
        price: new Prisma.Decimal(createCarDto.price),
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async findAllByUser(userId: string, filters: FilterCarsDto) {
    const where: Prisma.CarWhereInput = { userId };
    return this.findAllWithWhere(where, filters);
  }

  async findAll(filters: FilterCarsDto) {
    const where: Prisma.CarWhereInput = {};
    // Listagem pública: só mostra ativos se status não for informado
    if (filters.status === undefined) {
      where.status = 'ACTIVE';
    }
    return this.findAllWithWhere(where, filters);
  }

  private async findAllWithWhere(
    where: Prisma.CarWhereInput,
    filters: FilterCarsDto,
  ) {
    if (filters.search) {
      where.OR = [
        { brand: { contains: filters.search, mode: 'insensitive' } },
        { model: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.brand) {
      where.brand = { contains: filters.brand, mode: 'insensitive' };
    }
    if (filters.model) {
      where.model = { contains: filters.model, mode: 'insensitive' };
    }
    if (filters.yearMin || filters.yearMax) {
      where.year = {
        ...(filters.yearMin && { gte: filters.yearMin }),
        ...(filters.yearMax && { lte: filters.yearMax }),
      };
    }
    if (filters.priceMin || filters.priceMax) {
      where.price = {
        ...(filters.priceMin && { gte: filters.priceMin }),
        ...(filters.priceMax && { lte: filters.priceMax }),
      };
    }
    if (filters.status) {
      where.status = filters.status;
    }

    const baseWhere = { ...where };

    const [data, total] = await Promise.all([
      this.prisma.car.findMany({
        where: baseWhere,
        include: { user: { select: { id: true, name: true } } },
        skip: filters.skip,
        take: filters.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.car.count({ where: baseWhere }),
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

  async findOne(id: string) {
    const car = await this.prisma.car.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    if (!car) {
      throw new NotFoundException(`Carro com ID "${id}" não encontrado`);
    }

    return car;
  }

  async update(
    id: string,
    updateCarDto: UpdateCarDto,
    user: { id: string; role: string },
  ) {
    const car = await this.findOne(id);
    if (car.userId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('Você não pode editar este anúncio');
    }

    const data: Prisma.CarUpdateInput = { ...updateCarDto };
    if (updateCarDto.price !== undefined) {
      data.price = new Prisma.Decimal(updateCarDto.price);
    }

    return this.prisma.car.update({
      where: { id },
      data,
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async remove(id: string, user: { id: string; role: string }) {
    const car = await this.findOne(id);
    if (car.userId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('Você não pode excluir este anúncio');
    }
    return this.prisma.car.delete({ where: { id } });
  }
}
