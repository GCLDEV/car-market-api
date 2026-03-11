import { ApiPropertyOptional, PartialType, OmitType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateCarDto } from './create-car.dto';

enum CarStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  SOLD = 'SOLD',
  INACTIVE = 'INACTIVE',
}

export class UpdateCarDto extends PartialType(
  OmitType(CreateCarDto, ['userId'] as const),
) {
  @ApiPropertyOptional({ enum: CarStatus })
  @IsOptional()
  @IsEnum(CarStatus)
  status?: CarStatus;
}
