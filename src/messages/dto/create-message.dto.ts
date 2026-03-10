import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({ example: 'Olá, o carro ainda está disponível?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  content!: string;

  @ApiProperty({ example: 'uuid-do-remetente' })
  @IsUUID()
  @IsNotEmpty()
  senderId!: string;

  @ApiProperty({ example: 'uuid-do-destinatario' })
  @IsUUID()
  @IsNotEmpty()
  receiverId!: string;

  @ApiProperty({ example: 'uuid-do-carro' })
  @IsUUID()
  @IsNotEmpty()
  carId!: string;
}
