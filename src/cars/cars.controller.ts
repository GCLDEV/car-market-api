import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CarsService } from './cars.service';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';
import { FilterCarsDto } from './dto/filter-cars.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Cars')
@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Get('list/my')
  @Roles('ADMIN', 'SELLER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar meus anúncios (vendedor/admin)' })
  @ApiResponse({ status: 200, description: 'Lista de carros do usuário' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  findMyCars(
    @CurrentUser('id') userId: string,
    @Query() filters: FilterCarsDto,
  ) {
    return this.carsService.findAllByUser(userId, filters);
  }

  @Post()
  @Roles('ADMIN', 'SELLER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar um novo anúncio de carro (vendedor/admin)' })
  @ApiResponse({ status: 201, description: 'Carro criado com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  create(
    @Body() createCarDto: CreateCarDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.carsService.create({ ...createCarDto, userId });
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Listar carros com filtros e paginação' })
  @ApiResponse({ status: 200, description: 'Lista de carros' })
  findAll(@Query() filters: FilterCarsDto) {
    return this.carsService.findAll(filters);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Buscar carro por ID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Carro encontrado' })
  @ApiResponse({ status: 404, description: 'Carro não encontrado' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.carsService.findOne(id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'SELLER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar dados de um carro (vendedor/admin)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Carro atualizado com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Carro não encontrado' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCarDto: UpdateCarDto,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.carsService.update(id, updateCarDto, user);
  }

  @Delete(':id')
  @Roles('ADMIN', 'SELLER')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remover um anúncio de carro (vendedor/admin)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Carro removido com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado' })
  @ApiResponse({ status: 404, description: 'Carro não encontrado' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string; role: string },
  ) {
    return this.carsService.remove(id, user);
  }
}
