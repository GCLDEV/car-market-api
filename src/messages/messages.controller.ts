import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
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
import { MessagesService } from './messages.service';
import { MessagesGateway } from './messages.gateway';
import { CreateMessageDto } from './dto/create-message.dto';
import { FilterMessagesDto } from './dto/filter-messages.dto';

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(
    private readonly messagesService: MessagesService,
    private readonly messagesGateway: MessagesGateway,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Enviar uma nova mensagem' })
  @ApiResponse({ status: 201, description: 'Mensagem enviada com sucesso' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  async create(@Body() createMessageDto: CreateMessageDto) {
    const message = await this.messagesService.create(createMessageDto);
    this.messagesGateway.emitNewMessage(message.receiverId, message);
    return message;
  }

  @Get('conversations/:userId')
  @ApiOperation({ summary: 'Listar conversas de um usuário' })
  @ApiParam({ name: 'userId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Lista de conversas do usuário' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  findUserConversations(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.messagesService.findUserConversations(userId);
  }

  @Get('conversation/:userId/:otherUserId')
  @ApiOperation({ summary: 'Buscar conversa entre dois usuários' })
  @ApiParam({ name: 'userId', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'otherUserId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Mensagens da conversa' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  findConversation(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('otherUserId', ParseUUIDPipe) otherUserId: string,
    @Query() filters: FilterMessagesDto,
  ) {
    return this.messagesService.findConversation(userId, otherUserId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar mensagem por ID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Mensagem encontrada' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Mensagem não encontrada' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.messagesService.findOne(id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marcar mensagem como lida' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Mensagem marcada como lida' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Mensagem não encontrada' })
  markAsRead(@Param('id', ParseUUIDPipe) id: string) {
    return this.messagesService.markAsRead(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remover uma mensagem' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Mensagem removida com sucesso' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Mensagem não encontrada' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.messagesService.remove(id);
  }
}
