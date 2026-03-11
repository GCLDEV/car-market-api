import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsOptional,
  IsUrl,
  IsUUID,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

export class CreateCarDto {
  @ApiProperty({ example: 'Honda Civic EXL 2023' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @ApiProperty({ example: 'Honda' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  brand!: string;

  @ApiProperty({ example: 'Civic' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  model!: string;

  @ApiProperty({ example: 2023 })
  @IsInt()
  @Min(1900)
  @Max(2030)
  year!: number;

  @ApiProperty({ example: 135000.0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price!: number;

  @ApiProperty({ example: 25000 })
  @IsInt()
  @Min(0)
  mileage!: number;

  @ApiProperty({ example: 'Preto' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  color!: string;

  @ApiPropertyOptional({ example: 'Carro em excelente estado, único dono.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ example: 'https://example.com/car.jpg' })
  @IsOptional()
  @IsUrl({ require_tld: false }) // aceita localhost (ex.: uploads em dev)
  imageUrl?: string;

  @ApiProperty({ example: 'uuid-do-usuario' })
  @IsUUID()
  @IsNotEmpty()
  userId!: string;
}
