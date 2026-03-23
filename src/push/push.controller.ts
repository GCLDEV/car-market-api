import { Controller, Post, Body } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PushService } from './push.service';
import { RegisterPushTokenDto } from './dto/register-push-token.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Push')
@ApiBearerAuth()
@Controller('push')
export class PushController {
  constructor(private readonly pushService: PushService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar token de push notifications' })
  @ApiResponse({ status: 201, description: 'Token registrado com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  register(
    @CurrentUser('id') userId: string,
    @Body() dto: RegisterPushTokenDto,
  ) {
    return this.pushService.registerToken(
      userId,
      dto.token,
      dto.platform ?? 'expo',
    );
  }
}
