import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class FilterMessagesDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filtrar por ID do carro' })
  @IsOptional()
  @IsUUID()
  carId?: string;
}
