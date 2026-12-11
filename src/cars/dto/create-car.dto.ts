import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsNumber,
  IsOptional,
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

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/xxx/car.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/xxx/car.mp4' })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  videoUrl?: string;

  /** @internal - preenchido pelo backend via token */
  userId?: string;
}
